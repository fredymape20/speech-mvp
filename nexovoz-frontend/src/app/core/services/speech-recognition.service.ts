/**
 * Speech Recognition Service - Adapter for Web Speech API
 */

import { Injectable, inject } from '@angular/core';
import { Subject, BehaviorSubject, Observable } from 'rxjs';
import { MAX_AUTO_RESTART_ATTEMPTS } from '../tokens/injection-tokens';

declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition;
    webkitSpeechRecognition: typeof SpeechRecognition;
  }
}

export interface RecognitionConfig {
  language: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
}

export interface PartialResult {
  transcript: string;
  confidence: number | null;
  timestamp: Date;
}

export interface FinalResult {
  transcript: string;
  confidence: number | null;
  timestamp: Date;
  isFinal: true;
}

export enum RecognitionErrorCode {
  NOT_SUPPORTED = 'NOT_SUPPORTED',
  PERMISSION_DENIED = 'PERMISSION_DENIED',
  NO_SPEECH = 'NO_SPEECH',
  ABORTED = 'ABORTED',
  AUDIO_CAPTURE = 'AUDIO_CAPTURE',
  NETWORK = 'NETWORK',
  NOT_ALLOWED = 'NOT_ALLOWED',
  SERVICE_NOT_ALLOWED = 'SERVICE_NOT_ALLOWED',
  BAD_GRAMMAR = 'BAD_GRAMMAR',
  LANGUAGE_NOT_SUPPORTED = 'LANGUAGE_NOT_SUPPORTED',
  UNKNOWN = 'UNKNOWN',
}

export interface RecognitionError {
  code: RecognitionErrorCode;
  message: string;
  isRecoverable: boolean;
  originalError?: unknown;
}

export enum RecognitionStatus {
  IDLE = 'IDLE',
  STARTING = 'STARTING',
  LISTENING = 'LISTENING',
  STOPPING = 'STOPPING',
  STOPPED = 'STOPPED',
  ERROR = 'ERROR',
}

export interface RecognitionServiceState {
  status: RecognitionStatus;
  isInitialized: boolean;
  isListening: boolean;
  currentLanguage: string | null;
  lastError: RecognitionError | null;
  autoRestartAttempts: number;
}

export interface ISpeechRecognitionService {
  isSupported(): boolean;
  getSupportedLanguages(): string[];
  requestPermission(): Promise<PermissionState>;
  getPermissionStatus(): Promise<PermissionState>;
  start(config: RecognitionConfig): void;
  stop(): void;
  abort(): void;
  readonly onPartialResult: Observable<PartialResult>;
  readonly onFinalResult: Observable<FinalResult>;
  readonly onError: Observable<RecognitionError>;
  readonly onStateChange: Observable<RecognitionServiceState>;
  getState(): RecognitionServiceState;
  isActive(): boolean;
}

@Injectable({
  providedIn: 'root',
})
export class SpeechRecognitionService implements ISpeechRecognitionService {
  private readonly maxAutoRestartAttempts = inject(MAX_AUTO_RESTART_ATTEMPTS);

  private recognizer: SpeechRecognition | null = null;
  private state: RecognitionServiceState = {
    status: RecognitionStatus.IDLE,
    isInitialized: false,
    isListening: false,
    currentLanguage: null,
    lastError: null,
    autoRestartAttempts: 0,
  };

  private readonly partialResultSubject = new Subject<PartialResult>();
  private readonly finalResultSubject = new Subject<FinalResult>();
  private readonly errorSubject = new Subject<RecognitionError>();
  private readonly stateSubject = new BehaviorSubject<RecognitionServiceState>(this.state);

  public readonly onPartialResult: Observable<PartialResult> = this.partialResultSubject.asObservable();
  public readonly onFinalResult: Observable<FinalResult> = this.finalResultSubject.asObservable();
  public readonly onError: Observable<RecognitionError> = this.errorSubject.asObservable();
  public readonly onStateChange: Observable<RecognitionServiceState> = this.stateSubject.asObservable();

  private restartTimeoutId: number | null = null;

  public isSupported(): boolean {
    return 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window;
  }

  public getSupportedLanguages(): string[] {
    return ['es-CO', 'es-ES', 'en-US', 'en-GB'];
  }

  public async requestPermission(): Promise<PermissionState> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(track => track.stop());
      return 'granted';
    } catch (error) {
      return 'denied';
    }
  }

  public async getPermissionStatus(): Promise<PermissionState> {
    try {
      if (!navigator.permissions || !navigator.permissions.query) {
        return 'prompt';
      }
      const result = await navigator.permissions.query({ name: 'microphone' as PermissionName });
      return result.state;
    } catch (error) {
      return 'prompt';
    }
  }

  public start(config: RecognitionConfig): void {
    if (!this.isSupported()) {
      this.emitError({
        code: RecognitionErrorCode.NOT_SUPPORTED,
        message: 'Speech recognition is not supported in this browser',
        isRecoverable: false,
      });
      return;
    }

    if (this.recognizer) {
      this.recognizer.stop();
    }

    const SpeechRecognitionClass = window.SpeechRecognition || window.webkitSpeechRecognition;
    this.recognizer = new SpeechRecognitionClass();

    this.recognizer.continuous = config.continuous;
    this.recognizer.interimResults = config.interimResults;
    this.recognizer.lang = config.language;
    this.recognizer.maxAlternatives = config.maxAlternatives;

    this.setupEventHandlers();

    this.updateState({
      status: RecognitionStatus.STARTING,
      isInitialized: true,
      currentLanguage: config.language,
      autoRestartAttempts: 0,
    });

    try {
      this.recognizer.start();
    } catch (error) {
      this.emitError({
        code: RecognitionErrorCode.UNKNOWN,
        message: 'Failed to start speech recognition',
        isRecoverable: false,
        originalError: error,
      });
    }
  }

  public stop(): void {
    if (this.restartTimeoutId !== null) {
      clearTimeout(this.restartTimeoutId);
      this.restartTimeoutId = null;
    }

    if (this.recognizer) {
      this.updateState({ status: RecognitionStatus.STOPPING });
      this.recognizer.stop();
    }
  }

  public abort(): void {
    if (this.restartTimeoutId !== null) {
      clearTimeout(this.restartTimeoutId);
      this.restartTimeoutId = null;
    }

    if (this.recognizer) {
      this.updateState({ status: RecognitionStatus.STOPPED, isListening: false });
      this.recognizer.abort();
    }
  }

  public getState(): RecognitionServiceState {
    return { ...this.state };
  }

  public isActive(): boolean {
    return this.state.isListening;
  }

  private setupEventHandlers(): void {
    if (!this.recognizer) return;

    this.recognizer.onstart = () => {
      this.updateState({ status: RecognitionStatus.LISTENING, isListening: true });
    };

    this.recognizer.onresult = (event: SpeechRecognitionEvent) => {
      const results = event.results;
      const lastResult = results[results.length - 1];

      if (lastResult.isFinal) {
        const transcript = lastResult[0].transcript;
        const confidence = lastResult[0].confidence;
        this.finalResultSubject.next({
          transcript,
          confidence,
          timestamp: new Date(),
          isFinal: true,
        });
      } else {
        const transcript = lastResult[0].transcript;
        this.partialResultSubject.next({
          transcript,
          confidence: null,
          timestamp: new Date(),
        });
      }
    };

    this.recognizer.onerror = (event: SpeechRecognitionErrorEvent) => {
      const error = this.mapError(event);
      this.emitError(error);
    };

    this.recognizer.onend = () => {
      this.updateState({ status: RecognitionStatus.STOPPED, isListening: false });
    };
  }

  private mapError(event: SpeechRecognitionErrorEvent): RecognitionError {
    const errorMap: Record<string, { code: RecognitionErrorCode; message: string; isRecoverable: boolean }> = {
      'not-allowed': {
        code: RecognitionErrorCode.PERMISSION_DENIED,
        message: 'Microphone permission denied',
        isRecoverable: false,
      },
      'no-speech': {
        code: RecognitionErrorCode.NO_SPEECH,
        message: 'No speech detected',
        isRecoverable: true,
      },
      'audio-capture': {
        code: RecognitionErrorCode.AUDIO_CAPTURE,
        message: 'Microphone not found or not working',
        isRecoverable: false,
      },
      network: {
        code: RecognitionErrorCode.NETWORK,
        message: 'Network error occurred',
        isRecoverable: true,
      },
      aborted: {
        code: RecognitionErrorCode.ABORTED,
        message: 'Speech recognition was aborted',
        isRecoverable: true,
      },
    };

    const mapped = errorMap[event.error] || {
      code: RecognitionErrorCode.UNKNOWN,
      message: `Unknown error: ${event.error}`,
      isRecoverable: false,
    };

    return { ...mapped, originalError: event };
  }

  private emitError(error: RecognitionError): void {
    this.updateState({ status: RecognitionStatus.ERROR, lastError: error, isListening: false });
    this.errorSubject.next(error);

    // Auto-restart logic with exponential backoff
    if (error.isRecoverable && this.state.autoRestartAttempts < this.maxAutoRestartAttempts) {
      const delay = Math.pow(2, this.state.autoRestartAttempts) * 1000; // 1s, 2s, 4s, 8s, 16s
      this.updateState({ autoRestartAttempts: this.state.autoRestartAttempts + 1 });

      this.restartTimeoutId = window.setTimeout(() => {
        if (this.state.currentLanguage) {
          this.start({
            language: this.state.currentLanguage,
            continuous: true,
            interimResults: true,
            maxAlternatives: 1,
          });
        }
      }, delay);
    }
  }

  private updateState(updates: Partial<RecognitionServiceState>): void {
    this.state = { ...this.state, ...updates };
    this.stateSubject.next(this.state);
  }
}
