export type EstadoReserva = 'CONFIRMADA' | 'CANCELADA' | 'ATENDIDA';

export interface Reserva {
  id: string;
  usuarioId: string;
  clienteNombre: string;
  placa: string;
  // Se guarda una copia de los datos del servicio y la plaza al reservar:
  // si luego cambian, la reserva conserva su intervalo y su valor originales.
  servicioId: string;
  servicioNombre: string;
  precio: number;
  recursoId: string;
  recursoNombre: string;
  zona: string;
  inicio: Date;
  fin: Date;
  estado: EstadoReserva;
}

// Registro público y sin datos personales que indica qué intervalo ocupa una plaza.
// Permite calcular la disponibilidad sin leer las reservas de otras personas.
export interface Ocupacion {
  id: string; // mismo id que la reserva
  recursoId: string;
  usuarioId: string;
  inicio: Date;
  fin: Date;
}

export interface Franja {
  inicio: Date;
  fin: Date;
  etiqueta: string;
  disponible: boolean;
  motivo: '' | 'ocupado' | 'pasado';
}