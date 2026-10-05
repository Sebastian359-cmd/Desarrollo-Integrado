import { Component } from '@angular/core';
import {
  Router,
  RouterLink,
  RouterLinkActive
} from '@angular/router';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  styleUrl: './navbar.css',
  templateUrl: './navbar.html',
})
export class Navbar {
  usuario = JSON.parse(localStorage.getItem('usuario') || 'null');
  mostrarDropdown = false;

  constructor(private router: Router) {}

  get estaLogueado() {
    return this.usuario !== null;
  }

  cerrarSesion() {
    localStorage.removeItem('usuario');
    this.usuario = null;
    this.mostrarDropdown = false;
    this.router.navigate(['/']);
  }
}
