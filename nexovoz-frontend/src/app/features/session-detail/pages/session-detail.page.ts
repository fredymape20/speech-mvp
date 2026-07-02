/**
 * Session Detail Page - View and export session details
 */

import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { TranscriptionStore } from '../../../core/stores/transcription.store';
import { SessionHeaderComponent } from '../components/session-header/session-header.component';
import { SegmentListComponent } from '../components/segment-list/segment-list.component';
import { ExportOptionsComponent } from '../components/export-options/export-options.component';
import { LoadingSkeletonComponent } from '../../../shared/components/loading-skeleton/loading-skeleton.component';

@Component({
  selector: 'app-session-detail-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    SessionHeaderComponent,
    SegmentListComponent,
    ExportOptionsComponent,
    LoadingSkeletonComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="session-detail-page">
      <div class="container">
        <a routerLink="/history" class="back-link">← Volver al historial</a>

        @if (loading()) {
          <app-loading-skeleton [type]="'card'" />
        }

        @if (error()) {
          <div class="error-container">
            <p>❌ Error al cargar la sesión</p>
            <a routerLink="/history" class="retry-link">Volver al historial</a>
          </div>
        }

        @if (!loading() && !error() && selectedSession()) {
          <app-session-header [session]="selectedSession()!"></app-session-header>

          <app-export-options
            [sessionId]="sessionId()"
            [exporting]="exporting()"
            (exportTxt)="onExportTxt()"
            (exportJson)="onExportJson()"
          ></app-export-options>

          <app-segment-list [session]="selectedSession()!"></app-segment-list>
        }
      </div>
    </div>
  `,
  styleUrls: ['./session-detail.page.scss'],
})
export class SessionDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly store = inject(TranscriptionStore);

  protected readonly selectedSession = this.store.selectedSession;
  protected readonly loading = this.store.historyLoading;
  protected readonly exporting = this.store.exporting;
  protected readonly error = this.store.error;
  protected readonly sessionId = this.store.sessionId;

  ngOnInit(): void {
    const sessionId = this.route.snapshot.paramMap.get('id');
    if (sessionId) {
      this.store.loadSession(sessionId);
    }
  }

  protected async onExportTxt(): Promise<void> {
    const sessionId = this.sessionId();
    if (sessionId) {
      try {
        await this.store.exportSessionTxt(sessionId);
      } catch (error) {
        console.error('Failed to export TXT:', error);
      }
    }
  }

  protected async onExportJson(): Promise<void> {
    const sessionId = this.sessionId();
    if (sessionId) {
      try {
        await this.store.exportSessionJson(sessionId);
      } catch (error) {
        console.error('Failed to export JSON:', error);
      }
    }
  }
}

