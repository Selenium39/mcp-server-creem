/**
 * MCP Server configuration and setup
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { CreemClient } from './client.js';
import { tools } from './tools/definitions.js';
import { handleToolCall } from './tools/handlers.js';

/**
 * Initialize and configure the MCP server
 */
export function createServer(creem: CreemClient) {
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

  // Handle tool list requests
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return { tools };
  });

  // Handle tool execution requests
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    return await handleToolCall(name, args || {}, creem);
  });

  return server;
}

/**
 * Start the MCP server
 */
export async function startServer(server: Server, testMode: boolean, baseURL: string) {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  
  console.error(`MCP Server for Creem.io running in ${testMode ? 'TEST' : 'PRODUCTION'} mode`);
  console.error(`Base URL: ${baseURL}`);
}

