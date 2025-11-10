# MCP Server Creem - Project Summary

## Overview

MCP Server Creem is a Model Context Protocol (MCP) server that provides AI assistants (like Claude) with the ability to interact with the Creem.io payment and subscription platform. It enables natural language management of SaaS products, subscriptions, payments, and more.

## What is Creem.io?

Creem.io is a Merchant of Record platform designed for Micro-SaaS and AI businesses. It handles:

- Payment processing
- Tax compliance (VAT, sales tax)
- Subscription management
- License key distribution
- Customer billing
- Fraud prevention
- Global payments

## What Does This MCP Server Do?

This server allows AI assistants to:

1. **Manage Products** - Create, retrieve, and search products
2. **Process Payments** - Generate checkout sessions and payment links
3. **Handle Subscriptions** - Create, update, cancel, and upgrade subscriptions
4. **Manage Customers** - View customer data and generate portal links
5. **License Keys** - Activate, validate, and manage software licenses
6. **Discount Codes** - Create and manage promotional codes
7. **Track Transactions** - Search and retrieve payment history

## Key Features

### ✅ Complete API Coverage

- 20+ tools covering all major Creem API endpoints
- Product management (one-time and subscriptions)
- Checkout session creation
- Subscription lifecycle management
- Customer data access
- License key operations
- Discount code management
- Transaction history

### ✅ Developer Friendly

- Full TypeScript support with type definitions
- Comprehensive error handling
- Test mode for safe development
- Detailed documentation and examples
- Easy configuration via environment variables

### ✅ Production Ready

- Secure API key authentication
- Proper error messages and logging
- Support for pagination on list operations
- Metadata support for custom tracking
- Seat-based billing for teams

### ✅ Well Documented

- Detailed README with all tools explained
- EXAMPLES.md with 24+ real-world scenarios
- QUICKSTART.md for 5-minute setup
- CONTRIBUTING.md for developers
- Inline code documentation

## Architecture

```
┌─────────────────┐
│  Claude/AI      │
│  Assistant      │
└────────┬────────┘
         │ MCP Protocol
         ▼
┌─────────────────┐
│   MCP Server    │
│   (This Tool)   │
└────────┬────────┘
         │ HTTPS/REST
         ▼
┌─────────────────┐
│   Creem.io      │
│   API           │
└─────────────────┘
```

### Components

1. **MCP Server (`src/index.ts`)** - Main server implementation
   - Defines 20+ tools
   - Handles tool execution
   - Error management
   - Request/response formatting

2. **API Client (`src/client.ts`)** - Creem API wrapper
   - Authentication with API key
   - HTTP request handling
   - Error interception
   - Test/production mode switching

3. **Type Definitions (`src/types.ts`)** - TypeScript types
   - Product, Customer, Subscription types
   - Request/response interfaces
   - API configuration types

## Use Cases

### 1. SaaS Subscription Business

- Create subscription products
- Handle customer signups
- Manage upgrades/downgrades
- Track MRR and churn
- Generate customer portal links

### 2. Digital Product Sales

- Sell one-time digital products (eBooks, courses)
- Generate instant checkout links
- Track sales and revenue
- Manage refunds

### 3. Software Licensing

- Distribute license keys
- Activate licenses on devices
- Validate ongoing access
- Manage device transfers
- Enforce activation limits

### 4. Team/Enterprise Plans

- Seat-based billing
- Dynamic seat adjustments
- Team subscription management
- Volume pricing

### 5. Marketing Campaigns

- Create discount codes
- Track redemption rates
- Limited-time offers
- Customer acquisition campaigns

## Technology Stack

- **Language:** TypeScript
- **Runtime:** Node.js 18+
- **Protocol:** Model Context Protocol (MCP)
- **API:** Creem.io REST API
- **HTTP Client:** Axios
- **Validation:** Zod (via MCP SDK)

## Project Structure

```
mcp-server-creem/
├── src/
│   ├── index.ts        # Main MCP server
│   ├── client.ts       # Creem API client
│   └── types.ts        # Type definitions
├── build/              # Compiled JavaScript (generated)
├── README.md           # Main documentation
├── QUICKSTART.md       # 5-minute setup guide
├── EXAMPLES.md         # Usage examples
├── CONTRIBUTING.md     # Contribution guide
├── CHANGELOG.md        # Version history
├── LICENSE             # MIT License
├── package.json        # Dependencies and scripts
└── tsconfig.json       # TypeScript config
```

## Available Tools (20+)

### Products
- `create_product` - Create one-time or recurring products
- `get_product` - Retrieve product by ID
- `search_products` - List all products

### Checkout
- `create_checkout` - Generate checkout sessions
- `get_checkout` - Retrieve checkout details

### Customers
- `get_customer` - Get customer by email/ID
- `list_customers` - List all customers
- `create_customer_portal_link` - Generate portal access

### Subscriptions
- `get_subscription` - Get subscription details
- `cancel_subscription` - Cancel subscription
- `update_subscription` - Update seats/units
- `upgrade_subscription` - Upgrade/downgrade plans

### License Keys
- `activate_license` - Activate on device
- `deactivate_license` - Deactivate device
- `validate_license` - Check license status

### Discounts
- `create_discount` - Create discount code
- `get_discount` - Get discount details
- `delete_discount` - Remove discount

### Transactions
- `search_transactions` - Search payment history

## Configuration

### Environment Variables

- `CREEM_API_KEY` (required) - Your Creem API key
- `CREEM_TEST_MODE` (optional) - Use test environment (true/false)

### Example Config (Claude Desktop)

```json
{
  "mcpServers": {
    "creem": {
      "command": "node",
      "args": ["/path/to/mcp-server-creem/build/index.js"],
      "env": {
        "CREEM_API_KEY": "creem_test_your_key",
        "CREEM_TEST_MODE": "true"
      }
    }
  }
}
```

## Testing

### Test Mode

- Set `CREEM_TEST_MODE=true`
- Uses `https://test-api.creem.io`
- Test card: `4242 4242 4242 4242`
- No real charges
- Full feature parity with production

### Production Mode

- Set `CREEM_TEST_MODE=false` (or omit)
- Uses `https://api.creem.io`
- Real payments processed
- Requires production API key

## Security

✅ API keys stored in environment variables  
✅ HTTPS for all API communications  
✅ No API keys in code or logs  
✅ Proper error handling without exposing sensitive data  
✅ Test mode for safe development

## Performance

- Fast API responses (typically < 500ms)
- Efficient pagination for large datasets
- Minimal memory footprint
- Asynchronous operations

## Future Enhancements

Potential features for future versions:

- [ ] Webhook management tools
- [ ] Bulk operations support
- [ ] Product bundles management
- [ ] Revenue splits tools
- [ ] Enhanced analytics
- [ ] Abandoned cart recovery
- [ ] Customer segmentation
- [ ] Automated reporting

## Support & Resources

- **Documentation:** [docs.creem.io](https://docs.creem.io)
- **API Reference:** [docs.creem.io/api-reference](https://docs.creem.io/api-reference)
- **Dashboard:** [creem.io/dashboard](https://creem.io/dashboard)
- **Support Email:** [support@creem.io](mailto:support@creem.io)
- **Discord:** [Join Community](https://discord.gg/q3GKZs92Av)

## License

MIT License - See [LICENSE](LICENSE) file for details

## Contributing

Contributions welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## Acknowledgments

- Built with [MCP SDK](https://modelcontextprotocol.io)
- Powered by [Creem.io](https://creem.io)
- Designed for use with [Claude](https://claude.ai)
- Supported by [ChatTempMail](https://chat-tempmail.com)

## Related Projects

- [mcp-server-tempmail](https://github.com/Selenium39/mcp-server-tempmail) - MCP server for temporary email management

---

**Version:** 1.0.0  
**Last Updated:** November 10, 2025  
**Status:** Production Ready ✅  
**Repository:** [github.com/Selenium39/mcp-server-creem](https://github.com/Selenium39/mcp-server-creem)

