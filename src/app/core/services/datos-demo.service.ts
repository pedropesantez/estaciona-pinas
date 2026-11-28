import { Injectable, inject } from '@angular/core';
import { RecursoForm } from '../models/recurso.model';
import { ServicioForm } from '../models/servicio.model';
import { RecursosService } from './recursos.service';
import { ServiciosService } from './servicios.service';

/** Carga datos ficticios para poder probar y demostrar el flujo (solo el administrador puede escribir). */
@Injectable({ providedIn: 'root' })
export class DatosDemoService {
  private readonly servicios = inject(ServiciosService);
  private readonly recursos = inject(RecursosService);

  async cargar(): Promise<void> {
    const tarifas: ServicioForm[] = [
      { nombre: 'Estacionamiento 30 minutos', descripcion: 'Parada corta para trámites y compras rápidas.', duracionMin: 30, precio: 0.5, activo: true },
      { nombre: 'Estacionamiento 1 hora', descripcion: 'Ideal para gestiones y reuniones breves.', duracionMin: 60, precio: 1, activo: true },
      { nombre: 'Estacionamiento 2 horas', descripcion: 'Tiempo cómodo para compras o consultas.', duracionMin: 120, precio: 1.75, activo: true },
      { nombre: 'Media jornada (4 horas)', descripcion: 'Para quienes necesitan la plaza toda la mañana o tarde.', duracionMin: 240, precio: 3, activo: true },
    ];
    const ids: string[] = [];
    for (const t of tarifas) ids.push(await this.servicios.crear(t));

    const plazas: RecursoForm[] = [
      { nombre: 'Plaza C-01', zona: 'Zona Centro', descripcion: 'Plaza cercana al parque central.', horaApertura: '08:00', horaCierre: '18:00', diasAtencion: [1, 2, 3, 4, 5, 6], serviciosIds: ids, activo: true },
      { nombre: 'Plaza C-02', zona: 'Zona Centro', descripcion: 'Plaza contigua a la C-01.', horaApertura: '08:00', horaCierre: '18:00', diasAtencion: [1, 2, 3, 4, 5, 6], serviciosIds: ids, activo: true },
      { nombre: 'Plaza M-01', zona: 'Zona Mercado', descripcion: 'Plaza para compras en el mercado.', horaApertura: '07:00', horaCierre: '17:00', diasAtencion: [0, 1, 2, 3, 4, 5, 6], serviciosIds: ids.slice(0, 3), activo: true },
    ];
    for (const p of plazas) await this.recursos.crear(p);
  }
}