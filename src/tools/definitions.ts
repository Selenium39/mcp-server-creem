/**
 * Tool definitions for MCP Server Creem
 * Defines all available tools and their input schemas
 */

import { Tool } from '@modelcontextprotocol/sdk/types.js';
import type { CreemAccountRegistry } from '../accounts.js';

/**
 * Name of the argument every Creem tool accepts to pick an account
 */
export const ACCOUNT_ARG = 'account';

export const LIST_ACCOUNTS_TOOL = 'list_creem_accounts';

/**
 * Tools that talk to the Creem API. The account argument is added by
 * buildToolDefinitions so the enum can list the configured accounts.
 */
export const tools: Tool[] = [
  // Product Management
  {
    name: 'create_product',
    description: 'Create a new product in Creem. Products can be one-time payments or recurring subscriptions.',
    inputSchema: {
      type: 'object',
      properties: {
        name: {
          type: 'string',
          description: 'Product name',
        },
        description: {
          type: 'string',
          description: 'Product description',
        },
        price: {
          type: 'number',
          description: 'Price in cents (e.g., 1000 = $10.00)',
        },
        currency: {
          type: 'string',
          description: 'Currency code (default: EUR)',
          default: 'EUR',
        },
        billing_type: {
          type: 'string',
          enum: ['one-time', 'recurring'],
          description: 'Billing type',
        },
        billing_period: {
          type: 'string',
          description: 'Billing period for recurring products (e.g., every-month, every-year)',
        },
        tax_category: {
          type: 'string',
          description: 'Tax category (default: saas)',
          default: 'saas',
        },
        image_url: {
          type: 'string',
          description: 'Product image URL',
        },
      },
      required: ['name', 'price', 'billing_type'],
    },
  },
  {
    name: 'get_product',
    description: 'Retrieve details of a specific product by ID',
    inputSchema: {
      type: 'object',
      properties: {
        product_id: {
          type: 'string',
          description: 'Product ID to retrieve',
        },
      },
      required: ['product_id'],
    },
  },
  {
    name: 'search_products',
    description: 'Search and list all products',
    inputSchema: {
      type: 'object',
      properties: {
        page_number: {
          type: 'number',
          description: 'Page number (default: 1)',
          default: 1,
        },
        page_size: {
          type: 'number',
          description: 'Number of items per page (default: 50, max: 100)',
          default: 50,
        },
      },
    },
  },

  // Checkout Sessions
  {
    name: 'create_checkout',
    description: 'Create a checkout session for a product. Returns a checkout URL to redirect customers to.',
    inputSchema: {
      type: 'object',
      properties: {
        product_id: {
          type: 'string',
          description: 'Product ID to create checkout for',
        },
        request_id: {
          type: 'string',
          description: 'Optional request ID to track the payment in your system',
        },
        success_url: {
          type: 'string',
          description: 'URL to redirect after successful payment',
        },
        customer_email: {
          type: 'string',
          description: 'Pre-fill customer email',
        },
        customer_name: {
          type: 'string',
          description: 'Pre-fill customer name',
        },
        discount_code: {
          type: 'string',
          description: 'Apply discount code',
        },
        units: {
          type: 'number',
          description: 'Number of seats/units for seat-based billing',
        },
        metadata: {
          type: 'object',
          description: 'Custom metadata to attach to the checkout',
        },
      },
      required: ['product_id'],
    },
  },
  {
    name: 'get_checkout',
    description: 'Retrieve checkout session details by ID',
    inputSchema: {
      type: 'object',
      properties: {
        checkout_id: {
          type: 'string',
          description: 'Checkout session ID',
        },
      },
      required: ['checkout_id'],
    },
  },

  // Customer Management
  {
    name: 'get_customer',
    description: 'Retrieve customer details by email or customer ID',
    inputSchema: {
      type: 'object',
      properties: {
        email: {
          type: 'string',
          description: 'Customer email address',
        },
        customer_id: {
          type: 'string',
          description: 'Customer ID',
        },
      },
    },
  },
  {
    name: 'list_customers',
    description: 'List all customers',
    inputSchema: {
      type: 'object',
      properties: {
        page_number: {
          type: 'number',
          description: 'Page number (default: 1)',
          default: 1,
        },
        page_size: {
          type: 'number',
          description: 'Number of items per page (default: 50)',
          default: 50,
        },
      },
    },
  },
  {
    name: 'create_customer_portal_link',
    description: 'Generate a customer portal login link for a customer to manage their subscriptions',
    inputSchema: {
      type: 'object',
      properties: {
        customer_id: {
          type: 'string',
          description: 'Customer ID',
        },
      },
      required: ['customer_id'],
    },
  },

  // Subscription Management
  {
    name: 'get_subscription',
    description: 'Retrieve subscription details by ID',
    inputSchema: {
      type: 'object',
      properties: {
        subscription_id: {
          type: 'string',
          description: 'Subscription ID',
        },
      },
      required: ['subscription_id'],
    },
  },
  {
    name: 'cancel_subscription',
    description: 'Cancel an active subscription',
    inputSchema: {
      type: 'object',
      properties: {
        subscription_id: {
          type: 'string',
          description: 'Subscription ID to cancel',
        },
      },
      required: ['subscription_id'],
    },
  },
  {
    name: 'update_subscription',
    description: 'Update subscription (e.g., change number of seats/units)',
    inputSchema: {
      type: 'object',
      properties: {
        subscription_id: {
          type: 'string',
          description: 'Subscription ID',
        },
        items: {
          type: 'array',
          description: 'Array of subscription items to update',
          items: {
            type: 'object',
            properties: {
              id: {
                type: 'string',
                description: 'Subscription item ID',
              },
              units: {
                type: 'number',
                description: 'New number of units/seats',
              },
            },
            required: ['id', 'units'],
          },
        },
      },
      required: ['subscription_id', 'items'],
    },
  },
  {
    name: 'upgrade_subscription',
    description: 'Upgrade or downgrade a subscription to a different product',
    inputSchema: {
      type: 'object',
      properties: {
        subscription_id: {
          type: 'string',
          description: 'Subscription ID',
        },
        product_id: {
          type: 'string',
          description: 'New product ID to upgrade/downgrade to',
        },
        update_behavior: {
          type: 'string',
          enum: ['proration-charge-immediately', 'proration-charge', 'proration-none'],
          description: 'How to handle the upgrade',
          default: 'proration-charge',
        },
      },
      required: ['subscription_id', 'product_id'],
    },
  },

  // License Key Management
  {
    name: 'activate_license',
    description: 'Activate a license key for a specific instance/device',
    inputSchema: {
      type: 'object',
      properties: {
        key: {
          type: 'string',
          description: 'License key to activate',
        },
        instance_name: {
          type: 'string',
          description: 'Unique identifier for the device/installation',
        },
      },
      required: ['key', 'instance_name'],
    },
  },
  {
    name: 'deactivate_license',
    description: 'Deactivate a license key instance',
    inputSchema: {
      type: 'object',
      properties: {
        key: {
          type: 'string',
          description: 'License key',
        },
        instance_id: {
          type: 'string',
          description: 'Instance ID to deactivate',
        },
      },
      required: ['key', 'instance_id'],
    },
  },
  {
    name: 'validate_license',
    description: 'Validate if a license key is active and valid',
    inputSchema: {
      type: 'object',
      properties: {
        key: {
          type: 'string',
          description: 'License key to validate',
        },
        instance_id: {
          type: 'string',
          description: 'Instance ID received during activation',
        },
      },
      required: ['key', 'instance_id'],
    },
  },

  // Discount Codes
  {
    name: 'create_discount',
    description: 'Create a discount code',
    inputSchema: {
      type: 'object',
      properties: {
        code: {
          type: 'string',
          description: 'Discount code (e.g., SUMMER50)',
        },
        type: {
          type: 'string',
          enum: ['percentage', 'fixed'],
          description: 'Discount type',
        },
        value: {
          type: 'number',
          description: 'Discount value (percentage: 0-100, fixed: amount in cents)',
        },
        currency: {
          type: 'string',
          description: 'Currency for fixed discounts (default: EUR)',
        },
        max_redemptions: {
          type: 'number',
          description: 'Maximum number of times code can be used',
        },
        expires_at: {
          type: 'string',
          description: 'Expiration date (ISO 8601 format)',
        },
      },
      required: ['code', 'type', 'value'],
    },
  },
  {
    name: 'get_discount',
    description: 'Retrieve discount code details',
    inputSchema: {
      type: 'object',
      properties: {
        code: {
          type: 'string',
          description: 'Discount code',
        },
      },
      required: ['code'],
    },
  },
  {
    name: 'delete_discount',
    description: 'Delete a discount code',
    inputSchema: {
      type: 'object',
      properties: {
        discount_id: {
          type: 'string',
          description: 'Discount ID',
        },
      },
      required: ['discount_id'],
    },
  },

  // Transactions
  {
    name: 'search_transactions',
    description: 'Search and list transactions',
    inputSchema: {
      type: 'object',
      properties: {
        product_id: {
          type: 'string',
          description: 'Filter by product ID',
        },
        page_number: {
          type: 'number',
          description: 'Page number (default: 1)',
          default: 1,
        },
        page_size: {
          type: 'number',
          description: 'Number of items per page (default: 50)',
          default: 50,
        },
      },
    },
  },
];


const listAccountsTool: Tool = {
  name: LIST_ACCOUNTS_TOOL,
  description:
    'List the configured Creem accounts with their label, mode and API base URL. Call this when you are unsure which account owns a product, customer or subscription.',
  inputSchema: {
    type: 'object',
    properties: {},
  },
};

function describeAccountArg(registry: CreemAccountRegistry): string {
  if (registry.isSingleAccount) {
    return `Creem account to act on. Only "${registry.names[0]}" is configured, so this can be omitted.`;
  }

  const choices = `Creem account to act on, one of: ${registry.names.join(', ')}. Each account is a separate Creem business with its own products, customers and payouts, so choose deliberately.`;

  return registry.hasDefaultAccount
    ? `${choices} Omitting it falls back to "${registry.defaultAccountName}".`
    : choices;
}

function withAccountArg(tool: Tool, registry: CreemAccountRegistry): Tool {
  const accountProperty = {
    type: 'string',
    enum: registry.names,
    description: describeAccountArg(registry),
  };

  // The argument is only mandatory when omitting it could not be resolved, so a
  // single account or a configured CREEM_DEFAULT_ACCOUNT both keep it optional.
  const required = registry.hasDefaultAccount
    ? tool.inputSchema.required
    : [...(tool.inputSchema.required ?? []), ACCOUNT_ARG];

  return {
    ...tool,
    inputSchema: {
      ...tool.inputSchema,
      properties: {
        ...tool.inputSchema.properties,
        [ACCOUNT_ARG]: accountProperty,
      },
      ...(required ? { required } : {}),
    },
  };
}

/**
 * Build the tool list advertised to the client for the configured accounts.
 */
export function buildToolDefinitions(registry: CreemAccountRegistry): Tool[] {
  const apiTools = tools.map((tool) => withAccountArg(tool, registry));

  return registry.isSingleAccount ? apiTools : [listAccountsTool, ...apiTools];
}
