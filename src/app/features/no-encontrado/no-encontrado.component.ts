import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-no-encontrado',
  imports: [RouterLink],
  template: `
    <section class="contenedor seccion vacio">
      <h1>Página no encontrada</h1>
      <p>La dirección que buscas no existe.</p>
      <a routerLink="/" class="btn btn-primario">Volver al inicio</a>
    </section>
  `,
})
export class NoEncontradoComponent {}