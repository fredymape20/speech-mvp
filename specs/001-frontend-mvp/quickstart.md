# Quickstart: NexoVoz Frontend MVP Development

**Feature**: 001-frontend-mvp  
**Updated**: 2026-07-01  
**Target**: Developers setting up the project in VS Code

---

## Prerequisites

### Required Tools

- **Node.js**: 18.x or later (LTS recommended)
- **npm**: 9.x or later (comes with Node.js)
- **VS Code**: Latest version
- **Git**: For version control
- **Chrome or Edge**: For testing (officially supported browsers)

### Recommended VS Code Extensions

```json
{
  "recommendations": [
    "angular.ng-template", // Angular Language Service
    "johnpapa.angular2", // Angular snippets
    "esbenp.prettier-vscode", // Code formatter
    "dbaeumer.vscode-eslint", // Linter
    "streetsidesoftware.code-spell-checker", // Spell checker
    "eamodio.gitlens" // Git integration
  ]
}
```

Save as `.vscode/extensions.json` in project root.

---

## Project Setup

### 1. Create Angular Project

```powershell
# Install Angular CLI globally (if not already installed)
npm install -g @angular/cli@latest

# Create new Angular project
ng new nexovoz-frontend --routing --style=scss --strict --standalone

# Navigate to project directory
cd nexovoz-frontend
```

**Configuration Options**:

- Routing: ✅ Yes
- Stylesheet: SCSS
- Strict mode: ✅ Yes
- Standalone: ✅ Yes (Angular 17+ default)

---

### 2. Project Structure Setup

Create the feature-first directory structure:

```powershell
# Create core directories
mkdir -p src/app/core/services
mkdir -p src/app/core/stores
mkdir -p src/app/core/models
mkdir -p src/app/core/tokens
mkdir -p src/app/core/utils

# Create shared directories
mkdir -p src/app/shared/components/app-shell
mkdir -p src/app/shared/components/mic-button
mkdir -p src/app/shared/components/listening-indicator
mkdir -p src/app/shared/components/transcript-panel
mkdir -p src/app/shared/components/status-badge
mkdir -p src/app/shared/components/empty-state
mkdir -p src/app/shared/components/action-toolbar
mkdir -p src/app/shared/components/confirm-dialog
mkdir -p src/app/shared/pipes
mkdir -p src/app/shared/directives
mkdir -p src/app/shared/utils

# Create feature directories
mkdir -p src/app/features/assistant/pages
mkdir -p src/app/features/assistant/components
mkdir -p src/app/features/history/pages
mkdir -p src/app/features/history/components
mkdir -p src/app/features/session-detail/pages
mkdir -p src/app/features/session-detail/components
mkdir -p src/app/features/settings/pages
mkdir -p src/app/features/settings/components

# Create assets directories
mkdir -p src/assets/icons
mkdir -p src/assets/styles
```

---

### 3. Install Dependencies

```powershell
# Angular CDK (for virtual scrolling, overlays, etc.)
ng add @angular/cdk

# RxJS (already included with Angular, but ensure latest)
npm install rxjs@latest

# Development dependencies
npm install --save-dev @types/dom-speech-recognition
```

---

### 4. Configure TypeScript

Update `tsconfig.json` to enforce strict typing:

```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictPropertyInitialization": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  }
}
```

---

### 5. Configure ESLint & Prettier

Create `.eslintrc.json`:

```json
{
  "root": true,
  "ignorePatterns": ["projects/**/*"],
  "overrides": [
    {
      "files": ["*.ts"],
      "extends": [
        "eslint:recommended",
        "plugin:@typescript-eslint/recommended",
        "plugin:@angular-eslint/recommended",
        "plugin:@angular-eslint/template/process-inline-templates"
      ],
      "rules": {
        "@angular-eslint/directive-selector": [
          "error",
          { "type": "attribute", "prefix": "app", "style": "camelCase" }
        ],
        "@angular-eslint/component-selector": [
          "error",
          { "type": "element", "prefix": "app", "style": "kebab-case" }
        ],
        "@typescript-eslint/no-explicit-any": "error",
        "@typescript-eslint/explicit-function-return-type": "warn"
      }
    },
    {
      "files": ["*.html"],
      "extends": ["plugin:@angular-eslint/template/recommended"],
      "rules": {}
    }
  ]
}
```

Create `.prettierrc`:

```json
{
  "printWidth": 100,
  "tabWidth": 2,
  "useTabs": false,
  "semi": true,
  "singleQuote": true,
  "trailingComma": "es5",
  "bracketSpacing": true,
  "arrowParens": "avoid",
  "endOfLine": "lf"
}
```

---

### 6. Configure Environment Files

Create `src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  apiBaseUrl: "http://localhost:5000", // ASP.NET Core backend URL
};
```

Create `src/environments/environment.prod.ts`:

```typescript
export const environment = {
  production: true,
  apiBaseUrl: "https://api.nexovoz.com", // Production backend URL (TBD)
};
```

---

### 7. Setup SCSS Theme Architecture

Create `src/assets/styles/_variables.scss`:

```scss
// Theme variables (light mode - MVP default)
:root {
  // Colors
  --color-primary: #3b82f6;
  --color-primary-dark: #2563eb;
  --color-primary-light: #60a5fa;

  --color-background: #ffffff;
  --color-surface: #f9fafb;
  --color-border: #e5e7eb;

  --color-text-primary: #111827;
  --color-text-secondary: #6b7280;
  --color-text-disabled: #9ca3af;

  --color-success: #10b981;
  --color-error: #ef4444;
  --color-warning: #f59e0b;
  --color-info: #3b82f6;

  // Spacing
  --spacing-xs: 0.25rem;
  --spacing-sm: 0.5rem;
  --spacing-md: 1rem;
  --spacing-lg: 1.5rem;
  --spacing-xl: 2rem;
  --spacing-2xl: 3rem;

  // Typography
  --font-family-base:
    -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-family-mono: "Courier New", monospace;

  --font-size-xs: 0.75rem;
  --font-size-sm: 0.875rem;
  --font-size-base: 1rem;
  --font-size-lg: 1.125rem;
  --font-size-xl: 1.25rem;
  --font-size-2xl: 1.5rem;
  --font-size-3xl: 1.875rem;

  // Shadows
  --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1);

  // Border radius
  --radius-sm: 0.25rem;
  --radius-md: 0.375rem;
  --radius-lg: 0.5rem;
  --radius-full: 9999px;

  // Transitions
  --transition-fast: 150ms ease-in-out;
  --transition-base: 300ms ease-in-out;
  --transition-slow: 500ms ease-in-out;
}

// Dark mode preparation (post-MVP)
// [data-theme='dark'] {
//   --color-background: #111827;
//   --color-text-primary: #f9fafb;
//   // ... etc
// }
```

Create `src/assets/styles/_mixins.scss`:

```scss
@mixin flex-center {
  display: flex;
  align-items: center;
  justify-content: center;
}

@mixin flex-between {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

@mixin card {
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--spacing-md);
  box-shadow: var(--shadow-sm);
}

@mixin button-base {
  padding: var(--spacing-sm) var(--spacing-md);
  border-radius: var(--radius-md);
  font-weight: 500;
  cursor: pointer;
  transition: all var(--transition-fast);
  border: none;

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}

@mixin truncate-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
```

Update `src/styles.scss`:

```scss
@import "assets/styles/variables";
@import "assets/styles/mixins";

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: var(--font-family-base);
  font-size: var(--font-size-base);
  color: var(--color-text-primary);
  background-color: var(--color-background);
  line-height: 1.5;
}

// Global utility classes
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border-width: 0;
}
```

---

## Development Workflow

### Run Development Server

```powershell
ng serve
```

**Options**:

- `ng serve --open` - Opens browser automatically
- `ng serve --port 4300` - Use custom port
- `ng serve --host 0.0.0.0` - Allow network access

Access at: `http://localhost:4200`

---

### Generate Components

```powershell
# Generate standalone component
ng generate component features/assistant/pages/assistant --standalone --change-detection=OnPush

# Generate service
ng generate service core/services/speech-recognition

# Generate model interface
ng generate interface core/models/transcription

# Generate pipe
ng generate pipe shared/pipes/time-ago --standalone
```

---

### Run Linter

```powershell
ng lint
```

Fix auto-fixable issues:

```powershell
ng lint --fix
```

---

### Format Code

```powershell
# Format all files
npx prettier --write "src/**/*.{ts,html,scss}"
```

---

### Build for Production

```powershell
ng build --configuration production
```

Output directory: `dist/nexovoz-frontend`

---

## Backend Integration Setup

### Mock Backend (for Development)

If backend is not ready, create a mock API service:

**File**: `src/app/core/services/mock-api.service.ts`

```typescript
import { Injectable } from "@angular/core";
import { Observable, of, delay } from "rxjs";

@Injectable({ providedIn: "root" })
export class MockApiService {
  private mockSessions: SessionListItem[] = [
    {
      sessionId: "mock-1",
      createdAt: new Date().toISOString(),
      preview: "Esta es una sesión de prueba...",
      status: "stopped",
      wordCount: 150,
      language: "es-CO",
    },
  ];

  createSession(
    request: CreateSessionRequest,
  ): Observable<CreateSessionResponse> {
    return of({
      sessionId: `mock-${Date.now()}`,
      createdAt: new Date().toISOString(),
    }).pipe(delay(500)); // Simulate network delay
  }

  listSessions(): Observable<ListSessionsResponse> {
    return of({
      sessions: this.mockSessions,
      total: this.mockSessions.length,
      limit: 50,
      offset: 0,
    }).pipe(delay(300));
  }

  // ... implement other methods
}
```

Use mock in development environment:

```typescript
// app.config.ts
import { environment } from "../environments/environment";

export const appConfig: ApplicationConfig = {
  providers: [
    environment.production
      ? {
          provide: TranscriptionSessionApiService,
          useClass: TranscriptionSessionApiService,
        }
      : { provide: TranscriptionSessionApiService, useClass: MockApiService },
  ],
};
```

---

## Testing

### Unit Tests

Run tests:

```powershell
ng test
```

Run with coverage:

```powershell
ng test --code-coverage
```

Coverage report: `coverage/index.html`

---

### E2E Tests (Playwright)

Install Playwright:

```powershell
npm install --save-dev @playwright/test
npx playwright install
```

Create `e2e/specs/assistant.spec.ts`:

```typescript
import { test, expect } from "@playwright/test";

test("should load assistant page", async ({ page }) => {
  await page.goto("http://localhost:4200/assistant");
  await expect(page.locator("app-mic-button")).toBeVisible();
});
```

Run E2E tests:

```powershell
npx playwright test
```

---

## Debugging in VS Code

### Launch Configuration

Create `.vscode/launch.json`:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "chrome",
      "request": "launch",
      "name": "Launch Chrome against localhost",
      "url": "http://localhost:4200",
      "webRoot": "${workspaceFolder}"
    }
  ]
}
```

**Usage**:

1. Start `ng serve`
2. Press F5 in VS Code
3. Set breakpoints in TypeScript files
4. Debug in VS Code (not browser DevTools)

---

## Common Tasks

### Add New Feature

```powershell
# 1. Create feature directory
mkdir -p src/app/features/new-feature/pages
mkdir -p src/app/features/new-feature/components

# 2. Generate page component
ng generate component features/new-feature/pages/new-feature --standalone --change-detection=OnPush

# 3. Create route file
New-Item src/app/features/new-feature/new-feature.routes.ts

# 4. Add lazy route to app.routes.ts
# { path: 'new-feature', loadChildren: () => import('./features/new-feature/new-feature.routes') }
```

---

### Add New Shared Component

```powershell
ng generate component shared/components/component-name --standalone --change-detection=OnPush --export
```

Make sure to export from shared module if using a barrel file.

---

### Update Dependencies

```powershell
# Check for outdated packages
npm outdated

# Update Angular
ng update @angular/core @angular/cli

# Update other dependencies
npm update
```

---

## Performance Tips

### Enable Production Mode

Always build with `--configuration production` for deployment.

### Lazy Loading

All feature routes should use `loadChildren` for lazy loading.

### OnPush Change Detection

All components should use `ChangeDetectionStrategy.OnPush`.

### Virtual Scrolling

For long transcript lists, use Angular CDK Virtual Scrolling:

```typescript
import { CdkVirtualScrollViewport } from "@angular/cdk/scrolling";
```

---

## Troubleshooting

### Port Already in Use

```powershell
# Kill process on port 4200
npx kill-port 4200
```

### Clear Node Modules

```powershell
rm -r node_modules
rm package-lock.json
npm install
```

### Angular CLI Issues

```powershell
npm uninstall -g @angular/cli
npm install -g @angular/cli@latest
```

---

## Next Steps

1. ✅ Project structure created
2. ✅ Dependencies installed
3. ✅ Configuration files set up
4. 🔲 Implement core models (`src/app/core/models/`)
5. 🔲 Implement services (`src/app/core/services/`)
6. 🔲 Implement store (`src/app/core/stores/transcription.store.ts`)
7. 🔲 Implement shared components (`src/app/shared/components/`)
8. 🔲 Implement feature pages (`src/app/features/*/pages/`)
9. 🔲 Configure routes (`app.routes.ts`)
10. 🔲 Connect to backend API

---

## Resources

- [Angular Documentation](https://angular.io/docs)
- [Angular Signals Guide](https://angular.io/guide/signals)
- [Web Speech API MDN](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [SCSS Documentation](https://sass-lang.com/documentation/)

---

## VS Code Shortcuts

- `Ctrl+Shift+P` - Command palette
- `Ctrl+P` - Quick file open
- `Ctrl+Shift+F` - Search in files
- `F2` - Rename symbol
- `Alt+Shift+F` - Format document
- `Ctrl+/` - Toggle comment
- `F5` - Start debugging
