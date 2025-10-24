#!/usr/bin/env node
/**
 * CLI entry point for the insurance bot
 */

import { BOT_NAME, USE_EMOJIS } from './config.js';
import { runBot } from './fsm.js';

/**
 * Main entry point
 */
async function main(): Promise<void> {
  try {
    console.log(`----------------------------------------`);
    console.log(`Starting ${BOT_NAME}`);
    console.log(`----------------------------------------\n`);
    await runBot(BOT_NAME, USE_EMOJIS);
    process.exit(0);
  } catch (error) {
    console.error('Fatal error:', error);
    process.exit(1);
  }
}

main();
