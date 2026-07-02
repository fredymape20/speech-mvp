/**
 * Angular Dependency Injection tokens for configuration
 */

import { InjectionToken } from '@angular/core';

export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  providedIn: 'root',
  factory: () => 'http://localhost:5000/api',
});

export const DEFAULT_LANGUAGE = new InjectionToken<string>('DEFAULT_LANGUAGE', {
  providedIn: 'root',
  factory: () => 'es-CO',
});

export const AUTO_RESTART_ENABLED = new InjectionToken<boolean>('AUTO_RESTART_ENABLED', {
  providedIn: 'root',
  factory: () => true,
});

export const MAX_AUTO_RESTART_ATTEMPTS = new InjectionToken<number>('MAX_AUTO_RESTART_ATTEMPTS', {
  providedIn: 'root',
  factory: () => 5,
});

export const PARTIAL_TRANSCRIPT_DEBOUNCE_MS = new InjectionToken<number>(
  'PARTIAL_TRANSCRIPT_DEBOUNCE_MS',
  {
    providedIn: 'root',
    factory: () => 3000,
  }
);
