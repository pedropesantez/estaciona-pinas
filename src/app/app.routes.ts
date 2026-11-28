import { Routes } from '@angular/router';
import { adminGuard, invitadoGuard, sesionGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Inicio · EstacionaPiñas',
    loadComponent: () => import('./features/inicio/inicio.component').then((m) => m.InicioComponent),
  },
  {
    path: 'tarifas',
    title: 'Tarifas · EstacionaPiñas',
    loadComponent: () => import('./features/catalogo/catalogo.component').then((m) => m.CatalogoComponent),
  },
  {
    path: 'tarifas/:id',
    title: 'Detalle de tarifa · EstacionaPiñas',
    loadComponent: () =>
      import('./features/servicio-detalle/servicio-detalle.component').then((m) => m.ServicioDetalleComponent),
  },
  {
    path: 'reservar/:id',
    title: 'Reservar · EstacionaPiñas',
    loadComponent: () => import('./features/reservar/reservar.component').then((m) => m.ReservarComponent),
  },
  {
    path: 'ingresar',
    canActivate: [invitadoGuard],
    title: 'Ingresar · EstacionaPiñas',
    loadComponent: () => import('./features/auth/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'registro',
    canActivate: [invitadoGuard],
    title: 'Crear cuenta · EstacionaPiñas',
    loadComponent: () => import('./features/auth/registro/registro.component').then((m) => m.RegistroComponent),
  },
  {
    path: 'mis-reservas',
    canActivate: [sesionGuard],
    title: 'Mis reservas · EstacionaPiñas',
    loadComponent: () => import('./features/mis-reservas/mis-reservas.component').then((m) => m.MisReservasComponent),
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    title: 'Administración · EstacionaPiñas',
    loadComponent: () => import('./features/admin/admin.component').then((m) => m.AdminComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'reservas' },
      {
        path: 'reservas',
        loadComponent: () =>
          import('./features/admin/admin-reservas/admin-reservas.component').then((m) => m.AdminReservasComponent),
      },
      {
        path: 'servicios',
        loadComponent: () =>
          import('./features/admin/admin-servicios/admin-servicios.component').then((m) => m.AdminServiciosComponent),
      },
      {
        path: 'plazas',
        loadComponent: () =>
          import('./features/admin/admin-plazas/admin-plazas.component').then((m) => m.AdminPlazasComponent),
      },
    ],
  },
  {
    path: '**',
    title: 'Página no encontrada · EstacionaPiñas',
    loadComponent: () =>
      import('./features/no-encontrado/no-encontrado.component').then((m) => m.NoEncontradoComponent),
  },
];