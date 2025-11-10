#!/usr/bin/env node

/**
 * MCP Server for Creem.io
 * Main entry point
 */

import { CreemClient } from './client.js';
import { createServer, startServer } from './server.js';

/**
 * Main function
 */
async function main() {
  // Get API key from environment variable
  const API_KEY = process.env.CREEM_API_KEY || '';
  const TEST_MODE = process.env.CREEM_TEST_MODE === 'true';

  // Validate API key
  if (!API_KEY) {
    console.error('Error: CREEM_API_KEY environment variable is required');
    process.exit(1);
  }

  // Initialize Creem client
  const creem = new CreemClient({
    apiKey: API_KEY,
    testMode: TEST_MODE,
  });

  // Create and start MCP server
  const server = createServer(creem);
  await startServer(server, TEST_MODE, creem.getBaseURL());
}

// Run the server
main().catch((error) => {
  console.error('Server error:', error);
  process.exit(1);
});
