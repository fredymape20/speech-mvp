/**
 * Session Header - Display session metadata
 */

import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SessionDetail } from '../../../../core/models/transcription.models';

@Component({
  selector: 'app-session-header',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="session-header">
      <h1 class="session-title">Sesión de Transcripción</h1>

      <div class="metadata-grid">
        <div class="metadata-item">
          <span class="label">Fecha de creación:</span>
          <span class="value">{{ formattedDate() }}</span>
        </div>

        <div class="metadata-item">
          <span class="label">Idioma:</span>
          <span class="value">{{ languageLabel() }}</span>
        </div>

        <div class="metadata-item">
          <span class="label">Estado:</span>
          <span class="value status" [class]="session().status">{{ statusLabel() }}</span>
        </div>

        <div class="metadata-item">
          <span class="label">ID de sesión:</span>
          <span class="value mono">{{ session().sessionId }}</span>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./session-header.component.scss'],
})
export class SessionHeaderComponent {
  public readonly session = input.required<SessionDetail>();

  protected formattedDate(): string {
    const date = new Date(this.session().startedAt);
    return date.toLocaleString('es-CO', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  protected languageLabel(): string {
    const lang = this.session().language;
    const labels: Record<string, string> = {
      'es-CO': 'Español (Colombia)',
      'es-ES': 'Español (España)',
      'en-US': 'Inglés (EE.UU.)',
    };
    return labels[lang] || lang;
  }

  protected statusLabel(): string {
    const status = this.session().status;
    const labels: Record<string, string> = {
      listening: 'Escuchando',
      paused: 'Pausado',
      stopped: 'Detenido',
      idle: 'Inactivo',
    };
    return labels[status] || status;
  }
}
