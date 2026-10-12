
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

interface UsuarioGuard {
  id: number;
  nombre: string;
  apellido: string;
  correo: string;
  rol: string;
}

export const authGuard: CanActivateFn = () => {
  const router = inject(Router);

  const token = localStorage.getItem('token');
  const usuarioGuardado = localStorage.getItem('usuario');

  if (!token || !usuarioGuardado) {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');

    return router.createUrlTree(['/login']);
  }

  try {
    const usuario: UsuarioGuard = JSON.parse(usuarioGuardado);

    if (usuario.rol?.trim().toUpperCase() === 'ADMIN') {
      return true;
    }

    return router.createUrlTree(['/home']);
  } catch {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');

    return router.createUrlTree(['/login']);
  }
};
