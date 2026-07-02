/**
 * Application Routes
 * All feature routes are lazy-loaded
 */

import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/assistant',
    pathMatch: 'full',
  },
  {
    path: 'assistant',
    loadComponent: () =>
      import('./features/assistant/pages/assistant.page').then(m => m.AssistantPage),
  },
  {
    path: 'history',
    loadComponent: () =>
      import('./features/history/pages/history.page').then(m => m.HistoryPage),
  },
  {
    path: 'sessions/:id',
    loadComponent: () =>
      import('./features/session-detail/pages/session-detail.page').then(
        m => m.SessionDetailPage
      ),
  },
  {
    path: 'settings',
    loadComponent: () =>
      import('./features/settings/pages/settings.page').then(m => m.SettingsPage),
  },
  {
    path: '**',
    redirectTo: '/assistant',
  },
];
