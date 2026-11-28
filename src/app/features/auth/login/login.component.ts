import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { NotificacionService } from '../../../core/services/notificacion.service';
import { mensajeError } from '../../../core/utils/errores.util';
import { mostrarError } from '../../../core/utils/formularios.util';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly ruta = inject(ActivatedRoute);
  private readonly avisos = inject(NotificacionService);

  protected readonly mostrarError = mostrarError;
  protected readonly enviando = signal(false);
  protected readonly errorGeneral = signal('');
  protected readonly returnUrl = this.ruta.snapshot.queryParamMap.get('returnUrl');

  protected readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  protected async enviar(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.enviando.set(true);
    this.errorGeneral.set('');
    try {
      const { email, password } = this.form.getRawValue();
      await this.auth.iniciarSesion(email, password);
      const usuario = await this.auth.esperarUsuario();
      this.avisos.exito('Sesión iniciada correctamente.');
      const destino = usuario.rol === 'administrador' ? '/admin' : (this.returnUrl ?? '/mis-reservas');
      await this.router.navigateByUrl(destino);
    } catch (e) {
      this.errorGeneral.set(mensajeError(e));
    } finally {
      this.enviando.set(false);
    }
  }
}