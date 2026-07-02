/**
 * Control Panel - Playback controls for voice recording
 */

import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-control-panel',
  standalone: true,
  imports: [CommonModule, ConfirmDialogComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="control-panel">
      <!-- Pause/Resume Button -->
      @if (canPause()) {
        <button class="control-btn pause" (click)="pauseClicked.emit()">
          <svg class="icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M6 4H10V20H6V4ZM14 4H18V20H14V4Z" fill="currentColor" />
          </svg>
          Pausar
        </button>
      }
      @if (canResume()) {
        <button class="control-btn resume" (click)="resumeClicked.emit()">
          <svg class="icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M8 5V19L19 12L8 5Z" fill="currentColor" />
          </svg>
          Reanudar
        </button>
      }

      <!-- Stop Button -->
      @if (canStop()) {
        <button class="control-btn stop" (click)="stopClicked.emit()">
          <svg class="icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="6" y="6" width="12" height="12" fill="currentColor" />
          </svg>
          Detener
        </button>
      }

      <!-- Save Button -->
      @if (canSave()) {
        <button class="control-btn save" (click)="saveClicked.emit()">
          <svg class="icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M17 3H5C3.89 3 3 3.9 3 5V19C3 20.1 3.89 21 5 21H19C20.1 21 21 20.1 21 19V7L17 3ZM12 19C10.34 19 9 17.66 9 16C9 14.34 10.34 13 12 13C13.66 13 15 14.34 15 16C15 17.66 13.66 19 12 19ZM15 9H5V5H15V9Z"
              fill="currentColor"
            />
          </svg>
          Guardar
        </button>
      }

      <!-- Clear Button -->
      @if (canClear()) {
        <button class="control-btn clear" (click)="showClearDialog = true" [disabled]="!canClear()">
          <svg class="icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M6 19C6 20.1 6.9 21 8 21H16C17.1 21 18 20.1 18 19V7H6V19ZM19 4H15.5L14.5 3H9.5L8.5 4H5V6H19V4Z"
              fill="currentColor"
            />
          </svg>
          Limpiar
        </button>
      }
    </div>

    <!-- Clear Confirmation Dialog -->
    <app-confirm-dialog
      [isOpen]="showClearDialog"
      [title]="clearDialogTitle"
      [message]="clearDialogMessage"
      [confirmLabel]="'Limpiar'"
      [cancelLabel]="'Cancelar'"
      [isDanger]="true"
      (confirmClicked)="onClearConfirmed()"
      (cancelClicked)="showClearDialog = false"
    ></app-confirm-dialog>
  `,
  styleUrls: ['./control-panel.component.scss'],
})
export class ControlPanelComponent {
  public readonly isListening = input<boolean>(false);
  public readonly isPaused = input<boolean>(false);
  public readonly canPause = input<boolean>(false);
  public readonly canResume = input<boolean>(false);
  public readonly canStop = input<boolean>(false);
  public readonly canClear = input<boolean>(false);
  public readonly canSave = input<boolean>(false);
  public readonly hasUnsavedEdits = input<boolean>(false);

  public readonly pauseClicked = output<void>();
  public readonly resumeClicked = output<void>();
  public readonly stopClicked = output<void>();
  public readonly clearClicked = output<void>();
  public readonly saveClicked = output<void>();

  protected showClearDialog = false;

  protected onClearConfirmed(): void {
    this.showClearDialog = false;
    this.clearClicked.emit();
  }

  protected get clearDialogTitle(): string {
    return this.hasUnsavedEdits()
      ? '¿Limpiar transcripción sin guardar?'
      : '¿Limpiar transcripción?';
  }

  protected get clearDialogMessage(): string {
    return this.hasUnsavedEdits()
      ? 'Tienes cambios sin guardar que se perderán permanentemente.'
      : 'Se perderá todo el contenido no guardado.';
  }
}
