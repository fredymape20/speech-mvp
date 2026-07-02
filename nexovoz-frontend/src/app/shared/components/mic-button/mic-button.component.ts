/**
 * Microphone Button - Primary voice activation control
 */

import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-mic-button',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      class="mic-button"
      [class.listening]="isListening()"
      [class.paused]="isPaused()"
      [disabled]="disabled()"
      (click)="clicked.emit()"
      [attr.aria-label]="ariaLabel()"
    >
      <svg class="mic-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M12 14C13.66 14 15 12.66 15 11V5C15 3.34 13.66 2 12 2C10.34 2 9 3.34 9 5V11C9 12.66 10.34 14 12 14Z"
          fill="currentColor"
        />
        <path
          d="M17 11C17 13.76 14.76 16 12 16C9.24 16 7 13.76 7 11H5C5 14.53 7.61 17.43 11 17.92V21H13V17.92C16.39 17.43 19 14.53 19 11H17Z"
          fill="currentColor"
        />
      </svg>
    </button>
  `,
  styleUrls: ['./mic-button.component.scss'],
})
export class MicButtonComponent {
  public readonly isListening = input<boolean>(false);
  public readonly isPaused = input<boolean>(false);
  public readonly disabled = input<boolean>(false);
  public readonly clicked = output<void>();

  protected ariaLabel = () => {
    if (this.disabled()) return 'Micrófono deshabilitado';
    if (this.isListening()) return 'Pausar grabación';
    if (this.isPaused()) return 'Reanudar grabación';
    return 'Iniciar grabación';
  };
}
