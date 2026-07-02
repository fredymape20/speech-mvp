# Research: NexoVoz Frontend MVP

**Feature**: 001-frontend-mvp  
**Created**: 2026-07-01  
**Purpose**: Document technology decisions, best practices, and implementation patterns for the NexoVoz voice assistant frontend

## Research Areas

### 1. Web Speech API Integration

**Decision**: Use browser-native Web Speech API for MVP speech-to-text

**Rationale**:

- Zero cost for MVP (no cloud API fees)
- No API key management or quota limits
- Low latency (processing happens in browser)
- Chrome/Edge desktop have mature, stable implementations
- Sufficient accuracy for Spanish (es-CO) transcription
- Meets performance goals (<2s partial display, <1s consolidation)

**Best Practices**:

- Always check for both `window.SpeechRecognition` and `window.webkitSpeechRecognition` (vendor prefixes)
- Set `continuous = true` for long-form transcription (prevents auto-stop after short pauses)
- Set `interimResults = true` to enable real-time partial transcript display
- Handle all lifecycle events: `onstart`, `onresult`, `onerror`, `onend`
- Use `event.resultIndex` to avoid processing old results (prevents duplication)
- Iterate only from `resultIndex` forward when processing `onresult`
- Separate interim results (not final) from final results in UI
- Prevent multiple simultaneous `start()` calls (check recognizer state before starting)
- Distinguish between expected termination (`stop()` called) and unexpected (`onend` fired without manual trigger)
- Implement exponential backoff for auto-restart to avoid infinite loops

**Common Pitfalls to Avoid**:

- Reprocessing all results from index 0 (causes transcript duplication)
- Not checking browser support before instantiation (crashes in Firefox/Safari)
- Ignoring `onerror` events (silent failures confuse users)
- Auto-restarting on manual stop (creates uncontrollable loop)
- Not handling permission denial gracefully
- Mixing partial and final transcript text in same UI element

**Adapter Pattern Implementation**:

```typescript
// Abstract interface for future replacement
interface ISpeechRecognitionService {
  isSupported(): boolean;
  requestPermission(): Promise<PermissionState>;
  start(config: RecognitionConfig): void;
  stop(): void;
  abort(): void;
  onPartialResult: Observable<string>;
  onFinalResult: Observable<string>;
  onError: Observable<RecognitionError>;
  onStateChange: Observable<RecognitionState>;
}
```

**Alternatives Considered**:

- **Google Cloud Speech-to-Text**: Rejected for MVP due to cost, API key management complexity, requires audio streaming setup
- **Azure Speech Service**: Rejected for same reasons as Google Cloud
- **Open source models (Whisper, etc.)**: Rejected due to hosting complexity, performance overhead, inference latency
- **Decision**: Web Speech API for MVP, adapter pattern allows easy migration to cloud services post-MVP if needed

---

### 2. Angular Signals for State Management

**Decision**: Use Angular Signals for global and local state (no NgRx in MVP)

**Rationale**:

- Native Angular 17+ feature (no additional dependencies)
- Simpler mental model than NgRx for small-to-medium state
- Excellent TypeScript integration and type safety
- Automatic change detection optimization with OnPush
- `computed()` provides derived state without manual selectors
- `effect()` enables reactive side effects
- Meets MVP complexity needs (single user, moderate state size)
- Easier onboarding for developers unfamiliar with Redux patterns

**Best Practices**:

- Expose signals as `readonly` from stores (prevent external mutation)
- Use `computed()` for derived state instead of duplicating data
- Centralize state updates in store methods (no direct `set()` calls from components)
- Use descriptive signal names: `isListening()` not `listening()`
- Group related signals in dedicated store services
- Leverage `toSignal()` for RxJS-to-Signal bridges (HTTP responses)
- Use `effect()` sparingly, prefer `computed()` for derivations
- Document state transitions explicitly (idle → listening → paused → stopped)

**Store Structure Pattern**:

```typescript
@Injectable({ providedIn: "root" })
export class TranscriptionStore {
  // Private writable signals
  private readonly _sessionStatus = signal<SessionStatus>("idle");
  private readonly _partialTranscript = signal<string>("");
  private readonly _finalTranscript = signal<string>("");

  // Public readonly signals
  readonly sessionStatus = this._sessionStatus.asReadonly();
  readonly partialTranscript = this._partialTranscript.asReadonly();
  readonly finalTranscript = this._finalTranscript.asReadonly();

  // Computed derived state
  readonly isListening = computed(() => this._sessionStatus() === "listening");
  readonly hasContent = computed(() => this._finalTranscript().length > 0);

  // State transition methods
  startListening(sessionId: string): void {
    /* validate + update */
  }
  appendPartial(text: string): void {
    /* update */
  }
  consolidateFinal(text: string): void {
    /* update */
  }
}
```

**Alternatives Considered**:

- **NgRx**: Rejected as over-engineering for MVP (adds boilerplate, learning curve, testing complexity)
- **Akita**: Rejected to avoid external dependency when Angular Signals suffice
- **RxJS BehaviorSubject stores**: Rejected because Signals provide better ergonomics and integration
- **Decision**: Signals for MVP, migration path to NgRx exists if state complexity grows significantly

---

### 3. Feature-First Architecture with Lazy Loading

**Decision**: Organize by features, lazy load all routes

**Rationale**:

- Aligns with Constitution Principle II (Feature-First Architecture)
- Reduces initial bundle size (only load assistant feature on startup)
- Enables independent development and testing of features
- Clear ownership boundaries (history team owns history/, etc.)
- Prevents circular dependencies through enforced boundaries
- Scales better than layer-first (all components/, all services/)
- Matches Angular best practices and community conventions

**Best Practices**:

- Each feature has `pages/`, `components/`, `[feature].routes.ts`
- Page components are containers (smart), feature components are presentational (dumb)
- Features never import from other features (use shared/ or core/)
- Shared components must be truly reusable (3+ feature usage)
- Core services are singleton and infrastructure-focused
- Use route-level lazy loading: `loadChildren: () => import('./features/history/history.routes')`
- Preload strategy: `PreloadAllModules` for better UX after initial load

**Route Configuration Pattern**:

```typescript
// app.routes.ts
export const routes: Routes = [
  { path: "", redirectTo: "/assistant", pathMatch: "full" },
  {
    path: "assistant",
    loadChildren: () => import("./features/assistant/assistant.routes"),
  },
  {
    path: "history",
    loadChildren: () => import("./features/history/history.routes"),
  },
  {
    path: "session/:id",
    loadChildren: () =>
      import("./features/session-detail/session-detail.routes"),
  },
  {
    path: "settings",
    loadChildren: () => import("./features/settings/settings.routes"),
  },
];
```

**Alternatives Considered**:

- **Layer-first architecture** (components/, services/, models/): Rejected due to poor scalability and feature boundaries
- **Monolithic structure**: Rejected due to large initial bundle size
- **Micro-frontends**: Rejected as over-engineering for single-user MVP
- **Decision**: Feature-first with lazy loading balances simplicity and scalability

---

### 4. TypeScript Strict Mode & Type Safety

**Decision**: Enable TypeScript strict mode, enforce explicit typing

**Rationale**:

- Aligns with Constitution Principle IV (Type Safety & API Contracts)
- Catches errors at compile time instead of runtime
- Improves IDE autocomplete and refactoring confidence
- Documents intent through types (self-documenting code)
- Prevents common bugs (null/undefined, type mismatches)
- Required for professional-grade Angular applications
- Enforces contracts between frontend and backend APIs

**Best Practices**:

- No `any` types except for legitimate external API boundaries (document justification)
- Use union types for state: `type SessionStatus = 'idle' | 'listening' | 'paused' | 'stopped' | 'error';`
- Define DTOs for all backend interactions (request/response pairs)
- Explicit return types on all service methods
- Use `unknown` instead of `any` when type is truly unknown (forces type checking)
- Leverage type guards for runtime type validation
- Use `satisfies` operator for type checking without widening

**DTO Pattern**:

```typescript
// Request DTOs
export interface CreateSessionRequest {
  language: string;
  autoRestartEnabled: boolean;
}

// Response DTOs
export interface CreateSessionResponse {
  sessionId: string;
  createdAt: string; // ISO 8601
}

// Service method with explicit types
createSession(request: CreateSessionRequest): Observable<CreateSessionResponse> {
  return this.http.post<CreateSessionResponse>('/api/sessions', request);
}
```

**Alternatives Considered**:

- **Loose typing with `any`**: Rejected due to runtime error risk
- **Partial strict mode**: Rejected because inconsistency leads to confusion
- **External validation libraries (Zod, io-ts)**: Deferred to post-MVP (adds dependency, complexity)
- **Decision**: Native TypeScript strict mode for MVP, validation libraries can be added later if runtime validation needs grow

---

### 5. SCSS with Theme Architecture

**Decision**: Use SCSS for styling, prepare theme architecture for future dark mode

**Rationale**:

- More powerful than plain CSS (variables, mixins, nesting, functions)
- Widely supported in Angular ecosystem
- Enables theme architecture without runtime overhead (compile-time)
- Better organization through partials and imports
- CSS custom properties (CSS variables) enable runtime theme switching
- Aligns with Constitution Principle V (prepare extension points)

**Best Practices**:

- Define CSS custom properties in `:root` for theme values
- Use SCSS variables for build-time constants (breakpoints, z-index scale)
- Organize styles: `_variables.scss`, `_mixins.scss`, `_theme.scss`, `global.scss`
- Component styles should be scoped (default Angular encapsulation)
- Use BEM-like naming for shared components (avoid global class conflicts)
- Leverage Angular's `::ng-deep` sparingly (only for third-party overrides)
- Mobile-first responsive design with min-width media queries

**Theme Architecture Pattern**:

```scss
// _theme.scss
:root {
  // Light theme (default MVP)
  --color-primary: #3b82f6;
  --color-background: #ffffff;
  --color-text: #1f2937;
  --color-surface: #f3f4f6;

  // Prepared for dark mode (post-MVP)
  // [data-theme='dark'] & {
  //   --color-background: #1f2937;
  //   --color-text: #f3f4f6;
  // }
}

// Usage in components
.mic-button {
  background-color: var(--color-primary);
  color: var(--color-background);
}
```

**Alternatives Considered**:

- **Tailwind CSS**: Rejected to avoid additional build tooling and utility-class HTML clutter
- **Plain CSS**: Rejected due to lack of variables, mixins, and organizational features
- **CSS-in-JS (styled-components)**: Rejected due to Angular ecosystem mismatch and runtime overhead
- **Decision**: SCSS with CSS custom properties balances power and simplicity

---

### 6. Backend Integration Strategy

**Decision**: HttpClient with typed DTOs, no local database or caching layer

**Rationale**:

- Backend is source of truth for session persistence
- Angular HttpClient provides robust observable-based API
- Type safety through DTOs prevents integration bugs
- RxJS operators enable error handling, retries, and transformations
- No offline mode in MVP (internet connection required)
- LocalStorage only for user preferences (language, shortcuts)

**Best Practices**:

- Create dedicated API service per resource (TranscriptionSessionApiService, ExportApiService)
- Use environment files for backend base URL configuration
- Implement centralized error handling (HttpInterceptor for global errors)
- Add loading states to UI during HTTP requests
- Use `toSignal()` to convert observables to signals for reactive state
- Implement retry logic for transient failures (network errors)
- Show user-friendly error messages (not raw HTTP errors)

**API Service Pattern**:

```typescript
@Injectable({ providedIn: "root" })
export class TranscriptionSessionApiService {
  private readonly baseUrl = inject(BACKEND_BASE_URL);
  private readonly http = inject(HttpClient);

  createSession(
    request: CreateSessionRequest,
  ): Observable<CreateSessionResponse> {
    return this.http
      .post<CreateSessionResponse>(`${this.baseUrl}/api/sessions`, request)
      .pipe(retry({ count: 2, delay: 1000 }), catchError(this.handleError));
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    // Transform HTTP errors to domain errors
    const domainError = transformHttpError(error);
    return throwError(() => domainError);
  }
}
```

**Endpoint Contracts** (defined by backend, consumed by frontend):

- `POST /api/sessions` → Create new session
- `PUT /api/sessions/{id}/partial` → Update partial transcript
- `PUT /api/sessions/{id}/final` → Append final transcript
- `PUT /api/sessions/{id}/status` → Update session status
- `PUT /api/sessions/{id}/content` → Update edited transcript
- `GET /api/sessions` → List all sessions
- `GET /api/sessions/{id}` → Get session detail
- `GET /api/sessions/{id}/export/txt` → Download TXT export
- `GET /api/sessions/{id}/export/json` → Download JSON export
- `DELETE /api/sessions/{id}` → Delete session

**Alternatives Considered**:

- **IndexedDB for offline mode**: Rejected due to complexity and out-of-scope for MVP
- **GraphQL instead of REST**: Rejected to avoid backend changes and additional complexity
- **WebSockets for real-time sync**: Rejected as unnecessary (polling sufficient for partial updates)
- **Decision**: Simple REST with typed DTOs, can add WebSockets or offline mode post-MVP if needed

---

### 7. Error Handling & User Feedback

**Decision**: Explicit error states for all failure scenarios

**Rationale**:

- Constitution Principle III requires clear state communication
- Web Speech API has limited browser support (must detect and inform)
- Backend connectivity issues are inevitable (network failures, server errors)
- Microphone permissions can be denied
- Users need actionable recovery steps (not just "Error occurred")

**Best Practices**:

- Define typed error states: `BrowserNotSupported`, `PermissionDenied`, `NetworkError`, `RecognitionFailed`, `BackendError`
- Show error message with context and recovery action
- Use visual indicators: error badge, warning icon, disabled state
- Provide retry/reload actions for recoverable errors
- Log technical details to console for debugging
- Graceful degradation: disable features when not supported (not hide entire app)

**Error State Patterns**:

```typescript
type AppError =
  | { type: 'BROWSER_NOT_SUPPORTED'; browser: string }
  | { type: 'PERMISSION_DENIED'; permission: 'microphone' }
  | { type: 'RECOGNITION_FAILED'; reason: string }
  | { type: 'BACKEND_UNREACHABLE'; endpoint: string }
  | { type: 'SESSION_NOT_FOUND'; sessionId: string };

// UI displays based on error type
<div *ngIf="error()?.type === 'BROWSER_NOT_SUPPORTED'">
  <p>Your browser ({{ error().browser }}) does not support speech recognition.</p>
  <p>Please use Chrome or Edge desktop browsers.</p>
</div>
```

**Alternatives Considered**:

- **Generic "Something went wrong" messages**: Rejected due to poor UX
- **Silent failures with console logging only**: Rejected due to user confusion
- **Modal dialogs for all errors**: Rejected as too intrusive (use inline messages)
- **Decision**: Typed error states with contextual, actionable messages

---

### 8. Performance Optimization Strategies

**Decision**: OnPush change detection, lazy loading, minimal re-renders

**Rationale**:

- Real-time transcription generates frequent updates (partial results every 100-200ms)
- Must maintain 60fps UI responsiveness during continuous transcription
- 2-hour sessions generate large transcript strings (performance risk)
- Angular Signals with OnPush provides optimal rendering efficiency

**Best Practices**:

- Use `ChangeDetectionStrategy.OnPush` on all components
- Signals automatically trigger OnPush change detection (no manual `markForCheck()`)
- Debounce backend sync for partial transcripts (avoid excessive HTTP calls)
- Use virtual scrolling for long transcript display (Angular CDK)
- Memoize expensive computed values
- Lazy load feature routes (reduce initial bundle)
- Preload secondary routes after initial render
- Tree-shake unused Angular modules

**Debounce Pattern for Partial Sync**:

```typescript
private readonly partialTranscript$ = toObservable(this.store.partialTranscript);

constructor() {
  // Sync partial transcript to backend every 3 seconds (not on every word)
  this.partialTranscript$.pipe(
    debounceTime(3000),
    distinctUntilChanged(),
    switchMap(text => this.api.updatePartial(this.store.sessionId(), { partialText: text }))
  ).subscribe();
}
```

**Alternatives Considered**:

- **Default change detection**: Rejected due to unnecessary re-renders
- **Manual change detection**: Rejected as error-prone and verbose
- **Sync partial on every result**: Rejected due to excessive backend load
- **Decision**: OnPush + Signals + debounced sync balances performance and backend efficiency

---

## Summary of Key Decisions

| Area                | Decision                     | Rationale                                           |
| ------------------- | ---------------------------- | --------------------------------------------------- |
| Speech-to-Text      | Web Speech API               | Zero cost, low latency, mature Chrome/Edge support  |
| State Management    | Angular Signals              | Native, simple, type-safe, sufficient for MVP       |
| Architecture        | Feature-first + lazy loading | Scalable, clear boundaries, small initial bundle    |
| Typing              | Strict TypeScript            | Type safety prevents errors, documents contracts    |
| Styling             | SCSS + CSS variables         | Powerful, theme-ready, no runtime overhead          |
| Backend Integration | HttpClient + typed DTOs      | Observable-based, type-safe, retry logic            |
| Error Handling      | Typed error states           | Clear communication, actionable recovery            |
| Performance         | OnPush + debounced sync      | 60fps during transcription, efficient backend calls |

All decisions align with the five core constitution principles and support the MVP-first, scale-ready philosophy.

**Next Steps**: Proceed to Phase 1 to define data models, API contracts, and development quickstart guide.
