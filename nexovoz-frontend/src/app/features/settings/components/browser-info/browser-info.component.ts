/**
 * Browser Info - Display browser compatibility information
 */

import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BrowserSupportStatus } from '../../../../core/models/ui.models';

@Component({
  selector: 'app-browser-info',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="browser-info">
      <h3 class="section-title">Compatibilidad del Navegador</h3>

      <div class="info-grid">
        <!-- Current Browser -->
        <div class="info-item">
          <span class="info-label">Navegador actual:</span>
          <span class="info-value">
            {{ browserSupport()?.browserName }} {{ browserSupport()?.browserVersion }}
            @if (browserSupport()?.isOfficiallySupported) {
              <span class="badge supported">✓ Soportado</span>
            } @else {
              <span class="badge unsupported">✗ No soportado</span>
            }
          </span>
        </div>

        <!-- Speech Recognition Support -->
        <div class="info-item">
          <span class="info-label">Reconocimiento de voz:</span>
          <span class="info-value">
            @if (browserSupport()?.speechRecognitionSupported) {
              <span class="status-icon success">✓</span> Disponible
            } @else {
              <span class="status-icon error">✗</span> No disponible
            }
          </span>
        </div>

        <!-- Microphone Permission -->
        <div class="info-item">
          <span class="info-label">Permiso de micrófono:</span>
          <span class="info-value">
            @switch (browserSupport()?.microphonePermissionStatus) {
              @case ('granted') {
                <span class="status-icon success">✓</span> Permitido
              }
              @case ('denied') {
                <span class="status-icon error">✗</span> Denegado
              }
              @case ('prompt') {
                <span class="status-icon warning">⚠</span> Pendiente
              }
              @default {
                <span class="status-icon">?</span> Desconocido
              }
            }
          </span>
        </div>

        <!-- Recommended Browsers -->
        <div class="info-item full-width">
          <span class="info-label">Navegadores recomendados:</span>
          <span class="info-value">
            @for (browser of browserSupport()?.recommendedBrowsers; track browser) {
              <span class="browser-badge">{{ browser }}</span>
            }
          </span>
        </div>
      </div>

      <!-- Help Text -->
      @if (!browserSupport()?.isOfficiallySupported) {
        <div class="help-text warning">
          <p>
            <strong>⚠️ Navegador no soportado oficialmente</strong>
          </p>
          <p>
            Para obtener la mejor experiencia, utiliza Google Chrome o Microsoft Edge en su última
            versión.
          </p>
        </div>
      }

      @if (browserSupport()?.microphonePermissionStatus === 'denied') {
        <div class="help-text error">
          <p>
            <strong>🎤 Permiso de micrófono denegado</strong>
          </p>
          <p>Para habilitar el reconocimiento de voz:</p>
          <ol>
            <li>Haz clic en el ícono de información (🔒) en la barra de direcciones</li>
            <li>Busca "Micrófono" y selecciona "Permitir"</li>
            <li>Recarga la página</li>
          </ol>
        </div>
      }
    </div>
  `,
  styleUrls: ['./browser-info.component.scss'],
})
export class BrowserInfoComponent {
  public readonly browserSupport = input<BrowserSupportStatus | null>(null);
}
