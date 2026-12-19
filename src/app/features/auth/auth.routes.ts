import { Routes } from '@angular/router';
import { LoginPage } from './login/login-page';
import { RegisterPage } from './register/register-page';

/** Rotas públicas de autenticação, dentro do AuthLayout. */
export const AUTH_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: 'login', title: 'Entrar', component: LoginPage },
  { path: 'register', title: 'Criar conta', component: RegisterPage },
];
