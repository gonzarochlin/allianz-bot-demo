/**
 * Finite State Machine (FSM) for the slot-filling bot
 */

import { State, FieldName, Payload } from './types.js';
import { looksLikeYes, looksLikeNo, parseChangeCommand, looksLikeChangeCommand } from './utils.js';
import {
  validateFirstName,
  validateLastName,
  validateInsuranceNumber,
  validateLicensePlate,
  validateLocation,
  validatePayload,
} from './schema.js';
import { readInput, printBot, writeOutputFile } from './io.js';
import { createPrompts } from './prompts.js';
import * as readline from 'node:readline/promises';

/**
 * FSM context holding the current state and collected data
 */
export class FSMContext {
  state: State = 'welcome';
  last_state: State | null = null;
  payload: Partial<Payload> = {};

  constructor(
    private rl: readline.Interface,
    private botName: string,
    private useEmojis: boolean
  ) {}

  /**
   * Main FSM loop - runs until reaching 'done' or 'cancelled' state
   */
  async run(): Promise<void> {
    const prompts = createPrompts(this.botName, this.useEmojis);

    while (this.state !== 'done' && this.state !== 'cancelled') {
      try {
        switch (this.state) {
          case 'welcome':
            await this.handleWelcome(prompts);
            break;
          case 'first_name':
            await this.handleFirstName(prompts);
            break;
          case 'last_name':
            await this.handleLastName(prompts);
            break;
          case 'insurance_number':
            await this.handleInsuranceNumber(prompts);
            break;
          case 'license_plate':
            await this.handleLicensePlate(prompts);
            break;
          case 'location':
            await this.handleLocation(prompts);
            break;
          case 'confirm':
            await this.handleConfirm(prompts);
            break;
          case 'invalid_change':
            await this.handleInvalidChange(prompts);
            break;
          default:
            throw new Error(`Unknown state: ${this.state}`);
        }
      } catch (error) {
        if (error instanceof Error) {
          printBot(`Error: ${error.message}`, this.botName);
        }
        throw error;
      }
    }

    this.rl.close();
  }

  /**
   * Welcome state - ask if user is ready to start
   */
  private async handleWelcome(prompts: ReturnType<typeof createPrompts>): Promise<void> {
    printBot(prompts.welcome(), this.botName);
    const input = await readInput(this.rl);

    if (looksLikeYes(input)) {
      printBot(prompts.welcomeSuccess(), this.botName);
      this.state = 'first_name';
    } else if (looksLikeNo(input)) {
      printBot(prompts.goodbye(), this.botName);
      this.state = 'cancelled';
    } else {
      printBot(prompts.errorRetry('Please answer yes or no.'), this.botName);
    }
  }

  /**
   * First name state - collect and validate first name
   */
  private async handleFirstName(prompts: ReturnType<typeof createPrompts>): Promise<void> {
    printBot(prompts.firstName(), this.botName);
    const input = await readInput(this.rl);

    // Check for change command
    const changeField = parseChangeCommand(input);
    if (changeField) {
      this.handleChangeCommand(changeField, prompts);
      return;
    }

    // Check for invalid change command
    if (looksLikeChangeCommand(input)) {
      this.last_state = this.state;
      this.state = 'invalid_change';
      return;
    }

    const result = validateFirstName(input);
    if (result.success) {
      this.payload.first_name = result.data;
      printBot(prompts.firstNameSuccess(result.data), this.botName);
      this.handleReturnToLastState('first_name', 'last_name', prompts);
    } else {
      printBot(prompts.errorRetry(result.error), this.botName);
    }
  }

  /**
   * Last name state - collect and validate last name
   */
  private async handleLastName(prompts: ReturnType<typeof createPrompts>): Promise<void> {
    printBot(prompts.lastName(), this.botName);
    const input = await readInput(this.rl);

    const changeField = parseChangeCommand(input);
    if (changeField) {
      this.handleChangeCommand(changeField, prompts);
      return;
    }

    // Check for invalid change command
    if (looksLikeChangeCommand(input)) {
      this.last_state = this.state;
      this.state = 'invalid_change';
      return;
    }

    const result = validateLastName(input);
    if (result.success) {
      this.payload.last_name = result.data;
      printBot(prompts.lastNameSuccess(), this.botName);
      this.handleReturnToLastState('last_name', 'insurance_number', prompts);
    } else {
      printBot(prompts.errorRetry(result.error), this.botName);
    }
  }

  /**
   * Insurance number state - collect and validate insurance number
   */
  private async handleInsuranceNumber(prompts: ReturnType<typeof createPrompts>): Promise<void> {
    printBot(prompts.insuranceNumber(), this.botName);
    const input = await readInput(this.rl);

    const changeField = parseChangeCommand(input);
    if (changeField) {
      this.handleChangeCommand(changeField, prompts);
      return;
    }

    // Check for invalid change command
    if (looksLikeChangeCommand(input)) {
      this.last_state = this.state;
      this.state = 'invalid_change';
      return;
    }

    const result = validateInsuranceNumber(input);
    if (result.success) {
      this.payload.insurance_number = result.data;
      printBot(prompts.insuranceNumberSuccess(), this.botName);
      this.handleReturnToLastState('insurance_number', 'license_plate', prompts);
    } else {
      printBot(prompts.errorRetry(result.error), this.botName);
    }
  }

  /**
   * License plate state - collect and validate license plate
   */
  private async handleLicensePlate(prompts: ReturnType<typeof createPrompts>): Promise<void> {
    printBot(prompts.licensePlate(), this.botName);
    const input = await readInput(this.rl);

    const changeField = parseChangeCommand(input);
    if (changeField) {
      this.handleChangeCommand(changeField, prompts);
      return;
    }

    // Check for invalid change command
    if (looksLikeChangeCommand(input)) {
      this.last_state = this.state;
      this.state = 'invalid_change';
      return;
    }

    const result = validateLicensePlate(input);
    if (result.success) {
      this.payload.license_plate = result.data;
      printBot(prompts.licensePlateSuccess(), this.botName);
      this.handleReturnToLastState('license_plate', 'location', prompts);
    } else {
      printBot(prompts.errorRetry(result.error), this.botName);
    }
  }

  /**
   * Location state - collect and validate location
   */
  private async handleLocation(prompts: ReturnType<typeof createPrompts>): Promise<void> {
    printBot(prompts.location(), this.botName);
    const input = await readInput(this.rl);

    const changeField = parseChangeCommand(input);
    if (changeField) {
      this.handleChangeCommand(changeField, prompts);
      return;
    }

    // Check for invalid change command
    if (looksLikeChangeCommand(input)) {
      this.last_state = this.state;
      this.state = 'invalid_change';
      return;
    }

    const result = validateLocation(input);
    if (result.success) {
      this.payload.location = result.data;
      this.handleReturnToLastState('location', 'confirm', prompts);
    } else {
      printBot(prompts.errorRetry(result.error), this.botName);
    }
  }

  /**
   * Confirm state - show summary and ask for confirmation
   */
  private async handleConfirm(prompts: ReturnType<typeof createPrompts>): Promise<void> {
    // Validate complete payload
    const validationResult = validatePayload(this.payload);
    if (!validationResult.success) {
      printBot(
        prompts.errorRetry(`Data validation failed: ${validationResult.error}`),
        this.botName
      );
      this.state = 'first_name';
      return;
    }

    const completePayload = validationResult.data;
    printBot(prompts.confirm(completePayload), this.botName);
    const input = await readInput(this.rl);

    const changeField = parseChangeCommand(input);
    if (changeField) {
      this.handleChangeCommand(changeField, prompts);
      return;
    }

    // Check for invalid change command
    if (looksLikeChangeCommand(input)) {
      this.last_state = this.state;
      this.state = 'invalid_change';
      return;
    }

    if (looksLikeYes(input)) {
      // Write output file
      const filePath = await writeOutputFile(completePayload);
      printBot(prompts.thanks(filePath), this.botName);
      this.state = 'done';
    } else if (looksLikeNo(input)) {
      printBot(prompts.changePrompt(), this.botName);
      // Stay in confirm state and wait for change command
    } else {
      printBot(
        prompts.errorRetry('Please answer yes or no, or use `change <field>`.'),
        this.botName
      );
    }
  }

  /**
   * Invalid change state - handles when user types "change" with invalid field
   */
  private async handleInvalidChange(prompts: ReturnType<typeof createPrompts>): Promise<void> {
    printBot(prompts.invalidChangeCommand(), this.botName);
    const input = await readInput(this.rl);

    const changeField = parseChangeCommand(input);
    if (changeField) {
      this.handleChangeCommand(changeField, prompts);
      return;
    }

    // Check for invalid change command again
    if (looksLikeChangeCommand(input)) {
      // Stay in invalid_change state to re-ask
      return;
    }

    // If not a change command, treat as invalid and re-ask
    printBot(prompts.errorRetry('Please use a valid change command.'), this.botName);
  }

  /**
   * Handles returning to last state or continuing to next state
   * @param actualState - The current state we're in
   * @param nextState - The next state to go to if not returning
   * @param prompts - The prompts object for showing messages
   */
  private handleReturnToLastState(
    actualState: State,
    nextState: State,
    prompts: ReturnType<typeof createPrompts>
  ): void {
    if (this.last_state && this.last_state !== actualState) {
      printBot(prompts.returningToLastState(), this.botName);
      this.state = this.last_state;
      this.last_state = null;
    } else {
      // Clear last_state when moving forward normally
      this.last_state = null;
      this.state = nextState;
    }
  }

  /**
   * Handles a change command by transitioning to the specified field's state
   */
  private handleChangeCommand(field: FieldName, prompts: ReturnType<typeof createPrompts>): void {
    const stateMap: Record<FieldName, State> = {
      first_name: 'first_name',
      last_name: 'last_name',
      insurance_number: 'insurance_number',
      license_plate: 'license_plate',
      location: 'location',
    };

    const targetState = stateMap[field];

    // Save current state as last_state (unless we're going to the same state or invalid_change state)
    if (this.state !== targetState && this.state !== 'invalid_change') {
      this.last_state = this.state;
    }

    this.state = targetState;

    if (!this.payload?.[field as keyof Payload]) {
      printBot(
        prompts.errorRetry("I didn't ask for that field yet. Let me continue..."),
        this.botName
      );
      this.state = this.last_state || 'first_name';
      return;
    }
  }
}

/**
 * Creates and runs a new FSM instance
 * @param botName - The bot's name
 * @param useEmojis - Whether to use emojis
 */
export async function runBot(botName: string, useEmojis: boolean): Promise<void> {
  const readline = await import('node:readline/promises');
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const fsm = new FSMContext(rl, botName, useEmojis);
  await fsm.run();
}
