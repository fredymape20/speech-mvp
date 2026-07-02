/**
 * Text formatting utility functions
 */

/**
 * Truncate text to specified length with ellipsis
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) {
    return text;
  }
  return text.substring(0, maxLength).trim() + '...';
}

/**
 * Count words in text
 */
export function countWords(text: string): number {
  if (!text || text.trim() === '') {
    return 0;
  }
  return text.trim().split(/\s+/).length;
}

/**
 * Count characters in text (excluding whitespace)
 */
export function countCharacters(text: string): number {
  return text.replace(/\s/g, '').length;
}

/**
 * Format date to locale string
 */
export function formatDate(date: string | Date, locale: string = 'es-CO'): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Generate preview text (first N characters)
 */
export function generatePreview(text: string, maxChars: number = 100): string {
  const cleaned = text.trim();
  if (cleaned.length <= maxChars) {
    return cleaned;
  }

  // Try to break at a word boundary
  const truncated = cleaned.substring(0, maxChars);
  const lastSpace = truncated.lastIndexOf(' ');

  if (lastSpace > maxChars * 0.8) {
    // If we're close to the limit, break at word
    return truncated.substring(0, lastSpace) + '...';
  }

  return truncated + '...';
}

/**
 * Sanitize filename for download
 */
export function sanitizeFilename(filename: string): string {
  return filename
    .replace(/[^a-z0-9_\-\.]/gi, '_')
    .replace(/_{2,}/g, '_')
    .toLowerCase();
}
