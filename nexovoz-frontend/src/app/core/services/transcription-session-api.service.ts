/**
 * Transcription Session API Client
 */

import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../tokens/injection-tokens';
import {
  CreateSessionRequest,
  CreateSessionResponse,
  ListSessionsQuery,
  ListSessionsResponse,
  GetSessionResponse,
  UpdatePartialTranscriptRequest,
  AppendFinalTranscriptRequest,
  UpdateStatusRequest,
  UpdateEditableContentRequest,
} from '../models/api.models';

@Injectable({
  providedIn: 'root',
})
export class TranscriptionSessionApiService {
  private readonly apiBaseUrl = inject(API_BASE_URL);
  private readonly http = inject(HttpClient);

  /**
   * POST /api/sessions - Create new transcription session
   */
  public createSession(request: CreateSessionRequest): Observable<CreateSessionResponse> {
    return this.http.post<CreateSessionResponse>(`${this.apiBaseUrl}/sessions`, request);
  }

  /**
   * GET /api/sessions - List all sessions with pagination
   */
  public listSessions(query?: ListSessionsQuery): Observable<ListSessionsResponse> {
    let params = new HttpParams();

    if (query) {
      if (query.limit !== undefined) params = params.set('limit', query.limit.toString());
      if (query.offset !== undefined) params = params.set('offset', query.offset.toString());
      if (query.search) params = params.set('search', query.search);
      if (query.sortBy) params = params.set('sortBy', query.sortBy);
      if (query.sortOrder) params = params.set('sortOrder', query.sortOrder);
    }

    return this.http.get<ListSessionsResponse>(`${this.apiBaseUrl}/sessions`, { params });
  }

  /**
   * GET /api/sessions/{id} - Get session details
   */
  public getSession(sessionId: string): Observable<GetSessionResponse> {
    return this.http.get<GetSessionResponse>(`${this.apiBaseUrl}/sessions/${sessionId}`);
  }

  /**
   * DELETE /api/sessions/{id} - Delete a session
   */
  public deleteSession(sessionId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiBaseUrl}/sessions/${sessionId}`);
  }

  /**
   * PUT /api/sessions/{id}/partial - Update partial transcript
   */
  public updatePartialTranscript(
    sessionId: string,
    request: UpdatePartialTranscriptRequest
  ): Observable<void> {
    return this.http.put<void>(`${this.apiBaseUrl}/sessions/${sessionId}/partial`, request);
  }

  /**
   * PUT /api/sessions/{id}/final - Append final transcript
   */
  public appendFinalTranscript(
    sessionId: string,
    request: AppendFinalTranscriptRequest
  ): Observable<void> {
    return this.http.put<void>(`${this.apiBaseUrl}/sessions/${sessionId}/final`, request);
  }

  /**
   * PUT /api/sessions/{id}/status - Update session status
   */
  public updateStatus(sessionId: string, request: UpdateStatusRequest): Observable<void> {
    return this.http.put<void>(`${this.apiBaseUrl}/sessions/${sessionId}/status`, request);
  }

  /**
   * PUT /api/sessions/{id}/content - Update editable content
   */
  public updateEditableContent(
    sessionId: string,
    request: UpdateEditableContentRequest
  ): Observable<void> {
    return this.http.put<void>(`${this.apiBaseUrl}/sessions/${sessionId}/content`, request);
  }

  /**
   * GET /api/sessions/{id}/export/txt - Export session as TXT
   */
  public exportTxt(sessionId: string): Observable<Blob> {
    return this.http.get(`${this.apiBaseUrl}/sessions/${sessionId}/export/txt`, {
      responseType: 'blob',
    });
  }

  /**
   * GET /api/sessions/{id}/export/json - Export session as JSON
   */
  public exportJson(sessionId: string): Observable<Blob> {
    return this.http.get(`${this.apiBaseUrl}/sessions/${sessionId}/export/json`, {
      responseType: 'blob',
    });
  }
}
