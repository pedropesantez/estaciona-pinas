import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/** Exige sesión iniciada. Si no la hay, redirige al ingreso y recuerda a dónde quería ir. */
export const sesionGuard: CanActivateFn = async (_ruta, estado) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const usuario = await auth.esperarSesion();
  return usuario ? true : router.createUrlTree(['/ingresar'], { queryParams: { returnUrl: estado.url } });
};

/** Exige rol administrador. */
export const adminGuard: CanActivateFn = async (_ruta, estado) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const usuario = await auth.esperarSesion();
  if (!usuario) return router.createUrlTree(['/ingresar'], { queryParams: { returnUrl: estado.url } });
  return usuario.rol === 'administrador' ? true : router.createUrlTree(['/']);
};

/** Para las pantallas de ingreso y registro: si ya hay sesión, no tiene sentido mostrarlas. */
export const invitadoGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const usuario = await auth.esperarSesion();
  if (!usuario) return true;
  return router.createUrlTree([usuario.rol === 'administrador' ? '/admin' : '/mis-reservas']);
};