/**
 * Creem account registry
 * Resolves one or more Creem accounts (each with its own API key) from the environment
 */

import { readFileSync } from 'node:fs';
import { CreemClient } from './client.js';

export interface CreemAccountConfig {
  apiKey: string;
  testMode?: boolean;
  label?: string;
}

export interface CreemAccount {
  name: string;
  label?: string;
  testMode: boolean;
  client: CreemClient;
}

export const DEFAULT_ACCOUNT_NAME = 'default';

const ACCOUNT_NAME_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;

export class CreemAccountRegistry {
  private readonly accounts: Map<string, CreemAccount>;
  private readonly fallbackName?: string;

  constructor(accounts: CreemAccount[], fallbackName?: string) {
    if (accounts.length === 0) {
      throw new Error('At least one Creem account must be configured');
    }

    this.accounts = new Map(accounts.map((account) => [account.name, account]));

    if (fallbackName && !this.accounts.has(fallbackName)) {
      throw new Error(
        `CREEM_DEFAULT_ACCOUNT is "${fallbackName}", which is not a configured account. Configured: ${this.names.join(', ')}`
      );
    }

    this.fallbackName = fallbackName;
  }

  get names(): string[] {
    return [...this.accounts.keys()];
  }

  get size(): number {
    return this.accounts.size;
  }

  get isSingleAccount(): boolean {
    return this.accounts.size === 1;
  }

  /**
   * Name a tool call falls back to when it does not choose an account,
   * or undefined when a choice is mandatory.
   */
  get defaultAccountName(): string | undefined {
    if (this.fallbackName) return this.fallbackName;
    return this.isSingleAccount ? this.names[0] : undefined;
  }

  /**
   * Whether a call can omit the account argument and still resolve
   */
  get hasDefaultAccount(): boolean {
    return this.defaultAccountName !== undefined;
  }

  /**
   * Public summary of the configured accounts. Never includes API keys.
   */
  describe() {
    return [...this.accounts.values()].map((account) => ({
      account: account.name,
      label: account.label,
      testMode: account.testMode,
      baseUrl: account.client.getBaseURL(),
      isDefault: account.name === this.defaultAccountName,
    }));
  }

  /**
   * Resolve the account a tool call should act on.
   *
   * With a single account configured the argument is optional, so existing
   * single-key setups keep working unchanged.
   */
  resolve(requested?: string): CreemAccount {
    const name = requested ?? this.defaultAccountName;

    if (!name) {
      throw new Error(
        `Multiple Creem accounts are configured (${this.names.join(', ')}). Pass "account" to choose one, or set CREEM_DEFAULT_ACCOUNT.`
      );
    }

    const account = this.accounts.get(name);

    if (!account) {
      throw new Error(
        `Unknown Creem account "${name}". Configured accounts: ${this.names.join(', ')}`
      );
    }

    return account;
  }
}

function looksLikeAccountConfig(value: unknown): boolean {
  if (typeof value === 'string') return true;
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;

  return typeof (value as Record<string, unknown>).apiKey === 'string';
}

function parseAccountsJson(raw: string, source: string): Record<string, unknown> {
  let parsed: unknown;

  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`${source} does not contain valid JSON: ${message}`);
  }

  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new Error(`${source} must be a JSON object mapping account names to their config`);
  }

  const record = parsed as Record<string, unknown>;
  const nested = record.accounts;

  // Accounts may be wrapped in an "accounts" key. An account of that name is
  // still addressable, because a wrapper never looks like an account config.
  if (nested !== undefined && !looksLikeAccountConfig(nested)) {
    if (typeof nested !== 'object' || nested === null || Array.isArray(nested)) {
      throw new Error(`${source}: "accounts" must be a JSON object`);
    }
    return nested as Record<string, unknown>;
  }

  return record;
}

function toAccountConfig(name: string, value: unknown, source: string): CreemAccountConfig {
  if (typeof value === 'string') {
    return { apiKey: value };
  }

  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error(
      `${source}: account "${name}" must be an API key string or an object with an "apiKey" field`
    );
  }

  const config = value as Record<string, unknown>;

  if (typeof config.apiKey !== 'string' || config.apiKey.length === 0) {
    throw new Error(`${source}: account "${name}" is missing a non-empty "apiKey"`);
  }

  if (config.testMode !== undefined && typeof config.testMode !== 'boolean') {
    throw new Error(`${source}: account "${name}" has a non-boolean "testMode"`);
  }

  if (config.label !== undefined && typeof config.label !== 'string') {
    throw new Error(`${source}: account "${name}" has a non-string "label"`);
  }

  return {
    apiKey: config.apiKey,
    testMode: config.testMode,
    label: config.label,
  };
}

function createAccount(name: string, config: CreemAccountConfig, source: string): CreemAccount {
  if (!ACCOUNT_NAME_PATTERN.test(name)) {
    throw new Error(
      `${source}: account name "${name}" is invalid. Use letters, digits, hyphens and underscores.`
    );
  }

  const testMode = config.testMode === true;

  return {
    name,
    label: config.label,
    testMode,
    client: new CreemClient({ apiKey: config.apiKey, testMode }),
  };
}

function readAccountsSource(env: NodeJS.ProcessEnv): { raw: string; source: string } | undefined {
  if (env.CREEM_ACCOUNTS_FILE) {
    const path = env.CREEM_ACCOUNTS_FILE;
    try {
      return { raw: readFileSync(path, 'utf8'), source: `CREEM_ACCOUNTS_FILE (${path})` };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(`Could not read CREEM_ACCOUNTS_FILE at ${path}: ${message}`);
    }
  }

  if (env.CREEM_ACCOUNTS) {
    return { raw: env.CREEM_ACCOUNTS, source: 'CREEM_ACCOUNTS' };
  }

  return undefined;
}

/**
 * Build the account registry from the environment.
 *
 * Accounts come from CREEM_ACCOUNTS_FILE, CREEM_ACCOUNTS, or a single
 * CREEM_API_KEY, in that order of precedence.
 */
export function loadAccountRegistry(env: NodeJS.ProcessEnv = process.env): CreemAccountRegistry {
  const accountsSource = readAccountsSource(env);

  if (accountsSource) {
    const entries = Object.entries(parseAccountsJson(accountsSource.raw, accountsSource.source));

    if (entries.length === 0) {
      throw new Error(`${accountsSource.source} defines no accounts`);
    }

    const accounts = entries.map(([name, value]) =>
      createAccount(name, toAccountConfig(name, value, accountsSource.source), accountsSource.source)
    );

    return new CreemAccountRegistry(accounts, env.CREEM_DEFAULT_ACCOUNT);
  }

  if (env.CREEM_API_KEY) {
    const account = createAccount(
      DEFAULT_ACCOUNT_NAME,
      { apiKey: env.CREEM_API_KEY, testMode: env.CREEM_TEST_MODE === 'true' },
      'CREEM_API_KEY'
    );

    return new CreemAccountRegistry([account], env.CREEM_DEFAULT_ACCOUNT);
  }

  throw new Error(
    'No Creem credentials found. Set CREEM_API_KEY for a single account, or CREEM_ACCOUNTS / CREEM_ACCOUNTS_FILE for several.'
  );
}
