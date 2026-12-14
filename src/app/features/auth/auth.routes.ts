import { Routes } from '@angular/router';

export default [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  {
    path: 'login',
    title: 'Sign in · Student Portal',
    loadComponent: () => import('./pages/login/login'),
  },
  {
    path: 'register',
    title: 'Create account · Student Portal',
    loadComponent: () => import('./pages/register/register'),
  },
] satisfies Routes;
