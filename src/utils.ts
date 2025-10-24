/**
 * Utility functions for input parsing, normalization, and emoji handling
 */

import { FieldName } from './types.js';

/**
 * Emoji tag to character mapping
 */
type EmojiTag =
  | 'wave'
  | 'name'
  | 'id'
  | 'car'
  | 'pin'
  | 'check'
  | 'retry'
  | 'warn'
  | 'bot'
  | 'sad'
  | 'smile'
  | 'muscle';

const EMOJI_MAP: Record<EmojiTag, string> = {
  wave: '👋',
  name: '✍️',
  id: '🪪',
  car: '🚗',
  pin: '📍',
  check: '✅',
  retry: '🔁',
  warn: '⚠️',
  bot: '🤖',
  sad: '😞',
  smile: '😊',
  muscle: '💪',
};

/**
 * Returns an emoji character if emojis are enabled, otherwise empty string
 * @param tag - The emoji tag to retrieve
 * @param enabled - Whether emojis are enabled
 * @returns The emoji character or empty string
 */
export function emoji(tag: EmojiTag, enabled: boolean): string {
  if (!enabled) return '';
  return EMOJI_MAP[tag] + ' ';
}

/**
 * Checks if input looks like a positive confirmation
 * @param input - The user input to check
 * @returns True if input indicates yes/confirmation
 */
export function looksLikeYes(input: string): boolean {
  const normalized = input.trim().toLowerCase();
  return ['y', 'yes', 'yeah', 'yep', 'sure', 'ok', 'okay', 'si', 'sí', 'ye', 'please'].includes(
    normalized
  );
}

/**
 * Checks if input looks like a negative confirmation
 * @param input - The user input to check
 * @returns True if input indicates no/rejection
 */
export function looksLikeNo(input: string): boolean {
  const normalized = input.trim().toLowerCase();
  return ['n', 'no', 'nope', 'nah', 'noo', 'noooh', 'na'].includes(normalized);
}

/**
 * Checks if input looks like a change command (starts with "change")
 * @param input - The user input to check
 * @returns True if input starts with "change"
 */
export function looksLikeChangeCommand(input: string): boolean {
  const trimmed = input.trim().toLowerCase();
  return trimmed.startsWith('change ') || trimmed === 'change';
}

/**
 * Parses a change command (e.g., "change first_name")
 * @param input - The user input to parse
 * @returns The field name if valid change command, null otherwise
 */
export function parseChangeCommand(input: string): FieldName | null {
  const trimmed = input.trim().toLowerCase();
  const match = trimmed.match(/^change\s+(.+)$/);
  if (!match) return null;

  const fieldName = match[1].trim().replace(/\s+/g, '_');
  const validFields: FieldName[] = [
    'first_name',
    'last_name',
    'insurance_number',
    'license_plate',
    'location',
  ];

  if (validFields.includes(fieldName as FieldName)) {
    return fieldName as FieldName;
  }

  return null;
}

/**
 * Normalizes a name by trimming and collapsing whitespace
 * @param input - The name to normalize
 * @returns Normalized name
 */
export function normalizeName(input: string): string {
  return input.trim().replace(/\s+/g, ' ');
}

/**
 * Normalizes an insurance number to uppercase
 * @param input - The insurance number to normalize
 * @returns Normalized insurance number
 */
export function normalizeInsuranceNumber(input: string): string {
  return input.trim().toUpperCase();
}

/**
 * Normalizes a license plate by removing spaces and converting to uppercase
 * @param input - The license plate to normalize
 * @returns Normalized license plate
 */
export function normalizeLicensePlate(input: string): string {
  return input.trim().replace(/\s+/g, '').toUpperCase();
}

/**
 * Normalizes location text by trimming
 * @param input - The location to normalize
 * @returns Normalized location
 */
export function normalizeLocation(input: string): string {
  return input.trim();
}
