import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Recurso } from '../../../core/models/recurso.model';
import { Servicio } from '../../../core/models/servicio.model';
import { NotificacionService } from '../../../core/services/notificacion.service';
import { RecursosService } from '../../../core/services/recursos.service';
import { ServiciosService } from '../../../core/services/servicios.service';
import { mensajeError } from '../../../core/utils/errores.util';
import { DIAS_SEMANA, diasTexto } from '../../../core/utils/fecha.util';
import { mostrarError } from '../../../core/utils/formularios.util';

@Component({
  selector: 'app-admin-plazas',
  imports: [ReactiveFormsModule],
  templateUrl: './admin-plazas.component.html',
})
export class AdminPlazasComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly recursosSrv = inject(RecursosService);
  private readonly serviciosSrv = inject(ServiciosService);
  private readonly avisos = inject(NotificacionService);

  protected readonly lista = signal<Recurso[]>([]);
  protected readonly servicios = signal<Servicio[]>([]);
  protected readonly cargando = signal(true);
  protected readonly guardando = signal(false);
  protected readonly editandoId = signal<string | null>(null);
  protected readonly errorGeneral = signal('');
  protected readonly diasElegidos = signal<number[]>([1, 2, 3, 4, 5, 6]);
  protected readonly serviciosElegidos = signal<string[]>([]);

  protected readonly mostrarError = mostrarError;
  protected readonly diasTexto = diasTexto;
  // Se muestran de lunes a domingo (el 0 del arreglo es el domingo).
  protected readonly opcionesDias = [1, 2, 3, 4, 5, 6, 0].map((n) => ({ n, nombre: DIAS_SEMANA[n] }));

  protected readonly form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(2)]],
    zona: ['', [Validators.required]],
    descripcion: [''],
    horaApertura: ['08:00', [Validators.required]],
    horaCierre: ['18:00', [Validators.required]],
    activo: [true],
  });

  async ngOnInit(): Promise<void> {
    await this.cargar();
  }

  private async cargar(): Promise<void> {
    try {
      const [plazas, servicios] = await Promise.all([this.recursosSrv.listar(), this.serviciosSrv.listar()]);
      this.lista.set(plazas);
      this.servicios.set(servicios);
    } catch (e) {
      this.avisos.error(mensajeError(e));
    } finally {
      this.cargando.set(false);
    }
  }

  protected nombresServicios(ids: string[]): string {
    return this.servicios()
      .filter((s) => ids.includes(s.id))
      .map((s) => s.nombre)
      .join(', ');
  }

  protected alternarDia(n: number): void {
    this.diasElegidos.update((l) => (l.includes(n) ? l.filter((x) => x !== n) : [...l, n]));
  }

  protected alternarServicio(id: string): void {
    this.serviciosElegidos.update((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));
  }

  protected editar(r: Recurso): void {
    this.editandoId.set(r.id);
    this.errorGeneral.set('');
    this.diasElegidos.set([...r.diasAtencion]);
    this.serviciosElegidos.set([...r.serviciosIds]);
    this.form.setValue({
      nombre: r.nombre,
      zona: r.zona,
      descripcion: r.descripcion,
      horaApertura: r.horaApertura,
      horaCierre: r.horaCierre,
      activo: r.activo,
    });
  }

  protected cancelarEdicion(): void {
    this.editandoId.set(null);
    this.errorGeneral.set('');
    this.diasElegidos.set([1, 2, 3, 4, 5, 6]);
    this.serviciosElegidos.set([]);
    this.form.reset({ nombre: '', zona: '', descripcion: '', horaApertura: '08:00', horaCierre: '18:00', activo: true });
  }

  protected async guardar(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.guardando.set(true);
    this.errorGeneral.set('');
    try {
      const datos = {
        ...this.form.getRawValue(),
        diasAtencion: [...this.diasElegidos()].sort((a, b) => a - b),
        serviciosIds: this.serviciosElegidos(),
      };
      const id = this.editandoId();
      if (id) await this.recursosSrv.actualizar(id, datos);
      else await this.recursosSrv.crear(datos);
      this.avisos.exito(id ? 'Plaza actualizada.' : 'Plaza creada.');
      this.cancelarEdicion();
      await this.cargar();
    } catch (e) {
      this.errorGeneral.set(mensajeError(e));
    } finally {
      this.guardando.set(false);
    }
  }

  // No se elimina: se activa o desactiva. Si tiene reservas futuras confirmadas, el servicio lo rechaza.
  protected async alternarActivo(r: Recurso): Promise<void> {
    try {
      const { id, ...datos } = r;
      await this.recursosSrv.actualizar(id, { ...datos, activo: !r.activo });
      this.avisos.exito(r.activo ? 'Plaza desactivada.' : 'Plaza activada.');
      await this.cargar();
    } catch (e) {
      this.avisos.error(mensajeError(e));
    }
  }
}