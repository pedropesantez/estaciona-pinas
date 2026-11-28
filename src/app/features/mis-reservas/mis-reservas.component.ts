import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EstadoReserva, Reserva } from '../../core/models/reserva.model';
import { AuthService } from '../../core/services/auth.service';
import { NotificacionService } from '../../core/services/notificacion.service';
import { ReservasService } from '../../core/services/reservas.service';
import { mensajeError } from '../../core/utils/errores.util';
import { fechaCorta, horaCorta } from '../../core/utils/fecha.util';

type Filtro = 'TODAS' | EstadoReserva;

@Component({
  selector: 'app-mis-reservas',
  imports: [RouterLink, CurrencyPipe],
  templateUrl: './mis-reservas.component.html',
})
export class MisReservasComponent implements OnInit {
  private readonly reservasSrv = inject(ReservasService);
  private readonly auth = inject(AuthService);
  private readonly avisos = inject(NotificacionService);

  protected readonly reservas = signal<Reserva[]>([]);
  protected readonly cargando = signal(true);
  protected readonly filtro = signal<Filtro>('TODAS');
  protected readonly confirmandoId = signal<string | null>(null);
  protected readonly procesandoId = signal<string | null>(null);

  protected readonly filtros: { valor: Filtro; texto: string }[] = [
    { valor: 'TODAS', texto: 'Todas' },
    { valor: 'CONFIRMADA', texto: 'Confirmadas' },
    { valor: 'ATENDIDA', texto: 'Atendidas' },
    { valor: 'CANCELADA', texto: 'Canceladas' },
  ];
  protected readonly etiqueta: Record<EstadoReserva, string> = {
    CONFIRMADA: 'Confirmada',
    CANCELADA: 'Cancelada',
    ATENDIDA: 'Atendida',
  };
  protected readonly fechaCorta = fechaCorta;
  protected readonly horaCorta = horaCorta;

  protected readonly visibles = computed(() =>
    this.filtro() === 'TODAS' ? this.reservas() : this.reservas().filter((r) => r.estado === this.filtro()),
  );

  async ngOnInit(): Promise<void> {
    await this.cargar();
  }

  private async cargar(): Promise<void> {
    try {
      const usuario = await this.auth.esperarSesion();
      if (usuario) this.reservas.set(await this.reservasSrv.misReservas(usuario.uid));
    } catch (e) {
      this.avisos.error(mensajeError(e));
    } finally {
      this.cargando.set(false);
    }
  }

  protected puedeCancelar(r: Reserva): boolean {
    return r.estado === 'CONFIRMADA' && r.inicio > new Date();
  }

  protected async cancelar(r: Reserva): Promise<void> {
    this.procesandoId.set(r.id);
    try {
      await this.reservasSrv.cancelar(r, false);
      this.avisos.exito('Reserva cancelada. El horario quedó libre.');
      this.confirmandoId.set(null);
      await this.cargar();
    } catch (e) {
      this.avisos.error(mensajeError(e));
    } finally {
      this.procesandoId.set(null);
    }
  }
}