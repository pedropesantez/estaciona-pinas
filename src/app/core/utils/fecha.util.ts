import { environment } from '../../../environments/environment';

export const ZONA_HORARIA = environment.zonaHoraria;

// Ecuador continental usa UTC-5 todo el año. Con este desfase se construyen y
// se interpretan las fechas igual en la interfaz y en lo que se guarda en Firestore.
const OFFSET = '-05:00';

// El índice coincide con Date.getDay(): 0 = domingo.
export const DIAS_SEMANA = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

/** Convierte "2026-12-01" + "08:30" en un instante usando la zona horaria del negocio. */
export function crearFecha(fecha: string, hora: string): Date {
  return new Date(`${fecha}T${hora}:00${OFFSET}`);
}

/** Devuelve "yyyy-MM-dd" según la zona horaria del negocio. */
export function fechaISO(d: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: ZONA_HORARIA,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(d);
}

export function hoyISO(): string {
  return fechaISO(new Date());
}

/** Día de la semana (0-6) de una fecha "yyyy-MM-dd". */
export function diaSemana(fecha: string): number {
  return new Date(`${fecha}T12:00:00${OFFSET}`).getUTCDay();
}

export function horaCorta(d: Date): string {
  return new Intl.DateTimeFormat('es-EC', {
    timeZone: ZONA_HORARIA,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(d);
}

export function fechaCorta(d: Date): string {
  return new Intl.DateTimeFormat('es-EC', {
    timeZone: ZONA_HORARIA,
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

export function aMinutos(hora: string): number {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
}

export function minutosAHora(minutos: number): string {
  const h = String(Math.floor(minutos / 60)).padStart(2, '0');
  const m = String(minutos % 60).padStart(2, '0');
  return `${h}:${m}`;
}

/** Regla central: hay solapamiento cuando nuevoInicio < finExistente && nuevoFin > inicioExistente. */
export function haySolape(nuevoInicio: Date, nuevoFin: Date, inicioExistente: Date, finExistente: Date): boolean {
  return nuevoInicio < finExistente && nuevoFin > inicioExistente;
}

export function duracionTexto(minutos: number): string {
  if (minutos < 60) return `${minutos} min`;
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

export function diasTexto(dias: number[]): string {
  return [...dias]
    .sort((a, b) => a - b)
    .map((d) => DIAS_SEMANA[d])
    .join(', ');
}