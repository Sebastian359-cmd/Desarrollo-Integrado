
import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const ruta = req.url.split('?')[0];

  const esLogin = ruta.endsWith('/api/usuarios/login');

  const esRegistro =
    ruta.endsWith('/api/usuarios') && req.method === 'POST';

  const esConsultaPublicaEventos =
    req.method === 'GET' &&
    (ruta.endsWith('/api/eventos') ||
      ruta.includes('/api/eventos/'));

  // Estas peticiones públicas no necesitan enviar un token.
  if (esLogin || esRegistro || esConsultaPublicaEventos) {
    return next(req);
  }

  // Las demás peticiones envían el token si existe.
  const token = localStorage.getItem('token');

  if (token) {
    return next(
      req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      })
    );
  }

  return next(req);
};
