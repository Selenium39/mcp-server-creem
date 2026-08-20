#!/usr/bin/env node

/**
 * MCP Server for Creem.io
 * Main entry point
 */

import { loadAccountRegistry } from './accounts.js';
import { createServer, startServer } from './server.js';

/**
 * Main function
 */
async function main() {
  const registry = loadAccountRegistry();

  const server = createServer(registry);
  await startServer(server, registry);
}

// Run the server
main().catch((error) => {
  console.error(`Server error: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
});
