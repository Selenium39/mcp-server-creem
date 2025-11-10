/**
 * Type definitions for Creem API
 */

export interface CreemConfig {
  apiKey: string;
  testMode?: boolean;
}

export interface Product {
  id: string;
  object: string;
  name: string;
  description: string;
  image_url?: string;
  price: number;
  currency: string;
  billing_type: 'one-time' | 'recurring';
  billing_period?: string;
  status: 'active' | 'inactive';
  tax_mode: 'inclusive' | 'exclusive';
  tax_category: string;
  default_success_url?: string;
  created_at: string;
  updated_at: string;
  mode: string;
}

export interface Customer {
  id: string;
  object: string;
  email: string;
  name: string;
  country: string;
  created_at: string;
  updated_at: string;
  mode: string;
}

export interface Subscription {
  id: string;
  object: string;
  product: Product | string;
  customer: Customer | string;
  collection_method: string;
  status: 'active' | 'canceled' | 'past_due' | 'trialing' | 'incomplete' | 'paused' | 'expired';
  last_transaction_id?: string;
  last_transaction_date?: string;
  next_transaction_date?: string;
  current_period_start_date?: string;
  current_period_end_date?: string;
  canceled_at?: string;
  created_at: string;
  updated_at: string;
  metadata?: Record<string, any>;
  mode: string;
}

export interface Checkout {
  id: string;
  object: string;
  request_id?: string;
  product?: Product;
  customer?: Customer;
  subscription?: Subscription;
  order?: Order;
  custom_fields?: any[];
  status: 'completed' | 'pending';
  metadata?: Record<string, any>;
  mode: string;
  checkout_url?: string;
}

export interface Order {
  id: string;
  customer: string;
  product: string;
  amount: number;
  currency: string;
  status: string;
  type: string;
  created_at: string;
  updated_at: string;
  mode: string;
}

export interface License {
  id: string;
  mode: string;
  object: string;
  status: 'active' | 'inactive';
  key: string;
  activation: number;
  activation_limit: number;
  expires_at?: string;
  created_at: string;
  instance?: LicenseInstance[];
}

export interface LicenseInstance {
  id: string;
  mode: string;
  object: string;
  name: string;
  status: 'active' | 'inactive';
  created_at: string;
}

export interface Discount {
  id: string;
  object: string;
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  currency?: string;
  max_redemptions?: number;
  redemptions: number;
  expires_at?: string;
  created_at: string;
  mode: string;
}

export interface Transaction {
  id: string;
  object: string;
  amount: number;
  amount_paid: number;
  currency: string;
  type: string;
  tax_country: string;
  tax_amount: number;
  status: string;
  refunded_amount?: number;
  order: string;
  subscription?: string;
  customer?: string;
  description: string;
  period_start?: number;
  period_end?: number;
  created_at: number;
  mode: string;
}

export interface CreateProductRequest {
  name: string;
  description?: string;
  price: number;
  currency?: string;
  billing_type: 'one-time' | 'recurring';
  billing_period?: string;
  tax_category?: string;
  image_url?: string;
}

export interface CreateCheckoutRequest {
  product_id: string;
  request_id?: string;
  success_url?: string;
  metadata?: Record<string, any>;
  customer?: {
    email?: string;
    name?: string;
  };
  discount_code?: string;
  units?: number;
}

export interface CreateDiscountRequest {
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  currency?: string;
  max_redemptions?: number;
  expires_at?: string;
}

export interface UpdateSubscriptionRequest {
  items: Array<{
    id: string;
    units: number;
  }>;
}

