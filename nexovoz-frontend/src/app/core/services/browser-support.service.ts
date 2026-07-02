/**
 * Browser compatibility detection service
 */

import { Injectable } from '@angular/core';
import { BrowserSupportStatus, PermissionStatus } from '../models/ui.models';

declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition;
    webkitSpeechRecognition: typeof SpeechRecognition;
  }
}

@Injectable({
  providedIn: 'root',
})
export class BrowserSupportService {
  private readonly SUPPORTED_BROWSERS = ['Chrome', 'Edge'];

  public detectBrowserSupport(): BrowserSupportStatus {
    const browserInfo = this.detectBrowser();
    const speechRecognitionSupported = this.isSpeechRecognitionSupported();

    return {
      speechRecognitionSupported,
      browserName: browserInfo.name,
      browserVersion: browserInfo.version,
      isOfficiallySupported:
        speechRecognitionSupported && this.SUPPORTED_BROWSERS.includes(browserInfo.name),
      microphonePermissionStatus: 'unknown', // Will be updated after permission check
      recommendedBrowsers: this.SUPPORTED_BROWSERS,
    };
  }

  public isSpeechRecognitionSupported(): boolean {
    return 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window;
  }

  public async checkMicrophonePermission(): Promise<PermissionStatus> {
    try {
      if (!navigator.permissions || !navigator.permissions.query) {
        return 'unknown';
      }

      const result = await navigator.permissions.query({ name: 'microphone' as PermissionName });
      return result.state as PermissionStatus;
    } catch (error) {
      console.warn('Unable to query microphone permission:', error);
      return 'unknown';
    }
  }

  private detectBrowser(): { name: string; version: string } {
    const ua = navigator.userAgent;

    // Chrome
    if (ua.includes('Chrome') && !ua.includes('Edg')) {
      const match = ua.match(/Chrome\/(\d+)/);
      return { name: 'Chrome', version: match ? match[1] : 'unknown' };
    }

    // Edge (Chromium-based)
    if (ua.includes('Edg')) {
      const match = ua.match(/Edg\/(\d+)/);
      return { name: 'Edge', version: match ? match[1] : 'unknown' };
    }

    // Firefox
    if (ua.includes('Firefox')) {
      const match = ua.match(/Firefox\/(\d+)/);
      return { name: 'Firefox', version: match ? match[1] : 'unknown' };
    }

    // Safari
    if (ua.includes('Safari') && !ua.includes('Chrome')) {
      const match = ua.match(/Version\/(\d+)/);
      return { name: 'Safari', version: match ? match[1] : 'unknown' };
    }

    return { name: 'Unknown', version: 'unknown' };
  }
}
