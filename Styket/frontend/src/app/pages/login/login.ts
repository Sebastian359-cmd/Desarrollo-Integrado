import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  imports: [RouterLink, FormsModule],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  correo: string = '';
  contrasena: string = '';
  errorCorreo: string = '';
  errorContrasena: string = '';
  errorGeneral: string = '';
  pestanaActiva: string = 'login';
  hoveredPestana: string = '';

  usuarioPrueba = {
    correo: 'mangel@gmail.com',
    contrasena: '12345'
  };

  usuarioAdmin = {
    correo: 'admin@Styket.com',
    contrasena: 'admin123'
  };

  constructor(private router: Router) {}

  ingresar() {
    this.errorCorreo = '';
    this.errorContrasena = '';
    this.errorGeneral = '';

    let valido = true;

    if (!this.correo) {
      this.errorCorreo = 'El correo es obligatorio';
      valido = false;
    }

    if (!this.contrasena) {
      this.errorContrasena = 'La contraseña es obligatoria';
      valido = false;
    }

    if (!valido) return;

    if (this.correo === this.usuarioPrueba.correo &&
        this.contrasena === this.usuarioPrueba.contrasena) {
      this.router.navigate(['/home']);
    } else if (this.correo === this.usuarioAdmin.correo &&
               this.contrasena === this.usuarioAdmin.contrasena) {
      this.router.navigate(['/admin']);
    } else {
      this.errorGeneral = 'Correo o contraseña incorrectos';
    }
  }
}