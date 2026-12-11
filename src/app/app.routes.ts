import { Routes } from '@angular/router';
import { Shell } from './layout/shell/shell';

export const routes: Routes = [
  {
    path: '',
    component: Shell,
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
