// Servicio = tarifa de estacionamiento (por ejemplo "1 hora").
export interface Servicio {
  id: string;
  nombre: string;
  descripcion: string;
  duracionMin: number;
  precio: number;
  activo: boolean;
}

export type ServicioForm = Omit<Servicio, 'id'>;