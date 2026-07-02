# Speech Recognition Service Contract

**Feature**: NexoVoz Frontend MVP  
**Purpose**: Define the interface for the Web Speech API adapter service  
**Implementation**: `src/app/core/services/speech-recognition.service.ts`

---

## Overview

The `SpeechRecognitionService` abstracts the browser-native Web Speech API to:

1. Isolate browser API details from the rest of the application
2. Provide a clean, type-safe interface for components and stores
3. Enable future replacement with cloud STT services (Azure, Google, AWS)
4. Handle Web Speech API quirks and browser differences
5. Implement auto-restart logic with exponential backoff

This is an **adapter pattern** - the interface remains stable even if the underlying implementation changes.

---

## Service Interface

### ISpeechRecognitionService

**File**: `src/app/core/services/speech-recognition.service.ts`

```typescript
export interface ISpeechRecognitionService {
  // Capability checks
  isSupported(): boolean;
  getSupportedLanguages(): string[];

  // Permission management
  requestPermission(): Promise<PermissionState>;
  getPermissionStatus(): Promise<PermissionState>;

  // Lifecycle control
  start(config: RecognitionConfig): void;
  stop(): void;
  abort(): void;

  // State observables (RxJS for event streams)
  readonly onPartialResult: Observable<PartialResult>;
  readonly onFinalResult: Observable<FinalResult>;
  readonly onError: Observable<RecognitionError>;
  readonly onStateChange: Observable<RecognitionServiceState>;

  // State queries
  getState(): RecognitionServiceState;
  isActive(): boolean;
}
```

---

## Data Models

### RecognitionConfig

Configuration for starting speech recognition.

```typescript
export interface RecognitionConfig {
  language: string; // BCP 47 code (e.g., 'es-CO', 'en-US')
  continuous: boolean; // true for long-form transcription
  interimResults: boolean; // true to receive partial results
  maxAlternatives: number; // Number of alternative results (default: 1)
}
```

**Defaults for NexoVoz**:

```typescript
{
  language: 'es-CO',
  continuous: true,
  interimResults: true,
  maxAlternatives: 1
}
```

---

### PartialResult

Interim transcription result (not yet finalized).

```typescript
export interface PartialResult {
  transcript: string; // Current partial text
  confidence: number | null; // Usually null for partial results
  timestamp: Date; // When this result was received
}
```

**Usage**:

- Emitted continuously as user speaks
- Replaces previous partial result (not appended)
- Displayed in UI as "currently speaking..."
- Not persisted to backend (ephemeral)

---

### FinalResult

Finalized transcription result.

```typescript
export interface FinalResult {
  transcript: string; // Consolidated text
  confidence: number | null; // Recognition confidence (0.0 to 1.0)
  timestamp: Date; // When this result was finalized
  isFinal: true; // Always true (type discrimination)
}
```

**Usage**:

- Emitted when user pauses or speech segment ends
- Appended to final transcript (not replaced)
- Persisted to backend
- Should be concatenated with previous final results

---

### RecognitionError

Error from speech recognition process.

```typescript
export interface RecognitionError {
  code: RecognitionErrorCode;
  message: string;
  isRecoverable: boolean; // Can auto-restart help?
  originalError?: any; // Browser's native error object
}

export enum RecognitionErrorCode {
  NOT_SUPPORTED = "NOT_SUPPORTED",
  PERMISSION_DENIED = "PERMISSION_DENIED",
  NO_SPEECH = "NO_SPEECH",
  ABORTED = "ABORTED",
  AUDIO_CAPTURE = "AUDIO_CAPTURE",
  NETWORK = "NETWORK",
  NOT_ALLOWED = "NOT_ALLOWED",
  SERVICE_NOT_ALLOWED = "SERVICE_NOT_ALLOWED",
  BAD_GRAMMAR = "BAD_GRAMMAR",
  LANGUAGE_NOT_SUPPORTED = "LANGUAGE_NOT_SUPPORTED",
  UNKNOWN = "UNKNOWN",
}
```

**Error Mapping** (from Web Speech API error codes):

- `not-allowed` → `PERMISSION_DENIED` (user denied microphone)
- `no-speech` → `NO_SPEECH` (no audio detected, auto-restart)
- `audio-capture` → `AUDIO_CAPTURE` (microphone hardware issue)
- `network` → `NETWORK` (network issue with recognition service)
- `aborted` → `ABORTED` (recognition stopped unexpectedly)
- Other → `UNKNOWN`

**Recoverability**:

- `NO_SPEECH`: Recoverable (auto-restart)
- `NETWORK`: Recoverable (retry with backoff)
- `PERMISSION_DENIED`: Not recoverable (user must grant permission)
- `AUDIO_CAPTURE`: Not recoverable (hardware issue)
- `NOT_SUPPORTED`: Not recoverable (browser incompatible)

---

### RecognitionServiceState

Current state of the recognition service.

```typescript
export interface RecognitionServiceState {
  status: RecognitionStatus;
  isInitialized: boolean;
  isListening: boolean;
  currentLanguage: string | null;
  lastError: RecognitionError | null;
  autoRestartAttempts: number;
}

export enum RecognitionStatus {
  IDLE = "IDLE", // Not started yet
  STARTING = "STARTING", // start() called, waiting for onstart
  LISTENING = "LISTENING", // Actively listening
  STOPPING = "STOPPING", // stop() called, waiting for onend
  STOPPED = "STOPPED", // Stopped successfully
  ERROR = "ERROR", // Error occurred
}
```

---

## Implementation Requirements

### Constructor & Initialization

```typescript
@Injectable({ providedIn: "root" })
export class SpeechRecognitionService implements ISpeechRecognitionService {
  private recognizer: SpeechRecognition | null = null;
  private state: RecognitionServiceState;

  private readonly partialResultSubject = new Subject<PartialResult>();
  private readonly finalResultSubject = new Subject<FinalResult>();
  private readonly errorSubject = new Subject<RecognitionError>();
  private readonly stateSubject = new BehaviorSubject<RecognitionServiceState>(
    initialState,
  );

  constructor() {
    this.state = {
      status: RecognitionStatus.IDLE,
      isInitialized: false,
      isListening: false,
      currentLanguage: null,
      lastError: null,
      autoRestartAttempts: 0,
    };
  }
}
```

---

### Capability Detection

```typescript
isSupported(): boolean {
  return !!(
    (window as any).SpeechRecognition ||
    (window as any).webkitSpeechRecognition
  );
}

getSupportedLanguages(): string[] {
  // Web Speech API doesn't expose supported languages
  // Return hardcoded list for MVP
  return ['es-CO', 'es-ES', 'en-US', 'en-GB'];
}
```

---

### Permission Handling

```typescript
async requestPermission(): Promise<PermissionState> {
  try {
    const result = await navigator.permissions.query({ name: 'microphone' as PermissionName });
    return result.state;
  } catch (error) {
    // Fallback: try to start recognizer to trigger permission prompt
    // If it fails, we know permission was denied
    return 'prompt';
  }
}

async getPermissionStatus(): Promise<PermissionState> {
  // Same logic as requestPermission but without triggering prompt
  try {
    const result = await navigator.permissions.query({ name: 'microphone' as PermissionName });
    return result.state;
  } catch {
    return 'prompt';
  }
}
```

---

### Start Recognition

```typescript
start(config: RecognitionConfig): void {
  // Prevent multiple simultaneous starts
  if (this.state.isListening) {
    throw new Error('Recognition already active');
  }

  // Check browser support
  if (!this.isSupported()) {
    this.emitError({
      code: RecognitionErrorCode.NOT_SUPPORTED,
      message: 'Browser does not support speech recognition',
      isRecoverable: false
    });
    return;
  }

  // Create recognizer instance
  const SpeechRecognition = (window as any).SpeechRecognition ||
                            (window as any).webkitSpeechRecognition;
  this.recognizer = new SpeechRecognition();

  // Configure
  this.recognizer.continuous = config.continuous;
  this.recognizer.interimResults = config.interimResults;
  this.recognizer.lang = config.language;
  this.recognizer.maxAlternatives = config.maxAlternatives;

  // Attach event handlers
  this.attachEventHandlers();

  // Start listening
  try {
    this.recognizer.start();
    this.updateState({ status: RecognitionStatus.STARTING, currentLanguage: config.language });
  } catch (error) {
    this.handleStartError(error);
  }
}
```

---

### Stop & Abort

```typescript
stop(): void {
  if (!this.recognizer || !this.state.isListening) {
    return;
  }

  this.updateState({ status: RecognitionStatus.STOPPING });
  this.recognizer.stop();  // Triggers onend with results
}

abort(): void {
  if (!this.recognizer) {
    return;
  }

  this.recognizer.abort();  // Immediate stop, discards pending results
  this.updateState({ status: RecognitionStatus.STOPPED, isListening: false });
}
```

---

### Event Handlers

```typescript
private attachEventHandlers(): void {
  if (!this.recognizer) return;

  this.recognizer.onstart = () => {
    this.updateState({
      status: RecognitionStatus.LISTENING,
      isListening: true,
      autoRestartAttempts: 0  // Reset on successful start
    });
  };

  this.recognizer.onresult = (event: SpeechRecognitionEvent) => {
    // Process results starting from resultIndex (avoid reprocessing)
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const result = event.results[i];
      const transcript = result[0].transcript;
      const confidence = result[0].confidence;

      if (result.isFinal) {
        this.finalResultSubject.next({
          transcript,
          confidence,
          timestamp: new Date(),
          isFinal: true
        });
      } else {
        this.partialResultSubject.next({
          transcript,
          confidence,
          timestamp: new Date()
        });
      }
    }
  };

  this.recognizer.onerror = (event: SpeechRecognitionErrorEvent) => {
    const error = this.mapError(event.error);
    this.errorSubject.next(error);
    this.updateState({ status: RecognitionStatus.ERROR, lastError: error });
  };

  this.recognizer.onend = () => {
    // Check if this was unexpected termination
    const wasListening = this.state.status === RecognitionStatus.LISTENING;
    const notManualStop = this.state.status !== RecognitionStatus.STOPPING;

    if (wasListening && notManualStop) {
      // Unexpected termination - could auto-restart
      this.handleUnexpectedEnd();
    } else {
      // Normal stop
      this.updateState({
        status: RecognitionStatus.STOPPED,
        isListening: false
      });
    }
  };
}
```

---

### Auto-Restart Logic

```typescript
private handleUnexpectedEnd(): void {
  const MAX_RESTART_ATTEMPTS = 5;

  if (this.state.autoRestartAttempts >= MAX_RESTART_ATTEMPTS) {
    this.emitError({
      code: RecognitionErrorCode.UNKNOWN,
      message: `Recognition stopped unexpectedly after ${MAX_RESTART_ATTEMPTS} restart attempts`,
      isRecoverable: false
    });
    this.updateState({ status: RecognitionStatus.ERROR });
    return;
  }

  // Exponential backoff: 1s, 2s, 4s, 8s, 16s
  const backoffMs = Math.pow(2, this.state.autoRestartAttempts) * 1000;

  this.updateState({
    autoRestartAttempts: this.state.autoRestartAttempts + 1
  });

  setTimeout(() => {
    if (this.state.currentLanguage) {
      this.start({
        language: this.state.currentLanguage,
        continuous: true,
        interimResults: true,
        maxAlternatives: 1
      });
    }
  }, backoffMs);
}
```

---

### Error Mapping

```typescript
private mapError(errorCode: string): RecognitionError {
  const errorMap: Record<string, RecognitionErrorCode> = {
    'not-allowed': RecognitionErrorCode.PERMISSION_DENIED,
    'no-speech': RecognitionErrorCode.NO_SPEECH,
    'audio-capture': RecognitionErrorCode.AUDIO_CAPTURE,
    'network': RecognitionErrorCode.NETWORK,
    'aborted': RecognitionErrorCode.ABORTED,
    'bad-grammar': RecognitionErrorCode.BAD_GRAMMAR,
    'language-not-supported': RecognitionErrorCode.LANGUAGE_NOT_SUPPORTED,
    'service-not-allowed': RecognitionErrorCode.SERVICE_NOT_ALLOWED
  };

  const code = errorMap[errorCode] || RecognitionErrorCode.UNKNOWN;
  const isRecoverable = [
    RecognitionErrorCode.NO_SPEECH,
    RecognitionErrorCode.NETWORK
  ].includes(code);

  return {
    code,
    message: this.getErrorMessage(code),
    isRecoverable
  };
}

private getErrorMessage(code: RecognitionErrorCode): string {
  const messages: Record<RecognitionErrorCode, string> = {
    [RecognitionErrorCode.PERMISSION_DENIED]: 'Microphone permission denied',
    [RecognitionErrorCode.NO_SPEECH]: 'No speech detected',
    [RecognitionErrorCode.AUDIO_CAPTURE]: 'Microphone not available',
    [RecognitionErrorCode.NETWORK]: 'Network error',
    [RecognitionErrorCode.ABORTED]: 'Recognition aborted',
    [RecognitionErrorCode.NOT_SUPPORTED]: 'Browser not supported',
    [RecognitionErrorCode.LANGUAGE_NOT_SUPPORTED]: 'Language not supported',
    // ... etc
  };
  return messages[code] || 'Unknown error occurred';
}
```

---

## Usage Example

### In Component

```typescript
@Component({
  /* ... */
})
export class AssistantPage implements OnInit {
  private readonly speechService = inject(SpeechRecognitionService);
  private readonly store = inject(TranscriptionStore);

  ngOnInit() {
    // Subscribe to results
    this.speechService.onPartialResult.subscribe((result) => {
      this.store.updatePartialTranscript(result.transcript);
    });

    this.speechService.onFinalResult.subscribe((result) => {
      this.store.appendFinalTranscript(result.transcript, result.timestamp);
    });

    this.speechService.onError.subscribe((error) => {
      this.store.setError(error);
    });
  }

  startListening() {
    this.speechService.start({
      language: "es-CO",
      continuous: true,
      interimResults: true,
      maxAlternatives: 1,
    });
  }

  stopListening() {
    this.speechService.stop();
  }
}
```

---

## Testing Strategy

### Unit Tests (Mocking Web Speech API)

```typescript
describe("SpeechRecognitionService", () => {
  let service: SpeechRecognitionService;
  let mockRecognizer: jasmine.SpyObj<SpeechRecognition>;

  beforeEach(() => {
    // Mock Web Speech API
    mockRecognizer = jasmine.createSpyObj("SpeechRecognition", [
      "start",
      "stop",
      "abort",
    ]);
    (window as any).SpeechRecognition = jasmine
      .createSpy()
      .and.returnValue(mockRecognizer);

    service = new SpeechRecognitionService();
  });

  it("should detect browser support", () => {
    expect(service.isSupported()).toBe(true);
  });

  it("should start recognition with correct config", () => {
    service.start({
      language: "es-CO",
      continuous: true,
      interimResults: true,
      maxAlternatives: 1,
    });

    expect(mockRecognizer.start).toHaveBeenCalled();
    expect(mockRecognizer.lang).toBe("es-CO");
    expect(mockRecognizer.continuous).toBe(true);
  });

  // ... more tests
});
```

---

## Future Replacement Strategy

To replace Web Speech API with a cloud service:

1. Create new service implementing `ISpeechRecognitionService`
2. Update DI provider in `app.config.ts`
3. No changes to components or store required (interface remains same)

Example with Azure Speech:

```typescript
@Injectable({ providedIn: "root" })
export class AzureSpeechService implements ISpeechRecognitionService {
  // Implement same interface using Azure Speech SDK
  // All components continue to work without changes
}
```

---

## Notes

- Web Speech API is only supported in Chrome and Edge (Chromium-based browsers)
- Firefox and Safari have limited or no support
- `continuous: true` prevents auto-stop after short pauses
- `interimResults: true` enables real-time partial transcript display
- Always use `event.resultIndex` to avoid reprocessing old results
- Auto-restart with exponential backoff prevents infinite loops
- Error handling must be comprehensive (many failure modes)
