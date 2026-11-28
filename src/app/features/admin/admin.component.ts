import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-admin',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <section class="contenedor seccion">
      <h1>Administración</h1>
      <nav class="subnav" aria-label="Secciones de administración">
        <a routerLink="reservas" routerLinkActive="activo">Reservas</a>
        <a routerLink="servicios" routerLinkActive="activo">Servicios y tarifas</a>
        <a routerLink="plazas" routerLinkActive="activo">Plazas y disponibilidad</a>
      </nav>
      <router-outlet />
    </section>
  `,
})
export class AdminComponent {}