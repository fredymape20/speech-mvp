# Feature Specification: NexoVoz Frontend MVP

**Feature Branch**: `001-frontend-mvp`

**Created**: 2026-07-01

**Status**: Draft

**Input**: User description: "Necesito especificar e implementar el frontend MVP de una aplicación web llamada NexoVoz - asistente de voz minimalista con transcripción en tiempo real, gestión de sesiones, historial y exportación."

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Real-time Voice Transcription (Priority: P1)

As a user, I want to activate my microphone and see my spoken words transcribed in real-time on the screen, so I can capture my thoughts immediately without typing.

**Why this priority**: This is the core value proposition of NexoVoz. Without working voice transcription, the application has no purpose. All other features depend on this foundation.

**Independent Test**: Can be fully tested by opening the assistant page, clicking the microphone button, speaking, and verifying that partial text appears in real-time and final text is consolidated. Delivers standalone value as a simple voice-to-text tool.

**Acceptance Scenarios**:

1. **Given** I'm on the assistant page with a supported browser, **When** I click the microphone button, **Then** the app requests microphone permission and begins listening
2. **Given** the app is listening, **When** I speak a sentence, **Then** I see partial transcript updating in real-time as I speak
3. **Given** the app is listening, **When** I pause speaking, **Then** the partial transcript consolidates into final transcript
4. **Given** I have final transcript text, **When** I continue speaking, **Then** new text is appended to the existing final transcript
5. **Given** the app is listening, **When** I click stop, **Then** listening stops and the final transcript remains visible
6. **Given** I have transcribed text, **When** I click clear, **Then** the transcript is removed and I can start fresh

---

### User Story 2 - Session Persistence (Priority: P2)

As a user, I want to save my transcription sessions so I can return to them later and not lose my work.

**Why this priority**: Without persistence, users lose their transcriptions when closing the browser. This transforms the app from a disposable tool to a reliable productivity assistant.

**Independent Test**: Can be tested by transcribing text, saving the session, refreshing the browser, navigating to history, and verifying the session is preserved. Delivers value as a persistent note-taking tool.

**Acceptance Scenarios**:

1. **Given** I have transcribed text, **When** I click save, **Then** the session is stored in the backend with a unique identifier
2. **Given** I'm transcribing, **When** the session is created, **Then** partial transcripts are periodically synchronized to the backend
3. **Given** I have a saved session, **When** I navigate away and return, **Then** I can continue from where I left off
4. **Given** I have edited the transcript manually, **When** I save, **Then** my edits are persisted to the backend
5. **Given** the backend is unreachable, **When** I try to save, **Then** I see a clear error message and my local transcript remains intact

---

### User Story 3 - Manual Transcript Editing (Priority: P2)

As a user, I want to edit the transcribed text manually so I can correct recognition errors or add additional information.

**Why this priority**: Speech recognition is imperfect. The ability to refine transcripts makes the output professional and accurate.

**Independent Test**: Can be tested by transcribing text, clicking into the final transcript area, typing changes, and verifying the edits are reflected. Delivers value as an enhancement to automated transcription.

**Acceptance Scenarios**:

1. **Given** I have final transcript text, **When** I click on the transcript area, **Then** it becomes editable with cursor positioning
2. **Given** the transcript is editable, **When** I type or delete text, **Then** my changes are reflected immediately
3. **Given** I've edited the transcript, **When** I save the session, **Then** the edited version is stored
4. **Given** I'm editing, **When** the app is still listening, **Then** new automated transcriptions append without overwriting my edits
5. **Given** I've made edits, **When** I click clear, **Then** I receive confirmation before discarding changes

---

### User Story 4 - Session History Browsing (Priority: P3)

As a user, I want to view a list of all my previous transcription sessions so I can find and revisit past conversations or notes.

**Why this priority**: As users accumulate sessions, they need a way to navigate and retrieve them. This adds organizational value beyond single-session use.

**Independent Test**: Can be tested by saving multiple sessions, navigating to history page, and verifying all sessions are listed with metadata. Delivers value as a session library.

**Acceptance Scenarios**:

1. **Given** I have saved multiple sessions, **When** I navigate to the history page, **Then** I see a list of all sessions with timestamps and previews
2. **Given** I'm viewing the history list, **When** I click on a session, **Then** I'm taken to the session detail page
3. **Given** I'm on the history page, **When** I use the search filter, **Then** the list updates to show only matching sessions
4. **Given** I'm viewing a session in history, **When** I click delete, **Then** I receive confirmation and the session is removed from backend and list
5. **Given** the history list is empty, **When** I visit the page, **Then** I see an empty state with guidance to create my first session

---

### User Story 5 - Session Export (Priority: P3)

As a user, I want to export my transcriptions as TXT or JSON files so I can use them in other applications or archive them externally.

**Why this priority**: Export functionality adds portability and integration with external workflows, making the app more versatile.

**Independent Test**: Can be tested by creating a session, clicking export, and verifying the file downloads with correct content. Delivers value as a data portability feature.

**Acceptance Scenarios**:

1. **Given** I'm viewing a session, **When** I click "Export as TXT", **Then** a plain text file downloads with the transcript content
2. **Given** I'm viewing a session, **When** I click "Export as JSON", **Then** a JSON file downloads with complete session metadata and transcript
3. **Given** I'm on the history page, **When** I click export on a session card, **Then** export options appear and I can download without opening the full detail
4. **Given** the backend export service fails, **When** I attempt export, **Then** I see a clear error message
5. **Given** a large transcript, **When** I export, **Then** the download completes successfully regardless of size

---

### User Story 6 - Listening Control (Priority: P1)

As a user, I want to pause and resume listening so I can control when the app captures audio without stopping the entire session.

**Why this priority**: Users need control over when audio is captured (e.g., during interruptions, phone calls, private conversations).

**Independent Test**: Can be tested by starting listening, clicking pause, verifying audio capture stops, clicking resume, and confirming capture restarts. Delivers value as privacy control.

**Acceptance Scenarios**:

1. **Given** the app is listening, **When** I click pause, **Then** audio capture stops and the UI shows paused state
2. **Given** the app is paused, **When** I click resume, **Then** audio capture restarts from where it left off
3. **Given** the app is paused, **When** I speak, **Then** no new transcription appears
4. **Given** I pause and resume multiple times, **When** I review the final transcript, **Then** all captured segments are preserved without duplication
5. **Given** the app is paused, **When** I click stop, **Then** the session ends without needing to resume first

---

### User Story 7 - Browser Compatibility & Permissions (Priority: P1)

As a user, I need clear feedback about browser support and microphone permissions so I understand if the app will work on my device.

**Why this priority**: Web Speech API has limited browser support. Users must know immediately if their environment is compatible to avoid frustration.

**Independent Test**: Can be tested by opening the app in unsupported browsers (Firefox, Safari) or denying microphone permission and verifying clear messaging appears. Delivers value as transparent compatibility communication.

**Acceptance Scenarios**:

1. **Given** I open the app in an unsupported browser, **When** the app loads, **Then** I see a clear message indicating browser is not supported with recommended alternatives
2. **Given** I'm using Chrome, **When** I deny microphone permission, **Then** I see a message explaining how to grant permission with recovery steps
3. **Given** I'm using a supported browser, **When** microphone permission is granted, **Then** I see a ready state and can start listening
4. **Given** the app detects no Web Speech API support, **When** I attempt to start, **Then** the microphone button is disabled with explanatory tooltip
5. **Given** I've previously denied permissions, **When** I visit settings, **Then** I see my current permission status and instructions to enable

---

### User Story 8 - Settings & Configuration (Priority: P4)

As a user, I want to configure language, keyboard shortcuts, and auto-restart behavior so I can customize the app to my preferences.

**Why this priority**: Customization improves user experience but is not essential for core functionality. Can be added after core features are stable.

**Independent Test**: Can be tested by navigating to settings, changing language, saving, and verifying the change persists. Delivers value as personalization.

**Acceptance Scenarios**:

1. **Given** I'm on the settings page, **When** I change the language from es-CO to another option, **Then** the change is applied to the recognition service
2. **Given** I'm on settings, **When** I configure a keyboard shortcut, **Then** pressing that shortcut starts/stops listening from any page
3. **Given** I enable auto-restart, **When** the recognizer stops unexpectedly, **Then** the app automatically restarts listening
4. **Given** I disable auto-restart, **When** the recognizer stops unexpectedly, **Then** the app shows an error and waits for manual restart
5. **Given** I'm on settings, **When** I view browser compatibility, **Then** I see clear information about current browser and supported features

---

### Edge Cases

- **What happens when Web Speech API stops unexpectedly during active listening?**  
  The app should detect the unexpected termination, log the reason, and either auto-restart (if enabled in settings) or show an error message with manual restart option.

- **How does the system handle loss of backend connectivity during transcription?**  
  Transcription should continue locally. When connectivity is restored, the app should sync pending partial/final transcripts. User should see connectivity status indicator.

- **What if the user switches browser tabs while listening?**  
  Listening should continue in the background. Some browsers may throttle or pause, so the app should detect and handle this gracefully with auto-restart if needed.

- **How are partial and final transcripts separated to avoid duplication?**  
  The implementation must use `event.resultIndex` correctly, only appending new final results and replacing the partial display completely with each update.

- **What if the user starts multiple transcription sessions rapidly?**  
  The service must prevent multiple simultaneous `start()` calls to the recognizer. Each new session should properly clean up the previous one.

- **How does manual editing interact with ongoing recognition?**  
  New automated transcriptions should append to the end of the transcript. The cursor position should be preserved. The edited region should not be overwritten.

- **What if a session exists in memory but the backend returns 404 when fetching?**  
  The app should handle data desynchronization gracefully, offering to create a new session or clear the local state.

- **How are very long transcripts handled in the UI?**  
  The transcript panel should use virtual scrolling or pagination if performance degrades. Export functionality should not have size limits.

- **What happens during pause if Web Speech API requires full stop?**  
  Since Web Speech API doesn't have native pause, the app should stop the recognizer but maintain session context. On resume, it starts a new recognizer instance and continues appending to the same session.

- **How is language change handled mid-session?**  
  Language changes should only apply to new sessions. Changing language during an active session should prompt the user to stop and start a new session.

## Requirements _(mandatory)_

### Functional Requirements

#### Core Voice Transcription

- **FR-001**: System MUST use Web Speech API (`window.SpeechRecognition` or `window.webkitSpeechRecognition`) for speech-to-text in the MVP
- **FR-002**: System MUST detect browser support for Web Speech API on application load
- **FR-003**: System MUST request and verify microphone permissions before attempting to start listening
- **FR-004**: System MUST configure recognizer with `continuous = true`, `interimResults = true`, and `lang = es-CO` by default
- **FR-005**: System MUST display partial (interim) transcription results in real-time as the user speaks
- **FR-006**: System MUST consolidate final transcription results separately from partial results
- **FR-007**: System MUST append new final results to existing transcript without duplication
- **FR-008**: System MUST prevent multiple simultaneous calls to `recognizer.start()`
- **FR-009**: System MUST handle recognizer events: `onstart`, `onresult`, `onerror`, `onend`
- **FR-010**: System MUST distinguish between manual stop and unexpected recognizer termination

#### Session Management

- **FR-011**: System MUST create a new session in the backend when starting a new transcription
- **FR-012**: System MUST track session status: `idle`, `listening`, `paused`, `stopped`, `error`
- **FR-013**: System MUST periodically sync partial transcript to backend during active listening
- **FR-014**: System MUST update final transcript in backend when consolidating results
- **FR-015**: System MUST allow users to manually edit the final transcript
- **FR-016**: System MUST persist edited transcripts to the backend on save
- **FR-017**: System MUST maintain session metadata: `sessionId`, `startedAt`, `updatedAt`, `status`, `language`

#### Listening Controls

- **FR-018**: Users MUST be able to start listening via UI button
- **FR-019**: Users MUST be able to pause listening (functionally stop recognition while preserving session context)
- **FR-020**: Users MUST be able to resume listening (restart recognition and continue appending to same session)
- **FR-021**: Users MUST be able to stop listening permanently for the current session
- **FR-022**: Users MUST be able to clear the current transcript (with confirmation if unsaved changes exist)
- **FR-023**: System MUST provide keyboard shortcut for start/stop listening (configurable in settings)

#### History & Retrieval

- **FR-024**: System MUST fetch and display list of saved sessions from backend
- **FR-025**: System MUST show session metadata in history: timestamp, preview, status
- **FR-026**: Users MUST be able to filter or search sessions by text or date
- **FR-027**: Users MUST be able to open a session from history to view full detail
- **FR-028**: Users MUST be able to delete sessions from history (with confirmation)
- **FR-029**: System MUST display empty state when no sessions exist

#### Export Functionality

- **FR-030**: Users MUST be able to export sessions as plain text (TXT) files
- **FR-031**: Users MUST be able to export sessions as structured JSON files
- **FR-032**: Export TXT MUST contain only the final transcript content
- **FR-033**: Export JSON MUST contain complete session metadata and transcript segments
- **FR-034**: System MUST trigger file download from backend export endpoints

#### Error Handling & Compatibility

- **FR-035**: System MUST display clear message when browser does not support Web Speech API
- **FR-036**: System MUST display clear message when microphone permission is denied
- **FR-037**: System MUST display error messages when recognizer fails (with error type)
- **FR-038**: System MUST display connectivity errors when backend is unreachable
- **FR-039**: System MUST provide recovery actions for all error states (retry, manual restart, etc.)
- **FR-040**: System MUST officially support Chrome and Edge desktop browsers in MVP

#### Auto-Restart Behavior

- **FR-041**: System MUST detect when recognizer stops unexpectedly during active session
- **FR-042**: System MUST automatically restart recognizer if auto-restart is enabled in settings
- **FR-043**: System MUST NOT auto-restart if user manually stopped the session
- **FR-044**: System MUST log the reason for unexpected termination
- **FR-045**: System MUST limit auto-restart attempts to prevent infinite loops

#### Settings & Configuration

- **FR-046**: Users MUST be able to view and change recognition language (default: es-CO)
- **FR-047**: Users MUST be able to configure keyboard shortcuts for start/stop
- **FR-048**: Users MUST be able to enable/disable auto-restart behavior
- **FR-049**: System MUST display current browser compatibility status in settings
- **FR-050**: System MUST persist user settings (language, shortcuts, auto-restart) locally
- **FR-051**: Settings MUST include placeholder/preparation for future voice activation command

#### Architecture & Code Quality

- **FR-052**: All components MUST use standalone component architecture (no NgModules)
- **FR-053**: All components MUST use `ChangeDetectionStrategy.OnPush`
- **FR-054**: State management MUST use Angular Signals
- **FR-055**: All routes MUST use lazy loading via Angular Router
- **FR-056**: All TypeScript code MUST use strict typing (no `any` without justification)
- **FR-057**: All file names MUST use kebab-case convention
- **FR-058**: Architecture MUST follow feature-first structure: `core/`, `shared/`, `features/`
- **FR-059**: Speech recognition logic MUST be abstracted to allow future replacement (adapter pattern)

### Key Entities

#### TranscriptionSession

Represents a complete voice transcription session with metadata, status, and transcript content.

**Key Attributes**:

- `sessionId`: Unique identifier
- `startedAt`: Timestamp when session was created
- `updatedAt`: Timestamp of last modification
- `status`: Current session state (idle | listening | paused | stopped | error)
- `language`: Recognition language code (e.g., 'es-CO')
- `partialTranscript`: Current interim transcription text
- `finalTranscript`: Consolidated final transcription text
- `editableTranscript`: User-edited version of final transcript
- `autoRestartEnabled`: Boolean flag for auto-restart behavior
- `manualStop`: Boolean flag indicating user initiated stop

**Relationships**:

- Contains multiple `TranscriptSegment` entries
- Linked to backend session via `sessionId`

#### TranscriptSegment

Represents a discrete chunk of transcribed text with timing information.

**Key Attributes**:

- `segmentId`: Unique identifier
- `sessionId`: Parent session reference
- `text`: Transcribed text content
- `isFinal`: Boolean indicating if result is final or interim
- `timestamp`: When this segment was captured
- `confidence`: Recognition confidence score (if available)

**Relationships**:

- Belongs to one `TranscriptionSession`

#### SessionListItem

Lightweight representation of a session for history list display.

**Key Attributes**:

- `sessionId`: Unique identifier
- `createdAt`: Timestamp
- `preview`: First ~100 characters of transcript
- `status`: Session status
- `wordCount`: Approximate word count

#### SessionDetail

Complete session data for detail view.

**Key Attributes**:

- All `TranscriptionSession` fields
- Full `segments` array
- Complete transcript text
- Edit history metadata (if tracked)

#### BrowserSupportStatus

Platform capability assessment.

**Key Attributes**:

- `speechRecognitionSupported`: Boolean
- `browserName`: Detected browser
- `browserVersion`: Detected version
- `isOfficiallySupported`: Whether browser is Chrome/Edge desktop
- `microphonePermissionStatus`: 'granted' | 'denied' | 'prompt' | 'unknown'

#### RecognitionState

Current state of the speech recognition service.

**Key Attributes**:

- `isActive`: Boolean indicating if recognizer is running
- `isInitialized`: Boolean indicating if recognizer instance exists
- `errorMessage`: Current error if any
- `lastStopReason`: 'manual' | 'unexpected' | 'error' | null

#### API Request/Response Models

**CreateSessionRequest**:

- `language`: string
- `autoRestartEnabled`: boolean

**CreateSessionResponse**:

- `sessionId`: string
- `createdAt`: timestamp

**UpdatePartialTranscriptRequest**:

- `partialText`: string

**AppendFinalTranscriptRequest**:

- `finalText`: string
- `segmentTimestamp`: timestamp

**UpdateSessionStatusRequest**:

- `status`: SessionStatus enum

**UpdateSessionContentRequest**:

- `editedTranscript`: string

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: Users can start listening and see partial transcription within 2 seconds of speaking in supported browsers
- **SC-002**: Final transcript consolidates within 1 second after user stops speaking
- **SC-003**: System handles sessions of up to 2 hours of continuous transcription without performance degradation
- **SC-004**: 95% of users can successfully complete their first voice transcription session without errors (in supported browsers)
- **SC-005**: Session save operations complete within 3 seconds under normal network conditions
- **SC-006**: History page loads and displays up to 100 sessions within 2 seconds
- **SC-007**: Export operations complete within 5 seconds for transcripts up to 10,000 words
- **SC-008**: Unsupported browser detection displays appropriate message within 1 second of app load
- **SC-009**: Microphone permission denial displays clear recovery instructions within 1 second
- **SC-010**: Manual transcript editing updates are reflected in UI within 100ms of keystroke
- **SC-011**: Auto-restart attempts occur within 2 seconds of unexpected recognizer termination
- **SC-012**: Application remains responsive (no UI freezing) during continuous transcription and editing
- **SC-013**: Keyboard shortcuts trigger start/stop within 500ms of activation
- **SC-014**: Language changes in settings apply to new sessions immediately (no app restart required)
- **SC-015**: Users can distinguish between partial and final transcripts through visual design alone

## Assumptions

- Users have stable internet connectivity for backend integration (session persistence and export)
- Users are accessing the application on desktop devices with Chrome or Edge browsers (mobile web browsers are out of scope for MVP)
- Backend ASP.NET Core API is already implemented or will be implemented in parallel with defined contracts
- Backend provides all required endpoints: session CRUD, partial/final transcript updates, export endpoints
- Web Speech API permissions and capabilities remain consistent with current Chrome/Edge implementations
- Users speak clearly enough for Web Speech API to produce usable transcriptions
- The default language (es-CO) is suitable for the primary user base; additional languages can be added through settings
- Session data stored in backend is the source of truth; frontend only caches for UX
- Audio data is NOT stored; only text transcriptions are persisted
- User authentication and multi-user support are explicitly out of scope for MVP
- No offline functionality required in MVP; app requires internet connection
- Performance testing will be conducted manually; automated performance tests are not required for MVP
- Dark mode implementation is deferred to post-MVP; light theme is sufficient initially
- Voice activation by command (e.g., "Hey NexoVoz") is prepared architecturally but not implemented in MVP
- Server-side rendering (SSR) and SEO optimization are not required
- The application will be deployed as a standard web application accessible via URL; installation as PWA is not required for MVP
- File naming conventions follow kebab-case as per Angular community standards
- TypeScript strict mode is acceptable and will not cause migration issues
- VS Code is the primary development environment; other IDEs are not officially supported for development
- Testing framework setup (unit/e2e) is prepared but comprehensive test coverage is not a blocker for MVP launch
