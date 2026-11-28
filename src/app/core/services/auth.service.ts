import { Injectable, computed } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Observable, filter, firstValueFrom, shareReplay } from 'rxjs';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, fbAuth } from '../firebase/firebase';
import { Usuario } from '../models/usuario.model';

export interface DatosRegistro {
  nombre: string;
  telefono: string;
  email: string;
  password: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  // Emite null si no hay sesión, o el usuario con su rol (leído de Firestore: usuarios/{uid}).
  private readonly estado$ = new Observable<Usuario | null>((suscriptor) => {
    let cerrarPerfil: (() => void) | null = null;

    const cerrarAuth = onAuthStateChanged(fbAuth, (user) => {
      cerrarPerfil?.();
      cerrarPerfil = null;
      if (!user) {
        suscriptor.next(null);
        return;
      }
      const base: Usuario = { uid: user.uid, nombre: user.displayName ?? '', email: user.email ?? '', telefono: '', rol: 'cliente' };
      cerrarPerfil = onSnapshot(
        doc(db, 'usuarios', user.uid),
        (snap) => {
          const d = snap.data();
          suscriptor.next({
            ...base,
            nombre: d?.['nombre'] ?? base.nombre,
            telefono: d?.['telefono'] ?? '',
            // Cualquier perfil sin rol "administrador" se trata como cliente.
            rol: d?.['rol'] === 'administrador' ? 'administrador' : 'cliente',
          });
        },
        () => suscriptor.next(base),
      );
    });

    return () => {
      cerrarPerfil?.();
      cerrarAuth();
    };
  }).pipe(shareReplay({ bufferSize: 1, refCount: false }));

  /** undefined = aún se está comprobando la sesión; null = visitante; Usuario = sesión iniciada. */
  readonly usuario = toSignal(this.estado$, { initialValue: undefined });
  readonly iniciado = computed(() => this.usuario() !== undefined);
  readonly autenticado = computed(() => !!this.usuario());
  readonly esAdmin = computed(() => this.usuario()?.rol === 'administrador');
  readonly esCliente = computed(() => this.usuario()?.rol === 'cliente');

  /** Espera a que Firebase termine de comprobar la sesión (la usan los guards). */
  esperarSesion(): Promise<Usuario | null> {
    return firstValueFrom(this.estado$);
  }

  /** Espera hasta que exista un usuario con sesión iniciada (se usa justo después de ingresar o registrarse). */
  esperarUsuario(): Promise<Usuario> {
    return firstValueFrom(this.estado$.pipe(filter((u): u is Usuario => u !== null)));
  }

  async registrar(datos: DatosRegistro): Promise<void> {
    const cred = await createUserWithEmailAndPassword(fbAuth, datos.email, datos.password);
    await updateProfile(cred.user, { displayName: datos.nombre });
    // Toda cuenta nueva es cliente. El rol administrador se asigna de forma controlada desde la consola de Firebase.
    await setDoc(doc(db, 'usuarios', cred.user.uid), {
      nombre: datos.nombre,
      email: datos.email,
      telefono: datos.telefono,
      rol: 'cliente',
      creadoEn: serverTimestamp(),
    });
  }

  async iniciarSesion(email: string, password: string): Promise<void> {
    await signInWithEmailAndPassword(fbAuth, email, password);
  }

  async cerrarSesion(): Promise<void> {
    await signOut(fbAuth);
  }
}