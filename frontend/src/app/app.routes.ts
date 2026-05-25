import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { redirectIfAuthenticatedGuard } from './core/guards/redirect-if-authenticated.guard';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [redirectIfAuthenticatedGuard],
    loadComponent: () => import('./features/auth/login/login').then((m) => m.LoginComponent),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./layout/app-layout/app-layout').then((m) => m.AppLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/pages/dashboard/dashboard.component').then(
            (m) => m.DashboardComponent,
          ),
      },
      {
        path: 'companies',
        loadComponent: () =>
          import('./features/company/company-list/company-list').then(
            (m) => m.CompanyListComponent,
          ),
      },
      {
        path: 'users',
        loadComponent: () =>
          import('./features/user/user-list/user-list').then((m) => m.UserListComponent),
      },
      {
        path: 'machines',
        loadComponent: () =>
          import('./features/machine/machine-list/machine-list').then(
            (m) => m.MachineListComponent,
          ),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
