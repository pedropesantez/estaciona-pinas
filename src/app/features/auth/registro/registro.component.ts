import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { NotificacionService } from '../../../core/services/notificacion.service';
import { mensajeError } from '../../../core/utils/errores.util';
import { coincidenPassword, mostrarError } from '../../../core/utils/formularios.util';

@Component({
  selector: 'app-registro',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './registro.component.html',
})
export class RegistroComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly ruta = inject(ActivatedRoute);
  private readonly avisos = inject(NotificacionService);

  protected readonly mostrarError = mostrarError;
  protected readonly enviando = signal(false);
  protected readonly errorGeneral = signal('');
  protected readonly returnUrl = this.ruta.snapshot.queryParamMap.get('returnUrl');

  protected readonly form = this.fb.nonNullable.group(
    {
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      telefono: ['', [Validators.required, Validators.pattern(/^09\d{8}$/)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmar: ['', [Validators.required]],
    },
    { validators: coincidenPassword },
  );

  protected async enviar(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.enviando.set(true);
    this.errorGeneral.set('');
    try {
      const { nombre, telefono, email, password } = this.form.getRawValue();
      await this.auth.registrar({ nombre: nombre.trim(), telefono, email, password });
      await this.auth.esperarUsuario();
      this.avisos.exito('Cuenta creada. ¡Bienvenido!');
      await this.router.navigateByUrl(this.returnUrl ?? '/tarifas');
    } catch (e) {
      this.errorGeneral.set(mensajeError(e));
    } finally {
      this.enviando.set(false);
    }
  }
}