export const MIN_QUERY_LENGTH = 2;
export const MAX_QUERY_LENGTH = 160;

/**
 * Common Indian corporate suffixes/abbreviations canonicalized during matching.
 */
const ABBREVIATION_MAP: Array<[RegExp, string]> = [
  [/\bpvt\b/g, 'private'],
  [/\bltd\b/g, 'limited'],
  [/\bllp\b/g, 'llp'],
  [/\bco\b/g, 'company'],
  [/\bcorp\b/g, 'corporation'],
  [/\btech\b/g, 'technologies'],
];

/**
 * Common low-signal corporate terms ignored when judging whether a fuzzy query
 * meaningfully matches a specific company (prevents matching every "Private Limited").
 */
export const STOP_WORDS = new Set([
  'private',
  'limited',
  'company',
  'india',
  'indian',
  'and',
  'the',
  'of',
  'opc',
  'llp',
  'foundation',
  'services',
  'solutions',
  'technologies',
  'systems',
  'enterprises',
  'industries',
  'ventures',
  'holdings',
]);

/**
 * Normalizes company names and search queries for consistent matching:
 * - lowercases
 * - replaces '&' with 'and'
 * - strips punctuation into spaces
 * - collapses multiple whitespace characters into a single space
 * - expands common corporate abbreviations (pvt -> private, ltd -> limited)
 */
export function normalizeText(input: string): string {
  if (!input) return '';
  let text = input
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[.,\-_/\\()[\]{}'"`:;!?@#%^*+=~|<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  for (const [pattern, replacement] of ABBREVIATION_MAP) {
    text = text.replace(pattern, replacement);
  }
  return text.replace(/\s+/g, ' ').trim();
}

/**
 * Removes all spaces for matching compound brand names like "FileSure" <-> "File Sure".
 */
export function compactText(input: string): string {
  return normalizeText(input).replace(/\s+/g, '');
}

/**
 * Normalizes a CIN (Corporate Identification Number) for exact and substring matching:
 * - uppercases
 * - removes all whitespace and punctuation
 */
export function normalizeCin(input: string): string {
  if (!input) return '';
  return input.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

/**
 * Returns query trimmed for safe matching plus whether it exceeded the recommended processing cap.
 */
export function analyzeQueryLength(input: string): {
  queryForMatch: string;
  isLongQuery: boolean;
} {
  const trimmed = input.trim();
  const isLongQuery = trimmed.length > MAX_QUERY_LENGTH;
  return {
    queryForMatch: isLongQuery ? trimmed.slice(0, MAX_QUERY_LENGTH) : trimmed,
    isLongQuery,
  };
}
