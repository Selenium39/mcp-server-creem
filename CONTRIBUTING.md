# Contributing to MCP Server Creem

Thank you for your interest in contributing to MCP Server Creem! This document provides guidelines and instructions for contributing.

## Getting Started

### Prerequisites

- Node.js 18 or higher
- npm or yarn
- A Creem.io account with API access
- TypeScript knowledge

### Development Setup

1. **Fork and clone the repository**
   ```bash
   git clone https://github.com/Selenium39/mcp-server-creem.git
   cd mcp-server-creem
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env
   # Edit .env and add your CREEM_API_KEY
   ```

4. **Build the project**
   ```bash
   npm run build
   ```

5. **Watch for changes during development**
   ```bash
   npm run watch
   ```

## Development Workflow

### Code Structure

```
src/
├── index.ts       # Main MCP server implementation
├── client.ts      # Creem API client
└── types.ts       # TypeScript type definitions
```

### Making Changes

1. **Create a new branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make your changes**
   - Write clean, documented code
   - Follow existing code style
   - Add TypeScript types for new features
   - Update documentation as needed

3. **Test your changes**
   ```bash
   npm run build
   # Test the server with Claude Desktop or other MCP client
   ```

4. **Commit your changes**
   ```bash
   git add .
   git commit -m "feat: add your feature description"
   ```

   Follow [Conventional Commits](https://www.conventionalcommits.org/):
   - `feat:` New feature
   - `fix:` Bug fix
   - `docs:` Documentation changes
   - `refactor:` Code refactoring
   - `test:` Test updates
   - `chore:` Build/tooling changes

5. **Push and create a pull request**
   ```bash
   git push origin feature/your-feature-name
   ```

## Adding New Tools

To add a new tool to the MCP server:

1. **Define the tool in the tools array** (`src/index.ts`):
   ```typescript
   {
     name: 'your_tool_name',
     description: 'Clear description of what the tool does',
     inputSchema: {
       type: 'object',
       properties: {
         param1: {
           type: 'string',
           description: 'Parameter description',
         },
       },
       required: ['param1'],
     },
   }
   ```

2. **Implement the tool handler** in the switch statement:
   ```typescript
   case 'your_tool_name': {
     const { param1 } = args as { param1: string };
     const result = await creem.post('/v1/endpoint', { param1 });
     return {
       content: [{
         type: 'text',
         text: JSON.stringify(result, null, 2),
       }],
     };
   }
   ```

3. **Add types** if needed (`src/types.ts`):
   ```typescript
   export interface YourNewType {
     field1: string;
     field2: number;
   }
   ```

4. **Update documentation**:
   - Add tool description to README.md
   - Add usage example to EXAMPLES.md
   - Update CHANGELOG.md

## Testing Guidelines

### Manual Testing

1. **Build the server**
   ```bash
   npm run build
   ```

2. **Test with Claude Desktop**
   - Update your `claude_desktop_config.json`
   - Set `CREEM_TEST_MODE=true`
   - Restart Claude Desktop
   - Test the new tool

3. **Verify responses**
   - Check return data structure
   - Test error cases
   - Verify type safety

### Test Mode

Always test in Creem's test mode first:
- Set `CREEM_TEST_MODE=true`
- Use test API key
- No real charges will occur
- Test card: `4242 4242 4242 4242`

## Code Style

### TypeScript Guidelines

- Use explicit types, avoid `any` when possible
- Document complex functions with JSDoc comments
- Use async/await for asynchronous operations
- Handle errors properly with try/catch

### Naming Conventions

- **Files**: lowercase with hyphens (`my-file.ts`)
- **Classes**: PascalCase (`CreemClient`)
- **Functions**: camelCase (`createCheckout`)
- **Constants**: UPPER_SNAKE_CASE (`API_KEY`)
- **Interfaces**: PascalCase (`CreateProductRequest`)

### Comments

- Write clear, concise comments
- Explain "why", not "what"
- Use JSDoc for public APIs
- Keep comments up to date

Example:
```typescript
/**
 * Create a checkout session for a product
 * Returns a checkout URL to redirect customers to
 */
async function createCheckout(data: CreateCheckoutRequest): Promise<Checkout> {
  // Implementation
}
```

## Documentation

### README Updates

When adding features, update:
- Features list
- Available tools section
- Usage examples
- Configuration options

### Example Updates

Add comprehensive examples to `EXAMPLES.md`:
- Basic usage
- Advanced scenarios
- Complete workflows
- Error handling

### API Documentation

Document all new types and interfaces with:
- Field descriptions
- Required vs optional fields
- Example values
- Related types

## Pull Request Process

1. **Ensure all tests pass**
   ```bash
   npm run build
   # Manual testing completed
   ```

2. **Update documentation**
   - README.md
   - EXAMPLES.md
   - CHANGELOG.md

3. **Create pull request**
   - Clear title and description
   - Reference any related issues
   - Explain the changes made
   - Include testing details

4. **Code review**
   - Address reviewer comments
   - Make requested changes
   - Keep discussion focused

5. **Merge**
   - Squash commits if needed
   - Update version number
   - Celebrate! 🎉

## Reporting Issues

### Bug Reports

Include:
- Clear description of the bug
- Steps to reproduce
- Expected vs actual behavior
- Environment details (Node version, OS, etc.)
- Error messages and logs
- Test mode vs production

### Feature Requests

Include:
- Use case description
- Proposed solution
- Alternative solutions considered
- Impact on existing functionality

### Security Issues

**Do not** open public issues for security vulnerabilities.

Email security issues to: [support@creem.io](mailto:support@creem.io)

## Community Guidelines

- Be respectful and inclusive
- Provide constructive feedback
- Help others when possible
- Follow the code of conduct

## Questions?

- Check [README.md](README.md) for basic usage
- Review [EXAMPLES.md](EXAMPLES.md) for detailed examples
- Open a discussion for general questions
- Join the [Discord community](https://discord.gg/q3GKZs92Av)

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

## Resources

- [Creem API Documentation](https://docs.creem.io)
- [MCP Protocol Specification](https://modelcontextprotocol.io)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Conventional Commits](https://www.conventionalcommits.org/)

Thank you for contributing! 🙏

