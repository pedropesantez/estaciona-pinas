import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Servicio } from '../../../core/models/servicio.model';
import { DatosDemoService } from '../../../core/services/datos-demo.service';
import { NotificacionService } from '../../../core/services/notificacion.service';
import { ServiciosService } from '../../../core/services/servicios.service';
import { mensajeError } from '../../../core/utils/errores.util';
import { duracionTexto } from '../../../core/utils/fecha.util';
import { mostrarError } from '../../../core/utils/formularios.util';

@Component({
  selector: 'app-admin-servicios',
  imports: [ReactiveFormsModule, CurrencyPipe],
  templateUrl: './admin-servicios.component.html',
})
export class AdminServiciosComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly serviciosSrv = inject(ServiciosService);
  private readonly demo = inject(DatosDemoService);
  private readonly avisos = inject(NotificacionService);

  protected readonly lista = signal<Servicio[]>([]);
  protected readonly cargando = signal(true);
  protected readonly guardando = signal(false);
  protected readonly editandoId = signal<string | null>(null);
  protected readonly mostrarError = mostrarError;
  protected readonly duracionTexto = duracionTexto;

  protected readonly form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    descripcion: ['', [Validators.required, Validators.maxLength(200)]],
    duracionMin: [60, [Validators.required, Validators.min(15), Validators.max(720)]],
    precio: [1, [Validators.required, Validators.min(0)]],
    activo: [true],
  });

  async ngOnInit(): Promise<void> {
    await this.cargar();
  }

  private async cargar(): Promise<void> {
    try {
      this.lista.set(await this.serviciosSrv.listar());
    } catch (e) {
      this.avisos.error(mensajeError(e));
    } finally {
      this.cargando.set(false);
    }
  }

  protected editar(s: Servicio): void {
    this.editandoId.set(s.id);
    this.form.setValue({
      nombre: s.nombre,
      descripcion: s.descripcion,
      duracionMin: s.duracionMin,
      precio: s.precio,
      activo: s.activo,
    });
  }

  protected cancelarEdicion(): void {
    this.editandoId.set(null);
    this.form.reset({ nombre: '', descripcion: '', duracionMin: 60, precio: 1, activo: true });
  }

  protected async guardar(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.guardando.set(true);
    try {
      const datos = this.form.getRawValue();
      const id = this.editandoId();
      if (id) await this.serviciosSrv.actualizar(id, datos);
      else await this.serviciosSrv.crear(datos);
      this.avisos.exito(id ? 'Servicio actualizado.' : 'Servicio creado.');
      this.cancelarEdicion();
      await this.cargar();
    } catch (e) {
      this.avisos.error(mensajeError(e));
    } finally {
      this.guardando.set(false);
    }
  }

  // No se elimina: se activa o desactiva para conservar el historial de reservas.
  protected async alternarActivo(s: Servicio): Promise<void> {
    try {
      await this.serviciosSrv.actualizar(s.id, { activo: !s.activo });
      this.avisos.exito(s.activo ? 'Servicio desactivado.' : 'Servicio activado.');
      await this.cargar();
    } catch (e) {
      this.avisos.error(mensajeError(e));
    }
  }

  protected async cargarDemo(): Promise<void> {
    this.guardando.set(true);
    try {
      await this.demo.cargar();
      this.avisos.exito('Datos de demostración cargados (servicios y plazas).');
      await this.cargar();
    } catch (e) {
      this.avisos.error(mensajeError(e));
    } finally {
      this.guardando.set(false);
    }
  }
}