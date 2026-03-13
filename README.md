# grocy-cli

A command-line interface for the [Grocy](https://grocy.info/) household management REST API.

## Installation

```bash
npm install -g @asachs01/grocy-cli
```

## Configuration

The CLI requires two environment variables:

- `GROCY_URL` - The base URL of your Grocy instance (e.g., `https://grocy.example.com`)
- `GROCY_API_KEY` - Your Grocy API key

You can set these in your environment or create a `.env` file:

```bash
# .env
GROCY_URL=https://grocy.example.com
GROCY_API_KEY=your_api_key_here
```

To get your API key:
1. Log in to your Grocy instance
2. Go to "Manage API keys" in the user menu
3. Create a new API key

## Usage

```bash
grocy <command> [options]
```

Run `grocy --help` to see all available commands, or `grocy <command> --help` for help on a specific command.

### Global Options

All commands support the `--json` flag to output raw JSON instead of formatted tables.

## Commands

### Shopping List

#### List shopping list items

```bash
grocy shopping list [--json]
```

Example output:
```
┌────┬─────────────┬────────┬──────┬────────────┐
│ ID │ Name/Note   │ Amount │ Done │ Created    │
├────┼─────────────┼────────┼──────┼────────────┤
│ 1  │ Milk        │ 2      │ No   │ 3/13/2026  │
│ 2  │ Bread       │ 1      │ No   │ 3/13/2026  │
└────┴─────────────┴────────┴──────┴────────────┘

Total items: 2
```

#### Add item to shopping list

```bash
grocy shopping add <name> [--amount <n>] [--unit <str>] [--json]
```

Examples:
```bash
grocy shopping add "Milk" --amount 2
grocy shopping add "Eggs" --amount 12 --unit "pieces"
```

#### Remove item from shopping list

```bash
grocy shopping remove <itemId> [--json]
```

Example:
```bash
grocy shopping remove 1
```

#### Clear completed items

```bash
grocy shopping clear-done [--json]
```

### Pantry/Stock

#### List all stock items

```bash
grocy pantry stock [--json]
```

Example output:
```
┌────────────┬──────────────┬────────┬───────────────┬─────────────┐
│ Product ID │ Name         │ Amount │ Amount Opened │ Best Before │
├────────────┼──────────────┼────────┼───────────────┼─────────────┤
│ 1          │ Milk         │ 2      │ 0             │ 3/20/2026   │
│ 2          │ Bread        │ 1      │ 0             │ 3/15/2026   │
└────────────┴──────────────┴────────┴───────────────┴─────────────┘

Total products in stock: 2
```

#### Get product details

```bash
grocy pantry product <productId> [--json]
```

Example:
```bash
grocy pantry product 1
```

Example output:
```
Product: Milk
ID: 1
Stock amount: 2 L
Opened amount: 0
Next expiry: 3/20/2026
Last purchased: 3/13/2026
```

#### Add product to stock

```bash
grocy pantry add <productId> --amount <n> [--best-before <date>] [--price <n>] [--json]
```

Examples:
```bash
grocy pantry add 1 --amount 2 --best-before 2026-03-20
grocy pantry add 1 --amount 1 --best-before 2026-03-20 --price 3.99
```

#### Consume product from stock

```bash
grocy pantry consume <productId> --amount <n> [--spoiled] [--json]
```

Examples:
```bash
grocy pantry consume 1 --amount 1
grocy pantry consume 2 --amount 1 --spoiled
```

#### List expiring products

```bash
grocy pantry expiring [--days <n>] [--json]
```

Examples:
```bash
grocy pantry expiring
grocy pantry expiring --days 14
```

Example output:
```
┌────────────┬───────┬────────┬─────────────┬───────────────────┐
│ Product ID │ Name  │ Amount │ Best Before │ Days Until Expiry │
├────────────┼───────┼────────┼─────────────┼───────────────────┤
│ 2          │ Bread │ 1      │ 3/15/2026   │ 2                 │
└────────────┴───────┴────────┴─────────────┴───────────────────┘

Products expiring in 7 days: 1
```

### Meal Plan

#### List meal plan entries

```bash
grocy meal-plan list [--from <date>] [--to <date>] [--json]
```

Examples:
```bash
grocy meal-plan list
grocy meal-plan list --from 2026-03-13 --to 2026-03-20
```

Example output:
```
┌────┬───────────┬───────────┬─────────────┬──────┐
│ ID │ Day       │ Type      │ Recipe/Prod │ Note │
├────┼───────────┼───────────┼─────────────┼──────┤
│ 1  │ 3/13/2026 │ dinner    │ Pasta       │ -    │
│ 2  │ 3/14/2026 │ breakfast │ Pancakes    │ -    │
└────┴───────────┴───────────┴─────────────┴──────┘

Total meal plan entries: 2
```

#### Set a meal plan entry

```bash
grocy meal-plan set --day <date> --type <type> [--recipe-id <id>] [--product-id <id>] [--note <text>] [--servings <n>] [--json]
```

Examples:
```bash
grocy meal-plan set --day 2026-03-13 --type dinner --recipe-id 5
grocy meal-plan set --day 2026-03-14 --type lunch --recipe-id 3 --servings 4 --note "Family lunch"
```

#### Get recipe details

```bash
grocy meal-plan recipe <recipeId> [--json]
```

Example:
```bash
grocy meal-plan recipe 5
```

Example output:
```
Recipe: Pasta Carbonara
ID: 5
Description: Classic Italian pasta dish
Base servings: 2
Type: Main course
```

#### Remove meal plan entry

```bash
grocy meal-plan remove <entryId> [--json]
```

Example:
```bash
grocy meal-plan remove 1
```

## Development

### Setup

```bash
git clone https://github.com/asachs01/grocy-cli.git
cd grocy-cli
npm install
```

### Build

```bash
npm run build
```

### Development mode

```bash
npm run dev
```

### Testing locally

After building, you can test the CLI locally:

```bash
node dist/index.js --help
```

Or link it globally:

```bash
npm link
grocy --help
```

## API Reference

This CLI wraps the Grocy REST API. For more details on the underlying API, see the [Grocy API documentation](https://demo.grocy.info/api).

## License

MIT © Aaron Sachs

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Support

For issues and questions, please use the [GitHub issue tracker](https://github.com/asachs01/grocy-cli/issues).
