# Backend API Contract

**Feature**: NexoVoz Frontend MVP  
**Backend**: ASP.NET Core REST API  
**Base URL**: Configured via environment (`environment.ts`: `http://localhost:5000`, `environment.prod.ts`: TBD)  
**Content-Type**: `application/json`  
**Auth**: None in MVP (to be added post-MVP)

---

## Session Management

### POST /api/sessions

Create a new transcription session.

**Request**:

```typescript
{
  language: string; // BCP 47 code (e.g., 'es-CO', 'en-US')
  autoRestartEnabled: boolean;
}
```

**Response** (201 Created):

```typescript
{
  sessionId: string; // UUID
  createdAt: string; // ISO 8601 datetime
}
```

**Errors**:

- `400 Bad Request`: Invalid language code
- `500 Internal Server Error`: Server error

---

### GET /api/sessions

List all transcription sessions.

**Query Parameters**:

```typescript
{
  limit?: number;     // Default: 50, Max: 100
  offset?: number;    // Default: 0
  search?: string;    // Text search in final transcript
  sortBy?: 'createdAt' | 'updatedAt';  // Default: 'createdAt'
  sortOrder?: 'asc' | 'desc';  // Default: 'desc'
}
```

**Response** (200 OK):

```typescript
{
  sessions: SessionListItem[];
  total: number;
  limit: number;
  offset: number;
}

// SessionListItem:
{
  sessionId: string;
  createdAt: string;
  preview: string;  // First 100 chars of final transcript
  status: 'idle' | 'listening' | 'paused' | 'stopped' | 'error';
  wordCount: number;
  language: string;
}
```

**Errors**:

- `400 Bad Request`: Invalid query parameters
- `500 Internal Server Error`: Server error

---

### GET /api/sessions/{id}

Get full session detail.

**Path Parameters**:

- `id`: Session UUID

**Response** (200 OK):

```typescript
{
  session: {
    sessionId: string;
    startedAt: string;
    updatedAt: string;
    status: 'idle' | 'listening' | 'paused' | 'stopped' | 'error';
    language: string;
    finalTranscript: string;
    editableTranscript: string;
    segments: TranscriptSegment[];
    metadata: {
      wordCount: number;
      characterCount: number;
      durationSeconds: number | null;
      segmentCount: number;
    };
  }
}

// TranscriptSegment:
{
  segmentId: string;
  sessionId: string;
  text: string;
  isFinal: boolean;
  timestamp: string;
  confidence: number | null;
}
```

**Errors**:

- `404 Not Found`: Session not found
- `500 Internal Server Error`: Server error

---

### DELETE /api/sessions/{id}

Delete a session permanently.

**Path Parameters**:

- `id`: Session UUID

**Response** (200 OK):

```typescript
{
  success: boolean;
  deletedAt: string;
}
```

**Errors**:

- `404 Not Found`: Session not found
- `500 Internal Server Error`: Server error

---

## Transcript Updates

### PUT /api/sessions/{id}/partial

Update the partial (interim) transcript during active transcription.

**Path Parameters**:

- `id`: Session UUID

**Request**:

```typescript
{
  partialText: string;
}
```

**Response** (200 OK):

```typescript
{
  success: boolean;
  updatedAt: string;
}
```

**Notes**:

- Partial transcript is ephemeral (not stored permanently)
- Used for real-time sync during active listening
- Frontend debounces these calls (max 1 every 3 seconds)

**Errors**:

- `404 Not Found`: Session not found
- `500 Internal Server Error`: Server error

---

### PUT /api/sessions/{id}/final

Append final transcript text (consolidated result).

**Path Parameters**:

- `id`: Session UUID

**Request**:

```typescript
{
  finalText: string;
  segmentTimestamp: string;  // ISO 8601 when this segment was captured
  confidence?: number;  // Optional: 0.0 to 1.0
}
```

**Response** (200 OK):

```typescript
{
  success: boolean;
  segmentId: string; // ID of created segment
  updatedAt: string;
}
```

**Notes**:

- Backend appends this as a new `TranscriptSegment`
- Backend updates `finalTranscript` by concatenating all segments
- If `editableTranscript` is empty, backend also updates it

**Errors**:

- `404 Not Found`: Session not found
- `400 Bad Request`: Invalid timestamp or confidence value
- `500 Internal Server Error`: Server error

---

### PUT /api/sessions/{id}/status

Update session status.

**Path Parameters**:

- `id`: Session UUID

**Request**:

```typescript
{
  status: 'idle' | 'listening' | 'paused' | 'stopped' | 'error';
  manualStop?: boolean;  // true if user explicitly stopped
}
```

**Response** (200 OK):

```typescript
{
  success: boolean;
  updatedAt: string;
}
```

**Notes**:

- Frontend calls this when user starts, pauses, resumes, stops
- `manualStop` flag helps backend distinguish user action from errors

**Errors**:

- `404 Not Found`: Session not found
- `400 Bad Request`: Invalid status value
- `500 Internal Server Error`: Server error

---

### PUT /api/sessions/{id}/content

Update the editable transcript (user manually edited).

**Path Parameters**:

- `id`: Session UUID

**Request**:

```typescript
{
  editedTranscript: string;
}
```

**Response** (200 OK):

```typescript
{
  success: boolean;
  updatedAt: string;
}
```

**Notes**:

- Called when user manually edits transcript and clicks "Save"
- Backend updates `editableTranscript` field
- Does NOT modify `finalTranscript` or segments (those remain as-captured)

**Errors**:

- `404 Not Found`: Session not found
- `500 Internal Server Error`: Server error

---

## Export

### GET /api/sessions/{id}/export/txt

Export session as plain text file.

**Path Parameters**:

- `id`: Session UUID

**Response** (200 OK):

```
Content-Type: text/plain; charset=utf-8
Content-Disposition: attachment; filename="session-{sessionId}.txt"

[editableTranscript content]
```

**Notes**:

- Returns only the `editableTranscript` field as plain text
- No metadata, no timestamps, no segment info
- Browser downloads as `.txt` file

**Errors**:

- `404 Not Found`: Session not found
- `500 Internal Server Error`: Server error

---

### GET /api/sessions/{id}/export/json

Export session as JSON file with full metadata.

**Path Parameters**:

- `id`: Session UUID

**Response** (200 OK):

```
Content-Type: application/json
Content-Disposition: attachment; filename="session-{sessionId}.json"

{
  sessionId: string;
  startedAt: string;
  updatedAt: string;
  status: string;
  language: string;
  finalTranscript: string;
  editableTranscript: string;
  segments: TranscriptSegment[];
  metadata: {
    wordCount: number;
    characterCount: number;
    durationSeconds: number | null;
    segmentCount: number;
  }
}
```

**Notes**:

- Returns complete session object as JSON
- Includes all segments with timestamps
- Browser downloads as `.json` file

**Errors**:

- `404 Not Found`: Session not found
- `500 Internal Server Error`: Server error

---

## Error Response Format

All errors follow this structure:

```typescript
{
  error: {
    code: string;  // e.g., 'SESSION_NOT_FOUND', 'INVALID_REQUEST'
    message: string;  // Human-readable error message
    details?: any;  // Optional additional context
  },
  timestamp: string;  // ISO 8601
  path: string;  // Request path
}
```

**Common Error Codes**:

- `SESSION_NOT_FOUND`: Requested session ID does not exist
- `INVALID_REQUEST`: Request body validation failed
- `INTERNAL_ERROR`: Server-side error occurred

---

## Frontend Service Implementation

**File**: `src/app/core/services/transcription-session-api.service.ts`

```typescript
@Injectable({ providedIn: "root" })
export class TranscriptionSessionApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiBaseUrl;

  createSession(
    request: CreateSessionRequest,
  ): Observable<CreateSessionResponse> {
    return this.http.post<CreateSessionResponse>(
      `${this.baseUrl}/api/sessions`,
      request,
    );
  }

  listSessions(params?: ListSessionsRequest): Observable<ListSessionsResponse> {
    const queryParams = new HttpParams({ fromObject: params as any });
    return this.http.get<ListSessionsResponse>(`${this.baseUrl}/api/sessions`, {
      params: queryParams,
    });
  }

  getSession(id: string): Observable<GetSessionResponse> {
    return this.http.get<GetSessionResponse>(
      `${this.baseUrl}/api/sessions/${id}`,
    );
  }

  deleteSession(id: string): Observable<DeleteSessionResponse> {
    return this.http.delete<DeleteSessionResponse>(
      `${this.baseUrl}/api/sessions/${id}`,
    );
  }

  updatePartial(
    id: string,
    request: UpdatePartialTranscriptRequest,
  ): Observable<UpdatePartialTranscriptResponse> {
    return this.http.put<UpdatePartialTranscriptResponse>(
      `${this.baseUrl}/api/sessions/${id}/partial`,
      request,
    );
  }

  appendFinal(
    id: string,
    request: AppendFinalTranscriptRequest,
  ): Observable<AppendFinalTranscriptResponse> {
    return this.http.put<AppendFinalTranscriptResponse>(
      `${this.baseUrl}/api/sessions/${id}/final`,
      request,
    );
  }

  updateStatus(
    id: string,
    request: UpdateSessionStatusRequest,
  ): Observable<UpdateSessionStatusResponse> {
    return this.http.put<UpdateSessionStatusResponse>(
      `${this.baseUrl}/api/sessions/${id}/status`,
      request,
    );
  }

  updateContent(
    id: string,
    request: UpdateSessionContentRequest,
  ): Observable<UpdateSessionContentResponse> {
    return this.http.put<UpdateSessionContentResponse>(
      `${this.baseUrl}/api/sessions/${id}/content`,
      request,
    );
  }
}
```

**File**: `src/app/core/services/export-api.service.ts`

```typescript
@Injectable({ providedIn: "root" })
export class ExportApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiBaseUrl;

  exportTxt(sessionId: string): void {
    const url = `${this.baseUrl}/api/sessions/${sessionId}/export/txt`;
    window.open(url, "_blank");
  }

  exportJson(sessionId: string): void {
    const url = `${this.baseUrl}/api/sessions/${sessionId}/export/json`;
    window.open(url, "_blank");
  }
}
```

---

## Testing Strategy

### Manual Testing (MVP)

- Test each endpoint with sample data
- Verify error handling (404, 500)
- Test pagination and search
- Validate export downloads

### Contract Testing (Post-MVP)

- Use JSON schema validation for request/response
- Mock backend responses in unit tests
- Integration tests with backend running

---

## Notes

- All timestamps use ISO 8601 format (`YYYY-MM-DDTHH:mm:ss.sssZ`)
- All IDs are UUIDs (v4)
- No authentication in MVP (endpoints are public)
- CORS must be configured on backend to allow frontend origin
- Backend validation is primary (frontend does basic TypeScript checking)
- Pagination defaults to 50 items, max 100
- Search is case-insensitive substring match on `finalTranscript`
