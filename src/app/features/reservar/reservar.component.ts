import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Recurso } from '../../core/models/recurso.model';
import { Franja, Ocupacion } from '../../core/models/reserva.model';
import { Servicio } from '../../core/models/servicio.model';
import { AuthService } from '../../core/services/auth.service';
import { NotificacionService } from '../../core/services/notificacion.service';
import { RecursosService } from '../../core/services/recursos.service';
import { ReservasService } from '../../core/services/reservas.service';
import { ServiciosService } from '../../core/services/servicios.service';
import { mensajeError } from '../../core/utils/errores.util';
import { diaSemana, diasTexto, duracionTexto, fechaCorta, hoyISO } from '../../core/utils/fecha.util';
import { mostrarError } from '../../core/utils/formularios.util';
import { PATRON_PLACA, calcularFranjas } from '../../core/utils/reglas-reserva';

@Component({
  selector: 'app-reservar',
  imports: [ReactiveFormsModule, RouterLink, CurrencyPipe],
  templateUrl: './reservar.component.html',
})
export class ReservarComponent implements OnInit {
  private readonly ruta = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly servicios = inject(ServiciosService);
  private readonly recursos = inject(RecursosService);
  private readonly reservas = inject(ReservasService);
  private readonly avisos = inject(NotificacionService);
  protected readonly auth = inject(AuthService);

  protected readonly idServicio = this.ruta.snapshot.paramMap.get('id') ?? '';
  protected readonly urlActual = `/reservar/${this.idServicio}`;
  protected readonly hoy = hoyISO();

  protected readonly servicio = signal<Servicio | null>(null);
  protected readonly plazas = signal<Recurso[]>([]);
  protected readonly recursoId = signal('');
  protected readonly fecha = signal(hoyISO());
  protected readonly ocupaciones = signal<Ocupacion[]>([]);
  protected readonly franjaElegida = signal<Franja | null>(null);
  protected readonly cargando = signal(true);
  protected readonly cargandoDisponibilidad = signal(false);
  protected readonly enviando = signal(false);

  protected readonly placa = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.pattern(PATRON_PLACA)],
  });

  protected readonly mostrarError = mostrarError;
  protected readonly duracionTexto = duracionTexto;
  protected readonly diasTexto = diasTexto;
  protected readonly fechaCorta = fechaCorta;

  protected readonly plazaActual = computed(() => this.plazas().find((p) => p.id === this.recursoId()) ?? null);

  protected readonly atiendeEseDia = computed(() => {
    const plaza = this.plazaActual();
    return !!plaza && plaza.diasAtencion.includes(diaSemana(this.fecha()));
  });

  // Se recalcula sola cuando cambia la fecha, la plaza o las ocupaciones.
  protected readonly franjas = computed(() => {
    const servicio = this.servicio();
    const plaza = this.plazaActual();
    return servicio && plaza ? calcularFranjas(this.fecha(), plaza, servicio, this.ocupaciones()) : [];
  });

  async ngOnInit(): Promise<void> {
    try {
      const servicio = await this.servicios.obtener(this.idServicio);
      if (servicio && servicio.activo) {
        this.servicio.set(servicio);
        const activas = await this.recursos.listar(true);
        const compatibles = activas.filter((r) => r.serviciosIds.includes(servicio.id));
        this.plazas.set(compatibles);
        if (compatibles.length > 0) await this.elegirPlaza(compatibles[0].id);
      }
    } catch (e) {
      this.avisos.error(mensajeError(e));
    } finally {
      this.cargando.set(false);
    }
  }

  protected async elegirPlaza(id: string): Promise<void> {
    this.recursoId.set(id);
    this.franjaElegida.set(null);
    await this.refrescarDisponibilidad();
  }

  protected cambiarFecha(valor: string): void {
    if (!valor) return;
    this.fecha.set(valor);
    this.franjaElegida.set(null);
  }

  protected esElegida(franja: Franja): boolean {
    return this.franjaElegida()?.inicio.getTime() === franja.inicio.getTime();
  }

  private async refrescarDisponibilidad(): Promise<void> {
    const id = this.recursoId();
    if (!id) return;
    this.cargandoDisponibilidad.set(true);
    try {
      this.ocupaciones.set(await this.reservas.ocupaciones(id));
    } catch (e) {
      this.avisos.error(mensajeError(e));
    } finally {
      this.cargandoDisponibilidad.set(false);
    }
  }

  protected async confirmar(): Promise<void> {
    const usuario = this.auth.usuario();
    const servicio = this.servicio();
    const plaza = this.plazaActual();
    const franja = this.franjaElegida();
    if (!usuario || !servicio || !plaza || !franja) return;
    if (this.placa.invalid) {
      this.placa.markAsTouched();
      return;
    }

    this.enviando.set(true);
    try {
      await this.reservas.crear({ usuario, servicio, recurso: plaza, inicio: franja.inicio, placa: this.placa.value });
      this.avisos.exito('Reserva confirmada. Puedes consultarla en "Mis reservas".');
      await this.router.navigateByUrl('/mis-reservas');
    } catch (e) {
      // Por ejemplo, si otra persona ocupó el horario mientras tanto: se informa y se actualiza la disponibilidad.
      this.avisos.error(mensajeError(e));
      this.franjaElegida.set(null);
      await this.refrescarDisponibilidad();
    } finally {
      this.enviando.set(false);
    }
  }
}