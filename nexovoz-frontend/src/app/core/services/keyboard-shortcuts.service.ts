/**
 * Keyboard Shortcuts Service - Global keyboard event handling
 */

import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TranscriptionStore } from '../stores/transcription.store';

@Injectable({
  providedIn: 'root',
})
export class KeyboardShortcutsService {
  private readonly router = inject(Router);
  private readonly store = inject(TranscriptionStore);

  /**
   * Initializes global keyboard shortcuts
   */
  public initialize(): void {
    document.addEventListener('keydown', this.handleKeyDown.bind(this));
  }

  /**
   * Cleans up event listeners
   */
  public destroy(): void {
    document.removeEventListener('keydown', this.handleKeyDown.bind(this));
  }

  private handleKeyDown(event: KeyboardEvent): void {
    const shortcut = this.store.settings().keyboardShortcut;

    // Parse shortcut (e.g., "Ctrl+Shift+R")
    const parts = shortcut.split('+').map(p => p.trim());
    const needsCtrl = parts.includes('Ctrl');
    const needsShift = parts.includes('Shift');
    const needsAlt = parts.includes('Alt');
    const key = parts.find(p => !['Ctrl', 'Shift', 'Alt'].includes(p))?.toLowerCase();

    // Check if current event matches the shortcut
    const matchesCtrl = needsCtrl ? event.ctrlKey : !event.ctrlKey;
    const matchesShift = needsShift ? event.shiftKey : !event.shiftKey;
    const matchesAlt = needsAlt ? event.altKey : !event.altKey;
    const matchesKey = event.key.toLowerCase() === key;

    if (matchesCtrl && matchesShift && matchesAlt && matchesKey) {
      event.preventDefault();
      this.handleShortcutTrigger();
    }
  }

  private handleShortcutTrigger(): void {
    const currentRoute = this.router.url;

    // Only trigger on assistant page
    if (currentRoute === '/assistant' || currentRoute === '/') {
      const status = this.store.sessionStatus();

      if (status === 'idle' && this.store.canStart()) {
        // Start recording would need to be triggered via the component
        // For now, just log the action
        console.log('[KeyboardShortcuts] Start recording shortcut triggered');
      } else if (status === 'listening') {
        // Stop/pause recording
        console.log('[KeyboardShortcuts] Stop recording shortcut triggered');
      }
    }
  }
}
