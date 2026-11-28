import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { NotificacionService } from './core/services/notificacion.service';
import { mensajeError } from './core/utils/errores.util';
import { ToastComponent } from './shared/toast/toast.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ToastComponent],
  templateUrl: './app.component.html',
})
export class AppComponent {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly avisos = inject(NotificacionService);

  protected readonly menuAbierto = signal(false);
  protected readonly anio = new Date().getFullYear();

  protected async salir(): Promise<void> {
    try {
      await this.auth.cerrarSesion();
      await this.router.navigateByUrl('/');
      this.avisos.info('Cerraste sesión.');
    } catch (e) {
      this.avisos.error(mensajeError(e));
    }
  }
}