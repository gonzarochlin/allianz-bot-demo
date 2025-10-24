/**
 * Static prompt messages for the bot
 */

import { emoji } from './utils.js';
import { Payload } from './types.js';

/**
 * Generates all prompts for the bot with optional emoji support
 * @param botName - The bot's name
 * @param useEmojis - Whether to include emojis
 * @returns An object containing all prompt functions
 */
export function createPrompts(botName: string, useEmojis: boolean) {
  const renderEmoji = (tag: Parameters<typeof emoji>[0]) => emoji(tag, useEmojis);

  return {
    welcome: (): string =>
      `${renderEmoji('wave')}Hi! My name is ${botName} ${renderEmoji('bot')}. Today, I will try to help you with your policy.\n` +
      `I'll need your help to get a few details.\nAny time on this conversation, if you need to correct something, type \`change <field>\`.\n\n` +
      `Are you ready to start? (yes/no)`,

    welcomeSuccess: (): string => `Let's get started ${renderEmoji('muscle')}!`,

    goodbye: (): string => `${renderEmoji('wave')}Okay, no worries. Come back anytime.`,

    firstName: (): string => `${renderEmoji('name')} What's your first name?`,

    firstNameSuccess: (firstName: string): string =>
      `Nice to meet you ${firstName} ${renderEmoji('smile')}.`,

    lastName: (): string => `${renderEmoji('name')} And your last name?`,

    lastNameSuccess: (): string => `Let's continue with the next step...`,

    insuranceNumber: (): string =>
      `${renderEmoji('id')} Please enter your insurance number (A or AN + 8 or 10 digits). \n` +
      `Example: AN12345678 or A1234567890.`,

    insuranceNumberSuccess: (): string => `We are almost there ${renderEmoji('smile')}!`,

    licensePlate: (): string =>
      `${renderEmoji('car')}What about your car's license plate? (letters/numbers, e.g., 1234ABC or AN-1234)`,

    licensePlateSuccess: (): string => `Great! I promise that this is the last step.`,

    location: (): string =>
      `${renderEmoji('pin')}Could you tell me your location? (city/street or a Maps link)`,

    confirm: (payload: Payload): string =>
      `Okay, let's review what you've told me. Here's what I captured:\n\n` +
      `    - First Name: ${payload.first_name}\n` +
      `    - Last Name: ${payload.last_name}\n` +
      `    - Insurance Number: ${payload.insurance_number}\n` +
      `    - License Plate: ${payload.license_plate}\n` +
      `    - Current Location: ${payload.location}\n\n` +
      `Is everything correct? (yes/no)\n` +
      `(Remember, you can also type \`change <field>\` to fix something.)`,

    errorRetry: (error: string): string => `${renderEmoji('warn')}Ups, ${error}\n`,

    changePrompt: (): string =>
      `${renderEmoji('retry')}Perfect! Let's fix it. What would you like to change?`,

    thanks: (filePath: string): string =>
      `${renderEmoji('check')}Thanks! I've really enjoyed helping you today.\nYour case JSON has been created.\nIt has been saved to: ${filePath}\n\nHave a great day!`,

    invalidChangeCommand: (): string =>
      `${renderEmoji('sad')}I wasn't able to understand that. Use \`change first_name\`, \`change last_name\`, \`change insurance_number\`, \`change license_plate\`, or \`change location\`.\n` +
      `What would you like to change?`,

    returningToLastState: (): string =>
      `${renderEmoji('check')}Perfect! Let's continue where we left off...`,
  };
}
