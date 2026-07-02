/**
 * Core domain models for transcription sessions
 */

export type SessionStatus =
  | 'idle' // No active session
  | 'listening' // Actively capturing audio
  | 'paused' // Temporarily stopped, context preserved
  | 'stopped' // Permanently ended
  | 'error'; // Failed state

export const SESSION_STATUSES: readonly SessionStatus[] = [
  'idle',
  'listening',
  'paused',
  'stopped',
  'error',
] as const;

export interface TranscriptionSession {
  sessionId: string;
  startedAt: string; // ISO 8601 datetime
  updatedAt: string; // ISO 8601 datetime
  status: SessionStatus;
  language: string; // BCP 47 language code (e.g., 'es-CO')
  partialTranscript: string;
  finalTranscript: string;
  editableTranscript: string; // User-edited version
  autoRestartEnabled: boolean;
  manualStop: boolean; // Flag to prevent auto-restart after manual stop
  segments: TranscriptSegment[];
}

export interface TranscriptSegment {
  segmentId: string;
  sessionId: string;
  text: string;
  isFinal: boolean;
  timestamp: string; // ISO 8601 datetime when captured
  confidence?: number; // Optional: 0.0 to 1.0 (if Web Speech API provides)
}

export interface SessionListItem {
  sessionId: string;
  createdAt: string; // ISO 8601 datetime
  preview: string; // First ~100 characters of final transcript
  status: SessionStatus;
  wordCount: number; // Approximate word count for display
  language: string;
}

export interface SessionDetail {
  sessionId: string;
  startedAt: string;
  updatedAt: string;
  status: SessionStatus;
  language: string;
  finalTranscript: string;
  editableTranscript: string;
  autoRestartEnabled: boolean;
  wordCount: number;
}
