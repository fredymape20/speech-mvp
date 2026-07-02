/**
 * Root Application Component
 * Initializes global services and browser support detection
 */

import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { AppShellComponent } from './shared/components/app-shell/app-shell.component';
import { BrowserSupportService } from './core/services/browser-support.service';
import { TranscriptionStore } from './core/stores/transcription.store';
import { KeyboardShortcutsService } from './core/services/keyboard-shortcuts.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [AppShellComponent],
  template: '<app-shell></app-shell>',
})
export class AppComponent implements OnInit, OnDestroy {
  private readonly browserSupportService = inject(BrowserSupportService);
  private readonly store = inject(TranscriptionStore);
  private readonly keyboardShortcuts = inject(KeyboardShortcutsService);

  ngOnInit(): void {
    // Detect browser support on app initialization
    const support = this.browserSupportService.detectBrowserSupport();
    this.store.setBrowserSupport(support);

    // Initialize global keyboard shortcuts
    this.keyboardShortcuts.initialize();
  }

  ngOnDestroy(): void {
    // Clean up keyboard shortcuts
    this.keyboardShortcuts.destroy();
  }
}
