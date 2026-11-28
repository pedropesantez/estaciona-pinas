import { Injectable } from '@angular/core';
import {
  DocumentData,
  Timestamp,
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../firebase/firebase';
import { Ocupacion, Reserva } from '../models/reserva.model';
import { Recurso } from '../models/recurso.model';
import { Servicio } from '../models/servicio.model';
import { Usuario } from '../models/usuario.model';
import { ReglaNegocioError } from '../utils/errores.util';
import { validarNuevaReserva } from '../utils/reglas-reserva';

function aFecha(valor: unknown): Date {
  return valor instanceof Timestamp ? valor.toDate() : new Date(0);
}

function mapearReserva(id: string, d: DocumentData): Reserva {
  return {
    id,
    usuarioId: d['usuarioId'],
    clienteNombre: d['clienteNombre'] ?? '',
    placa: d['placa'] ?? '',
    servicioId: d['servicioId'],
    servicioNombre: d['servicioNombre'] ?? '',
    precio: Number(d['precio'] ?? 0),
    recursoId: d['recursoId'],
    recursoNombre: d['recursoNombre'] ?? '',
    zona: d['zona'] ?? '',
    inicio: aFecha(d['inicio']),
    fin: aFecha(d['fin']),
    estado: d['estado'],
  };
}

export interface NuevaReserva {
  usuario: Usuario;
  servicio: Servicio;
  recurso: Recurso;
  inicio: Date;
  placa: string;
}

@Injectable({ providedIn: 'root' })
export class ReservasService {
  /** Intervalos ocupados de una plaza (las reservas canceladas no aparecen: su ocupación se elimina). */
  async ocupaciones(recursoId: string): Promise<Ocupacion[]> {
    const snap = await getDocs(query(collection(db, 'ocupaciones'), where('recursoId', '==', recursoId)));
    return snap.docs.map((d) => ({
      id: d.id,
      recursoId: d.data()['recursoId'],
      usuarioId: d.data()['usuarioId'],
      inicio: aFecha(d.data()['inicio']),
      fin: aFecha(d.data()['fin']),
    }));
  }

  /** Reservas de la persona con sesión iniciada (la más reciente primero). */
  async misReservas(uid: string): Promise<Reserva[]> {
    const snap = await getDocs(query(collection(db, 'reservas'), where('usuarioId', '==', uid)));
    return snap.docs.map((d) => mapearReserva(d.id, d.data())).sort((a, b) => b.inicio.getTime() - a.inicio.getTime());
  }

  /** Todas las reservas (solo el administrador puede leerlas por las reglas de Firestore). */
  async todas(): Promise<Reserva[]> {
    const snap = await getDocs(collection(db, 'reservas'));
    return snap.docs.map((d) => mapearReserva(d.id, d.data())).sort((a, b) => b.inicio.getTime() - a.inicio.getTime());
  }

  async crear(p: NuevaReserva): Promise<string> {
    // 1. Se consulta la ocupación actual en Firestore (no la que estaba en pantalla).
    const ocupaciones = await this.ocupaciones(p.recurso.id);
    // 2. Se validan todas las reglas de negocio, incluido el solapamiento.
    validarNuevaReserva({ servicio: p.servicio, recurso: p.recurso, inicio: p.inicio, placa: p.placa, ocupaciones });

    const fin = new Date(p.inicio.getTime() + p.servicio.duracionMin * 60_000);
    const refReserva = doc(collection(db, 'reservas'));

    // 3. La reserva y su ocupación se guardan juntas: o se guardan las dos o ninguna.
    const lote = writeBatch(db);
    lote.set(refReserva, {
      usuarioId: p.usuario.uid,
      clienteNombre: p.usuario.nombre,
      placa: p.placa.trim().toUpperCase(),
      servicioId: p.servicio.id,
      servicioNombre: p.servicio.nombre,
      precio: p.servicio.precio,
      recursoId: p.recurso.id,
      recursoNombre: p.recurso.nombre,
      zona: p.recurso.zona,
      inicio: Timestamp.fromDate(p.inicio),
      fin: Timestamp.fromDate(fin),
      estado: 'CONFIRMADA',
      creadoEn: serverTimestamp(),
    });
    lote.set(doc(db, 'ocupaciones', refReserva.id), {
      recursoId: p.recurso.id,
      usuarioId: p.usuario.uid,
      inicio: Timestamp.fromDate(p.inicio),
      fin: Timestamp.fromDate(fin),
    });
    await lote.commit();
    return refReserva.id;
  }

  /** Cancela una reserva confirmada y libera el horario (se elimina su ocupación). */
  async cancelar(reserva: Reserva, comoAdministrador: boolean): Promise<void> {
    if (reserva.estado !== 'CONFIRMADA') {
      throw new ReglaNegocioError('ESTADO', 'Solo se pueden cancelar reservas confirmadas.');
    }
    if (!comoAdministrador && reserva.inicio <= new Date()) {
      throw new ReglaNegocioError('YA_INICIO', 'No puedes cancelar una reserva que ya inició.');
    }
    const lote = writeBatch(db);
    lote.update(doc(db, 'reservas', reserva.id), { estado: 'CANCELADA', actualizadoEn: serverTimestamp() });
    lote.delete(doc(db, 'ocupaciones', reserva.id));
    await lote.commit();
  }

  /** El administrador marca como atendida una reserva confirmada cuyo intervalo ya terminó. */
  async marcarAtendida(reserva: Reserva): Promise<void> {
    if (reserva.estado !== 'CONFIRMADA') {
      throw new ReglaNegocioError('ESTADO', 'Solo se pueden atender reservas confirmadas.');
    }
    if (reserva.fin > new Date()) {
      throw new ReglaNegocioError('NO_TERMINA', 'Solo puedes marcarla como atendida cuando termine su intervalo.');
    }
    await updateDoc(doc(db, 'reservas', reserva.id), { estado: 'ATENDIDA', actualizadoEn: serverTimestamp() });
  }
}