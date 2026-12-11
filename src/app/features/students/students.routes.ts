import { Routes } from '@angular/router';

export default [
  {
    path: '',
    title: 'Students · Student Portal',
    loadComponent: () => import('./pages/student-list/student-list'),
  },
  {
    path: 'new',
    title: 'New student · Student Portal',
    data: { breadcrumb: 'Students / New' },
    loadComponent: () => import('./pages/student-form/student-form'),
  },
  {
    path: ':id',
    title: 'Student · Student Portal',
    data: { breadcrumb: 'Students / Details' },
    loadComponent: () => import('./pages/student-detail/student-detail'),
  },
  {
    path: ':id/edit',
    title: 'Edit student · Student Portal',
    data: { breadcrumb: 'Students / Edit' },
    loadComponent: () => import('./pages/student-form/student-form'),
  },
] satisfies Routes;
