import Table from 'cli-table3';

export function outputResult(data: any, json: boolean): void {
  if (json) {
    console.log(JSON.stringify(data, null, 2));
  } else {
    // Will be overridden by command-specific formatters
    console.log(data);
  }
}

export function createTable(head: string[]): Table.Table {
  return new Table({
    head,
    style: {
      head: ['cyan']
    }
  });
}

export function handleError(error: unknown): void {
  if (error instanceof Error) {
    console.error(`Error: ${error.message}`);
  } else {
    console.error(`Error: ${String(error)}`);
  }
  process.exit(1);
}
