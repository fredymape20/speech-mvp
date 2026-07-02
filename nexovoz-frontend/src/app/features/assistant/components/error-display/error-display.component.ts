/**
 * Error Display - Show error messages with recovery options
 */

import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AppError } from '../../../../core/models/ui.models';
import { formatErrorMessage } from '../../../../core/utils/error-handler.util';

@Component({
  selector: 'app-error-display',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="error-display" [class.recoverable]="isRecoverable()">
      <div class="error-content">
        <div class="error-icon">⚠️</div>
        <div class="error-message">
          <p class="error-title">{{ errorTitle() }}</p>
          <p class="error-description">{{ errorMessage() }}</p>
        </div>
        <button class="dismiss-btn" (click)="dismissed.emit()" aria-label="Cerrar">
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M19 6.41L17.59 5L12 10.59L6.41 5L5 6.41L10.59 12L5 17.59L6.41 19L12 13.41L17.59 19L19 17.59L13.41 12L19 6.41Z"
              fill="currentColor"
            />
          </svg>
        </button>
      </div>
    </div>
  `,
  styleUrls: ['./error-display.component.scss'],
})
export class ErrorDisplayComponent {
  public readonly error = input.required<AppError>();
  public readonly dismissed = output<void>();

  protected isRecoverable = () => {
    const err = this.error();
    return err.type === 'RECOGNITION_FAILED' && err.isRecoverable;
  };

  protected errorTitle = () => {
    const err = this.error();
    switch (err.type) {
      case 'BROWSER_NOT_SUPPORTED':
        return 'Navegador no compatible';
      case 'PERMISSION_DENIED':
        return 'Permiso denegado';
      case 'RECOGNITION_FAILED':
        return 'Error en el reconocimiento';
      case 'BACKEND_UNREACHABLE':
        return 'Servidor no disponible';
      case 'SESSION_NOT_FOUND':
        return 'Sesión no encontrada';
      case 'NETWORK_ERROR':
        return 'Error de red';
      default:
        return 'Error';
    }
  };

  protected errorMessage = () => {
    return formatErrorMessage(this.error());
  };
}
