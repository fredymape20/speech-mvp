/**
 * Error handling utilities for HTTP and application errors
 */

import { HttpErrorResponse } from '@angular/common/http';
import { AppError } from '../models/ui.models';

/**
 * Transform HTTP errors into typed AppError
 */
export function transformHttpError(error: HttpErrorResponse, endpoint: string): AppError {
  if (error.status === 0) {
    // Network error or CORS issue
    return {
      type: 'BACKEND_UNREACHABLE',
      endpoint,
      statusCode: 0,
    };
  }

  if (error.status === 404) {
    // Extract session ID from endpoint if present
    const sessionIdMatch = endpoint.match(/sessions\/([a-f0-9-]+)/i);
    if (sessionIdMatch) {
      return {
        type: 'SESSION_NOT_FOUND',
        sessionId: sessionIdMatch[1],
      };
    }
  }

  if (error.status >= 500) {
    return {
      type: 'BACKEND_UNREACHABLE',
      endpoint,
      statusCode: error.status,
    };
  }

  return {
    type: 'NETWORK_ERROR',
    message: error.message || 'An unknown network error occurred',
  };
}

/**
 * Create a user-friendly error message from AppError
 */
export function formatErrorMessage(error: AppError): string {
  switch (error.type) {
    case 'BROWSER_NOT_SUPPORTED':
      return `Your browser (${error.browserName}) does not support speech recognition. Please use Chrome or Edge.`;

    case 'PERMISSION_DENIED':
      return 'Microphone permission is required to use voice transcription. Please grant permission and try again.';

    case 'RECOGNITION_FAILED':
      return `Speech recognition failed: ${error.reason}. ${error.isRecoverable ? 'Retrying...' : 'Please restart.'}`;

    case 'BACKEND_UNREACHABLE':
      return `Unable to reach the server${error.statusCode ? ` (Error ${error.statusCode})` : ''}. Please check your connection.`;

    case 'SESSION_NOT_FOUND':
      return `Session ${error.sessionId} was not found. It may have been deleted.`;

    case 'NETWORK_ERROR':
      return error.message;

    case 'UNKNOWN_ERROR':
      return error.message || 'An unexpected error occurred. Please try again.';

    default:
      return 'An unknown error occurred.';
  }
}

/**
 * Determine if an error is recoverable
 */
export function isRecoverableError(error: AppError): boolean {
  switch (error.type) {
    case 'RECOGNITION_FAILED':
      return error.isRecoverable;
    case 'NETWORK_ERROR':
    case 'BACKEND_UNREACHABLE':
      return true;
    case 'BROWSER_NOT_SUPPORTED':
    case 'PERMISSION_DENIED':
    case 'SESSION_NOT_FOUND':
    case 'UNKNOWN_ERROR':
      return false;
    default:
      return false;
  }
}
