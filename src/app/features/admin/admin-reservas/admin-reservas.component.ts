import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { EstadoReserva, Reserva } from '../../../core/models/reserva.model';
import { NotificacionService } from '../../../core/services/notificacion.service';
import { ReservasService } from '../../../core/services/reservas.service';
import { mensajeError } from '../../../core/utils/errores.util';
import { fechaCorta, fechaISO, horaCorta } from '../../../core/utils/fecha.util';

@Component({
  selector: 'app-admin-reservas',
  imports: [CurrencyPipe],
  templateUrl: './admin-reservas.component.html',
})
export class AdminReservasComponent implements OnInit {
  private readonly reservasSrv = inject(ReservasService);
  private readonly avisos = inject(NotificacionService);

  protected readonly reservas = signal<Reserva[]>([]);
  protected readonly cargando = signal(true);
  protected readonly filtroFecha = signal('');
  protected readonly filtroEstado = signal('');
  protected readonly confirmandoId = signal<string | null>(null);
  protected readonly procesandoId = signal<string | null>(null);

  protected readonly etiqueta: Record<EstadoReserva, string> = {
    CONFIRMADA: 'Confirmada',
    CANCELADA: 'Cancelada',
    ATENDIDA: 'Atendida',
  };
  protected readonly fechaCorta = fechaCorta;
  protected readonly horaCorta = horaCorta;

  protected readonly visibles = computed(() => {
    const fecha = this.filtroFecha();
    const estado = this.filtroEstado();
    return this.reservas().filter(
      (r) => (!fecha || fechaISO(r.inicio) === fecha) && (!estado || r.estado === estado),
    );
  });

  async ngOnInit(): Promise<void> {
    await this.cargar();
  }

  protected async cargar(): Promise<void> {
    try {
      this.reservas.set(await this.reservasSrv.todas());
    } catch (e) {
      this.avisos.error(mensajeError(e));
    } finally {
      this.cargando.set(false);
    }
  }

  protected puedeAtender(r: Reserva): boolean {
    return r.estado === 'CONFIRMADA' && r.fin <= new Date();
  }

  protected async cancelar(r: Reserva): Promise<void> {
    this.procesandoId.set(r.id);
    try {
      await this.reservasSrv.cancelar(r, true);
      this.avisos.exito('Reserva cancelada. El horario quedó libre.');
      this.confirmandoId.set(null);
      await this.cargar();
    } catch (e) {
      this.avisos.error(mensajeError(e));
    } finally {
      this.procesandoId.set(null);
    }
  }

  protected async atender(r: Reserva): Promise<void> {
    this.procesandoId.set(r.id);
    try {
      await this.reservasSrv.marcarAtendida(r);
      this.avisos.exito('Reserva marcada como atendida.');
      await this.cargar();
    } catch (e) {
      this.avisos.error(mensajeError(e));
    } finally {
      this.procesandoId.set(null);
    }
  }
}