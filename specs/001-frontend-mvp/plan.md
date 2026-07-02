# Implementation Plan: NexoVoz Frontend MVP

**Branch**: `001-frontend-mvp` | **Date**: 2026-07-01 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-frontend-mvp/spec.md`

**Note**: This plan outlines the technical implementation strategy for NexoVoz, a minimalist voice assistant web application with real-time transcription, session management, and export capabilities.

## Summary

NexoVoz is a voice-first web application that enables users to capture spoken thoughts through real-time transcription using Web Speech API. The MVP delivers four core features: (1) real-time voice-to-text with partial/final transcript display, (2) session persistence via backend integration, (3) manual transcript editing, and (4) session history with TXT/JSON export. Built with Angular 17+ using standalone components, signals-based state management, and feature-first architecture, the application prioritizes simplicity, type safety, and scalability while officially supporting Chrome and Edge desktop browsers.

## Technical Context

**Language/Version**: TypeScript 5.0+ (strict mode), Angular 17+

**Primary Dependencies**:

- Angular 17+ (standalone components, signals, router, HttpClient)
- Web Speech API (browser native, `window.SpeechRecognition` / `window.webkitSpeechRecognition`)
- SCSS (styling with theme architecture)
- RxJS (limited use, primarily for HTTP observables)

**Storage**: Backend ASP.NET Core REST API (external dependency, consumed via HttpClient)

**Testing**: Jasmine + Karma (unit), Playwright (e2e - prepared but not MVP blocker)

**Target Platform**: Web browsers (Chrome and Edge desktop officially supported in MVP)

**Project Type**: Single-page web application (SPA) with feature-based lazy loading

**Performance Goals**:

- Partial transcript display <2s from speech start
- Final consolidation <1s after pause
- Session save <3s under normal network
- History load <2s for 100 sessions
- Export <5s for 10k words
- UI response <100ms for manual edits
- Keyboard shortcuts <500ms trigger time
- Support 2-hour continuous sessions without degradation

**Constraints**:

- Browser-native Web Speech API only (no cloud STT in MVP)
- Chrome/Edge desktop only (no mobile browser support)
- Requires internet connectivity (no offline mode)
- No audio storage, text transcripts only
- No authentication/multi-user in MVP
- No SSR or SEO optimization required
- Light theme only (dark mode prepared for future)

**Scale/Scope**:

- Single user personal assistant
- 4 main feature areas: Assistant, History, Session Detail, Settings
- ~15-20 components estimated
- ~8-10 services
- 1 central signal-based store
- 4 lazy-loaded feature routes

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

### I. Angular Modern Standards (NON-NEGOTIABLE)

✅ **PASS** - Specification explicitly requires:

- FR-052: Standalone components (no NgModules)
- FR-053: ChangeDetectionStrategy.OnPush for all components
- FR-054: Angular Signals for state management
- FR-056: TypeScript strict typing
- Architecture designed around inject() function and modern DI patterns

### II. Feature-First Architecture

✅ **PASS** - Project structure follows feature-first principles:

- `core/` for singleton services (speech-recognition, API clients, store, browser-support)
- `shared/` for truly reusable components (mic-button, listening-indicator, transcript-panel, etc.)
- `features/` with isolated modules: assistant, history, session-detail, settings
- FR-055: All routes use lazy loading
- No circular dependencies planned (features don't cross-import)

### III. Voice-First UX

✅ **PASS** - Design prioritizes voice interaction:

- Primary action is microphone activation (P1 user story)
- Clear state communication required (FR-035 through FR-039)
- Partial/final transcripts visually distinct (SC-015)
- Minimal visual complexity emphasized in UX requirements
- Keyboard shortcuts for accessibility (FR-023, FR-047)
- Graceful degradation for unsupported browsers (FR-035, FR-040)

### IV. Type Safety & API Contracts

✅ **PASS** - Strong typing enforced throughout:

- FR-056: Strict TypeScript mode, no `any` without justification
- Complete DTO definitions for all backend interactions
- Typed models: TranscriptionSession, TranscriptSegment, SessionListItem, SessionDetail, BrowserSupportStatus, RecognitionState
- Explicit request/response types: CreateSessionRequest/Response, UpdatePartialTranscriptRequest, etc.
- Service methods will have explicit return types and parameters
- Error handling typed (no silent failures per FR-039)

### V. MVP-First, Scale-Ready

✅ **PASS** - Balanced simplicity with extensibility:

- MVP scope clearly bounded (no auth, no SSR, no mobile, no offline)
- FR-059: Adapter pattern for Web Speech API enables future cloud STT replacement
- Extension points prepared: dark mode theme architecture, multi-language support structure, voice activation placeholder
- No NgRx in MVP (signals sufficient for current state complexity)
- FR-051: Voice activation command prepared but not implemented
- Code structure designed for growth without refactoring (feature-first, lazy loading)

### Gate Status: ✅ ALL GATES PASSED

No constitution violations detected. Implementation may proceed to Phase 0 research.

## Project Structure

### Documentation (this feature)

```text
specs/001-frontend-mvp/
├── spec.md              # Feature specification (completed)
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output - technology decisions and best practices
├── data-model.md        # Phase 1 output - entities and state structure
├── quickstart.md        # Phase 1 output - development setup guide
├── contracts/           # Phase 1 output - API and service contracts
│   ├── backend-api.md   # REST API contracts with backend
│   ├── speech-recognition.md  # Web Speech API adapter interface
│   └── store.md         # Global store signal contracts
├── checklists/          # Validation checklists
│   └── requirements.md  # Spec quality checklist (completed)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
src/
├── app/
│   ├── core/                          # Singleton services and global infrastructure
│   │   ├── services/
│   │   │   ├── speech-recognition.service.ts      # Web Speech API adapter
│   │   │   ├── browser-support.service.ts         # Platform capability detection
│   │   │   ├── keyboard-shortcut.service.ts       # Global shortcut handler
│   │   │   ├── transcription-session-api.service.ts  # Session CRUD
│   │   │   └── export-api.service.ts              # TXT/JSON export
│   │   ├── stores/
│   │   │   └── transcription.store.ts             # Global signal-based state
│   │   ├── models/
│   │   │   ├── transcription.models.ts            # Domain entities
│   │   │   ├── api.models.ts                      # DTO types
│   │   │   └── ui.models.ts                       # UI state types
│   │   ├── tokens/
│   │   │   └── injection-tokens.ts                # DI tokens for configuration
│   │   └── utils/
│   │       ├── error-handler.util.ts              # Error transformation
│   │       └── storage.util.ts                    # LocalStorage helpers
│   │
│   ├── shared/                        # Reusable components across features
│   │   ├── components/
│   │   │   ├── app-shell/
│   │   │   │   ├── app-shell.component.ts
│   │   │   │   ├── app-shell.component.html
│   │   │   │   └── app-shell.component.scss
│   │   │   ├── mic-button/            # Primary microphone control
│   │   │   │   ├── mic-button.component.ts
│   │   │   │   ├── mic-button.component.html
│   │   │   │   └── mic-button.component.scss
│   │   │   ├── listening-indicator/   # Visual state indicator
│   │   │   ├── transcript-panel/      # Partial/final display
│   │   │   ├── status-badge/          # Session status chip
│   │   │   ├── empty-state/           # Empty history state
│   │   │   ├── action-toolbar/        # Save/export/clear actions
│   │   │   └── confirm-dialog/        # Simple confirmation modal
│   │   ├── pipes/
│   │   │   ├── time-ago.pipe.ts       # Relative time display
│   │   │   └── word-count.pipe.ts     # Transcript word count
│   │   ├── directives/
│   │   │   └── auto-scroll.directive.ts  # Auto-scroll transcript
│   │   └── utils/
│   │       └── format.util.ts         # Text formatting helpers
│   │
│   ├── features/                      # Feature modules (lazy loaded)
│   │   ├── assistant/
│   │   │   ├── pages/
│   │   │   │   └── assistant.page.ts  # Main voice interaction page
│   │   │   ├── components/
│   │   │   │   ├── transcript-editor/
│   │   │   │   ├── control-panel/
│   │   │   │   └── error-display/
│   │   │   └── assistant.routes.ts
│   │   │
│   │   ├── history/
│   │   │   ├── pages/
│   │   │   │   └── history.page.ts    # Session list page
│   │   │   ├── components/
│   │   │   │   ├── session-card/
│   │   │   │   └── search-filter/
│   │   │   └── history.routes.ts
│   │   │
│   │   ├── session-detail/
│   │   │   ├── pages/
│   │   │   │   └── session-detail.page.ts  # Full session view
│   │   │   ├── components/
│   │   │   │   ├── session-header/
│   │   │   │   ├── segment-list/
│   │   │   │   └── export-options/
│   │   │   └── session-detail.routes.ts
│   │   │
│   │   └── settings/
│   │       ├── pages/
│   │       │   └── settings.page.ts   # Configuration page
│   │       ├── components/
│   │       │   ├── language-selector/
│   │       │   ├── shortcut-config/
│   │       │   └── browser-info/
│   │       └── settings.routes.ts
│   │
│   ├── app.component.ts               # Root component (minimal shell)
│   ├── app.component.html
│   ├── app.component.scss
│   ├── app.config.ts                  # Application providers
│   └── app.routes.ts                  # Top-level route configuration
│
├── assets/
│   ├── icons/                         # SVG icons
│   └── styles/
│       ├── _variables.scss            # SCSS variables (colors, spacing)
│       ├── _mixins.scss               # Reusable SCSS mixins
│       ├── _theme.scss                # Theme architecture (light + dark prepared)
│       └── global.scss                # Global styles
│
├── environments/
│   ├── environment.ts                 # Development environment
│   └── environment.prod.ts            # Production environment (backend URL)
│
├── index.html
├── main.ts
└── styles.scss

tests/                                 # Test structure (prepared but optional for MVP)
├── unit/
│   ├── core/
│   ├── shared/
│   └── features/
└── e2e/
    └── specs/
```

**Structure Decision**:

This is a frontend-only Angular SPA with feature-first architecture. The structure separates:

- **core/**: Technical infrastructure (services, stores, models) - singleton providers
- **shared/**: UI building blocks used across multiple features - reusable presentation
- **features/**: Business functionality isolated by domain - lazy loaded for performance

Each feature is self-contained with its own pages, components, and routes. The assistant feature is the primary entry point (default route), with history, session-detail, and settings as supporting features.

Backend integration is handled entirely through `core/services/*-api.service.ts` files consuming typed REST endpoints. No backend code exists in this repository.

The Web Speech API is abstracted in `speech-recognition.service.ts` to enable future replacement with cloud STT providers without impacting components.

## Phase 0: Research & Technical Decisions

All technology decisions and best practices have been documented in [research.md](./research.md).

**Key Research Outcomes**:
- ✅ Web Speech API selected for MVP (zero cost, low latency, mature browser support)
- ✅ Angular Signals chosen over NgRx (simpler, sufficient for MVP state complexity)
- ✅ Feature-first architecture with lazy loading (scalable, clear boundaries)
- ✅ Strict TypeScript enforced (type safety prevents errors)
- ✅ SCSS with CSS variables (theme-ready without runtime overhead)
- ✅ HttpClient with typed DTOs (observable-based, type-safe backend integration)
- ✅ Typed error states (clear communication, actionable recovery)
- ✅ OnPush + debounced sync (60fps performance, efficient backend calls)

All decisions align with the five core constitution principles.

---

## Phase 1: Design & Contracts

### Data Model (Completed)

All domain entities, UI state models, and API DTOs have been defined in [data-model.md](./data-model.md).

**Entities Defined**:
- ✅ TranscriptionSession - Core session entity with status, transcripts, metadata
- ✅ TranscriptSegment - Individual transcript chunks with timing
- ✅ SessionListItem - Lightweight history display
- ✅ SessionDetail - Complete session detail view
- ✅ BrowserSupportStatus - Platform capability assessment
- ✅ RecognitionState - Speech recognition service state
- ✅ Complete set of API DTOs for all backend endpoints

**Store State Defined**:
- ✅ Global store structure using Angular Signals
- ✅ Computed signals for derived state
- ✅ State transition rules documented
- ✅ Persistence strategy (backend, LocalStorage, memory-only)

---

### API Contracts (Completed)

All service interfaces and API contracts have been documented in [contracts/](./contracts/).

**Contracts Defined**:
- ✅ [backend-api.md](./contracts/backend-api.md) - REST API endpoints, request/response formats
  - 9 endpoints: session CRUD, transcript updates, export
  - Complete error response format
  - TypeScript service implementation examples
- ✅ [speech-recognition.md](./contracts/speech-recognition.md) - Web Speech API adapter interface
  - ISpeechRecognitionService interface for future replacement
  - Event handlers, error mapping, auto-restart logic
  - Adapter pattern enables cloud STT migration post-MVP
- ✅ [store.md](./contracts/store.md) - Global store signal contracts
  - All signals (readonly public, writable private)
  - Computed values for derived state
  - State mutation methods with validation
  - Async operations with error handling

---

### Development Setup (Completed)

Comprehensive development quickstart guide created in [quickstart.md](./quickstart.md).

**Documentation Includes**:
- ✅ Prerequisites and VS Code extensions
- ✅ Step-by-step project setup (Angular CLI, directory structure)
- ✅ TypeScript, ESLint, Prettier configuration
- ✅ Environment files for dev/prod backend URLs
- ✅ SCSS theme architecture (CSS variables, mixins)
- ✅ Development workflow (ng serve, generate, lint, build)
- ✅ Mock backend setup for development
- ✅ Testing setup (unit, e2e)
- ✅ VS Code debugging configuration
- ✅ Common tasks and troubleshooting

---

### Agent Context Update (Completed)

Updated .github/copilot-instructions.md to reference:
- ✅ specs/001-frontend-mvp/plan.md (this file)
- ✅ specs/001-frontend-mvp/research.md (technical decisions)

Copilot agents now have full context of architecture, technology stack, and implementation patterns.

---

## Constitution Re-Check (Post-Design)

_All gates remain passed after Phase 1 design._

### I. Angular Modern Standards ✅
- Signals-based store contract defined
- OnPush strategy documented in all component examples
- Strict TypeScript enforced in all models and DTOs
- inject() function pattern used throughout

### II. Feature-First Architecture ✅
- Complete project structure defined with clear boundaries
- core/ (singleton), shared/ (reusable), features/ (isolated)
- Lazy loading routes documented in contracts
- No circular dependencies in design

### III. Voice-First UX ✅
- Assistant feature is default route (primary action)
- Speech recognition service contract prioritizes listening state
- Error states provide clear communication and recovery
- Accessibility through keyboard shortcuts planned

### IV. Type Safety & API Contracts ✅
- All 9 backend endpoints have typed request/response DTOs
- Speech recognition service has explicit TypeScript interface
- Store signals have declared types
- Error types use discriminated unions

### V. MVP-First, Scale-Ready ✅
- Adapter pattern for Web Speech API documented
- Extension points prepared: theme architecture, mock API service
- No over-engineering: signals instead of NgRx, simple HTTP instead of GraphQL
- Quickstart enables rapid onboarding

**Final Gate Status**: ✅ **ALL GATES PASSED** - Implementation may proceed

---

## Implementation Summary

### Phase 0: Research ✅ COMPLETED
**Artifact**: [research.md](./research.md)
- Technology stack decisions documented
- Best practices for each technology choice
- Alternatives considered with rationale
- Patterns and integration strategies defined

### Phase 1: Design ✅ COMPLETED
**Artifacts**:
- [data-model.md](./data-model.md) - All entities, state, and DTOs
- [contracts/backend-api.md](./contracts/backend-api.md) - REST API contracts
- [contracts/speech-recognition.md](./contracts/speech-recognition.md) - Web Speech API adapter
- [contracts/store.md](./contracts/store.md) - Global store signals
- [quickstart.md](./quickstart.md) - Development setup guide

### Phase 2: Tasks ⏳ NEXT
**Command**: /speckit.tasks
**Output**: 	asks.md - Actionable task breakdown organized by user story

---

## Next Steps

1. ✅ **Specification Complete** - [spec.md](./spec.md)
2. ✅ **Planning Complete** - This file
3. ✅ **Research Complete** - [research.md](./research.md)
4. ✅ **Data Model Complete** - [data-model.md](./data-model.md)
5. ✅ **Contracts Complete** - [contracts/](./contracts/)
6. ✅ **Quickstart Complete** - [quickstart.md](./quickstart.md)
7. ✅ **Agent Context Updated** - .github/copilot-instructions.md
8. 🔲 **Generate Tasks** - Run /speckit.tasks to create 	asks.md
9. 🔲 **Implementation** - Execute tasks from 	asks.md
10. 🔲 **Testing** - Validate against acceptance criteria in spec.md

---

## Deliverables Ready

| Document | Status | Purpose |
|----------|--------|---------|
| spec.md | ✅ Complete | User stories, requirements, success criteria |
| plan.md | ✅ Complete | Technical implementation strategy |
| research.md | ✅ Complete | Technology decisions and best practices |
| data-model.md | ✅ Complete | Entities, state structure, DTOs |
| contracts/backend-api.md | ✅ Complete | REST API endpoint contracts |
| contracts/speech-recognition.md | ✅ Complete | Web Speech API adapter interface |
| contracts/store.md | ✅ Complete | Global store signal contracts |
| quickstart.md | ✅ Complete | Development environment setup |
| checklists/requirements.md | ✅ Complete | Specification quality validation |
| tasks.md | 🔲 Pending | Use /speckit.tasks to generate |

---

**Feature Branch**:  01-frontend-mvp  
**Planning Date**: 2026-07-01  
**Constitution**: All gates passed ✅  
**Ready for**: Task generation (/speckit.tasks)
