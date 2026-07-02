/**
 * Listening Indicator - Visual state display for voice recognition
 */

import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SessionStatus } from '../../../core/models/transcription.models';

@Component({
  selector: 'app-listening-indicator',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="listening-indicator" [class]="status()">
      <span class="indicator-dot"></span>
      <span class="indicator-text">{{ statusText() }}</span>
    </div>
  `,
  styleUrls: ['./listening-indicator.component.scss'],
})
export class ListeningIndicatorComponent {
  public readonly status = input.required<SessionStatus>();

  protected statusText = () => {
    switch (this.status()) {
      case 'listening':
        return 'Escuchando...';
      case 'paused':
        return 'Pausado';
      case 'stopped':
        return 'Detenido';
      case 'error':
        return 'Error';
      default:
        return 'Inactivo';
    }
  };
}
