import { FirebaseError } from 'firebase/app';

/** Error de una regla de negocio (horario ocupado, fecha pasada, etc.). */
export class ReglaNegocioError extends Error {
  constructor(
    public readonly codigo: string,
    mensaje: string,
  ) {
    super(mensaje);
  }
}

const MENSAJES: Record<string, string> = {
  'auth/invalid-credential': 'Correo o contraseña incorrectos.',
  'auth/wrong-password': 'Correo o contraseña incorrectos.',
  'auth/user-not-found': 'Correo o contraseña incorrectos.',
  'auth/invalid-email': 'El correo no tiene un formato válido.',
  'auth/email-already-in-use': 'Ese correo ya está registrado.',
  'auth/weak-password': 'La contraseña es muy débil (mínimo 6 caracteres).',
  'auth/too-many-requests': 'Demasiados intentos. Espera unos minutos e inténtalo otra vez.',
  'auth/network-request-failed': 'No hay conexión con el servidor. Revisa tu internet.',
  'permission-denied': 'No tienes permiso para realizar esta acción.',
  unavailable: 'El servicio no está disponible en este momento. Inténtalo de nuevo.',
};

/** Convierte cualquier error en un mensaje comprensible para la persona usuaria. */
export function mensajeError(error: unknown): string {
  if (error instanceof ReglaNegocioError) return error.message;
  if (error instanceof FirebaseError) {
    return MENSAJES[error.code] ?? 'Ocurrió un error inesperado. Inténtalo de nuevo.';
  }
  return 'Ocurrió un error inesperado. Inténtalo de nuevo.';
}