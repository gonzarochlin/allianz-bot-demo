/**
 * I/O utilities for reading user input and writing output
 */

import * as readline from 'node:readline/promises';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { Payload } from './types.js';

/**
 * Creates a readline interface for user interaction
 * @returns A readline interface
 */
export function createReadline(): readline.Interface {
  return readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
}

/**
 * Reads a line of input from the user
 * @param rl - The readline interface
 * @returns The user's input
 */
export async function readInput(rl: readline.Interface): Promise<string> {
  const input = await rl.question('YOU: ');
  return input.trim();
}

/**
 * Prints a bot message to stdout with the bot name prefix
 * @param message - The message to print
 * @param botName - The bot's name
 */
export function printBot(message: string, botName: string): void {
  console.log(`[${botName}] ${message}\n`);
}

/**
 * Writes the payload as JSON to a timestamped file in the ./out directory
 * @param payload - The complete payload to save
 * @returns The path to the created file
 */
export async function writeOutputFile(payload: Payload): Promise<string> {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `session_${timestamp}.json`;
  const outDir = './out';
  const filePath = path.join(outDir, filename);

  // Ensure output directory exists
  await fs.mkdir(outDir, { recursive: true });

  // Write JSON file
  const json = JSON.stringify(payload, null, 2);
  await fs.writeFile(filePath, json, 'utf-8');

  // Also echo to stdout
  console.log('\n' + json);

  return filePath;
}
