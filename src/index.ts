#!/usr/bin/env node

import { Command } from 'commander';
import { getConfig } from './config.js';
import { GrocyClient } from './client.js';
import { createShoppingCommand } from './commands/shopping.js';
import { createPantryCommand } from './commands/pantry.js';
import { createMealPlanCommand } from './commands/meal-plan.js';

const program = new Command();

program
  .name('grocy')
  .description('Command-line interface for the Grocy household management REST API')
  .version('0.1.0');

// Lazy initialize client - only when a command is actually invoked
function getClient(): GrocyClient {
  const config = getConfig();
  return new GrocyClient(config);
}

// Register subcommands with lazy client initialization
program.addCommand(createShoppingCommand(getClient));
program.addCommand(createPantryCommand(getClient));
program.addCommand(createMealPlanCommand(getClient));

// Parse arguments
program.parse(process.argv);

// Show help if no command provided
if (!process.argv.slice(2).length) {
  program.outputHelp();
}
