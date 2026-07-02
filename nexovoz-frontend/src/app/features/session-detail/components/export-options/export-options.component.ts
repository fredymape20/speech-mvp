/**
 * Export Options - TXT and JSON export buttons
 */

import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-export-options',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="export-options">
      <h3 class="section-title">Exportar Sesión</h3>

      <div class="export-buttons">
        <button
          class="export-btn txt"
          (click)="exportTxt.emit()"
          [disabled]="exporting()"
        >
          <span class="icon">📄</span>
          <span class="label">
            @if (exporting()) {
              Exportando...
            } @else {
              Exportar como TXT
            }
          </span>
        </button>

        <button
          class="export-btn json"
          (click)="exportJson.emit()"
          [disabled]="exporting()"
        >
          <span class="icon">{{ '{' }} {{ '}' }}</span>
          <span class="label">
            @if (exporting()) {
              Exportando...
            } @else {
              Exportar como JSON
            }
          </span>
        </button>
      </div>

      <p class="export-hint">
        TXT: Solo el texto transcrito | JSON: Todos los metadatos y segmentos
      </p>
    </div>
  `,
  styleUrls: ['./export-options.component.scss'],
})
export class ExportOptionsComponent {
  public readonly sessionId = input.required<string | null>();
  public readonly exporting = input<boolean>(false);
  public readonly exportTxt = output<void>();
  public readonly exportJson = output<void>();
}
