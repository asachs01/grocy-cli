import { Command } from 'commander';
import { GrocyClient } from '../client.js';
import { createTable, handleError } from '../utils.js';

interface MealPlanEntry {
  id: number;
  day: string;
  type: string;
  recipe_id: number | null;
  recipe_servings: number;
  note: string | null;
  product_id: number | null;
  product_amount: number;
  product_qu_id: number | null;
  row_created_timestamp: string;
  recipe?: {
    name: string;
  };
  product?: {
    name: string;
  };
}

interface Recipe {
  id: number;
  name: string;
  description?: string;
  base_servings: number;
  desired_servings?: number;
  not_check_shoppinglist?: number;
  type?: string;
  product_id?: number;
}

export function createMealPlanCommand(getClient: () => GrocyClient): Command {
  const mealPlan = new Command('meal-plan')
    .description('Manage meal plans');

  mealPlan
    .command('list')
    .description('List meal plan entries')
    .option('--from <date>', 'Start date (YYYY-MM-DD)')
    .option('--to <date>', 'End date (YYYY-MM-DD)')
    .option('--json', 'Output as JSON')
    .action(async (options) => {
      try {
        const client = getClient();
        let endpoint = '/api/objects/meal_plan';
        const params: string[] = [];

        if (options.from) {
          params.push(`query[]=day>=${options.from}`);
        }
        if (options.to) {
          params.push(`query[]=day<=${options.to}`);
        }

        if (params.length > 0) {
          endpoint += '?' + params.join('&');
        }

        const entries = await client.get<MealPlanEntry[]>(endpoint);

        if (options.json) {
          console.log(JSON.stringify(entries, null, 2));
        } else {
          const table = createTable(['ID', 'Day', 'Type', 'Recipe/Product', 'Note']);

          entries.forEach(entry => {
            const day = new Date(entry.day).toLocaleDateString();
            const item = entry.recipe?.name || entry.product?.name || '-';
            const note = entry.note || '-';

            table.push([
              entry.id.toString(),
              day,
              entry.type,
              item,
              note
            ]);
          });

          console.log(table.toString());
          console.log(`\nTotal meal plan entries: ${entries.length}`);
        }
      } catch (error) {
        handleError(error);
      }
    });

  mealPlan
    .command('set')
    .description('Set a meal plan entry')
    .requiredOption('--day <date>', 'Day (YYYY-MM-DD)')
    .requiredOption('--type <type>', 'Meal type (e.g., breakfast, lunch, dinner)')
    .option('--recipe-id <id>', 'Recipe ID')
    .option('--product-id <id>', 'Product ID (alternative to recipe)')
    .option('--note <text>', 'Note')
    .option('--servings <number>', 'Number of servings', '1')
    .option('--json', 'Output as JSON')
    .action(async (options) => {
      try {
        const client = getClient();
        const body: any = {
          day: options.day,
          type: options.type,
          recipe_servings: parseInt(options.servings)
        };

        if (options.recipeId) {
          body.recipe_id = parseInt(options.recipeId);
        }

        if (options.productId) {
          body.product_id = parseInt(options.productId);
        }

        if (options.note) {
          body.note = options.note;
        }

        if (!options.recipeId && !options.productId) {
          console.error('Error: Either --recipe-id or --product-id must be specified');
          process.exit(1);
        }

        const result = await client.post('/api/objects/meal_plan', body);

        if (options.json) {
          console.log(JSON.stringify(result, null, 2));
        } else {
          console.log(`✓ Set ${options.type} for ${options.day}`);
        }
      } catch (error) {
        handleError(error);
      }
    });

  mealPlan
    .command('recipe')
    .description('Get recipe details')
    .argument('<recipeId>', 'Recipe ID')
    .option('--json', 'Output as JSON')
    .action(async (recipeId, options) => {
      try {
        const client = getClient();
        const recipe = await client.get<Recipe>(`/api/objects/recipes/${recipeId}`);

        if (options.json) {
          console.log(JSON.stringify(recipe, null, 2));
        } else {
          console.log(`Recipe: ${recipe.name}`);
          console.log(`ID: ${recipe.id}`);
          if (recipe.description) {
            console.log(`Description: ${recipe.description}`);
          }
          console.log(`Base servings: ${recipe.base_servings}`);
          if (recipe.desired_servings) {
            console.log(`Desired servings: ${recipe.desired_servings}`);
          }
          if (recipe.type) {
            console.log(`Type: ${recipe.type}`);
          }
        }
      } catch (error) {
        handleError(error);
      }
    });

  mealPlan
    .command('remove')
    .description('Remove a meal plan entry')
    .argument('<entryId>', 'Meal plan entry ID')
    .option('--json', 'Output as JSON')
    .action(async (entryId, options) => {
      try {
        const client = getClient();
        const result = await client.delete(`/api/objects/meal_plan/${entryId}`);

        if (options.json) {
          console.log(JSON.stringify(result, null, 2));
        } else {
          console.log(`✓ Removed meal plan entry ${entryId}`);
        }
      } catch (error) {
        handleError(error);
      }
    });

  return mealPlan;
}
