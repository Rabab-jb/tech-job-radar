import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', title: 'Mercado · Tech Job Radar', loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.DashboardComponent) },
  { path: 'ofertas', title: 'Ofertas · Tech Job Radar', loadComponent: () => import('./pages/postings/postings').then((m) => m.PostingsComponent) },
  { path: 'perfil', title: 'Mi perfil · Tech Job Radar', loadComponent: () => import('./pages/match/match').then((m) => m.MatchComponent) },
  { path: '**', redirectTo: '' },
];
