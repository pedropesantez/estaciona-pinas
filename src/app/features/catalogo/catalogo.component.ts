import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Servicio } from '../../core/models/servicio.model';
import { NotificacionService } from '../../core/services/notificacion.service';
import { ServiciosService } from '../../core/services/servicios.service';
import { mensajeError } from '../../core/utils/errores.util';
import { duracionTexto } from '../../core/utils/fecha.util';

@Component({
  selector: 'app-catalogo',
  imports: [RouterLink, CurrencyPipe],
  templateUrl: './catalogo.component.html',
})
export class CatalogoComponent implements OnInit {
  private readonly servicios = inject(ServiciosService);
  private readonly avisos = inject(NotificacionService);

  protected readonly lista = signal<Servicio[]>([]);
  protected readonly cargando = signal(true);
  protected readonly busqueda = signal('');
  protected readonly duracionTexto = duracionTexto;

  protected readonly filtrada = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();
    return this.lista().filter(
      (s) => !texto || s.nombre.toLowerCase().includes(texto) || s.descripcion.toLowerCase().includes(texto),
    );
  });

  async ngOnInit(): Promise<void> {
    try {
      this.lista.set(await this.servicios.listar(true));
    } catch (e) {
      this.avisos.error(mensajeError(e));
    } finally {
      this.cargando.set(false);
    }
  }
}