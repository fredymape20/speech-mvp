/**
 * Status Badge - Display session status with color coding
 */

import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SessionStatus } from '../../../core/models/transcription.models';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="status-badge" [class]="status()">
      {{ statusLabel() }}
    </span>
  `,
  styleUrls: ['./status-badge.component.scss'],
})
export class StatusBadgeComponent {
  public readonly status = input.required<SessionStatus>();

  protected statusLabel = () => {
    switch (this.status()) {
      case 'listening':
        return 'Escuchando';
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
