import { Command } from 'commander';
import { GrocyClient } from '../client.js';
import { createTable, handleError } from '../utils.js';

interface StockItem {
  product_id: number;
  amount: string;
  amount_aggregated: string;
  amount_opened: string;
  amount_opened_aggregated: string;
  best_before_date: string;
  is_aggregated_amount: boolean;
  product: {
    id: number;
    name: string;
    description?: string;
  };
}

interface ProductDetails {
  product: {
    id: number;
    name: string;
    description?: string;
    location_id?: number;
    qu_id_stock?: number;
    qu_id_purchase?: number;
    min_stock_amount?: number;
  };
  quantity_unit_stock?: {
    name: string;
  };
  stock_amount: string;
  stock_amount_opened: string;
  next_best_before_date?: string;
  last_purchased?: string;
  last_used?: string;
}

interface ExpiringProduct {
  product_id: number;
  product: {
    name: string;
  };
  amount: string;
  best_before_date: string;
  days_until_expiry: number;
}

export function createPantryCommand(getClient: () => GrocyClient): Command {
  const pantry = new Command('pantry')
    .description('Manage pantry and stock');

  pantry
    .command('stock')
    .description('List all stock items')
    .option('--json', 'Output as JSON')
    .action(async (options) => {
      try {
        const client = getClient();
        const items = await client.get<StockItem[]>('/api/stock');

        if (options.json) {
          console.log(JSON.stringify(items, null, 2));
        } else {
          const table = createTable(['Product ID', 'Name', 'Amount', 'Amount Opened', 'Best Before']);

          items.forEach(item => {
            const bestBefore = item.best_before_date
              ? new Date(item.best_before_date).toLocaleDateString()
              : 'N/A';

            table.push([
              item.product_id.toString(),
              item.product.name,
              item.amount_aggregated,
              item.amount_opened_aggregated,
              bestBefore
            ]);
          });

          console.log(table.toString());
          console.log(`\nTotal products in stock: ${items.length}`);
        }
      } catch (error) {
        handleError(error);
      }
    });

  pantry
    .command('product')
    .description('Get details for a specific product')
    .argument('<productId>', 'Product ID')
    .option('--json', 'Output as JSON')
    .action(async (productId, options) => {
      try {
        const client = getClient();
        const details = await client.get<ProductDetails>(`/api/stock/products/${productId}`);

        if (options.json) {
          console.log(JSON.stringify(details, null, 2));
        } else {
          console.log(`Product: ${details.product.name}`);
          console.log(`ID: ${details.product.id}`);
          if (details.product.description) {
            console.log(`Description: ${details.product.description}`);
          }
          console.log(`Stock amount: ${details.stock_amount}${details.quantity_unit_stock ? ' ' + details.quantity_unit_stock.name : ''}`);
          console.log(`Opened amount: ${details.stock_amount_opened}`);
          if (details.next_best_before_date) {
            console.log(`Next expiry: ${new Date(details.next_best_before_date).toLocaleDateString()}`);
          }
          if (details.last_purchased) {
            console.log(`Last purchased: ${new Date(details.last_purchased).toLocaleDateString()}`);
          }
          if (details.last_used) {
            console.log(`Last used: ${new Date(details.last_used).toLocaleDateString()}`);
          }
        }
      } catch (error) {
        handleError(error);
      }
    });

  pantry
    .command('add')
    .description('Add product to stock')
    .argument('<productId>', 'Product ID')
    .requiredOption('--amount <number>', 'Amount to add')
    .option('--best-before <date>', 'Best before date (YYYY-MM-DD)')
    .option('--price <number>', 'Purchase price')
    .option('--json', 'Output as JSON')
    .action(async (productId, options) => {
      try {
        const client = getClient();
        const body: any = {
          amount: parseFloat(options.amount)
        };

        if (options.bestBefore) {
          body.best_before_date = options.bestBefore;
        }

        if (options.price) {
          body.price = parseFloat(options.price);
        }

        const result = await client.post(`/api/stock/products/${productId}/add`, body);

        if (options.json) {
          console.log(JSON.stringify(result, null, 2));
        } else {
          console.log(`✓ Added ${options.amount} units of product ${productId} to stock`);
        }
      } catch (error) {
        handleError(error);
      }
    });

  pantry
    .command('consume')
    .description('Consume product from stock')
    .argument('<productId>', 'Product ID')
    .requiredOption('--amount <number>', 'Amount to consume')
    .option('--spoiled', 'Mark as spoiled')
    .option('--json', 'Output as JSON')
    .action(async (productId, options) => {
      try {
        const client = getClient();
        const body: any = {
          amount: parseFloat(options.amount)
        };

        if (options.spoiled) {
          body.spoiled = true;
        }

        const result = await client.post(`/api/stock/products/${productId}/consume`, body);

        if (options.json) {
          console.log(JSON.stringify(result, null, 2));
        } else {
          const action = options.spoiled ? 'Marked as spoiled and removed' : 'Consumed';
          console.log(`✓ ${action} ${options.amount} units of product ${productId}`);
        }
      } catch (error) {
        handleError(error);
      }
    });

  pantry
    .command('expiring')
    .description('List products expiring soon')
    .option('--days <number>', 'Days to look ahead', '7')
    .option('--json', 'Output as JSON')
    .action(async (options) => {
      try {
        const client = getClient();
        const days = parseInt(options.days);
        const items = await client.get<ExpiringProduct[]>(`/api/stock/volatile?expiring_days=${days}`);

        if (options.json) {
          console.log(JSON.stringify(items, null, 2));
        } else {
          const table = createTable(['Product ID', 'Name', 'Amount', 'Best Before', 'Days Until Expiry']);

          items.forEach(item => {
            const bestBefore = new Date(item.best_before_date).toLocaleDateString();

            table.push([
              item.product_id.toString(),
              item.product.name,
              item.amount,
              bestBefore,
              item.days_until_expiry.toString()
            ]);
          });

          console.log(table.toString());
          console.log(`\nProducts expiring in ${days} days: ${items.length}`);
        }
      } catch (error) {
        handleError(error);
      }
    });

  return pantry;
}
