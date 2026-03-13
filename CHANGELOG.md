# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-03-13

### Added
- Initial release of grocy-cli
- Shopping list commands:
  - `grocy shopping list` - List all shopping list items
  - `grocy shopping add` - Add items to shopping list
  - `grocy shopping remove` - Remove items from shopping list
  - `grocy shopping clear-done` - Clear completed items
- Pantry/stock commands:
  - `grocy pantry stock` - List all stock items
  - `grocy pantry product` - Get product details
  - `grocy pantry add` - Add products to stock
  - `grocy pantry consume` - Consume products from stock
  - `grocy pantry expiring` - List expiring products
- Meal plan commands:
  - `grocy meal-plan list` - List meal plan entries
  - `grocy meal-plan set` - Set meal plan entries
  - `grocy meal-plan recipe` - Get recipe details
  - `grocy meal-plan remove` - Remove meal plan entries
- Environment variable configuration via GROCY_URL and GROCY_API_KEY
- Support for .env files via dotenv
- JSON output option (`--json`) for all commands
- Human-readable table output using cli-table3
- Automatic retry logic for failed API requests
- Comprehensive help text for all commands

[Unreleased]: https://github.com/asachs01/grocy-cli/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/asachs01/grocy-cli/releases/tag/v0.1.0
