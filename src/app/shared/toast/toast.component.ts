import { Component, inject } from '@angular/core';
import { NotificacionService } from '../../core/services/notificacion.service';

@Component({
  selector: 'app-toast',
  template: `
    <div class="avisos" role="status" aria-live="polite">
      @for (a of servicio.avisos(); track a.id) {
        <div [class]="'aviso aviso-' + a.tipo">
          <span>{{ a.texto }}</span>
          <button type="button" (click)="servicio.cerrar(a.id)" aria-label="Cerrar aviso">×</button>
        </div>
      }
    </div>
  `,
})
export class ToastComponent {
  protected readonly servicio = inject(NotificacionService);
}