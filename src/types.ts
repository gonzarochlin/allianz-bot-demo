/**
 * Type definitions for the bot's data structures
 */

/**
 * The complete payload collected by the bot
 */
export interface Payload {
  first_name: string;
  last_name: string;
  insurance_number: string;
  license_plate: string;
  location: string;
}

/**
 * All possible FSM states
 */
export type State =
  | 'welcome'
  | 'first_name'
  | 'last_name'
  | 'insurance_number'
  | 'license_plate'
  | 'location'
  | 'confirm'
  | 'invalid_change'
  | 'done'
  | 'cancelled';

/**
 * Valid field names that can be changed
 */
export type FieldName = keyof Payload;

/**
 * Configuration for the bot instance
 */
export interface BotConfig {
  botName: string;
  useEmojis: boolean;
}
