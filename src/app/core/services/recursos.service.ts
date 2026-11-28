import { Injectable, inject } from '@angular/core';
import { DocumentData, addDoc, collection, doc, getDoc, getDocs, serverTimestamp, updateDoc } from 'firebase/firestore';
import { db } from '../firebase/firebase';
import { Recurso, RecursoForm } from '../models/recurso.model';
import { ReglaNegocioError } from '../utils/errores.util';
import { intervaloDentroDeHorario } from '../utils/reglas-reserva';
import { ReservasService } from './reservas.service';

const COLECCION = 'recursos';

function mapear(id: string, d: DocumentData): Recurso {
  return {
    id,
    nombre: d['nombre'] ?? '',
    zona: d['zona'] ?? '',
    descripcion: d['descripcion'] ?? '',
    horaApertura: d['horaApertura'] ?? '08:00',
    horaCierre: d['horaCierre'] ?? '18:00',
    diasAtencion: d['diasAtencion'] ?? [],
    serviciosIds: d['serviciosIds'] ?? [],
    activo: d['activo'] !== false,
  };
}

function validar(d: RecursoForm): void {
  if (d.nombre.trim().length < 2) throw new ReglaNegocioError('NOMBRE', 'Escribe el nombre de la plaza.');
  if (d.horaApertura >= d.horaCierre) {
    throw new ReglaNegocioError('HORARIO', 'La hora de apertura debe ser anterior a la de cierre.');
  }
  if (d.diasAtencion.length === 0) throw new ReglaNegocioError('DIAS', 'Selecciona al menos un día de atención.');
  if (d.serviciosIds.length === 0) throw new ReglaNegocioError('SERVICIOS', 'Selecciona al menos un servicio compatible.');
}

@Injectable({ providedIn: 'root' })
export class RecursosService {
  private readonly reservas = inject(ReservasService);

  async listar(soloActivos = false): Promise<Recurso[]> {
    const snap = await getDocs(collection(db, COLECCION));
    const lista = snap.docs.map((d) => mapear(d.id, d.data()));
    return (soloActivos ? lista.filter((r) => r.activo) : lista).sort((a, b) => a.nombre.localeCompare(b.nombre));
  }

  async obtener(id: string): Promise<Recurso | null> {
    if (!id) return null;
    const snap = await getDoc(doc(db, COLECCION, id));
    return snap.exists() ? mapear(snap.id, snap.data()) : null;
  }

  async crear(datos: RecursoForm): Promise<string> {
    validar(datos);
    const ref = await addDoc(collection(db, COLECCION), { ...datos, creadoEn: serverTimestamp() });
    return ref.id;
  }

  // Los cambios de horario o de estado no modifican reservas existentes:
  // si son incompatibles con reservas futuras confirmadas, se rechazan.
  async actualizar(id: string, datos: RecursoForm): Promise<void> {
    validar(datos);
    const ahora = new Date();
    const futuras = (await this.reservas.ocupaciones(id)).filter((o) => o.fin > ahora);

    if (futuras.length > 0) {
      if (!datos.activo) {
        throw new ReglaNegocioError(
          'RESERVAS_FUTURAS',
          `No puedes desactivar la plaza: tiene ${futuras.length} reserva(s) futura(s) confirmada(s). Cancélalas primero.`,
        );
      }
      const incompatibles = futuras.filter((o) => !intervaloDentroDeHorario(o.inicio, o.fin, datos));
      if (incompatibles.length > 0) {
        throw new ReglaNegocioError(
          'HORARIO_INCOMPATIBLE',
          `El nuevo horario es incompatible con ${incompatibles.length} reserva(s) futura(s) confirmada(s).`,
        );
      }
    }
    await updateDoc(doc(db, COLECCION, id), { ...datos, actualizadoEn: serverTimestamp() });
  }
}