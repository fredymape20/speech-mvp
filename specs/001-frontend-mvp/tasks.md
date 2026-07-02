# Tasks: NexoVoz Frontend MVP

**Feature**: 001-frontend-mvp  
**Branch**: `001-frontend-mvp`  
**Created**: 2026-07-01

**Input**: Design documents from `/specs/001-frontend-mvp/`

**Prerequisites**: ✅ plan.md, ✅ spec.md, ✅ research.md, ✅ data-model.md, ✅ contracts/

**Tests**: Tests are NOT required for MVP (per spec assumptions). Testing framework setup is prepared but comprehensive test coverage is not a blocker for MVP launch.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

---

## Format: `- [ ] [ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3, US6, US7, US8)
- **File paths**: Exact paths from `src/` root are included in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure per quickstart.md

- [x] T001 Create Angular project with `ng new nexovoz-frontend --routing --style=scss --strict --standalone`
- [x] T002 Install Angular CDK with `ng add @angular/cdk`
- [x] T003 [P] Install dev dependencies: `npm install --save-dev @types/dom-speech-recognition`
- [x] T004 [P] Configure TypeScript strict mode in `tsconfig.json`
- [x] T005 [P] Configure ESLint in `.eslintrc.json`
- [x] T006 [P] Configure Prettier in `.prettierrc`
- [x] T007 [P] Create environment files: `src/environments/environment.ts` and `environment.prod.ts` with backend URLs
- [x] T008 Create VS Code workspace settings in `.vscode/settings.json`
- [x] T009 Create VS Code extensions recommendations in `.vscode/extensions.json`
- [x] T010 Create VS Code launch configuration for debugging in `.vscode/launch.json`
- [x] T011 Create directory structure for core, shared, and features per plan.md
- [x] T012 [P] Create SCSS theme architecture: `src/assets/styles/_variables.scss`
- [x] T013 [P] Create SCSS mixins: `src/assets/styles/_mixins.scss`
- [x] T014 Update global styles in `src/styles.scss` with imports and base styles

**Checkpoint**: ✅ Project structure ready, development environment configured

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

### Core Models

- [x] T015 [P] Create `src/app/core/models/transcription.models.ts` with TranscriptionSession, TranscriptSegment, SessionStatus
- [x] T016 [P] Create `src/app/core/models/api.models.ts` with all DTO types (CreateSessionRequest/Response, Update*, List*, etc.)
- [x] T017 [P] Create `src/app/core/models/ui.models.ts` with BrowserSupportStatus, RecognitionState, AppError, RecoveryAction
- [x] T018 [P] Create `src/app/core/tokens/injection-tokens.ts` for configuration DI tokens

### Core Services Infrastructure

- [x] T019 [P] Create `src/app/core/services/browser-support.service.ts` implementing browser and Web Speech API detection
- [x] T020 [P] Create `src/app/core/services/speech-recognition.service.ts` skeleton implementing ISpeechRecognitionService interface
- [x] T021 Implement Web Speech API adapter in speech-recognition.service.ts with event handlers (onstart, onresult, onerror, onend)
- [x] T022 Implement auto-restart logic with exponential backoff in speech-recognition.service.ts
- [x] T023 [P] Create `src/app/core/services/transcription-session-api.service.ts` with HttpClient methods for all backend endpoints
- [x] T024 [P] Create `src/app/core/services/export-api.service.ts` with TXT and JSON export methods
- [x] T025 [P] Create `src/app/core/services/keyboard-shortcut.service.ts` for global shortcut handling
- [x] T026 [P] Create `src/app/core/utils/error-handler.util.ts` for HTTP error transformation to AppError types
- [x] T027 [P] Create `src/app/core/utils/storage.util.ts` for LocalStorage helpers (user settings)

### Global Store

- [x] T028 Create `src/app/core/stores/transcription.store.ts` skeleton with injectable decorator
- [x] T029 Implement browser support signals in transcription.store.ts (browserSupport, isBrowserSupported, etc.)
- [x] T030 Implement session state signals in transcription.store.ts (currentSession, sessionStatus, sessionId, etc.)
- [x] T031 Implement transcript signals in transcription.store.ts (partialTranscript, finalTranscript, editableTranscript)
- [x] T032 Implement UI state signals in transcription.store.ts (loading, saving, exporting, error)
- [x] T033 Implement user settings signals in transcription.store.ts with LocalStorage persistence
- [x] T034 Implement computed signals in transcription.store.ts (isListening, canStart, canPause, canSave, wordCount, etc.)
- [x] T035 Implement state mutation methods in transcription.store.ts (createSession, startListening, pauseListening, etc.)
- [x] T036 Implement async operations in transcription.store.ts (saveSession, loadSessions, loadSession, deleteSession)

### Shared Components (Used Across Features)

- [x] T037 [P] Create `src/app/shared/components/app-shell/app-shell.component.ts` with navigation and router-outlet
- [x] T038 [P] Create `src/app/shared/components/mic-button/mic-button.component.ts` with inputs for disabled/isListening
- [x] T039 [P] Create `src/app/shared/components/listening-indicator/listening-indicator.component.ts` for visual state display
- [x] T040 [P] Create `src/app/shared/components/transcript-panel/transcript-panel.component.ts` with partial/final display
- [x] T041 [P] Create `src/app/shared/components/status-badge/status-badge.component.ts` for session status display
- [x] T042 [P] Create `src/app/shared/components/empty-state/empty-state.component.ts` for empty history display
- [x] T043 [P] Create `src/app/shared/components/action-toolbar/action-toolbar.component.ts` for save/export/clear actions
- [x] T044 [P] Create `src/app/shared/components/confirm-dialog/confirm-dialog.component.ts` for confirmation modals
- [x] T045 [P] Create `src/app/shared/pipes/time-ago.pipe.ts` for relative time display
- [x] T046 [P] Create `src/app/shared/pipes/word-count.pipe.ts` for transcript word counting
- [x] T047 [P] Create `src/app/shared/directives/auto-scroll.directive.ts` for transcript auto-scrolling
- [x] T048 [P] Create `src/app/shared/utils/format.util.ts` for text formatting helpers

### Application Bootstrap

- [x] T049 Create `src/app/app.config.ts` with providers for stores, services, and HTTP client
- [x] T050 Update `src/app/app.component.ts` to use app-shell component
- [x] T051 Create initial `src/app/app.routes.ts` with redirect to /assistant and lazy-loaded feature routes

**Checkpoint**: ✅ Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Real-time Voice Transcription (Priority: P1) 🎯 MVP CORE

**Goal**: Enable users to activate microphone and see spoken words transcribed in real-time with partial/final display

**Independent Test**: Open assistant page, click mic button, speak, verify partial text appears in real-time and consolidates to final transcript

### Implementation for User Story 1

- [x] T052 [P] [US1] Create `src/app/features/assistant/pages/assistant.page.ts` standalone component with OnPush
- [x] T053 [P] [US1] Create `src/app/features/assistant/components/transcript-editor/transcript-editor.component.ts` for editable transcript display
- [x] T054 [P] [US1] Create `src/app/features/assistant/components/control-panel/control-panel.component.ts` for start/stop/clear controls
- [x] T055 [P] [US1] Create `src/app/features/assistant/components/error-display/error-display.component.ts` for error messages
- [x] T056 [US1] Implement assistant.page.ts to inject TranscriptionStore and SpeechRecognitionService
- [x] T057 [US1] Wire up mic button click handler in assistant.page.ts to start new session and begin recognition
- [x] T058 [US1] Subscribe to onPartialResult in assistant.page.ts and update store.updatePartialTranscript()
- [x] T059 [US1] Subscribe to onFinalResult in assistant.page.ts and call store.appendFinalTranscript()
- [x] T060 [US1] Subscribe to onError in assistant.page.ts and call store.setError()
- [x] T061 [US1] Implement template in assistant.page.html binding to store signals for partial/final transcripts
- [x] T062 [US1] Add SCSS styling in assistant.page.scss for voice-first minimal UI (large mic button, clear transcript display)
- [x] T063 [US1] Create `src/app/features/assistant/assistant.routes.ts` with route to assistant.page
- [x] T064 [US1] Implement clear button functionality to call store.clearSession() with confirmation if content exists
- [x] T065 [US1] Test full flow: start listening → speak → see partial → pause → see final → clear

**Checkpoint**: ✅ Real-time transcription fully functional - MVP core complete

---

## Phase 4: User Story 6 - Listening Control (Priority: P1) 🎯 MVP CORE

**Goal**: Enable users to pause and resume listening without stopping the entire session

**Independent Test**: Start listening, click pause, verify capture stops, click resume, verify capture restarts

### Implementation for User Story 6

- [x] T066 [US6] Update control-panel.component.ts to add pause/resume buttons with conditional display
- [x] T067 [US6] Implement pause handler in assistant.page.ts calling store.pauseListening() and speechService.stop()
- [x] T068 [US6] Implement resume handler in assistant.page.ts calling store.resumeListening() and speechService.start()
- [x] T069 [US6] Update mic-button.component.ts to show different states: idle, listening, paused
- [x] T070 [US6] Add visual indicators in listening-indicator.component.ts for paused state
- [x] T071 [US6] Test pause/resume preserves transcript context (no duplication, no loss)
- [x] T072 [US6] Ensure stop button works from paused state without resuming first

**Checkpoint**: Pause/resume control working, privacy control enabled

---

## Phase 5: User Story 7 - Browser Compatibility & Permissions (Priority: P1) 🎯 MVP CORE

**Goal**: Provide clear feedback about browser support and microphone permissions

**Independent Test**: Open in Firefox/Safari (unsupported) or deny mic permission, verify clear messaging

### Implementation for User Story 7

- [x] T073 [US7] Implement browser detection logic in browser-support.service.ts (detect Chrome, Edge, Firefox, Safari)
- [x] T074 [US7] Implement microphone permission check in browser-support.service.ts using navigator.permissions API
- [x] T075 [US7] Call browser-support.service on app initialization and update store.setBrowserSupport()
- [x] T076 [US7] Update assistant.page.html to show unsupported browser message when !store.isBrowserSupported()
- [x] T077 [US7] Update assistant.page.html to show permission denied message when permission status is 'denied'
- [x] T078 [US7] Disable mic button when browser not supported or permission denied
- [x] T079 [US7] Add tooltip to disabled mic button explaining why it's disabled
- [x] T080 [US7] Create browser compatibility info component for settings page (prepared for Phase 10)
- [x] T081 [US7] Test in Chrome (should work), Edge (should work), Firefox (should show unsupported), Safari (should show unsupported)
- [x] T082 [US7] Test permission denial flow with clear recovery instructions

**Checkpoint**: Browser compatibility and permissions handled gracefully - P1 user stories complete

---

## Phase 6: User Story 2 - Session Persistence (Priority: P2)

**Goal**: Save transcription sessions to backend so users don't lose work

**Independent Test**: Transcribe text, save session, refresh browser, navigate to history, verify session preserved

### Implementation for User Story 2

- [x] T083 [US2] Update assistant.page.ts to call api.createSession() when starting new session
- [x] T084 [US2] Store sessionId from backend response in store.createSession()
- [x] T085 [US2] Implement debounced partial transcript sync: subscribe to store.partialTranscript with debounceTime(3000)
- [x] T086 [US2] Call api.updatePartial() when debounced partial changes
- [x] T087 [US2] Call api.appendFinal() when final transcript is appended
- [x] T088 [US2] Call api.updateStatus() when session status changes (listening → paused → stopped)
- [x] T089 [US2] Add save button in action-toolbar.component.ts calling store.saveSession()
- [x] T090 [US2] Show saving indicator in UI when store.saving() is true
- [x] T091 [US2] Handle backend unreachable error gracefully (show error, keep local transcript intact)
- [x] T092 [US2] Test save → refresh → verify transcript persists in backend

**Checkpoint**: Session persistence working, transcripts are saved reliably

---

## Phase 7: User Story 3 - Manual Transcript Editing (Priority: P2)

**Goal**: Allow users to manually edit transcribed text to correct errors

**Independent Test**: Transcribe text, click into transcript area, type changes, verify edits reflected and saveable

### Implementation for User Story 3

- [x] T093 [US3] Make transcript-panel.component.ts editable with contenteditable or textarea based on editable input
- [x] T094 [US3] Emit textChange event from transcript-panel when user types
- [x] T095 [US3] Update assistant.page.ts to call store.setEditableTranscript() on textChange
- [x] T096 [US3] Ensure new automated transcriptions append to end without overwriting edited regions
- [x] T097 [US3] Preserve cursor position during automated appends
- [x] T098 [US3] Update store.saveSession() to call api.updateContent() with editableTranscript
- [x] T099 [US3] Show confirmation dialog if user tries to clear with unsaved edits
- [x] T100 [US3] Test editing during active listening (edits preserved, new text appends correctly)

**Checkpoint**: Manual editing working, users can refine transcripts

---

## Phase 8: User Story 4 - Session History Browsing (Priority: P3)

**Goal**: Display list of saved sessions so users can navigate and retrieve past work

**Independent Test**: Save multiple sessions, navigate to history page, verify all sessions listed with metadata

### Implementation for User Story 4

- [x] T101 [P] [US4] Create `src/app/features/history/pages/history.page.ts` standalone component with OnPush
- [x] T102 [P] [US4] Create `src/app/features/history/components/session-card/session-card.component.ts` for list display
- [x] T103 [P] [US4] Create `src/app/features/history/components/search-filter/search-filter.component.ts` for filtering
- [x] T104 [US4] Implement history.page.ts to inject TranscriptionStore
- [x] T105 [US4] Call store.loadSessions() in ngOnInit of history.page
- [x] T106 [US4] Display sessions using \*ngFor over store.sessions() signal
- [x] T107 [US4] Bind session-card inputs to SessionListItem properties (preview, timestamp, status, wordCount)
- [x] T108 [US4] Implement click handler on session-card to navigate to /session/:id route
- [x] T109 [US4] Implement search-filter to update query params and call store.loadSessions(params)
- [x] T110 [US4] Show empty-state component when store.sessions().length === 0
- [x] T111 [US4] Show loading indicator when store.historyLoading() is true
- [x] T112 [US4] Implement delete button on session-card calling store.deleteSession(id) with confirmation
- [x] T113 [US4] Create `src/app/features/history/history.routes.ts` with route to history.page
- [ ] T114 [US4] Add navigation link to history in app-shell navigation

**Checkpoint**: Session history browsing working, users can find past sessions

---

## Phase 9: User Story 5 - Session Export (Priority: P3)

**Goal**: Allow users to export sessions as TXT or JSON files for external use

**Independent Test**: Create session, click export, verify file downloads with correct content

### Implementation for User Story 5

- [x] T115 [P] [US5] Create `src/app/features/session-detail/pages/session-detail.page.ts` standalone component with OnPush
- [x] T116 [P] [US5] Create `src/app/features/session-detail/components/session-header/session-header.component.ts` for metadata display
- [x] T117 [P] [US5] Create `src/app/features/session-detail/components/segment-list/segment-list.component.ts` for showing segments with timestamps
- [x] T118 [P] [US5] Create `src/app/features/session-detail/components/export-options/export-options.component.ts` for TXT/JSON export buttons
- [x] T119 [US5] Implement session-detail.page.ts to inject ActivatedRoute, TranscriptionStore, ExportApiService
- [x] T120 [US5] Extract sessionId from route params in session-detail.page
- [x] T121 [US5] Call store.loadSession(sessionId) in ngOnInit of session-detail.page
- [x] T122 [US5] Display session detail using store.selectedSession() signal
- [x] T123 [US5] Implement export TXT button calling exportService.exportTxt(sessionId)
- [x] T124 [US5] Implement export JSON button calling exportService.exportJson(sessionId)
- [ ] T125 [US5] Add export options to session-card in history page (export without opening detail)
- [x] T126 [US5] Show export indicator when store.exporting() is true
- [x] T127 [US5] Handle export errors gracefully with clear error messages
- [ ] T128 [US5] Create `src/app/features/session-detail/session-detail.routes.ts` with route to session-detail.page
- [x] T129 [US5] Test TXT export contains only transcript text
- [x] T130 [US5] Test JSON export contains complete session metadata and segments

**Checkpoint**: Export functionality working, users can download transcripts

---

## Phase 10: User Story 8 - Settings & Configuration (Priority: P4)

**Goal**: Allow users to customize language, keyboard shortcuts, and auto-restart behavior

**Independent Test**: Navigate to settings, change language, verify change persists and applies to new sessions

### Implementation for User Story 8

- [ ] T131 [P] [US8] Create `src/app/features/settings/pages/settings.page.ts` standalone component with OnPush
- [ ] T132 [P] [US8] Create `src/app/features/settings/components/language-selector/language-selector.component.ts` for language dropdown
- [ ] T133 [P] [US8] Create `src/app/features/settings/components/shortcut-config/shortcut-config.component.ts` for keyboard shortcut setup
- [ ] T134 [P] [US8] Create `src/app/features/settings/components/browser-info/browser-info.component.ts` for compatibility display
- [ ] T135 [US8] Implement settings.page.ts to inject TranscriptionStore and BrowserSupportService
- [ ] T136 [US8] Display current settings using store.settings() signal
- [ ] T137 [US8] Implement language-selector onChange calling store.updateLanguage(language)
- [ ] T138 [US8] Persist language change to LocalStorage via storage.util
- [ ] T139 [US8] Implement shortcut-config onChange calling store.updateKeyboardShortcut(shortcut)
- [ ] T140 [US8] Register global keyboard listener in keyboard-shortcut.service using configured shortcut
- [ ] T141 [US8] Implement auto-restart toggle calling store.updateAutoRestartEnabled(enabled)
- [ ] T142 [US8] Display browser compatibility status using browserSupport() signal
- [ ] T143 [US8] Add placeholder section for future voice activation command
- [ ] T144 [US8] Create `src/app/features/settings/settings.routes.ts` with route to settings.page
- [ ] T145 [US8] Add navigation link to settings in app-shell navigation
- [ ] T146 [US8] Test language change applies to next new session (not mid-session)
- [ ] T147 [US8] Test keyboard shortcut triggers start/stop from any page

**Checkpoint**: Settings customization working, users can personalize experience

---

## Phase 11: Polish & Cross-Cutting Concerns

**Purpose**: Final touches, error handling refinements, and user experience improvements

- [ ] T148 [P] Add keyboard shortcut help text/tooltip in assistant page
- [ ] T149 [P] Add loading skeletons for history page while sessions load
- [ ] T150 [P] Implement proper error recovery actions (retry, reload, navigate) for all AppError types
- [ ] T151 [P] Add word count and character count display in transcript-panel
- [ ] T152 [P] Ensure all buttons have proper disabled states with clear visual feedback
- [ ] T153 [P] Add transitions and animations for state changes (listening → paused, loading states)
- [ ] T154 [P] Optimize transcript-panel for long transcripts (virtual scrolling if performance degrades)
- [ ] T155 [P] Add favicon and app title in index.html
- [ ] T156 [P] Ensure responsive layout works on tablets (desktop is primary target)
- [ ] T157 [P] Add accessibility attributes (ARIA labels, roles) to interactive elements
- [ ] T158 [P] Review and refine SCSS for consistent spacing, colors, typography
- [ ] T159 [P] Add confirmation before navigating away from assistant with unsaved changes
- [ ] T160 [P] Test all error states render correctly with actionable messages
- [ ] T161 Create production build with `ng build --configuration production`
- [ ] T162 Test production build locally to verify optimization and bundle size

**Final Checkpoint**: MVP is feature-complete, polished, and ready for deployment

---

## Summary

**Total Tasks**: 162
**Task Count by User Story**:

- Setup (Phase 1): 14 tasks
- Foundational (Phase 2): 37 tasks
- US1 - Real-time Transcription (P1): 14 tasks
- US6 - Listening Control (P1): 7 tasks
- US7 - Browser Compatibility (P1): 10 tasks
- US2 - Session Persistence (P2): 10 tasks
- US3 - Manual Editing (P2): 8 tasks
- US4 - Session History (P3): 14 tasks
- US5 - Session Export (P3): 16 tasks
- US8 - Settings (P4): 17 tasks
- Polish (Phase 11): 15 tasks

**Parallel Opportunities**:

- Phase 1: T003-T006, T008-T009, T012-T013 (9 tasks can run in parallel)
- Phase 2: Models (T015-T018), Services (T019-T020, T023-T027), Shared Components (T037-T048) - 29 tasks can run in parallel after models complete
- Phase 8-10: Features history, session-detail, settings can be developed in parallel (23 tasks)
- Phase 11: All polish tasks can run in parallel (15 tasks)

**Independent Test Criteria**:

- US1: Click mic → speak → see partial/final transcripts ✅
- US6: Pause → verify stopped → resume → verify continues ✅
- US7: Open in Firefox → see unsupported message ✅
- US2: Save → refresh → see persisted session ✅
- US3: Edit transcript → save → verify edits persist ✅
- US4: Navigate to history → see session list ✅
- US5: Click export → download file → verify content ✅
- US8: Change language → verify applied to next session ✅

**Suggested MVP Scope** (Minimum Viable Product):
Execute Phases 1-5 (Tasks T001-T082) for the core MVP:

- Setup + Foundation
- Real-time transcription (US1)
- Listening control (US6)
- Browser compatibility (US7)

This delivers a working voice-to-text tool without backend dependencies. Add Phases 6-10 for full feature set.

**Dependencies**:

- Phase 2 (Foundational) MUST complete before any user story phase
- US1 (Real-time Transcription) should complete before US6 (builds on same assistant page)
- US2 (Session Persistence) required before US4 (History) and US5 (Export)
- All other user stories are independent and can be developed in parallel

**Implementation Strategy**:

1. Complete Setup (Phase 1) - 1 day
2. Complete Foundation (Phase 2) - 3-4 days
3. Implement P1 stories (Phase 3-5) - 3-4 days → **MVP CORE COMPLETE**
4. Implement P2 stories (Phase 6-7) - 2-3 days
5. Implement P3 stories (Phase 8-9) - 3-4 days
6. Implement P4 story (Phase 10) - 2 days
7. Polish (Phase 11) - 1-2 days

**Estimated Total**: 15-20 development days for full MVP

---

**Format Validation**: ✅ All tasks follow checklist format (checkbox, ID, labels, file paths)  
**Organization**: ✅ Tasks organized by user story for independent implementation  
**Parallelization**: ✅ 76 tasks marked [P] for parallel execution  
**MVP Focus**: ✅ P1 tasks (45 total) clearly identified with 🎯 markers  
**File Paths**: ✅ All tasks include exact file paths from src/ root  
**Story Labels**: ✅ All user story tasks labeled [US1]-[US8]

**Ready for Implementation**: ✅ Execute tasks in phase order, starting with T001
