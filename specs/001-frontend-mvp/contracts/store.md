# Global Store Contract

**Feature**: NexoVoz Frontend MVP  
**Purpose**: Define the signal-based global state management contract  
**Implementation**: `src/app/core/stores/transcription.store.ts`

---

## Overview

The `TranscriptionStore` is a singleton service that manages global application state using Angular Signals. It provides:

1. **Centralized state** - Single source of truth for transcription, sessions, UI state
2. **Reactive signals** - Automatic component updates with OnPush change detection
3. **Computed values** - Derived state without manual calculation
4. **State encapsulation** - Private signals, public readonly access
5. **Explicit mutations** - State changes only through store methods

This follows the **Signal Store pattern** - simpler than NgRx for MVP while maintaining clear state boundaries.

---

## Store Interface

### TranscriptionStore

**File**: `src/app/core/stores/transcription.store.ts`

```typescript
@Injectable({ providedIn: "root" })
export class TranscriptionStore {
  // ========================================
  // READONLY SIGNALS (Public API)
  // ========================================

  // Platform support
  readonly browserSupport: Signal<BrowserSupportStatus | null>;

  // Current session state
  readonly currentSession: Signal<TranscriptionSession | null>;
  readonly sessionStatus: Signal<SessionStatus>;
  readonly sessionId: Signal<string | null>;

  // Transcripts
  readonly partialTranscript: Signal<string>;
  readonly finalTranscript: Signal<string>;
  readonly editableTranscript: Signal<string>;

  // Recognition state
  readonly recognitionState: Signal<RecognitionState>;

  // History
  readonly sessions: Signal<SessionListItem[]>;
  readonly selectedSession: Signal<SessionDetail | null>;
  readonly historyLoading: Signal<boolean>;

  // UI state
  readonly loading: Signal<boolean>;
  readonly saving: Signal<boolean>;
  readonly exporting: Signal<boolean>;
  readonly error: Signal<AppError | null>;

  // User settings (persisted to LocalStorage)
  readonly settings: Signal<UserSettings>;

  // ========================================
  // COMPUTED SIGNALS (Derived State)
  // ========================================

  readonly isListening: Signal<boolean>;
  readonly isPaused: Signal<boolean>;
  readonly isStopped: Signal<boolean>;
  readonly isIdle: Signal<boolean>;
  readonly hasError: Signal<boolean>;

  readonly hasPartialContent: Signal<boolean>;
  readonly hasFinalContent: Signal<boolean>;
  readonly hasEditedContent: Signal<boolean>;

  readonly canStart: Signal<boolean>;
  readonly canPause: Signal<boolean>;
  readonly canResume: Signal<boolean>;
  readonly canStop: Signal<boolean>;
  readonly canClear: Signal<boolean>;
  readonly canSave: Signal<boolean>;
  readonly canExport: Signal<boolean>;

  readonly wordCount: Signal<number>;
  readonly characterCount: Signal<number>;

  readonly isBrowserSupported: Signal<boolean>;
  readonly isMicrophonePermissionGranted: Signal<boolean>;

  // ========================================
  // STATE MUTATION METHODS
  // ========================================

  // Browser support
  setBrowserSupport(status: BrowserSupportStatus): void;

  // Session lifecycle
  createSession(sessionId: string, language: string): void;
  startListening(): void;
  pauseListening(): void;
  resumeListening(): void;
  stopListening(manual: boolean): void;
  clearSession(): void;

  // Transcripts
  updatePartialTranscript(text: string): void;
  appendFinalTranscript(text: string): void;
  setEditableTranscript(text: string): void;

  // Recognition state
  setRecognitionState(state: RecognitionState): void;

  // History
  setHistoryLoading(loading: boolean): void;
  setSessions(sessions: SessionListItem[]): void;
  addSession(session: SessionListItem): void;
  removeSession(sessionId: string): void;
  setSelectedSession(session: SessionDetail | null): void;

  // UI state
  setLoading(loading: boolean): void;
  setSaving(saving: boolean): void;
  setExporting(exporting: boolean): void;
  setError(error: AppError | null): void;
  clearError(): void;

  // Settings
  updateLanguage(language: string): void;
  updateKeyboardShortcut(shortcut: KeyboardShortcut): void;
  updateAutoRestartEnabled(enabled: boolean): void;

  // ========================================
  // ASYNC OPERATIONS (with side effects)
  // ========================================

  // Save session to backend
  saveSession(): Promise<void>;

  // Load sessions from backend
  loadSessions(params?: ListSessionsRequest): Promise<void>;

  // Load single session
  loadSession(sessionId: string): Promise<void>;

  // Delete session
  deleteSession(sessionId: string): Promise<void>;

  // Export session
  exportSessionAsTxt(sessionId: string): void;
  exportSessionAsJson(sessionId: string): void;
}
```

---

## Signal Definitions

### Platform Support Signals

```typescript
// Private writable
private readonly _browserSupport = signal<BrowserSupportStatus | null>(null);

// Public readonly
readonly browserSupport = this._browserSupport.asReadonly();

// Computed
readonly isBrowserSupported = computed(() =>
  this._browserSupport()?.isOfficiallySupported ?? false
);

readonly isMicrophonePermissionGranted = computed(() =>
  this._browserSupport()?.microphonePermissionStatus === 'granted'
);
```

---

### Session State Signals

```typescript
// Private writable
private readonly _currentSession = signal<TranscriptionSession | null>(null);
private readonly _sessionStatus = signal<SessionStatus>('idle');
private readonly _sessionId = signal<string | null>(null);

// Public readonly
readonly currentSession = this._currentSession.asReadonly();
readonly sessionStatus = this._sessionStatus.asReadonly();
readonly sessionId = this._sessionId.asReadonly();

// Computed
readonly isListening = computed(() => this._sessionStatus() === 'listening');
readonly isPaused = computed(() => this._sessionStatus() === 'paused');
readonly isStopped = computed(() => this._sessionStatus() === 'stopped');
readonly isIdle = computed(() => this._sessionStatus() === 'idle');
readonly hasError = computed(() => this._sessionStatus() === 'error');
```

---

### Transcript Signals

```typescript
// Private writable
private readonly _partialTranscript = signal<string>('');
private readonly _finalTranscript = signal<string>('');
private readonly _editableTranscript = signal<string>('');

// Public readonly
readonly partialTranscript = this._partialTranscript.asReadonly();
readonly finalTranscript = this._finalTranscript.asReadonly();
readonly editableTranscript = this._editableTranscript.asReadonly();

// Computed
readonly hasPartialContent = computed(() => this._partialTranscript().length > 0);
readonly hasFinalContent = computed(() => this._finalTranscript().length > 0);
readonly hasEditedContent = computed(() => this._editableTranscript().length > 0);

readonly wordCount = computed(() => {
  const text = this._editableTranscript() || this._finalTranscript();
  return text.trim().split(/\s+/).filter(w => w.length > 0).length;
});

readonly characterCount = computed(() => {
  const text = this._editableTranscript() || this._finalTranscript();
  return text.length;
});
```

---

### UI State Signals

```typescript
// Private writable
private readonly _loading = signal<boolean>(false);
private readonly _saving = signal<boolean>(false);
private readonly _exporting = signal<boolean>(false);
private readonly _error = signal<AppError | null>(null);

// Public readonly
readonly loading = this._loading.asReadonly();
readonly saving = this._saving.asReadonly();
readonly exporting = this._exporting.asReadonly();
readonly error = this._error.asReadonly();
```

---

### Control Capability Signals

```typescript
readonly canStart = computed(() =>
  this.isIdle() &&
  this.isBrowserSupported() &&
  this.isMicrophonePermissionGranted() &&
  !this.loading()
);

readonly canPause = computed(() =>
  this.isListening() &&
  !this.loading()
);

readonly canResume = computed(() =>
  this.isPaused() &&
  !this.loading()
);

readonly canStop = computed(() =>
  (this.isListening() || this.isPaused()) &&
  !this.loading()
);

readonly canClear = computed(() =>
  this.hasFinalContent() &&
  !this.loading() &&
  !this.isListening()
);

readonly canSave = computed(() =>
  this.hasEditedContent() &&
  !this.saving() &&
  this.sessionId() !== null
);

readonly canExport = computed(() =>
  this.hasFinalContent() &&
  !this.exporting()
);
```

---

## State Mutation Methods

### Session Lifecycle

```typescript
createSession(sessionId: string, language: string): void {
  this._sessionId.set(sessionId);
  this._sessionStatus.set('idle');
  this._currentSession.set({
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
    segments: []
  });
  this.clearTranscripts();
}

startListening(): void {
  if (!this.canStart()) {
    throw new Error('Cannot start listening in current state');
  }
  this._sessionStatus.set('listening');
  this.updateSessionProperty({ status: 'listening' });
}

pauseListening(): void {
  if (!this.canPause()) {
    throw new Error('Cannot pause listening in current state');
  }
  this._sessionStatus.set('paused');
  this.updateSessionProperty({ status: 'paused' });
}

resumeListening(): void {
  if (!this.canResume()) {
    throw new Error('Cannot resume listening in current state');
  }
  this._sessionStatus.set('listening');
  this.updateSessionProperty({ status: 'listening' });
}

stopListening(manual: boolean): void {
  if (!this.canStop()) {
    throw new Error('Cannot stop listening in current state');
  }
  this._sessionStatus.set('stopped');
  this.updateSessionProperty({
    status: 'stopped',
    manualStop: manual
  });
}

clearSession(): void {
  this._sessionId.set(null);
  this._sessionStatus.set('idle');
  this._currentSession.set(null);
  this.clearTranscripts();
  this.clearError();
}

private clearTranscripts(): void {
  this._partialTranscript.set('');
  this._finalTranscript.set('');
  this._editableTranscript.set('');
}
```

---

### Transcript Updates

```typescript
updatePartialTranscript(text: string): void {
  this._partialTranscript.set(text);
  this.updateSessionProperty({ partialTranscript: text });
}

appendFinalTranscript(text: string): void {
  const current = this._finalTranscript();
  const separator = current.length > 0 ? ' ' : '';
  const updated = current + separator + text;

  this._finalTranscript.set(updated);

  // Also update editable if it's empty (first transcription)
  if (this._editableTranscript().length === 0) {
    this._editableTranscript.set(updated);
  }

  this.updateSessionProperty({
    finalTranscript: updated,
    updatedAt: new Date().toISOString()
  });

  // Clear partial after consolidating
  this._partialTranscript.set('');
}

setEditableTranscript(text: string): void {
  this._editableTranscript.set(text);
  this.updateSessionProperty({ editableTranscript: text });
}
```

---

### Async Operations

```typescript
async saveSession(): Promise<void> {
  if (!this.canSave()) {
    throw new Error('Cannot save session in current state');
  }

  const sessionId = this._sessionId();
  const editedTranscript = this._editableTranscript();

  if (!sessionId) {
    throw new Error('No active session to save');
  }

  this._saving.set(true);
  this.clearError();

  try {
    await firstValueFrom(
      this.api.updateContent(sessionId, { editedTranscript })
    );

    this.updateSessionProperty({
      editableTranscript,
      updatedAt: new Date().toISOString()
    });
  } catch (error) {
    this.setError({
      type: 'NETWORK_ERROR',
      message: 'Failed to save session'
    });
    throw error;
  } finally {
    this._saving.set(false);
  }
}

async loadSessions(params?: ListSessionsRequest): Promise<void> {
  this._historyLoading.set(true);
  this.clearError();

  try {
    const response = await firstValueFrom(
      this.api.listSessions(params)
    );

    this._sessions.set(response.sessions);
  } catch (error) {
    this.setError({
      type: 'NETWORK_ERROR',
      message: 'Failed to load sessions'
    });
    throw error;
  } finally {
    this._historyLoading.set(false);
  }
}

async loadSession(sessionId: string): Promise<void> {
  this._loading.set(true);
  this.clearError();

  try {
    const response = await firstValueFrom(
      this.api.getSession(sessionId)
    );

    this._selectedSession.set(response.session);
  } catch (error) {
    this.setError({
      type: 'SESSION_NOT_FOUND',
      sessionId
    });
    throw error;
  } finally {
    this._loading.set(false);
  }
}

async deleteSession(sessionId: string): Promise<void> {
  this._loading.set(true);
  this.clearError();

  try {
    await firstValueFrom(
      this.api.deleteSession(sessionId)
    );

    this.removeSession(sessionId);
  } catch (error) {
    this.setError({
      type: 'NETWORK_ERROR',
      message: 'Failed to delete session'
    });
    throw error;
  } finally {
    this._loading.set(false);
  }
}
```

---

## Usage Examples

### In Component (Container)

```typescript
@Component({
  selector: "app-assistant-page",
  template: `
    <div class="assistant">
      <app-mic-button
        [disabled]="!store.canStart()"
        [isListening]="store.isListening()"
        (click)="handleMicClick()"
      >
      </app-mic-button>

      <app-transcript-panel
        [partialText]="store.partialTranscript()"
        [finalText]="store.finalTranscript()"
        [editable]="true"
        (textChange)="store.setEditableTranscript($event)"
      >
      </app-transcript-panel>

      <app-action-toolbar
        [canSave]="store.canSave()"
        [canClear]="store.canClear()"
        [saving]="store.saving()"
        (save)="store.saveSession()"
        (clear)="handleClear()"
      >
      </app-action-toolbar>

      @if (store.error()) {
        <app-error-display [error]="store.error()!" />
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssistantPage {
  readonly store = inject(TranscriptionStore);
  private readonly speechService = inject(SpeechRecognitionService);

  handleMicClick() {
    if (store.canStart()) {
      this.startNewSession();
    } else if (store.canPause()) {
      store.pauseListening();
      this.speechService.stop();
    } else if (store.canResume()) {
      store.resumeListening();
      this.speechService.start(/* config */);
    }
  }

  private async startNewSession() {
    // Create session in backend
    const response = await firstValueFrom(
      this.api.createSession({
        language: "es-CO",
        autoRestartEnabled: this.store.settings().autoRestartEnabled,
      }),
    );

    // Update store
    this.store.createSession(response.sessionId, "es-CO");
    this.store.startListening();

    // Start speech recognition
    this.speechService.start({
      language: "es-CO",
      continuous: true,
      interimResults: true,
      maxAlternatives: 1,
    });
  }
}
```

---

## Testing Strategy

### Unit Tests

```typescript
describe("TranscriptionStore", () => {
  let store: TranscriptionStore;

  beforeEach(() => {
    store = new TranscriptionStore(/* mock dependencies */);
  });

  it("should start in idle state", () => {
    expect(store.sessionStatus()).toBe("idle");
    expect(store.isIdle()).toBe(true);
  });

  it("should transition to listening when started", () => {
    store.createSession("test-id", "es-CO");
    store.startListening();

    expect(store.sessionStatus()).toBe("listening");
    expect(store.isListening()).toBe(true);
    expect(store.canPause()).toBe(true);
  });

  it("should append final transcript correctly", () => {
    store.createSession("test-id", "es-CO");
    store.appendFinalTranscript("Hello");
    store.appendFinalTranscript("world");

    expect(store.finalTranscript()).toBe("Hello world");
  });

  it("should compute canSave correctly", () => {
    store.createSession("test-id", "es-CO");
    expect(store.canSave()).toBe(false); // No content

    store.setEditableTranscript("Some text");
    expect(store.canSave()).toBe(true);

    store.setSaving(true);
    expect(store.canSave()).toBe(false); // Saving in progress
  });
});
```

---

## Notes

- All signals are readonly from outside the store (encapsulation)
- State mutations only through store methods (no direct `set()` calls)
- Computed signals automatically update when dependencies change
- OnPush change detection works automatically with signals
- Settings persisted to LocalStorage on update
- Backend is source of truth for session data
- Error states are typed and provide recovery actions
- Async operations use `firstValueFrom()` to convert observables to promises
