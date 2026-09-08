import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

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

  constructor(private router: Router) {}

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

    if (!this.nombre) {
      this.errorNombre = 'El nombre es obligatorio';
      valido = false;
    }

    if (!this.apellido) {
      this.errorApellido = 'El apellido es obligatorio';
      valido = false;
    }

    if (!this.correo) {
      this.errorCorreo = 'El correo es obligatorio';
      valido = false;
    }

    if (!this.telefono) {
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

    if (valido) {
      this.router.navigate(['/login']);
    }
  }
}