import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

interface UsuarioLogin {
  id: number;
  nombre: string;
  apellido: string;
  correo: string;
  rol: string;
}

interface RespuestaLogin {
  token: string;
  tipo: string;
  expiraEnSegundos: number;
  usuario: UsuarioLogin;
}

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterLink, FormsModule],
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  private router = inject(Router);
  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:8080/api/usuarios';

  correo: string = '';
  contrasena: string = '';

  errorCorreo: string = '';
  errorContrasena: string = '';
  errorGeneral: string = '';

  pestanaActiva: string = 'login';
  hoveredPestana: string = '';

  ingresando: boolean = false;

  ingresar(): void {
    this.errorCorreo = '';
    this.errorContrasena = '';
    this.errorGeneral = '';

    if (!this.correo.trim()) {
      this.errorCorreo = 'El correo es obligatorio';
    }

    if (!this.contrasena) {
      this.errorContrasena = 'La contraseña es obligatoria';
    }

    if (this.errorCorreo || this.errorContrasena) {
      return;
    }

    if (this.ingresando) {
      return;
    }

    this.ingresando = true;

    this.http
      .post<RespuestaLogin>(`${this.apiUrl}/login`, {
        correo: this.correo.trim(),
        password: this.contrasena,
      })
      .subscribe({
        next: (respuesta) => {
          const usuario = respuesta.usuario;

          // Guardar el token JWT para las peticiones protegidas
          localStorage.setItem('token', respuesta.token);

          // Guardar los datos públicos del usuario
          localStorage.setItem('usuario', JSON.stringify(usuario));

          this.ingresando = false;

          // Redirigir según el rol recibido del backend
          if (usuario.rol?.trim().toUpperCase() === 'ADMIN') {
            this.router.navigate(['/admin']);
          } else {
            this.router.navigate(['/home']);
          }
        },

        error: (error) => {
          this.ingresando = false;

          if (error.status === 401 || error.status === 404) {
            this.errorGeneral = 'Correo o contraseña incorrectos';
          } else {
            this.errorGeneral = 'No se pudo conectar con el servidor. Inténtalo nuevamente.';
          }

          console.error('Error al iniciar sesión:', error);
        },
      });
  }
}
