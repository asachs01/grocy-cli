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

// Initialize client
const config = getConfig();
const client = new GrocyClient(config);

// Register subcommands
program.addCommand(createShoppingCommand(client));
program.addCommand(createPantryCommand(client));
program.addCommand(createMealPlanCommand(client));

// Parse arguments
program.parse(process.argv);

// Show help if no command provided
if (!process.argv.slice(2).length) {
  program.outputHelp();
}
