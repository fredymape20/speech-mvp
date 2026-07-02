/**
 * API DTOs for backend communication
 */

import { SessionStatus, SessionListItem } from './transcription.models';

// Session Creation
export interface CreateSessionRequest {
  language: string; // BCP 47 code (e.g., 'es-CO', 'en-US')
  autoRestartEnabled: boolean;
}

export interface CreateSessionResponse {
  sessionId: string; // UUID
  createdAt: string; // ISO 8601 datetime
}

// Session List
export interface ListSessionsQuery {
  limit?: number; // Default: 50, Max: 100
  offset?: number; // Default: 0
  search?: string; // Text search in final transcript
  sortBy?: 'createdAt' | 'updatedAt'; // Default: 'createdAt'
  sortOrder?: 'asc' | 'desc'; // Default: 'desc'
}

export interface ListSessionsResponse {
  sessions: SessionListItem[];
  total: number;
  limit: number;
  offset: number;
}

// Session Detail
export interface GetSessionResponse {
  session: {
    sessionId: string;
    startedAt: string;
    updatedAt: string;
    status: SessionStatus;
    language: string;
    finalTranscript: string;
    editableTranscript: string;
    autoRestartEnabled: boolean;
    wordCount: number;
  };
}

// Session Updates
export interface UpdatePartialTranscriptRequest {
  partialTranscript: string;
}

export interface AppendFinalTranscriptRequest {
  textToAppend: string;
  timestamp: string; // ISO 8601
}

export interface UpdateStatusRequest {
  status: SessionStatus;
  timestamp: string; // ISO 8601
}

export interface UpdateEditableContentRequest {
  editableTranscript: string;
}

// Export
export interface ExportTxtResponse {
  filename: string;
  content: string; // Plain text content
  mimeType: 'text/plain';
}

export interface ExportJsonResponse {
  filename: string;
  content: string; // JSON string
  mimeType: 'application/json';
}
