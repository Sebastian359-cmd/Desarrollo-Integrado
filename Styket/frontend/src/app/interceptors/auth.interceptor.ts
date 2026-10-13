
import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const esLogin = req.url.endsWith('/api/usuarios/login');

  const esRegistro =
    req.url.endsWith('/api/usuarios') && req.method === 'POST';

  // El login y el registro no necesitan un token previo.
  if (esLogin || esRegistro) {
    return next(req);
  }

  // Las demás peticiones deben incluir el token si existe.
  const token = localStorage.getItem('token');

  if (token) {
    const requestConToken = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });

    return next(requestConToken);
  }

  return next(req);
};
