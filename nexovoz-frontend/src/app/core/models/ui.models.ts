/**
 * UI State models for application state management
 */

// Browser Support Status
export interface BrowserSupportStatus {
  speechRecognitionSupported: boolean;
  browserName: string; // e.g., 'Chrome', 'Edge', 'Firefox'
  browserVersion: string;
  isOfficiallySupported: boolean; // true only for Chrome/Edge desktop
  microphonePermissionStatus: PermissionStatus;
  recommendedBrowsers: string[]; // ['Chrome', 'Edge'] for MVP
}

export type PermissionStatus =
  | 'granted' // User granted microphone permission
  | 'denied' // User explicitly denied permission
  | 'prompt' // Permission not yet requested
  | 'unknown'; // Unable to determine (old browser API)

// Recognition State
export interface RecognitionState {
  isActive: boolean; // Recognizer currently running
  isInitialized: boolean; // Recognizer instance exists
  errorMessage: string | null;
  lastStopReason: StopReason;
  autoRestartAttempts: number; // Counter to prevent infinite loops
}

export type StopReason =
  | 'manual' // User clicked stop/pause
  | 'unexpected' // Recognizer ended without manual trigger
  | 'error' // Recognizer error event fired
  | null; // Not stopped yet

// Error Types
export type AppError =
  | { type: 'BROWSER_NOT_SUPPORTED'; browserName: string }
  | { type: 'PERMISSION_DENIED'; permission: 'microphone' }
  | { type: 'RECOGNITION_FAILED'; reason: string; isRecoverable: boolean }
  | { type: 'BACKEND_UNREACHABLE'; endpoint: string; statusCode?: number }
  | { type: 'SESSION_NOT_FOUND'; sessionId: string }
  | { type: 'NETWORK_ERROR'; message: string }
  | { type: 'UNKNOWN_ERROR'; message: string };

export interface ErrorContext {
  error: AppError;
  timestamp: string; // ISO 8601
  userAction?: string; // What user was doing when error occurred
  recoveryAction?: RecoveryAction;
}

export type RecoveryAction =
  | { type: 'RETRY'; label: string; action: () => void }
  | { type: 'NAVIGATE'; label: string; route: string }
  | { type: 'RELOAD'; label: string }
  | { type: 'DISMISS'; label: string };

// User Settings
export interface UserSettings {
  language: string; // BCP 47 code (e.g., 'es-CO')
  autoRestartEnabled: boolean;
  autoSaveEnabled: boolean;
  keyboardShortcut: string; // Keyboard shortcut for start/stop (e.g., 'Ctrl+Shift+R')
  theme: 'light' | 'dark'; // Prepared for future dark mode
}
