/**
 * Language Selector - Dropdown for language selection
 */

import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface LanguageOption {
  code: string;
  label: string;
}

@Component({
  selector: 'app-language-selector',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="language-selector">
      <h3 class="section-title">Idioma de Reconocimiento</h3>

      <div class="selector-content">
        <select
          class="language-dropdown"
          [value]="currentLanguage()"
          (change)="onLanguageChange($event)"
        >
          @for (lang of languages; track lang.code) {
            <option [value]="lang.code">{{ lang.label }}</option>
          }
        </select>

        <p class="selector-hint">
          El idioma seleccionado se aplicará a las nuevas sesiones de transcripción
        </p>
      </div>
    </div>
  `,
  styleUrls: ['./language-selector.component.scss'],
})
export class LanguageSelectorComponent {
  public readonly currentLanguage = input.required<string>();
  public readonly languageChanged = output<string>();

  protected readonly languages: LanguageOption[] = [
    { code: 'es-CO', label: '🇨🇴 Español (Colombia)' },
    { code: 'es-ES', label: '🇪🇸 Español (España)' },
    { code: 'es-MX', label: '🇲🇽 Español (México)' },
    { code: 'en-US', label: '🇺🇸 English (US)' },
    { code: 'en-GB', label: '🇬🇧 English (UK)' },
  ];

  protected onLanguageChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.languageChanged.emit(select.value);
  }
}
