/**
 * Tool handlers for MCP Server Creem
 * Implements the logic for each tool
 */

import { CreemClient } from '../client.js';
import type { CreemAccount, CreemAccountRegistry } from '../accounts.js';
import { ACCOUNT_ARG, LIST_ACCOUNTS_TOOL } from './definitions.js';
import type {
  Product,
  Customer,
  Subscription,
  Checkout,
  License,
  Discount,
  Transaction,
  CreateProductRequest,
  CreateCheckoutRequest,
  CreateDiscountRequest,
  UpdateSubscriptionRequest,
} from '../types.js';

/**
 * Format tool response
 */
function formatResponse(data: any) {
  return {
    content: [
      {
        type: 'text' as const,
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}

/**
 * Format error response
 */
function formatError(error: unknown) {
  const errorMessage = error instanceof Error ? error.message : String(error);
  return {
    content: [
      {
        type: 'text' as const,
        text: `Error: ${errorMessage}`,
      },
    ],
    isError: true,
  };
}

/**
 * Prefix a response with the account it came from, so a multi-account caller
 * can always see which business was touched.
 */
function withAccountContext(
  response: { content: { type: 'text'; text: string }[]; isError?: boolean },
  account: CreemAccount,
  registry: CreemAccountRegistry
) {
  if (registry.isSingleAccount) return response;

  return {
    ...response,
    content: [
      { type: 'text' as const, text: `Creem account: ${account.name}` },
      ...response.content,
    ],
  };
}

/**
 * Split the account selector out of the tool arguments
 */
function takeAccountArg(args: Record<string, unknown>) {
  const { [ACCOUNT_ARG]: requested, ...rest } = args;

  if (requested !== undefined && typeof requested !== 'string') {
    throw new Error(`"${ACCOUNT_ARG}" must be a string naming a configured Creem account`);
  }

  return { requested, rest };
}

/**
 * Handle tool execution
 */
export async function handleToolCall(
  name: string,
  args: Record<string, unknown>,
  registry: CreemAccountRegistry
) {
  let account: CreemAccount;
  let toolArgs: Record<string, unknown>;

  try {
    const { requested, rest } = takeAccountArg(args);

    if (name === LIST_ACCOUNTS_TOOL) {
      return formatResponse(registry.describe());
    }

    account = registry.resolve(requested);
    toolArgs = rest;
  } catch (error) {
    return formatError(error);
  }

  const creem = account.client;

  try {
    const response = await dispatch(name, toolArgs, creem);
    return withAccountContext(response, account, registry);
  } catch (error) {
    return withAccountContext(formatError(error), account, registry);
  }
}

async function dispatch(name: string, args: Record<string, unknown>, creem: CreemClient) {
  switch (name) {
    // Product Management
    case 'create_product':
      return await handleCreateProduct(args, creem);
    
    case 'get_product':
      return await handleGetProduct(args, creem);
    
    case 'search_products':
      return await handleSearchProducts(args, creem);

    // Checkout Sessions
    case 'create_checkout':
      return await handleCreateCheckout(args, creem);
    
    case 'get_checkout':
      return await handleGetCheckout(args, creem);

    // Customer Management
    case 'get_customer':
      return await handleGetCustomer(args, creem);
    
    case 'list_customers':
      return await handleListCustomers(args, creem);
    
    case 'create_customer_portal_link':
      return await handleCreateCustomerPortalLink(args, creem);

    // Subscription Management
    case 'get_subscription':
      return await handleGetSubscription(args, creem);
    
    case 'cancel_subscription':
      return await handleCancelSubscription(args, creem);
    
    case 'update_subscription':
      return await handleUpdateSubscription(args, creem);
    
    case 'upgrade_subscription':
      return await handleUpgradeSubscription(args, creem);

    // License Key Management
    case 'activate_license':
      return await handleActivateLicense(args, creem);
    
    case 'deactivate_license':
      return await handleDeactivateLicense(args, creem);
    
    case 'validate_license':
      return await handleValidateLicense(args, creem);

    // Discount Codes
    case 'create_discount':
      return await handleCreateDiscount(args, creem);
    
    case 'get_discount':
      return await handleGetDiscount(args, creem);
    
    case 'delete_discount':
      return await handleDeleteDiscount(args, creem);

    // Transactions
    case 'search_transactions':
      return await handleSearchTransactions(args, creem);

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

// Product Management Handlers
async function handleCreateProduct(args: Record<string, unknown>, creem: CreemClient) {
  const productData = args as any as CreateProductRequest;
  const product = await creem.post<Product>('/v1/products', productData);
  return formatResponse(product);
}

async function handleGetProduct(args: Record<string, unknown>, creem: CreemClient) {
  const { product_id } = args as { product_id: string };
  const product = await creem.get<Product>('/v1/products', { product_id });
  return formatResponse(product);
}

async function handleSearchProducts(args: Record<string, unknown>, creem: CreemClient) {
  const { page_number = 1, page_size = 50 } = args as { page_number?: number; page_size?: number };
  const products = await creem.get<Product[]>('/v1/products/search', {
    page_number,
    page_size,
  });
  return formatResponse(products);
}

// Checkout Session Handlers
async function handleCreateCheckout(args: Record<string, unknown>, creem: CreemClient) {
  const {
    product_id,
    request_id,
    success_url,
    customer_email,
    customer_name,
    discount_code,
    units,
    metadata,
  } = args as any;

  const checkoutData: CreateCheckoutRequest = {
    product_id,
    request_id,
    success_url,
    discount_code,
    units,
    metadata,
  };

  if (customer_email || customer_name) {
    checkoutData.customer = {
      email: customer_email,
      name: customer_name,
    };
  }

  const checkout = await creem.post<Checkout>('/v1/checkouts', checkoutData);
  return formatResponse(checkout);
}

async function handleGetCheckout(args: Record<string, unknown>, creem: CreemClient) {
  const { checkout_id } = args as { checkout_id: string };
  const checkout = await creem.get<Checkout>('/v1/checkouts', { checkout_id });
  return formatResponse(checkout);
}

// Customer Management Handlers
async function handleGetCustomer(args: Record<string, unknown>, creem: CreemClient) {
  const { email, customer_id } = args as { email?: string; customer_id?: string };
  const params: any = {};
  if (email) params.email = email;
  if (customer_id) params.customer_id = customer_id;
  
  const customer = await creem.get<Customer>('/v1/customers', params);
  return formatResponse(customer);
}

async function handleListCustomers(args: Record<string, unknown>, creem: CreemClient) {
  const { page_number = 1, page_size = 50 } = args as { page_number?: number; page_size?: number };
  const customers = await creem.get<Customer[]>('/v1/customers/list', {
    page_number,
    page_size,
  });
  return formatResponse(customers);
}

async function handleCreateCustomerPortalLink(args: Record<string, unknown>, creem: CreemClient) {
  const { customer_id } = args as { customer_id: string };
  const response = await creem.post<{ customer_portal_link: string }>('/v1/customers/billing', {
    customer_id,
  });
  return formatResponse(response);
}

// Subscription Management Handlers
async function handleGetSubscription(args: Record<string, unknown>, creem: CreemClient) {
  const { subscription_id } = args as { subscription_id: string };
  const subscription = await creem.get<Subscription>('/v1/subscriptions', { subscription_id });
  return formatResponse(subscription);
}

async function handleCancelSubscription(args: Record<string, unknown>, creem: CreemClient) {
  const { subscription_id } = args as { subscription_id: string };
  const subscription = await creem.post<Subscription>(
    `/v1/subscriptions/${subscription_id}/cancel`
  );
  return formatResponse(subscription);
}

async function handleUpdateSubscription(args: Record<string, unknown>, creem: CreemClient) {
  const { subscription_id, items } = args as { 
    subscription_id: string; 
    items: UpdateSubscriptionRequest['items'] 
  };
  const subscription = await creem.post<Subscription>(
    `/v1/subscriptions/${subscription_id}`,
    { items }
  );
  return formatResponse(subscription);
}

async function handleUpgradeSubscription(args: Record<string, unknown>, creem: CreemClient) {
  const { subscription_id, product_id, update_behavior = 'proration-charge' } = args as {
    subscription_id: string;
    product_id: string;
    update_behavior?: string;
  };
  const subscription = await creem.post<Subscription>(
    `/v1/subscriptions/${subscription_id}/upgrade`,
    { product_id, update_behavior }
  );
  return formatResponse(subscription);
}

// License Key Management Handlers
async function handleActivateLicense(args: Record<string, unknown>, creem: CreemClient) {
  const { key, instance_name } = args as { key: string; instance_name: string };
  const license = await creem.post<License>('/v1/licenses/activate', {
    key,
    instance_name,
  });
  return formatResponse(license);
}

async function handleDeactivateLicense(args: Record<string, unknown>, creem: CreemClient) {
  const { key, instance_id } = args as { key: string; instance_id: string };
  const license = await creem.post<License>('/v1/licenses/deactivate', {
    key,
    instance_id,
  });
  return formatResponse(license);
}

async function handleValidateLicense(args: Record<string, unknown>, creem: CreemClient) {
  const { key, instance_id } = args as { key: string; instance_id: string };
  const license = await creem.post<License>('/v1/licenses/validate', {
    key,
    instance_id,
  });
  return formatResponse(license);
}

// Discount Code Handlers
async function handleCreateDiscount(args: Record<string, unknown>, creem: CreemClient) {
  const discountData = args as any as CreateDiscountRequest;
  const discount = await creem.post<Discount>('/v1/discounts', discountData);
  return formatResponse(discount);
}

async function handleGetDiscount(args: Record<string, unknown>, creem: CreemClient) {
  const { code } = args as { code: string };
  const discount = await creem.get<Discount>('/v1/discounts', { code });
  return formatResponse(discount);
}

async function handleDeleteDiscount(args: Record<string, unknown>, creem: CreemClient) {
  const { discount_id } = args as { discount_id: string };
  const result = await creem.delete<any>(`/v1/discounts/${discount_id}/delete`);
  return formatResponse(result);
}

// Transaction Handlers
async function handleSearchTransactions(args: Record<string, unknown>, creem: CreemClient) {
  const { product_id, page_number = 1, page_size = 50 } = args as {
    product_id?: string;
    page_number?: number;
    page_size?: number;
  };
  const params: any = { page_number, page_size };
  if (product_id) params.product_id = product_id;
  
  const transactions = await creem.get<Transaction[]>('/v1/transactions/search', params);
  return formatResponse(transactions);
}

