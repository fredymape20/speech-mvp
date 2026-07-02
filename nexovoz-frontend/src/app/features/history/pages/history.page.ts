/**
 * History Page - List of saved transcription sessions
 */

import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { TranscriptionStore } from '../../../core/stores/transcription.store';
import { SessionCardComponent } from '../components/session-card/session-card.component';
import { SearchFilterComponent } from '../components/search-filter/search-filter.component';
import { LoadingSkeletonComponent } from '../../../shared/components/loading-skeleton/loading-skeleton.component';
import { ListSessionsQuery } from '../../../core/models/api.models';

@Component({
  selector: 'app-history-page',
  standalone: true,
  imports: [CommonModule, RouterModule, SessionCardComponent, SearchFilterComponent, LoadingSkeletonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="history-page">
      <div class="container">
        <h1 class="page-title">Historial de Sesiones</h1>

        <!-- Search and Filter -->
        <app-search-filter
          (searchChanged)="onSearchChanged($event)"
        ></app-search-filter>

        <!-- Loading State -->
        @if (historyLoading()) {
          <div class="loading-container">
            <div class="spinner"></div>
            <p>Cargando sesiones...</p>
          </div>
        }

        <!-- Loading State -->
      @if (historyLoading()) {
        <app-loading-skeleton [type]="'list'" />
      }

      <!-- Error State -->
        @if (error()) {
          <div class="error-container">
            <p>❌ Error al cargar las sesiones</p>
            <button class="retry-btn" (click)="onRetry()">Reintentar</button>
          </div>
        }

        <!-- Sessions List -->
        @if (!historyLoading() && !error()) {
          @if (sessions().length > 0) {
            <div class="sessions-grid">
              @for (session of sessions(); track session.sessionId) {
                <app-session-card
                  [session]="session"
                  (clicked)="onSessionClick(session.sessionId)"
                  (deleted)="onSessionDelete(session.sessionId)"
                ></app-session-card>
              }
            </div>
          } @else {
            <div class="empty-state">
              <p class="empty-icon">📝</p>
              <p class="empty-title">No hay sesiones guardadas</p>
              <p class="empty-message">
                Comienza una nueva sesión de transcripción para verla aquí
              </p>
              <a routerLink="/assistant" class="start-btn">Iniciar Nueva Sesión</a>
            </div>
          }
        }
      </div>
    </div>
  `,
  styleUrls: ['./history.page.scss'],
})
export class HistoryPage implements OnInit {
  private readonly store = inject(TranscriptionStore);
  private readonly router = inject(Router);

  protected readonly sessions = this.store.sessions;
  protected readonly historyLoading = this.store.historyLoading;
  protected readonly error = this.store.error;

  ngOnInit(): void {
    this.loadSessions();
  }

  protected loadSessions(query?: ListSessionsQuery): void {
    // Note: Current store implementation doesn't support query params
    // This will be enhanced when backend filtering is implemented
    this.store.loadSessions();
  }

  protected onSearchChanged(searchText: string): void {
    this.loadSessions({ search: searchText });
  }

  protected onSessionClick(sessionId: string): void {
    this.router.navigate(['/session', sessionId]);
  }

  protected async onSessionDelete(sessionId: string): Promise<void> {
    try {
      await this.store.deleteSession(sessionId);
      this.loadSessions(); // Reload list after delete
    } catch (error) {
      console.error('Failed to delete session:', error);
    }
  }

  protected onRetry(): void {
    this.loadSessions();
  }
}

