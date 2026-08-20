/**
 * MCP Server configuration and setup
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import type { CreemAccountRegistry } from './accounts.js';
import { buildToolDefinitions } from './tools/definitions.js';
import { handleToolCall } from './tools/handlers.js';

/**
 * Initialize and configure the MCP server
 */
export function createServer(registry: CreemAccountRegistry) {
  const server = new Server(
    {
      name: 'mcp-server-creem',
      version: '1.0.0',
    },
    {
      capabilities: {
        tools: {},
      },
    }
  );

  const tools = buildToolDefinitions(registry);

  // Handle tool list requests
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return { tools };
  });

  // Handle tool execution requests
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    return await handleToolCall(name, args || {}, registry);
  });

  return server;
}

/**
 * Start the MCP server
 */
export async function startServer(server: Server, registry: CreemAccountRegistry) {
  const transport = new StdioServerTransport();
  await server.connect(transport);

  console.error(`MCP Server for Creem.io running with ${registry.size} account(s)`);

  for (const account of registry.describe()) {
    const mode = account.testMode ? 'TEST' : 'PRODUCTION';
    const label = account.label ? ` (${account.label})` : '';
    const marker = account.isDefault && registry.size > 1 ? ' [default]' : '';
    console.error(`  - ${account.account}${label}: ${mode} mode, ${account.baseUrl}${marker}`);
  }
}
