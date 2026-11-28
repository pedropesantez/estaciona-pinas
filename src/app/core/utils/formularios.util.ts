import { AbstractControl, ValidationErrors } from '@angular/forms';

/** Muestra el error de un campo solo después de que la persona lo tocó o lo modificó. */
export function mostrarError(control: AbstractControl | null): boolean {
  return !!control && control.invalid && (control.touched || control.dirty);
}

/** Validador de grupo: los campos "password" y "confirmar" deben ser iguales. */
export function coincidenPassword(grupo: AbstractControl): ValidationErrors | null {
  const password = grupo.get('password')?.value;
  const confirmar = grupo.get('confirmar')?.value;
  return password === confirmar ? null : { noCoinciden: true };
}