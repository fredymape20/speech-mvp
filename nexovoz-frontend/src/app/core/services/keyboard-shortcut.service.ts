/**
 * Global keyboard shortcut handler service
 */

import { Injectable } from '@angular/core';
import { Subject, Observable, fromEvent } from 'rxjs';
import { filter, map } from 'rxjs/operators';

export interface KeyboardShortcut {
  key: string;
  ctrl?: boolean;
  alt?: boolean;
  shift?: boolean;
  description: string;
}

export interface ShortcutEvent {
  shortcut: KeyboardShortcut;
  originalEvent: KeyboardEvent;
}

@Injectable({
  providedIn: 'root',
})
export class KeyboardShortcutService {
  private readonly shortcutSubject = new Subject<ShortcutEvent>();
  public readonly onShortcut: Observable<ShortcutEvent> = this.shortcutSubject.asObservable();

  private registeredShortcuts: KeyboardShortcut[] = [];

  constructor() {
    this.setupGlobalListener();
  }

  /**
   * Register a keyboard shortcut
   */
  public register(shortcut: KeyboardShortcut): void {
    this.registeredShortcuts.push(shortcut);
  }

  /**
   * Unregister a keyboard shortcut
   */
  public unregister(key: string): void {
    this.registeredShortcuts = this.registeredShortcuts.filter(s => s.key !== key);
  }

  /**
   * Get all registered shortcuts
   */
  public getShortcuts(): KeyboardShortcut[] {
    return [...this.registeredShortcuts];
  }

  private setupGlobalListener(): void {
    fromEvent<KeyboardEvent>(document, 'keydown')
      .pipe(
        filter(event => !this.isInputFocused(event)),
        map(event => this.matchShortcut(event)),
        filter((match): match is ShortcutEvent => match !== null)
      )
      .subscribe(shortcutEvent => {
        shortcutEvent.originalEvent.preventDefault();
        this.shortcutSubject.next(shortcutEvent);
      });
  }

  private matchShortcut(event: KeyboardEvent): ShortcutEvent | null {
    const match = this.registeredShortcuts.find(
      s =>
        s.key.toLowerCase() === event.key.toLowerCase() &&
        (s.ctrl === undefined || s.ctrl === event.ctrlKey) &&
        (s.alt === undefined || s.alt === event.altKey) &&
        (s.shift === undefined || s.shift === event.shiftKey)
    );

    if (match) {
      return { shortcut: match, originalEvent: event };
    }

    return null;
  }

  private isInputFocused(event: KeyboardEvent): boolean {
    const target = event.target as HTMLElement;
    const tagName = target.tagName.toLowerCase();
    return (
      tagName === 'input' ||
      tagName === 'textarea' ||
      tagName === 'select' ||
      target.isContentEditable
    );
  }
}
