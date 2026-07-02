/**
 * Transcript Editor - Editable transcript display with auto-scroll
 */

import { Component, input, output, ChangeDetectionStrategy, effect, ElementRef, viewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AutoScrollDirective } from '../../../../shared/directives/auto-scroll.directive';

@Component({
  selector: 'app-transcript-editor',
  standalone: true,
  imports: [CommonModule, FormsModule, AutoScrollDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="transcript-editor">
      @if (finalTranscript() || partialTranscript() || editableTranscript()) {
        <div class="transcript-content" appAutoScroll>
          <!-- Word and Character Count -->
          <div class="transcript-stats">
            <span class="stat">📝 {{ wordCount() }} palabras</span>
            <span class="stat">🔤 {{ charCount() }} caracteres</span>
          </div>

          @if (isEditable()) {
            <textarea
              #editableArea
              class="editable-transcript"
              [value]="currentEditableText"
              (input)="onTextInput($event)"
              [placeholder]="'Escribe o edita tu transcripción aquí...'"
            ></textarea>
          } @else {
            <div class="read-only-transcript">
              @if (finalTranscript()) {
                <p class="final-text">{{ finalTranscript() }}</p>
              }
              @if (partialTranscript()) {
                <p class="partial-text">{{ partialTranscript() }}</p>
              }
            </div>
          }
        </div>
      } @else {
        <div class="empty-state">
          <p class="empty-icon">🎤</p>
          <p class="empty-message">Haz clic en el micrófono para comenzar a grabar</p>
        </div>
      }
    </div>
  `,
  styleUrls: ['./transcript-editor.component.scss'],
})
export class TranscriptEditorComponent {
  public readonly finalTranscript = input<string>('');
  public readonly partialTranscript = input<string>('');
  public readonly editableTranscript = input<string>('');
  public readonly isEditable = input<boolean>(false);
  public readonly transcriptChanged = output<string>();

  private readonly textareaRef = viewChild<ElementRef<HTMLTextAreaElement>>('editableArea');
  protected currentEditableText = '';
  private lastCursorPosition = 0;

  constructor() {
    // Sync editableTranscript input with local state
    effect(() => {
      const newText = this.editableTranscript();
      if (newText !== this.currentEditableText) {
        const textarea = this.textareaRef()?.nativeElement;
        const oldLength = this.currentEditableText.length;

        // Store cursor position
        if (textarea) {
          this.lastCursorPosition = textarea.selectionStart || 0;
        }

        this.currentEditableText = newText;

        // Restore cursor position after update
        if (textarea) {
          setTimeout(() => {
            const lengthDiff = newText.length - oldLength;
            const newPosition = this.lastCursorPosition + (lengthDiff > 0 ? lengthDiff : 0);
            textarea.selectionStart = newPosition;
            textarea.selectionEnd = newPosition;
          }, 0);
        }
      }
    });
  }

  protected onTextInput(event: Event): void {
    const textarea = event.target as HTMLTextAreaElement;
    this.currentEditableText = textarea.value;
    this.lastCursorPosition = textarea.selectionStart;
    this.transcriptChanged.emit(textarea.value);
  }

  protected wordCount(): number {
    const text = this.currentEditableText || this.finalTranscript();
    return text.trim() === '' ? 0 : text.trim().split(/\s+/).length;
  }

  protected charCount(): number {
    return (this.currentEditableText || this.finalTranscript()).length;
  }
}
