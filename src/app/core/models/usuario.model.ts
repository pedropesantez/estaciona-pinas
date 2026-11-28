// Roles de la aplicación. El "visitante" no tiene sesión, por eso no aparece aquí.
export type Rol = 'cliente' | 'administrador';

export interface Usuario {
  uid: string;
  nombre: string;
  email: string;
  telefono: string;
  rol: Rol;
}