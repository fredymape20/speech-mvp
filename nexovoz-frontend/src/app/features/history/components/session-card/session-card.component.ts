/**
 * Session Card - Display session summary in grid view
 */

import { Component, input, output, ChangeDetectionStrategy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SessionListItem } from '../../../../core/models/transcription.models';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-session-card',
  standalone: true,
  imports: [CommonModule, ConfirmDialogComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="session-card" (click)="onCardClick()">
      <div class="card-header">
        <span class="session-date">{{ formattedDate() }}</span>
        <span class="session-status" [class]="session().status">{{ statusLabel() }}</span>
      </div>

      <div class="card-body">
        <p class="session-preview">{{ preview() }}</p>
      </div>

      <div class="card-footer">
        <div class="session-stats">
          <span class="stat">
            <span class="stat-icon">📝</span>
            {{ session().wordCount }} palabras
          </span>
          <span class="stat">
            <span class="stat-icon">⏱️</span>
            {{ duration() }}
          </span>
        </div>

        <button
          class="delete-btn"
          (click)="onDeleteClick($event)"
          aria-label="Eliminar sesión"
        >
          🗑️
        </button>
      </div>
    </div>

    <app-confirm-dialog
      [isOpen]="showDeleteDialog()"
      [title]="'¿Eliminar esta sesión?'"
      [message]="'Esta acción no se puede deshacer.'"
      [confirmLabel]="'Eliminar'"
      [cancelLabel]="'Cancelar'"
      [isDanger]="true"
      (confirmClicked)="onDeleteConfirmed()"
      (cancelClicked)="showDeleteDialog.set(false)"
    ></app-confirm-dialog>
  `,
  styleUrls: ['./session-card.component.scss'],
})
export class SessionCardComponent {
  public readonly session = input.required<SessionListItem>();
  public readonly clicked = output<void>();
  public readonly deleted = output<void>();

  protected readonly showDeleteDialog = signal(false);

  protected onCardClick(): void {
    this.clicked.emit();
  }

  protected onDeleteClick(event: Event): void {
    event.stopPropagation();
    this.showDeleteDialog.set(true);
  }

  protected onDeleteConfirmed(): void {
    this.showDeleteDialog.set(false);
    this.deleted.emit();
  }

  protected formattedDate(): string {
    const date = new Date(this.session().createdAt);
    return date.toLocaleDateString('es-CO', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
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

  protected preview(): string {
    const text = this.session().preview;
    return text.length > 120 ? text.substring(0, 120) + '...' : text;
  }

  protected duration(): string {
    // Show time since creation (single timestamp available)
    const start = new Date(this.session().createdAt);
    const now = new Date();
    const diffMs = now.getTime() - start.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return '< 1 min';
    if (diffMins < 60) return `${diffMins} min`;

    const hours = Math.floor(diffMins / 60);
    const mins = diffMins % 60;
    return `${hours}h ${mins}m`;
  }
}
