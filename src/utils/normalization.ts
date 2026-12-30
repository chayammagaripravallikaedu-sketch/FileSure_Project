export const MIN_QUERY_LENGTH = 2;
export const MAX_QUERY_LENGTH = 120;

/**
 * Normalizes company names and search queries for consistent matching:
 * - lowercases
 * - replaces '&' with 'and'
 * - strips punctuation into spaces
 * - collapses multiple whitespace characters into a single space
 */
export function normalizeText(input: string): string {
  if (!input) return '';
  return input
    .slice(0, MAX_QUERY_LENGTH)
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[.,\-_/\\()[\]{}'"`:;!?@#%^*+=~|<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Normalizes a CIN (Corporate Identification Number) for exact and substring matching:
 * - uppercases
 * - removes all whitespace and punctuation
 */
export function normalizeCin(input: string): string {
  if (!input) return '';
  return input
    .slice(0, MAX_QUERY_LENGTH)
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
}

/**
 * Safely normalizes raw user input for length checks while preserving original text for display.
 */
export function sanitizeQueryLength(input: string): string {
  return input.slice(0, MAX_QUERY_LENGTH);
}
