/**
 * Application Configuration
 * Provides core services, stores, and HTTP client setup
 */

import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { routes } from './app.routes';
import { TranscriptionStore } from './core/stores/transcription.store';
import { BrowserSupportService } from './core/services/browser-support.service';
import { SpeechRecognitionService } from './core/services/speech-recognition.service';
import { TranscriptionSessionApiService } from './core/services/transcription-session-api.service';
import { ExportApiService } from './core/services/export-api.service';
import { KeyboardShortcutService } from './core/services/keyboard-shortcut.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(withInterceptorsFromDi()),
    TranscriptionStore,
    BrowserSupportService,
    SpeechRecognitionService,
    TranscriptionSessionApiService,
    ExportApiService,
    KeyboardShortcutService,
  ],
};
