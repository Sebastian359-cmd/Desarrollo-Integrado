
import { Routes } from '@angular/router';
import { Login } from './pages/login/login';
import { Home } from './pages/home/home';
import { Register } from './pages/register/register';
import { Admin } from './pages/admin/admin';
import { Events } from './pages/events/events';
import { Productos } from './pages/productos/productos';
import { MisCompras } from './pages/mis-compras/mis-compras';
import { Layout } from './shared/layout/layout';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    component: Layout,
    children: [
      { path: '', component: Home, pathMatch: 'full' },
      { path: 'eventos', component: Events },
      { path: 'productos', component: Productos },
      { path: 'mis-compras', component: MisCompras },
    ],
  },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  {
    path: 'admin',
    component: Admin,
    canActivate: [authGuard],
  },
  { path: '**', redirectTo: '' },
];
