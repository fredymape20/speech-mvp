<!--
Sync Impact Report:
Version: Initial → 1.0.0
Modified Principles: N/A (initial creation)
Added Sections: All core principles, Technology Stack, Development Standards
Removed Sections: None
Templates Status:
  ✅ spec-template.md - Aligned (user story prioritization matches Voice-First UX)
  ✅ plan-template.md - Aligned (technical context matches technology stack)
  ✅ tasks-template.md - Aligned (phase structure supports feature-first organization)
Follow-up: None required for initial version
-->

# NexoVoz Frontend Constitution

## Core Principles

### I. Angular Modern Standards (NON-NEGOTIABLE)

All components and services MUST follow Angular modern best practices:

- **Standalone components only** - No NgModules except for feature routing if required
- **ChangeDetectionStrategy.OnPush** - Default for all components; exceptions require justification
- **Angular Signals for state** - Reactive state management using signals, computed, and effects
- **Strong typing** - No `any` types except for legitimate external API boundaries with documented justification
- **Dependency injection** - Proper use of inject() function in standalone context

**Rationale**: Modern Angular patterns reduce boilerplate, improve performance, enable better tree-shaking, and provide superior developer experience with type safety and reactivity.

### II. Feature-First Architecture

The codebase MUST maintain clear separation of concerns through modular architecture:

- **`core/`** - Singleton services, global stores, base models, technical utilities only
- **`shared/`** - Only truly reusable components, pipes, directives used across multiple features
- **`features/`** - Self-contained feature modules with their own pages, components, and routes
- **Lazy loading** - All feature routes MUST use lazy loading via Angular Router
- **No circular dependencies** - Features must not import from each other; shared concerns go to shared/ or core/

**Rationale**: Feature-first architecture ensures the codebase scales without major refactoring, enables team parallelization, and maintains clear ownership boundaries.

### III. Voice-First UX

User interface design MUST prioritize the voice interaction experience:

- **Listening is primary** - The microphone activation and listening state should dominate the UI
- **Minimal visual complexity** - Remove all non-essential UI elements; favor whitespace
- **Clear state communication** - User must always know if app is listening, paused, errored, or not supported
- **Responsive feedback** - Partial and final transcripts must be visually distinct and update smoothly
- **Accessibility** - Keyboard shortcuts and visual indicators complement voice for accessibility
- **Graceful degradation** - Clear messaging when Web Speech API is unavailable or permissions denied

**Rationale**: The app exists to listen. Every UI decision should enhance, not distract from, the core voice interaction.

### IV. Type Safety & API Contracts

All external integrations and internal boundaries MUST have explicit, typed contracts:

- **DTOs for all API interactions** - Define TypeScript interfaces for every request/response to backend
- **Service boundaries** - Public service methods must have explicit return types and parameter types
- **Store contracts** - Signals and computed values must have declared types, not inferred ambiguity
- **Error handling** - Typed error responses; no silent failures or generic error catches
- **API versioning awareness** - DTOs should be versioned or clearly documented when backend contract changes

**Rationale**: Type safety prevents runtime errors, documents intent, enables refactoring confidence, and clarifies integration points with the ASP.NET Core backend.

### V. MVP-First, Scale-Ready

Development MUST balance immediate simplicity with future extensibility:

- **Start simple** - Implement only what the MVP requires; avoid speculative features
- **YAGNI principle** - You Aren't Gonna Need It applies to over-abstraction and premature optimization
- **Adapter pattern for Web Speech API** - Abstract browser API to allow future replacement (e.g., cloud STT services)
- **Extension points prepared** - Leave clear hooks for: dark mode, multi-language, voice activation, advanced settings
- **Avoid over-engineering** - No NgRx in MVP; signals suffice for current state complexity
- **Code for growth** - Structure and naming should not require refactoring when adding next 5 features

**Rationale**: Ship the MVP quickly while ensuring the foundation can support enterprise features without complete rewrites.

## Technology Stack

**Framework & Language**:

- Angular 17+ (standalone components, signals-based reactivity)
- TypeScript 5.0+ (strict mode enabled)
- SCSS for styling (theme architecture prepared for future dark mode)

**State Management**:

- Angular Signals (core state management)
- No NgRx or external state libraries in MVP
- Custom store service pattern for centralized state

**Routing & Code Splitting**:

- Angular Router with lazy loading by feature
- Route guards for navigation protection if needed
- Preloading strategies for optimal UX

**HTTP & Backend Integration**:

- Angular HttpClient for REST API calls
- Typed DTOs for all request/response contracts
- Backend: ASP.NET Core (external; frontend only consumes HTTP APIs)

**Speech Recognition**:

- Web Speech API (primary MVP implementation)
- Support for `window.SpeechRecognition` and `window.webkitSpeechRecognition`
- Adapter pattern to enable future replacement with cloud services
- Browser support: Chrome and Edge desktop (officially supported in MVP)

**Tooling & Development**:

- VS Code as primary IDE
- Angular CLI for scaffolding and builds
- ESLint + Prettier for code quality
- No SSR (Server-Side Rendering) in MVP
- No authentication in MVP

## Development Standards

**File & Folder Naming**:

- All file names in kebab-case: `speech-recognition.service.ts`, `mic-button.component.ts`
- Component files: `*.component.ts`, `*.component.html`, `*.component.scss`
- Service files: `*.service.ts`
- Model files: `*.models.ts`
- Routes files: `*.routes.ts`

**Component Architecture**:

- Prefer container/presentational component separation where logical
- Container components orchestrate state and services
- Presentational components receive inputs and emit outputs only
- Components should be focused; split when exceeding ~200 lines

**Error Handling**:

- No silent failures
- User-facing error messages must be clear and actionable
- Technical errors logged to console for debugging
- Empty states and error states explicitly designed

**Code Quality**:

- TypeScript strict mode enabled
- No `console.log` in production code (use proper logging utilities)
- Meaningful variable and function names (avoid abbreviations unless domain standard)
- Comments explain WHY, not WHAT (code should be self-documenting)

**Testing** (prepared for future, not MVP blocker):

- Unit test structure prepared but optional for MVP
- E2E test structure prepared but optional for MVP
- Manual testing checklist required for MVP releases

## Governance

This constitution represents the architectural and development philosophy for NexoVoz Frontend. All code, design decisions, and feature implementations MUST comply with these principles.

**Amendment Process**:

- Constitution changes require documented justification
- Version increment according to semantic versioning rules
- All dependent templates and documentation must be updated synchronously
- Team consensus required for MAJOR version changes

**Compliance**:

- Code reviews must verify adherence to Core Principles
- Architecture decisions that conflict with principles require explicit exception approval
- Complexity introduced must be justified against Principle V (MVP-First, Scale-Ready)

**Versioning**:

- MAJOR: Breaking changes to architectural principles or governance
- MINOR: New principles added or significant guidance expansions
- PATCH: Clarifications, wording improvements, technical stack version updates

**Conflict Resolution**:

- Constitution supersedes all other development guidelines
- When principles conflict, prioritize in order: I → II → III → IV → V
- Unresolved conflicts escalate to project lead for decision

**Version**: 1.0.0 | **Ratified**: 2026-07-01 | **Last Amended**: 2026-07-01
