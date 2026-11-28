import { Injectable } from '@angular/core';
import { DocumentData, addDoc, collection, doc, getDoc, getDocs, serverTimestamp, updateDoc } from 'firebase/firestore';
import { db } from '../firebase/firebase';
import { Servicio, ServicioForm } from '../models/servicio.model';
import { ReglaNegocioError } from '../utils/errores.util';

const COLECCION = 'servicios';

function mapear(id: string, d: DocumentData): Servicio {
  return {
    id,
    nombre: d['nombre'] ?? '',
    descripcion: d['descripcion'] ?? '',
    duracionMin: Number(d['duracionMin'] ?? 0),
    precio: Number(d['precio'] ?? 0),
    activo: d['activo'] !== false,
  };
}

function validar(d: Partial<ServicioForm>): void {
  if (d.nombre !== undefined && d.nombre.trim().length < 3) {
    throw new ReglaNegocioError('NOMBRE', 'El nombre debe tener al menos 3 caracteres.');
  }
  if (d.duracionMin !== undefined && d.duracionMin < 15) {
    throw new ReglaNegocioError('DURACION', 'La duración mínima es de 15 minutos.');
  }
  if (d.precio !== undefined && d.precio < 0) {
    throw new ReglaNegocioError('PRECIO', 'El precio no puede ser negativo.');
  }
}

@Injectable({ providedIn: 'root' })
export class ServiciosService {
  async listar(soloActivos = false): Promise<Servicio[]> {
    const snap = await getDocs(collection(db, COLECCION));
    const lista = snap.docs.map((d) => mapear(d.id, d.data()));
    return (soloActivos ? lista.filter((s) => s.activo) : lista).sort((a, b) => a.duracionMin - b.duracionMin);
  }

  async obtener(id: string): Promise<Servicio | null> {
    if (!id) return null;
    const snap = await getDoc(doc(db, COLECCION, id));
    return snap.exists() ? mapear(snap.id, snap.data()) : null;
  }

  async crear(datos: ServicioForm): Promise<string> {
    validar(datos);
    const ref = await addDoc(collection(db, COLECCION), { ...datos, creadoEn: serverTimestamp() });
    return ref.id;
  }

  // Los servicios no se eliminan: se desactivan. Las reservas conservan su propia copia de duración y precio.
  async actualizar(id: string, datos: Partial<ServicioForm>): Promise<void> {
    validar(datos);
    await updateDoc(doc(db, COLECCION, id), { ...datos, actualizadoEn: serverTimestamp() });
  }
}