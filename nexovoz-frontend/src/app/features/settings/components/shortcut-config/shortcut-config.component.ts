/**
 * Shortcut Config - Keyboard shortcut configuration
 */

import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-shortcut-config',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="shortcut-config">
      <h3 class="section-title">Atajos de Teclado</h3>

      <div class="shortcut-content">
        <div class="shortcut-display">
          <span class="shortcut-label">Iniciar/Detener grabación:</span>
          <kbd class="shortcut-key">{{ currentShortcut() }}</kbd>
        </div>

        <p class="shortcut-hint">
          Presiona este atajo de teclado desde cualquier página para iniciar o detener la grabación
        </p>

        <!-- Future: Custom shortcut configuration -->
        <div class="future-feature">
          <p class="future-hint">
            🔧 Personalización de atajos disponible próximamente
          </p>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./shortcut-config.component.scss'],
})
export class ShortcutConfigComponent {
  public readonly currentShortcut = input.required<string>();
  public readonly shortcutChanged = output<string>();
}
