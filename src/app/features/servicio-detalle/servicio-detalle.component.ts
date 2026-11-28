import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Recurso } from '../../core/models/recurso.model';
import { Servicio } from '../../core/models/servicio.model';
import { NotificacionService } from '../../core/services/notificacion.service';
import { RecursosService } from '../../core/services/recursos.service';
import { ServiciosService } from '../../core/services/servicios.service';
import { mensajeError } from '../../core/utils/errores.util';
import { diasTexto, duracionTexto } from '../../core/utils/fecha.util';

@Component({
  selector: 'app-servicio-detalle',
  imports: [RouterLink, CurrencyPipe],
  templateUrl: './servicio-detalle.component.html',
})
export class ServicioDetalleComponent implements OnInit {
  private readonly ruta = inject(ActivatedRoute);
  private readonly servicios = inject(ServiciosService);
  private readonly recursos = inject(RecursosService);
  private readonly avisos = inject(NotificacionService);

  protected readonly servicio = signal<Servicio | null>(null);
  protected readonly plazas = signal<Recurso[]>([]);
  protected readonly cargando = signal(true);
  protected readonly duracionTexto = duracionTexto;
  protected readonly diasTexto = diasTexto;

  async ngOnInit(): Promise<void> {
    const id = this.ruta.snapshot.paramMap.get('id') ?? '';
    try {
      const s = await this.servicios.obtener(id);
      if (s && s.activo) {
        this.servicio.set(s);
        const activas = await this.recursos.listar(true);
        this.plazas.set(activas.filter((r) => r.serviciosIds.includes(s.id)));
      }
    } catch (e) {
      this.avisos.error(mensajeError(e));
    } finally {
      this.cargando.set(false);
    }
  }
}