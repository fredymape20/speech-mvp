/**
 * Action Toolbar - Common actions for save/export/clear
 */

import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-action-toolbar',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="action-toolbar">
      @if (showSave()) {
        <button
          class="action-button primary"
          [disabled]="!canSave()"
          (click)="saveClicked.emit()"
        >
          Guardar
        </button>
      }
      @if (showExport()) {
        <button
          class="action-button secondary"
          [disabled]="!canExport()"
          (click)="exportClicked.emit()"
        >
          Exportar
        </button>
      }
      @if (showClear()) {
        <button
          class="action-button ghost"
          [disabled]="!canClear()"
          (click)="clearClicked.emit()"
        >
          Limpiar
        </button>
      }
    </div>
  `,
  styleUrls: ['./action-toolbar.component.scss'],
})
export class ActionToolbarComponent {
  public readonly showSave = input<boolean>(true);
  public readonly showExport = input<boolean>(true);
  public readonly showClear = input<boolean>(true);
  public readonly canSave = input<boolean>(false);
  public readonly canExport = input<boolean>(false);
  public readonly canClear = input<boolean>(false);

  public readonly saveClicked = output<void>();
  public readonly exportClicked = output<void>();
  public readonly clearClicked = output<void>();
}
