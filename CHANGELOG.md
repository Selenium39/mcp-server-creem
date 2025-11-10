# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2025-11-10

### Added
- Initial release of MCP Server for Creem.io
- Product management tools:
  - `create_product`: Create one-time or recurring products
  - `get_product`: Retrieve product details by ID
  - `search_products`: List and search all products
- Checkout session tools:
  - `create_checkout`: Create checkout sessions with support for metadata, discount codes, and seat-based billing
  - `get_checkout`: Retrieve checkout session details
- Customer management tools:
  - `get_customer`: Get customer by email or ID
  - `list_customers`: List all customers with pagination
  - `create_customer_portal_link`: Generate customer portal login links
- Subscription management tools:
  - `get_subscription`: Retrieve subscription details
  - `cancel_subscription`: Cancel active subscriptions
  - `update_subscription`: Update subscription seats/units
  - `upgrade_subscription`: Upgrade or downgrade subscriptions with proration options
- License key management tools:
  - `activate_license`: Activate license keys for devices
  - `deactivate_license`: Deactivate license instances
  - `validate_license`: Validate active licenses
- Discount code tools:
  - `create_discount`: Create percentage or fixed-amount discounts
  - `get_discount`: Retrieve discount details
  - `delete_discount`: Delete discount codes
- Transaction tools:
  - `search_transactions`: Search and list transactions with filters
- Full test mode support for development
- Comprehensive error handling and logging
- TypeScript support with full type definitions
- Documentation and usage examples

### Features
- Support for both production and test environments
- Automatic API key authentication
- Detailed error messages from Creem API
- Pagination support for list operations
- Metadata support for tracking custom data
- Seat-based billing for team subscriptions
- Proration handling for subscription upgrades

## [1.0.1] - 2025-11-10

### Changed
- **Major Refactoring**: Split monolithic `src/index.ts` (853 lines) into modular components
  - `src/index.ts` - Entry point (40 lines)
  - `src/server.ts` - Server configuration (55 lines)
  - `src/tools/definitions.ts` - Tool schemas (431 lines)
  - `src/tools/handlers.ts` - Tool implementations (322 lines)
- Improved code maintainability and readability
- Added `ARCHITECTURE.md` with detailed project structure documentation

### Benefits
- Easier to add new tools
- Better separation of concerns
- More maintainable codebase
- Clearer code organization

## [Unreleased]

### Planned Features
- Additional webhook handling tools
- Bulk operations support
- Enhanced reporting and analytics tools
- Support for product bundles
- Revenue splits management
- Abandoned cart recovery tools

---

For more details, see the [README](README.md) and [EXAMPLES](EXAMPLES.md).

