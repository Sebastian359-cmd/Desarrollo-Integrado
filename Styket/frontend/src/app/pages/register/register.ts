import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  imports: [FormsModule],
  selector: 'app-register',
  styleUrl: './register.css',
  templateUrl: './register.html',
})
export class Register {
  nombre: string = '';
  apellido: string = '';
  correo: string = '';
  telefono: string = '';
  contrasena: string = '';
  confirmarContrasena: string = '';

  hoveredPestana: string = '';
  pestanaActiva: string = 'register';

  errorNombre: string = '';
  errorApellido: string = '';
  errorCorreo: string = '';
  errorTelefono: string = '';
  errorContrasena: string = '';
  errorConfirmar: string = '';
  errorGeneral: string = '';

  registrando: boolean = false;

  private apiUrl = 'https://styket-backend.onrender.com/api/usuarios';

  constructor(
    private router: Router,
    private http: HttpClient
  ) {}

  irALogin() {
    this.router.navigate(['/login']);
  }

  registrar() {
    this.errorNombre = '';
    this.errorApellido = '';
    this.errorCorreo = '';
    this.errorTelefono = '';
    this.errorContrasena = '';
    this.errorConfirmar = '';
    this.errorGeneral = '';

    let valido = true;

    if (!this.nombre.trim()) {
      this.errorNombre = 'El nombre es obligatorio';
      valido = false;
    }

    if (!this.apellido.trim()) {
      this.errorApellido = 'El apellido es obligatorio';
      valido = false;
    }

    if (!this.correo.trim()) {
      this.errorCorreo = 'El correo es obligatorio';
      valido = false;
    }

    if (!this.telefono.trim()) {
      this.errorTelefono = 'El teléfono es obligatorio';
      valido = false;
    }

    if (!this.contrasena) {
      this.errorContrasena = 'La contraseña es obligatoria';
      valido = false;
    } else if (this.contrasena.length < 8) {
      this.errorContrasena = 'Mínimo 8 caracteres';
      valido = false;
    }

    if (!this.confirmarContrasena) {
      this.errorConfirmar = 'Confirma tu contraseña';
      valido = false;
    } else if (this.contrasena !== this.confirmarContrasena) {
      this.errorConfirmar = 'Las contraseñas no coinciden';
      valido = false;
    }

    if (!valido) {
      return;
    }

    const nuevoUsuario = {
      nombre: this.nombre.trim(),
      apellido: this.apellido.trim(),
      correo: this.correo.trim().toLowerCase(),
      telefono: this.telefono.trim(),
      password: this.contrasena,
      rol: 'cliente'
    };

    this.registrando = true;

    this.http.post(this.apiUrl, nuevoUsuario).subscribe({
      next: () => {
        alert('¡Cuenta creada correctamente! Ahora puedes iniciar sesión.');
        this.router.navigate(['/login']);
      },
      error: (error) => {
        console.error('Error al registrar usuario:', error);

        if (error.status === 0) {
          this.errorGeneral =
            'No se pudo conectar con el servidor. Verifica que Spring Boot esté ejecutándose.';
        } else if (error.status === 400 || error.status === 409) {
          this.errorGeneral =
            'No se pudo registrar. Verifica los datos o si el correo ya está registrado.';
        } else {
          this.errorGeneral =
            'Ocurrió un error al crear la cuenta. Revisa la consola del backend.';
        }

        this.registrando = false;
      },
      complete: () => {
        this.registrando = false;
      }
    });
  }
}
