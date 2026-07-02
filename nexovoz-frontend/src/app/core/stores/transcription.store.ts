/**
 * Global Transcription Store - Signal-based state management
 */

import { Injectable, inject, signal, computed, Signal } from '@angular/core';
import { TranscriptionSession, SessionStatus, SessionListItem, SessionDetail } from '../models/transcription.models';
import { BrowserSupportStatus, RecognitionState, AppError, UserSettings } from '../models/ui.models';
import { TranscriptionSessionApiService } from '../services/transcription-session-api.service';
import { saveToStorage, loadFromStorage } from '../utils/storage.util';
import { transformHttpError } from '../utils/error-handler.util';
import { DEFAULT_LANGUAGE } from '../tokens/injection-tokens';
import { HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

const DEFAULT_SETTINGS: UserSettings = {
  language: 'es-CO',
  autoRestartEnabled: true,
  autoSaveEnabled: false,
  keyboardShortcut: 'Ctrl+Shift+R',
  theme: 'light',
};

@Injectable({
  providedIn: 'root',
})
export class TranscriptionStore {
  private readonly api = inject(TranscriptionSessionApiService);
  private readonly defaultLanguage = inject(DEFAULT_LANGUAGE);

  // ========================================
  // PRIVATE WRITABLE SIGNALS
  // ========================================

  private readonly _browserSupport = signal<BrowserSupportStatus | null>(null);
  private readonly _currentSession = signal<TranscriptionSession | null>(null);
  private readonly _partialTranscript = signal<string>('');
  private readonly _finalTranscript = signal<string>('');
  private readonly _editableTranscript = signal<string>('');
  private readonly _recognitionState = signal<RecognitionState>({
    isActive: false,
    isInitialized: false,
    errorMessage: null,
    lastStopReason: null,
    autoRestartAttempts: 0,
  });
  private readonly _sessions = signal<SessionListItem[]>([]);
  private readonly _selectedSession = signal<SessionDetail | null>(null);
  private readonly _historyLoading = signal<boolean>(false);
  private readonly _loading = signal<boolean>(false);
  private readonly _saving = signal<boolean>(false);
  private readonly _exporting = signal<boolean>(false);
  private readonly _error = signal<AppError | null>(null);
  private readonly _settings = signal<UserSettings>(
    loadFromStorage('settings', DEFAULT_SETTINGS)
  );

  // ========================================
  // PUBLIC READONLY SIGNALS
  // ========================================

  public readonly browserSupport: Signal<BrowserSupportStatus | null> = this._browserSupport.asReadonly();
  public readonly currentSession: Signal<TranscriptionSession | null> = this._currentSession.asReadonly();
  public readonly partialTranscript: Signal<string> = this._partialTranscript.asReadonly();
  public readonly finalTranscript: Signal<string> = this._finalTranscript.asReadonly();
  public readonly editableTranscript: Signal<string> = this._editableTranscript.asReadonly();
  public readonly recognitionState: Signal<RecognitionState> = this._recognitionState.asReadonly();
  public readonly sessions: Signal<SessionListItem[]> = this._sessions.asReadonly();
  public readonly selectedSession: Signal<SessionDetail | null> = this._selectedSession.asReadonly();
  public readonly historyLoading: Signal<boolean> = this._historyLoading.asReadonly();
  public readonly loading: Signal<boolean> = this._loading.asReadonly();
  public readonly saving: Signal<boolean> = this._saving.asReadonly();
  public readonly exporting: Signal<boolean> = this._exporting.asReadonly();
  public readonly error: Signal<AppError | null> = this._error.asReadonly();
  public readonly settings: Signal<UserSettings> = this._settings.asReadonly();

  // Derived signals
  public readonly sessionStatus = computed<SessionStatus>(() => {
    return this._currentSession()?.status ?? 'idle';
  });

  public readonly sessionId = computed<string | null>(() => {
    return this._currentSession()?.sessionId ?? null;
  });

  // ========================================
  // COMPUTED SIGNALS (Derived State)
  // ========================================

  public readonly isListening = computed(() => this.sessionStatus() === 'listening');
  public readonly isPaused = computed(() => this.sessionStatus() === 'paused');
  public readonly isStopped = computed(() => this.sessionStatus() === 'stopped');
  public readonly isIdle = computed(() => this.sessionStatus() === 'idle');
  public readonly hasError = computed(() => this._error() !== null);

  public readonly hasPartialContent = computed(() => this._partialTranscript().length > 0);
  public readonly hasFinalContent = computed(() => this._finalTranscript().length > 0);
  public readonly hasEditedContent = computed(() => this._editableTranscript().length > 0);
  public readonly hasUnsavedEdits = computed(() => {
    const final = this._finalTranscript();
    const editable = this._editableTranscript();
    return editable.length > 0 && editable !== final;
  });

  public readonly canStart = computed(() => {
    const status = this.sessionStatus();
    const browserSupported = this._browserSupport()?.isOfficiallySupported ?? false;
    const permissionGranted = this._browserSupport()?.microphonePermissionStatus === 'granted';
    return (status === 'idle' || status === 'stopped') && browserSupported && permissionGranted;
  });

  public readonly canPause = computed(() => this.isListening());
  public readonly canResume = computed(() => this.isPaused());
  public readonly canStop = computed(() => this.isListening() || this.isPaused());
  public readonly canClear = computed(() => this.hasFinalContent() || this.hasPartialContent());
  public readonly canSave = computed(() => {
    const hasContent = this.hasFinalContent();
    const hasSession = this.sessionId() !== null;
    return hasContent && hasSession && !this._saving();
  });
  public readonly canExport = computed(() => this.hasFinalContent() && this.sessionId() !== null);

  public readonly wordCount = computed(() => {
    const text = this._finalTranscript();
    return text.trim() === '' ? 0 : text.trim().split(/\s+/).length;
  });

  public readonly characterCount = computed(() => this._finalTranscript().length);

  public readonly isBrowserSupported = computed(
    () => this._browserSupport()?.isOfficiallySupported ?? false
  );

  public readonly isMicrophonePermissionGranted = computed(
    () => this._browserSupport()?.microphonePermissionStatus === 'granted'
  );

  // ========================================
  // STATE MUTATION METHODS
  // ========================================

  public setBrowserSupport(status: BrowserSupportStatus): void {
    this._browserSupport.set(status);
  }

  public createSession(sessionId: string, language: string): void {
    const session: TranscriptionSession = {
      sessionId,
      startedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'idle',
      language,
      partialTranscript: '',
      finalTranscript: '',
      editableTranscript: '',
      autoRestartEnabled: this._settings().autoRestartEnabled,
      manualStop: false,
      segments: [],
    };
    this._currentSession.set(session);
    this._partialTranscript.set('');
    this._finalTranscript.set('');
    this._editableTranscript.set('');
  }

  public startListening(): void {
    const session = this._currentSession();
    if (session) {
      this._currentSession.set({ ...session, status: 'listening' });
    }
  }

  public pauseListening(): void {
    const session = this._currentSession();
    if (session) {
      this._currentSession.set({ ...session, status: 'paused' });
    }
  }

  public resumeListening(): void {
    const session = this._currentSession();
    if (session) {
      this._currentSession.set({ ...session, status: 'listening' });
    }
  }

  public stopListening(manual: boolean): void {
    const session = this._currentSession();
    if (session) {
      this._currentSession.set({ ...session, status: 'stopped', manualStop: manual });
    }
  }

  public clearSession(): void {
    this._currentSession.set(null);
    this._partialTranscript.set('');
    this._finalTranscript.set('');
    this._editableTranscript.set('');
  }

  public updatePartialTranscript(text: string): void {
    this._partialTranscript.set(text);
  }

  public appendFinalTranscript(text: string): void {
    const current = this._finalTranscript();
    const separator = current.length > 0 ? ' ' : '';
    this._finalTranscript.set(current + separator + text);
    this._editableTranscript.set(current + separator + text);
    this._partialTranscript.set('');
  }

  public setEditableTranscript(text: string): void {
    this._editableTranscript.set(text);
  }

  public setRecognitionState(state: RecognitionState): void {
    this._recognitionState.set(state);
  }

  public setHistoryLoading(loading: boolean): void {
    this._historyLoading.set(loading);
  }

  public setSessions(sessions: SessionListItem[]): void {
    this._sessions.set(sessions);
  }

  public addSession(session: SessionListItem): void {
    this._sessions.update(sessions => [session, ...sessions]);
  }

  public removeSession(sessionId: string): void {
    this._sessions.update(sessions => sessions.filter(s => s.sessionId !== sessionId));
  }

  public setSelectedSession(session: SessionDetail | null): void {
    this._selectedSession.set(session);
  }

  public setLoading(loading: boolean): void {
    this._loading.set(loading);
  }

  public setSaving(saving: boolean): void {
    this._saving.set(saving);
  }

  public setExporting(exporting: boolean): void {
    this._exporting.set(exporting);
  }

  public setError(error: AppError | null): void {
    this._error.set(error);
  }

  public clearError(): void {
    this._error.set(null);
  }

  public updateLanguage(language: string): void {
    const updated = { ...this._settings(), language };
    this._settings.set(updated);
    saveToStorage('settings', updated);
  }

  public updateAutoRestartEnabled(enabled: boolean): void {
    const updated = { ...this._settings(), autoRestartEnabled: enabled };
    this._settings.set(updated);
    saveToStorage('settings', updated);
  }

  public updateKeyboardShortcut(shortcut: string): void {
    const updated = { ...this._settings(), keyboardShortcut: shortcut };
    this._settings.set(updated);
    saveToStorage('settings', updated);
  }

  // ========================================
  // ASYNC OPERATIONS
  // ========================================

  public async saveSession(): Promise<void> {
    const session = this._currentSession();
    if (!session) return;

    this._saving.set(true);
    this._error.set(null);

    try {
      // Update editable content (includes all user edits)
      const editableText = this._editableTranscript();
      if (editableText) {
        await firstValueFrom(
          this.api.updateEditableContent(session.sessionId, {
            editableTranscript: editableText,
          })
        );
      }

      // Update status
      await firstValueFrom(
        this.api.updateStatus(session.sessionId, {
          status: session.status,
          timestamp: new Date().toISOString(),
        })
      );
    } catch (error) {
      const appError = transformHttpError(error as HttpErrorResponse, '/api/sessions');
      this._error.set(appError);
      throw error;
    } finally {
      this._saving.set(false);
    }
  }

  public async loadSessions(): Promise<void> {
    this._historyLoading.set(true);
    this._error.set(null);

    try {
      const response = await firstValueFrom(this.api.listSessions());
      this._sessions.set(response.sessions);
    } catch (error) {
      const appError = transformHttpError(error as HttpErrorResponse, '/api/sessions');
      this._error.set(appError);
      throw error;
    } finally {
      this._historyLoading.set(false);
    }
  }

  public async loadSession(sessionId: string): Promise<void> {
    this._loading.set(true);
    this._error.set(null);

    try {
      const response = await firstValueFrom(this.api.getSession(sessionId));
      this._selectedSession.set(response.session);
    } catch (error) {
      const appError = transformHttpError(error as HttpErrorResponse, `/api/sessions/${sessionId}`);
      this._error.set(appError);
      throw error;
    } finally {
      this._loading.set(false);
    }
  }

  public async deleteSession(sessionId: string): Promise<void> {
    this._loading.set(true);
    this._error.set(null);

    try {
      await firstValueFrom(this.api.deleteSession(sessionId));
      this.removeSession(sessionId);
    } catch (error) {
      const appError = transformHttpError(error as HttpErrorResponse, `/api/sessions/${sessionId}`);
      this._error.set(appError);
      throw error;
    } finally {
      this._loading.set(false);
    }
  }

  public async exportSessionTxt(sessionId: string): Promise<void> {
    this._exporting.set(true);
    this._error.set(null);

    try {
      const blob = await firstValueFrom(this.api.exportTxt(sessionId));
      this.downloadBlob(blob, `session-${sessionId}.txt`);
    } catch (error) {
      const appError = transformHttpError(
        error as HttpErrorResponse,
        `/api/sessions/${sessionId}/export/txt`
      );
      this._error.set(appError);
      throw error;
    } finally {
      this._exporting.set(false);
    }
  }

  public async exportSessionJson(sessionId: string): Promise<void> {
    this._exporting.set(true);
    this._error.set(null);

    try {
      const blob = await firstValueFrom(this.api.exportJson(sessionId));
      this.downloadBlob(blob, `session-${sessionId}.json`);
    } catch (error) {
      const appError = transformHttpError(
        error as HttpErrorResponse,
        `/api/sessions/${sessionId}/export/json`
      );
      this._error.set(appError);
      throw error;
    } finally {
      this._exporting.set(false);
    }
  }

  private downloadBlob(blob: Blob, filename: string): void {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }
}
