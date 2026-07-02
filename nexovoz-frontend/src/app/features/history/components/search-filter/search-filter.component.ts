/**
 * Search Filter - Search and filter sessions
 */

import { Component, output, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-search-filter',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="search-filter">
      <div class="search-box">
        <input
          type="text"
          class="search-input"
          placeholder="Buscar en transcripciones..."
          [(ngModel)]="searchText"
          (ngModelChange)="onSearchChange()"
        />
        <span class="search-icon">🔍</span>
      </div>
    </div>
  `,
  styleUrls: ['./search-filter.component.scss'],
})
export class SearchFilterComponent {
  public readonly searchChanged = output<string>();

  protected searchText = '';

  protected onSearchChange(): void {
    this.searchChanged.emit(this.searchText);
  }
}
