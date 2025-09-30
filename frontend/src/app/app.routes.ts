import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';
import { roleGuard } from './core/auth/role.guard';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent) },
  { path: 'login', loadComponent: () => import('./pages/auth/login.component').then(m => m.LoginComponent) },
  { path: 'register', loadComponent: () => import('./pages/auth/register.component').then(m => m.RegisterComponent) },
  { path: 'policies/:id', loadComponent: () => import('./pages/policies/policy-detail.component').then(m => m.PolicyDetailComponent) },
  { path: 'dashboard', canActivate: [authGuard], loadComponent: () => import('./pages/dashboard/customer-dashboard.component').then(m => m.CustomerDashboardComponent) },
  { path: 'agent', canActivate: [roleGuard(['agent', 'admin'])], loadComponent: () => import('./pages/dashboard/agent-dashboard.component').then(m => m.AgentDashboardComponent) },
  { path: 'admin', canActivate: [roleGuard(['admin'])], loadComponent: () => import('./pages/dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent) },
  { path: '**', redirectTo: '' },
];
