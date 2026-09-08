import { Routes } from '@angular/router';
import { Login } from './pages/login/login';
import { Home } from './pages/home/home';
import { Register } from './pages/register/register';
import { Admin } from './pages/admin/admin';
import { Layout } from './shared/layout/layout';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: 'admin', component: Admin },
  {
    path: '',
    component: Layout,
    children: [
      { path: 'home', component: Home },
    ]
  },
  { path: '**', redirectTo: 'login' }
];