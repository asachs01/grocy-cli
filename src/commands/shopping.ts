import { Command } from 'commander';
import { GrocyClient } from '../client.js';
import { createTable, handleError } from '../utils.js';

interface ShoppingListItem {
  id: number;
  product_id: number | null;
  note: string;
  amount: number;
  row_created_timestamp: string;
  shopping_list_id: number;
  done: number;
  qu_id: number | null;
  product?: {
    name: string;
  };
}

export function createShoppingCommand(getClient: () => GrocyClient): Command {
  const shopping = new Command('shopping')
    .description('Manage shopping lists');

  shopping
    .command('list')
    .description('List all shopping list items')
    .option('--json', 'Output as JSON')
    .action(async (options) => {
      try {
        const client = getClient();
        const items = await client.get<ShoppingListItem[]>('/api/objects/shopping_list');

        if (options.json) {
          console.log(JSON.stringify(items, null, 2));
        } else {
          const table = createTable(['ID', 'Name/Note', 'Amount', 'Done', 'Created']);

          items.forEach(item => {
            const name = item.product?.name || item.note || '(no name)';
            const done = item.done ? 'Yes' : 'No';
            const created = new Date(item.row_created_timestamp).toLocaleDateString();

            table.push([
              item.id.toString(),
              name,
              item.amount.toString(),
              done,
              created
            ]);
          });

          console.log(table.toString());
          console.log(`\nTotal items: ${items.length}`);
        }
      } catch (error) {
        handleError(error);
      }
    });

  shopping
    .command('add')
    .description('Add an item to the shopping list')
    .argument('<name>', 'Item name or note')
    .option('--amount <number>', 'Amount to add', '1')
    .option('--unit <string>', 'Unit name')
    .option('--json', 'Output as JSON')
    .action(async (name, options) => {
      try {
        const client = getClient();
        const body: any = {
          note: name,
          amount: parseFloat(options.amount)
        };

        if (options.unit) {
          body.qu_id = options.unit;
        }

        const result = await client.post('/api/objects/shopping_list', body);

        if (options.json) {
          console.log(JSON.stringify(result, null, 2));
        } else {
          console.log(`✓ Added "${name}" to shopping list`);
        }
      } catch (error) {
        handleError(error);
      }
    });

  shopping
    .command('remove')
    .description('Remove an item from the shopping list')
    .argument('<itemId>', 'Shopping list item ID')
    .option('--json', 'Output as JSON')
    .action(async (itemId, options) => {
      try {
        const client = getClient();
        const result = await client.delete(`/api/objects/shopping_list/${itemId}`);

        if (options.json) {
          console.log(JSON.stringify(result, null, 2));
        } else {
          console.log(`✓ Removed item ${itemId} from shopping list`);
        }
      } catch (error) {
        handleError(error);
      }
    });

  shopping
    .command('clear-done')
    .description('Clear all completed items from the shopping list')
    .option('--json', 'Output as JSON')
    .action(async (options) => {
      try {
        const client = getClient();
        const result = await client.post('/api/stock/shoppinglist/clear');

        if (options.json) {
          console.log(JSON.stringify(result, null, 2));
        } else {
          console.log('✓ Cleared all completed items from shopping list');
        }
      } catch (error) {
        handleError(error);
      }
    });

  return shopping;
}
