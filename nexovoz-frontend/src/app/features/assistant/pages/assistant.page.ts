/**
 * Assistant Page - Main voice transcription interface
 */

import { Component, OnInit, OnDestroy, inject, ChangeDetectionStrategy, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs';
import { toObservable } from '@angular/core/rxjs-interop';
import { TranscriptionStore } from '../../../core/stores/transcription.store';
import { BrowserSupportService } from '../../../core/services/browser-support.service';
import { SpeechRecognitionService } from '../../../core/services/speech-recognition.service';
import { TranscriptionSessionApiService } from '../../../core/services/transcription-session-api.service';
import { MicButtonComponent } from '../../../shared/components/mic-button/mic-button.component';
import { ListeningIndicatorComponent } from '../../../shared/components/listening-indicator/listening-indicator.component';
import { TranscriptPanelComponent } from '../../../shared/components/transcript-panel/transcript-panel.component';
import { ControlPanelComponent } from '../components/control-panel/control-panel.component';
import { ErrorDisplayComponent } from '../components/error-display/error-display.component';
import { TranscriptEditorComponent } from '../components/transcript-editor/transcript-editor.component';

@Component({
  selector: 'app-assistant-page',
  standalone: true,
  imports: [
    CommonModule,
    MicButtonComponent,
    ListeningIndicatorComponent,
    TranscriptPanelComponent,
    ControlPanelComponent,
    ErrorDisplayComponent,
    TranscriptEditorComponent,
  ],
  templateUrl: './assistant.page.html',
  styleUrls: ['./assistant.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssistantPage implements OnInit, OnDestroy {
  private readonly store = inject(TranscriptionStore);
  private readonly browserSupport = inject(BrowserSupportService);
  private readonly speechService = inject(SpeechRecognitionService);
  private readonly api = inject(TranscriptionSessionApiService);
  private readonly destroy$ = new Subject<void>();

  // Expose store signals to template
  protected readonly browserSupportStatus = this.store.browserSupport;
  protected readonly sessionStatus = this.store.sessionStatus;
  protected readonly partialTranscript = this.store.partialTranscript;
  protected readonly finalTranscript = this.store.finalTranscript;
  protected readonly editableTranscript = this.store.editableTranscript;
  protected readonly error = this.store.error;
  protected readonly isListening = this.store.isListening;
  protected readonly isPaused = this.store.isPaused;
  protected readonly canStart = this.store.canStart;
  protected readonly canPause = this.store.canPause;
  protected readonly canResume = this.store.canResume;
  protected readonly canStop = this.store.canStop;
  protected readonly canClear = this.store.canClear;
  protected readonly canSave = this.store.canSave;
  protected readonly isBrowserSupported = this.store.isBrowserSupported;
  protected readonly isMicrophonePermissionGranted = this.store.isMicrophonePermissionGranted;
  protected readonly settings = this.store.settings;
  protected readonly saving = this.store.saving;
  protected readonly sessionId = this.store.sessionId;
  protected readonly hasUnsavedEdits = this.store.hasUnsavedEdits;

  ngOnInit(): void {
    this.initializeBrowserSupport();
    this.setupSpeechRecognitionListeners();
    this.setupBackendSync();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.speechService.abort();
  }

  private async initializeBrowserSupport(): Promise<void> {
    const support = this.browserSupport.detectBrowserSupport();
    const micPermission = await this.browserSupport.checkMicrophonePermission();
    this.store.setBrowserSupport({ ...support, microphonePermissionStatus: micPermission });
  }

  private setupSpeechRecognitionListeners(): void {
    // Listen for partial results
    this.speechService.onPartialResult.pipe(takeUntil(this.destroy$)).subscribe(result => {
      this.store.updatePartialTranscript(result.transcript);
    });

    // Listen for final results
    this.speechService.onFinalResult.pipe(takeUntil(this.destroy$)).subscribe(result => {
      this.store.appendFinalTranscript(result.transcript);
    });

    // Listen for errors
    this.speechService.onError.pipe(takeUntil(this.destroy$)).subscribe(error => {
      this.store.setError({
        type: 'RECOGNITION_FAILED',
        reason: error.message,
        isRecoverable: error.isRecoverable,
      });
    });

    // Listen for state changes
    this.speechService.onStateChange.pipe(takeUntil(this.destroy$)).subscribe(state => {
      this.store.setRecognitionState({
        isActive: state.isListening,
        isInitialized: state.isInitialized,
        errorMessage: state.lastError?.message || null,
        lastStopReason: null,
        autoRestartAttempts: state.autoRestartAttempts,
      });
    });
  }

  private setupBackendSync(): void {
    // Debounced partial transcript sync (every 3 seconds)
    toObservable(this.partialTranscript)
      .pipe(
        takeUntil(this.destroy$),
        debounceTime(3000),
        distinctUntilChanged()
      )
      .subscribe(async partialText => {
        const currentSessionId = this.sessionId();
        if (currentSessionId && partialText && this.isListening()) {
          try {
            await this.api
              .updatePartialTranscript(currentSessionId, {
                partialTranscript: partialText,
              })
              .toPromise();
          } catch (error) {
            console.warn('Failed to sync partial transcript:', error);
            // Don't show error to user - this is background sync
          }
        }
      });

    // Sync final transcript immediately when appended
    let previousFinalLength = 0;
    toObservable(this.finalTranscript)
      .pipe(takeUntil(this.destroy$))
      .subscribe(async finalText => {
        const currentSessionId = this.sessionId();
        if (currentSessionId && finalText.length > previousFinalLength) {
          const newText = finalText.substring(previousFinalLength);
          previousFinalLength = finalText.length;

          try {
            await this.api
              .appendFinalTranscript(currentSessionId, {
                textToAppend: newText,
                timestamp: new Date().toISOString(),
              })
              .toPromise();
          } catch (error) {
            console.warn('Failed to sync final transcript:', error);
            this.store.setError({
              type: 'BACKEND_UNREACHABLE',
              endpoint: `/api/sessions/${currentSessionId}/final`,
            });
          }
        }
      });

    // Sync status changes
    toObservable(this.sessionStatus)
      .pipe(
        takeUntil(this.destroy$),
        distinctUntilChanged()
      )
      .subscribe(async status => {
        const currentSessionId = this.sessionId();
        if (currentSessionId && status !== 'idle') {
          try {
            await this.api
              .updateStatus(currentSessionId, {
                status,
                timestamp: new Date().toISOString(),
              })
              .toPromise();
          } catch (error) {
            console.warn('Failed to sync status:', error);
            // Don't show error to user - this is background sync
          }
        }
      });
  }

  protected async onStartClicked(): Promise<void> {
    try {
      this.store.clearError();

      // Create backend session
      const response = await this.api
        .createSession({
          language: this.settings().language,
          autoRestartEnabled: this.settings().autoRestartEnabled,
        })
        .toPromise();

      if (response) {
        this.store.createSession(response.sessionId, this.settings().language);
        this.store.startListening();

        // Start speech recognition
        this.speechService.start({
          language: this.settings().language,
          continuous: true,
          interimResults: true,
          maxAlternatives: 1,
        });
      }
    } catch (error) {
      console.error('Failed to start session:', error);
      this.store.setError({
        type: 'BACKEND_UNREACHABLE',
        endpoint: '/api/sessions',
      });
    }
  }

  protected onPauseClicked(): void {
    this.store.pauseListening();
    this.speechService.stop();
  }

  protected onResumeClicked(): void {
    this.store.resumeListening();
    this.speechService.start({
      language: this.settings().language,
      continuous: true,
      interimResults: true,
      maxAlternatives: 1,
    });
  }

  protected onStopClicked(): void {
    this.store.stopListening(true);
    this.speechService.stop();
  }

  protected onClearClicked(): void {
    this.speechService.stop();
    this.store.clearSession();
  }

  protected async onSaveClicked(): Promise<void> {
    try {
      await this.store.saveSession();
    } catch (error) {
      console.error('Failed to save session:', error);
    }
  }

  protected onTranscriptEdited(newText: string): void {
    this.store.setEditableTranscript(newText);
  }

  protected onErrorDismissed(): void {
    this.store.clearError();
  }

  protected micButtonTooltip = (): string => {
    if (!this.isBrowserSupported()) {
      return 'Navegador no compatible. Usa Chrome o Edge para activar el reconocimiento de voz.';
    }
    if (!this.isMicrophonePermissionGranted()) {
      const status = this.browserSupportStatus()?.microphonePermissionStatus;
      if (status === 'denied') {
        return 'Permiso de micrófono denegado. Permite el acceso en la configuración del navegador.';
      }
      if (status === 'prompt') {
        return 'Se solicitará permiso de micrófono al iniciar.';
      }
      return 'Permiso de micrófono requerido.';
    }
    return 'Iniciar grabación de voz';
  };
}
