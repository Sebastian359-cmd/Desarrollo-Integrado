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
    nombre: 'Mangel',
    correo: 'mangel@gmail.com',
    contrasena: '12345',
    rol: 'cliente'
  };

  usuarioAdmin = {
    nombre: 'Admin',
    correo: 'admin@Styket.com',
    contrasena: 'admin123',
    rol: 'admin'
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
      localStorage.setItem('usuario', JSON.stringify(this.usuarioPrueba));
      this.router.navigate(['/home']);
    } else if (this.correo === this.usuarioAdmin.correo &&
               this.contrasena === this.usuarioAdmin.contrasena) {
      localStorage.setItem('usuario', JSON.stringify(this.usuarioAdmin));
      this.router.navigate(['/admin']);
    } else {
      this.errorGeneral = 'Correo o contraseña incorrectos';
    }
  }
}