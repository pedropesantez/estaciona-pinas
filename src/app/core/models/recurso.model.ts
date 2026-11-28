// Recurso reservable = plaza de estacionamiento dentro de una zona.
export interface Recurso {
  id: string;
  nombre: string;
  zona: string;
  descripcion: string;
  horaApertura: string; // "HH:mm" en la zona horaria del negocio
  horaCierre: string; // "HH:mm"
  diasAtencion: number[]; // 0 = domingo ... 6 = sábado (igual que Date.getDay())
  serviciosIds: string[]; // servicios compatibles con la plaza
  activo: boolean;
}

export type RecursoForm = Omit<Recurso, 'id'>;