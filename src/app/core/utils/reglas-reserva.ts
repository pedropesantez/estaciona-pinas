import { Franja, Ocupacion } from '../models/reserva.model';
import { Recurso } from '../models/recurso.model';
import { Servicio } from '../models/servicio.model';
import { ReglaNegocioError } from './errores.util';
import {
  aMinutos,
  crearFecha,
  diaSemana,
  fechaISO,
  haySolape,
  horaCorta,
  minutosAHora,
} from './fecha.util';

/** Cada cuántos minutos se ofrece un inicio de reserva. */
export const PASO_MINUTOS = 30;

/** Placas de Ecuador: ABC-1234, ABC-123 (autos) o AB-123C (motos). */
export const PATRON_PLACA = /^([A-Z]{3}-?\d{3,4}|[A-Z]{2}-?\d{3}[A-Z])$/i;

type Horario = Pick<Recurso, 'horaApertura' | 'horaCierre' | 'diasAtencion'>;

/** El intervalo completo debe caber en el horario de atención de un mismo día. */
export function intervaloDentroDeHorario(inicio: Date, fin: Date, horario: Horario): boolean {
  const dia = fechaISO(inicio);
  if (fechaISO(new Date(fin.getTime() - 1)) !== dia) return false;
  if (!horario.diasAtencion.includes(diaSemana(dia))) return false;
  return inicio >= crearFecha(dia, horario.horaApertura) && fin <= crearFecha(dia, horario.horaCierre);
}

export function haySolapeConAlguna(inicio: Date, fin: Date, ocupaciones: Ocupacion[]): boolean {
  return ocupaciones.some((o) => haySolape(inicio, fin, o.inicio, o.fin));
}

/** Calcula los horarios de un día para una plaza y un servicio, marcando cuáles están libres. */
export function calcularFranjas(
  fecha: string,
  recurso: Recurso,
  servicio: Servicio,
  ocupaciones: Ocupacion[],
  ahora: Date = new Date(),
): Franja[] {
  if (!recurso.diasAtencion.includes(diaSemana(fecha))) return [];
  const apertura = aMinutos(recurso.horaApertura);
  const cierre = aMinutos(recurso.horaCierre);
  const franjas: Franja[] = [];

  for (let m = apertura; m + servicio.duracionMin <= cierre; m += PASO_MINUTOS) {
    const inicio = crearFecha(fecha, minutosAHora(m));
    const fin = new Date(inicio.getTime() + servicio.duracionMin * 60_000);
    let motivo: Franja['motivo'] = '';
    if (inicio <= ahora) motivo = 'pasado';
    else if (haySolapeConAlguna(inicio, fin, ocupaciones)) motivo = 'ocupado';
    franjas.push({
      inicio,
      fin,
      etiqueta: `${horaCorta(inicio)} – ${horaCorta(fin)}`,
      disponible: motivo === '',
      motivo,
    });
  }
  return franjas;
}

export interface DatosNuevaReserva {
  servicio: Servicio;
  recurso: Recurso;
  inicio: Date;
  placa: string;
  ocupaciones: Ocupacion[];
  ahora?: Date;
}

/** Valida todas las reglas de negocio de una reserva nueva. Lanza ReglaNegocioError si alguna falla. */
export function validarNuevaReserva(d: DatosNuevaReserva): void {
  const ahora = d.ahora ?? new Date();
  const fin = new Date(d.inicio.getTime() + d.servicio.duracionMin * 60_000);

  if (!d.servicio.activo || !d.recurso.activo) {
    throw new ReglaNegocioError('INACTIVO', 'El servicio o la plaza no están activos.');
  }
  if (!d.recurso.serviciosIds.includes(d.servicio.id)) {
    throw new ReglaNegocioError('INCOMPATIBLE', 'La plaza no es compatible con el servicio elegido.');
  }
  if (d.inicio <= ahora) {
    throw new ReglaNegocioError('FECHA_PASADA', 'El inicio de la reserva debe ser una fecha y hora futuras.');
  }
  if (!intervaloDentroDeHorario(d.inicio, fin, d.recurso)) {
    throw new ReglaNegocioError('FUERA_DE_HORARIO', 'El intervalo completo debe estar dentro del horario de atención de la plaza.');
  }
  if (!PATRON_PLACA.test(d.placa.trim())) {
    throw new ReglaNegocioError('PLACA', 'La placa no tiene un formato válido (ejemplo: ABC-1234).');
  }
  if (haySolapeConAlguna(d.inicio, fin, d.ocupaciones)) {
    throw new ReglaNegocioError('SOLAPAMIENTO', 'Ese horario ya fue ocupado. Elige otro horario disponible.');
  }
}