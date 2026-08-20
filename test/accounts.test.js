import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

import { loadAccountRegistry } from '../build/accounts.js';
import { buildToolDefinitions, ACCOUNT_ARG, LIST_ACCOUNTS_TOOL } from '../build/tools/definitions.js';
import { handleToolCall } from '../build/tools/handlers.js';

const TWO_ACCOUNTS = JSON.stringify({
  accounts: {
    alpha: { apiKey: 'creem_alpha', label: 'Alpha Ltd' },
    beta: { apiKey: 'creem_beta', testMode: true },
  },
});

const getProduct = (tools) => tools.find((tool) => tool.name === 'get_product');

test('a single CREEM_API_KEY still works and keeps the account argument optional', () => {
  const registry = loadAccountRegistry({ CREEM_API_KEY: 'creem_legacy' });

  assert.equal(registry.size, 1);
  assert.equal(registry.isSingleAccount, true);
  assert.equal(registry.resolve().name, 'default');
  assert.equal(registry.resolve().testMode, false);

  const tools = buildToolDefinitions(registry);
  assert.ok(!tools.some((tool) => tool.name === LIST_ACCOUNTS_TOOL));
  assert.deepEqual(getProduct(tools).inputSchema.required, ['product_id']);
});

test('CREEM_TEST_MODE routes the single account at the test API', () => {
  const registry = loadAccountRegistry({ CREEM_API_KEY: 'creem_legacy', CREEM_TEST_MODE: 'true' });
  const [account] = registry.describe();

  assert.equal(account.testMode, true);
  assert.equal(account.baseUrl, 'https://test-api.creem.io');
});

test('CREEM_ACCOUNTS loads several accounts, each with its own mode', () => {
  const registry = loadAccountRegistry({ CREEM_ACCOUNTS: TWO_ACCOUNTS });

  assert.deepEqual(registry.names, ['alpha', 'beta']);
  assert.equal(registry.resolve('alpha').client.getBaseURL(), 'https://api.creem.io');
  assert.equal(registry.resolve('beta').client.getBaseURL(), 'https://test-api.creem.io');
  assert.equal(registry.describe()[0].label, 'Alpha Ltd');
});

test('an account may be given as a bare API key string', () => {
  const registry = loadAccountRegistry({ CREEM_ACCOUNTS: '{"solo":"creem_solo"}' });

  assert.deepEqual(registry.names, ['solo']);
  assert.equal(registry.resolve('solo').testMode, false);
});

test('CREEM_ACCOUNTS_FILE is read from disk', () => {
  const path = join(mkdtempSync(join(tmpdir(), 'creem-')), 'accounts.json');
  writeFileSync(path, TWO_ACCOUNTS);

  const registry = loadAccountRegistry({ CREEM_ACCOUNTS_FILE: path });
  assert.deepEqual(registry.names, ['alpha', 'beta']);
});

test('describe never leaks API keys', () => {
  const registry = loadAccountRegistry({ CREEM_ACCOUNTS: TWO_ACCOUNTS });

  assert.ok(!JSON.stringify(registry.describe()).includes('creem_alpha'));
});

test('with several accounts the argument is required and enumerated', () => {
  const registry = loadAccountRegistry({ CREEM_ACCOUNTS: TWO_ACCOUNTS });
  const tools = buildToolDefinitions(registry);

  assert.ok(tools.some((tool) => tool.name === LIST_ACCOUNTS_TOOL));

  const schema = getProduct(tools).inputSchema;
  assert.ok(schema.required.includes(ACCOUNT_ARG));
  assert.deepEqual(schema.properties[ACCOUNT_ARG].enum, ['alpha', 'beta']);
});

test('CREEM_DEFAULT_ACCOUNT makes the argument fall back instead of erroring', () => {
  const registry = loadAccountRegistry({
    CREEM_ACCOUNTS: TWO_ACCOUNTS,
    CREEM_DEFAULT_ACCOUNT: 'beta',
  });

  assert.equal(registry.resolve().name, 'beta');
  assert.equal(registry.resolve('alpha').name, 'alpha');
  assert.equal(registry.defaultAccountName, 'beta');
  assert.deepEqual(
    registry.describe().filter((account) => account.isDefault).map((account) => account.account),
    ['beta']
  );
});

test('a configured default keeps the account argument optional in the schema', () => {
  const registry = loadAccountRegistry({
    CREEM_ACCOUNTS: TWO_ACCOUNTS,
    CREEM_DEFAULT_ACCOUNT: 'beta',
  });
  const schema = getProduct(buildToolDefinitions(registry)).inputSchema;

  // The schema must match resolve(), or a client reading "required" always
  // passes an account and the default is never used.
  assert.ok(!(schema.required ?? []).includes(ACCOUNT_ARG));
  assert.deepEqual(schema.properties[ACCOUNT_ARG].enum, ['alpha', 'beta']);
  assert.match(schema.properties[ACCOUNT_ARG].description, /falls back to "beta"/);
});

test('an account may itself be called "accounts"', () => {
  const registry = loadAccountRegistry({
    CREEM_ACCOUNTS: '{"accounts":{"apiKey":"creem_meta"},"other":"creem_other"}',
  });

  assert.deepEqual(registry.names, ['accounts', 'other']);
});

test('resolving without a choice explains what to do', () => {
  const registry = loadAccountRegistry({ CREEM_ACCOUNTS: TWO_ACCOUNTS });

  assert.throws(() => registry.resolve(), /Multiple Creem accounts are configured \(alpha, beta\)/);
  assert.throws(() => registry.resolve('ghost'), /Unknown Creem account "ghost"/);
});

test('configuration mistakes fail loudly at startup', () => {
  assert.throws(() => loadAccountRegistry({}), /No Creem credentials found/);
  assert.throws(() => loadAccountRegistry({ CREEM_ACCOUNTS: '{oops' }), /valid JSON/);
  assert.throws(() => loadAccountRegistry({ CREEM_ACCOUNTS: '{}' }), /defines no accounts/);
  assert.throws(
    () => loadAccountRegistry({ CREEM_ACCOUNTS: '{"a":{"testMode":true}}' }),
    /missing a non-empty "apiKey"/
  );
  assert.throws(
    () => loadAccountRegistry({ CREEM_ACCOUNTS: '{"bad name":"creem_x"}' }),
    /is invalid/
  );
  assert.throws(
    () => loadAccountRegistry({ CREEM_ACCOUNTS_FILE: '/nonexistent/creem.json' }),
    /Could not read CREEM_ACCOUNTS_FILE/
  );
  assert.throws(
    () => loadAccountRegistry({ CREEM_API_KEY: 'creem_x', CREEM_DEFAULT_ACCOUNT: 'ghost' }),
    /not a configured account/
  );
});

test('list_creem_accounts is answered without touching the API', async () => {
  const registry = loadAccountRegistry({ CREEM_ACCOUNTS: TWO_ACCOUNTS });
  const result = await handleToolCall(LIST_ACCOUNTS_TOOL, {}, registry);

  assert.deepEqual(JSON.parse(result.content[0].text).map((a) => a.account), ['alpha', 'beta']);
});

test('an unusable account argument is reported as a tool error, not a crash', async () => {
  const registry = loadAccountRegistry({ CREEM_ACCOUNTS: TWO_ACCOUNTS });

  const missing = await handleToolCall('get_product', { product_id: 'prod_1' }, registry);
  assert.equal(missing.isError, true);
  assert.match(missing.content[0].text, /Pass "account" to choose one/);

  const unknown = await handleToolCall('get_product', { product_id: 'prod_1', account: 'ghost' }, registry);
  assert.equal(unknown.isError, true);
  assert.match(unknown.content[0].text, /Unknown Creem account "ghost"/);

  const wrongType = await handleToolCall('get_product', { product_id: 'prod_1', account: 7 }, registry);
  assert.equal(wrongType.isError, true);
  assert.match(wrongType.content[0].text, /must be a string/);
});

test('unknown tools are rejected against the resolved account', async () => {
  const registry = loadAccountRegistry({ CREEM_API_KEY: 'creem_legacy' });
  const result = await handleToolCall('not_a_tool', {}, registry);

  assert.equal(result.isError, true);
  assert.match(result.content[0].text, /Unknown tool: not_a_tool/);
});

test('a successful multi-account call names the account it used', async () => {
  const registry = loadAccountRegistry({ CREEM_ACCOUNTS: TWO_ACCOUNTS });
  const account = registry.resolve('beta');
  const requests = [];

  account.client.get = async (endpoint, params) => {
    requests.push({ endpoint, params });
    return { id: 'prod_1', name: 'Widget' };
  };

  const result = await handleToolCall('get_product', { product_id: 'prod_1', account: 'beta' }, registry);

  assert.equal(result.isError, undefined);
  assert.deepEqual(requests, [{ endpoint: '/v1/products', params: { product_id: 'prod_1' } }]);
  assert.equal(result.content[0].text, 'Creem account: beta');
  assert.deepEqual(JSON.parse(result.content[1].text), { id: 'prod_1', name: 'Widget' });
});

test('a single-account call is not prefixed', async () => {
  const registry = loadAccountRegistry({ CREEM_API_KEY: 'creem_legacy' });
  registry.resolve().client.get = async () => ({ id: 'prod_1' });

  const result = await handleToolCall('get_product', { product_id: 'prod_1' }, registry);

  assert.equal(result.content.length, 1);
  assert.deepEqual(JSON.parse(result.content[0].text), { id: 'prod_1' });
});

test('an API failure is reported against the account that raised it', async () => {
  const registry = loadAccountRegistry({ CREEM_ACCOUNTS: TWO_ACCOUNTS });
  registry.resolve('alpha').client.get = async () => {
    throw new Error('Creem API Error (401): Unauthorized');
  };

  const result = await handleToolCall('get_product', { product_id: 'prod_1', account: 'alpha' }, registry);

  assert.equal(result.isError, true);
  assert.equal(result.content[0].text, 'Creem account: alpha');
  assert.match(result.content[1].text, /Creem API Error \(401\)/);
});
