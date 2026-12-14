import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth/auth.guards';
import { AuthLayout } from './layout/auth-layout/auth-layout';
import { Shell } from './layout/shell/shell';

export const routes: Routes = [
  // Public area: login / register.
  {
    path: 'auth',
    component: AuthLayout,
    canActivate: [guestGuard],
    loadChildren: () => import('./features/auth/auth.routes'),
  },
  { path: 'login', redirectTo: 'auth/login' },
  { path: 'register', redirectTo: 'auth/register' },

  // Authenticated area: everything inside the shell.
  {
    path: '',
    component: Shell,
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        title: 'Dashboard · Student Portal',
        data: { breadcrumb: 'Dashboard' },
        loadComponent: () => import('./features/dashboard/dashboard'),
      },
      {
        path: 'students',
        data: { breadcrumb: 'Students' },
        loadChildren: () => import('./features/students/students.routes'),
      },
      {
        path: 'courses',
        data: { breadcrumb: 'Courses' },
        loadChildren: () => import('./features/courses/courses.routes'),
      },
      {
        path: '**',
        title: 'Not found · Student Portal',
        loadComponent: () => import('./features/not-found/not-found'),
      },
    ],
  },
];
