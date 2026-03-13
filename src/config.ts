import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Load .env file if it exists
dotenv.config();

export interface GrocyConfig {
  url: string;
  apiKey: string;
}

export function getConfig(): GrocyConfig {
  const url = process.env.GROCY_URL;
  const apiKey = process.env.GROCY_API_KEY;

  if (!url) {
    console.error('Error: GROCY_URL environment variable is not set');
    console.error('Please set GROCY_URL in your environment or .env file');
    process.exit(1);
  }

  if (!apiKey) {
    console.error('Error: GROCY_API_KEY environment variable is not set');
    console.error('Please set GROCY_API_KEY in your environment or .env file');
    process.exit(1);
  }

  return {
    url: url.replace(/\/$/, ''), // Remove trailing slash
    apiKey
  };
}
