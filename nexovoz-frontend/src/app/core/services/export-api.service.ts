/**
 * Export API Client for session exports
 */

import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { API_BASE_URL } from '../tokens/injection-tokens';
import { ExportTxtResponse, ExportJsonResponse } from '../models/api.models';

@Injectable({
  providedIn: 'root',
})
export class ExportApiService {
  private readonly apiBaseUrl = inject(API_BASE_URL);
  private readonly http = inject(HttpClient);

  /**
   * GET /api/sessions/{id}/export/txt - Export session as plain text
   */
  public exportAsTxt(sessionId: string): Observable<ExportTxtResponse> {
    return this.http
      .get(`${this.apiBaseUrl}/sessions/${sessionId}/export/txt`, { responseType: 'text' })
      .pipe(
        map(content => ({
          filename: `session-${sessionId}.txt`,
          content,
          mimeType: 'text/plain' as const,
        }))
      );
  }

  /**
   * GET /api/sessions/{id}/export/json - Export session as JSON
   */
  public exportAsJson(sessionId: string): Observable<ExportJsonResponse> {
    return this.http
      .get(`${this.apiBaseUrl}/sessions/${sessionId}/export/json`, { responseType: 'text' })
      .pipe(
        map(content => ({
          filename: `session-${sessionId}.json`,
          content,
          mimeType: 'application/json' as const,
        }))
      );
  }

  /**
   * Helper to trigger browser download
   */
  public downloadFile(filename: string, content: string, mimeType: string): void {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  }
}
