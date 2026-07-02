/**
 * Settings Page - User preferences and configuration
 */

import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranscriptionStore } from '../../../core/stores/transcription.store';
import { BrowserSupportService } from '../../../core/services/browser-support.service';
import { LanguageSelectorComponent } from '../components/language-selector/language-selector.component';
import { ShortcutConfigComponent } from '../components/shortcut-config/shortcut-config.component';
import { BrowserInfoComponent } from '../components/browser-info/browser-info.component';

@Component({
  selector: 'app-settings-page',
  standalone: true,
  imports: [
    CommonModule,
    LanguageSelectorComponent,
    ShortcutConfigComponent,
    BrowserInfoComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="settings-page">
      <div class="container">
        <h1 class="page-title">Configuración</h1>

        <!-- Language Settings -->
        <section class="settings-section">
          <app-language-selector
            [currentLanguage]="settings().language"
            (languageChanged)="onLanguageChanged($event)"
          ></app-language-selector>
        </section>

        <!-- Auto-restart Settings -->
        <section class="settings-section">
          <div class="setting-item">
            <div class="setting-header">
              <label class="setting-label" for="auto-restart">
                Reinicio automático
              </label>
              <input
                id="auto-restart"
                type="checkbox"
                class="toggle-switch"
                [checked]="settings().autoRestartEnabled"
                (change)="onAutoRestartToggled($event)"
              />
            </div>
            <p class="setting-description">
              Reinicia automáticamente el reconocimiento de voz si se detiene inesperadamente
            </p>
          </div>
        </section>

        <!-- Keyboard Shortcuts -->
        <section class="settings-section">
          <app-shortcut-config
            [currentShortcut]="settings().keyboardShortcut"
            (shortcutChanged)="onShortcutChanged($event)"
          ></app-shortcut-config>
        </section>

        <!-- Browser Compatibility Info -->
        <section class="settings-section">
          <app-browser-info
            [browserSupport]="browserSupport()"
          ></app-browser-info>
        </section>

        <!-- Future Voice Activation (Placeholder) -->
        <section class="settings-section disabled">
          <h3 class="section-title">Activación por Voz</h3>
          <div class="placeholder-content">
            <p>🎤 Proximamente: Activa el asistente con un comando de voz</p>
            <p class="placeholder-hint">Esta función estará disponible en una versión futura</p>
          </div>
        </section>
      </div>
    </div>
  `,
  styleUrls: ['./settings.page.scss'],
})
export class SettingsPage implements OnInit {
  private readonly store = inject(TranscriptionStore);
  private readonly browserSupportService = inject(BrowserSupportService);

  protected readonly settings = this.store.settings;
  protected readonly browserSupport = this.store.browserSupport;

  ngOnInit(): void {
    // Browser support already loaded in app initialization
  }

  protected onLanguageChanged(language: string): void {
    this.store.updateLanguage(language);
  }

  protected onAutoRestartToggled(event: Event): void {
    const enabled = (event.target as HTMLInputElement).checked;
    this.store.updateAutoRestartEnabled(enabled);
  }

  protected onShortcutChanged(shortcut: string): void {
    this.store.updateKeyboardShortcut(shortcut);
  }
}

