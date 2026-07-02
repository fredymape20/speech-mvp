/**
 * Transcript Panel - Display partial and final transcripts
 */

import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-transcript-panel',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="transcript-panel">
      @if (finalTranscript() || partialTranscript()) {
        <div class="transcript-content">
          @if (finalTranscript()) {
            <p class="final-transcript">{{ finalTranscript() }}</p>
          }
          @if (partialTranscript()) {
            <p class="partial-transcript">{{ partialTranscript() }}</p>
          }
        </div>
      } @else {
        <div class="empty-state">
          <p>Haz clic en el micrófono para comenzar a grabar...</p>
        </div>
      }
    </div>
  `,
  styleUrls: ['./transcript-panel.component.scss'],
})
export class TranscriptPanelComponent {
  public readonly finalTranscript = input<string>('');
  public readonly partialTranscript = input<string>('');
}
