/**
 * Segment List - Display transcript segments with timestamps
 */

import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SessionDetail } from '../../../../core/models/transcription.models';

@Component({
  selector: 'app-segment-list',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="segment-list">
      <h2 class="section-title">Transcripción Completa</h2>

      <div class="transcript-container">
        @if (transcriptText()) {
          <div class="transcript-text">{{ transcriptText() }}</div>
        } @else {
          <div class="empty-transcript">
            <p>No hay contenido transcrito en esta sesión.</p>
          </div>
        }
      </div>


    </div>
  `,
  styleUrls: ['./segment-list.component.scss'],
})
export class SegmentListComponent {
  public readonly session = input.required<SessionDetail>();

  protected transcriptText(): string {
    return this.session().finalTranscript || this.session().editableTranscript || '';
  }
}
