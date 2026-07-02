/**
 * Confirm Dialog - Confirmation modal for destructive actions
 */

import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (isOpen()) {
      <div class="confirm-overlay" (click)="cancelClicked.emit()">
        <div class="confirm-dialog" (click)="$event.stopPropagation()">
          <h3 class="confirm-title">{{ title() }}</h3>
          @if (message()) {
            <p class="confirm-message">{{ message() }}</p>
          }
          <div class="confirm-actions">
            <button class="btn-cancel" (click)="cancelClicked.emit()">
              {{ cancelLabel() }}
            </button>
            <button class="btn-confirm" [class.danger]="isDanger()" (click)="confirmClicked.emit()">
              {{ confirmLabel() }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styleUrls: ['./confirm-dialog.component.scss'],
})
export class ConfirmDialogComponent {
  public readonly isOpen = input<boolean>(false);
  public readonly title = input<string>('¿Estás seguro?');
  public readonly message = input<string>('');
  public readonly confirmLabel = input<string>('Confirmar');
  public readonly cancelLabel = input<string>('Cancelar');
  public readonly isDanger = input<boolean>(false);

  public readonly confirmClicked = output<void>();
  public readonly cancelClicked = output<void>();
}
