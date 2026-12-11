import { Routes } from '@angular/router';

export default [
  {
    path: '',
    title: 'Courses · Student Portal',
    loadComponent: () => import('./pages/course-list/course-list'),
  },
  {
    path: 'new',
    title: 'New course · Student Portal',
    data: { breadcrumb: 'Courses / New' },
    loadComponent: () => import('./pages/course-form/course-form'),
  },
  {
    path: ':id',
    title: 'Course · Student Portal',
    data: { breadcrumb: 'Courses / Details' },
    loadComponent: () => import('./pages/course-detail/course-detail'),
  },
] satisfies Routes;
