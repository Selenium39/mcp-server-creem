# Publishing Guide

This guide covers publishing mcp-server-creem to npm and GitHub.

## Pre-Publishing Checklist

### ✅ Code Quality
- [x] All TypeScript files compile without errors
- [x] Code is properly formatted
- [x] No linting errors
- [x] All modules are properly exported

### ✅ Documentation
- [x] README.md is complete and accurate
- [x] CHANGELOG.md is updated
- [x] All examples work correctly
- [x] API documentation is current
- [x] GitHub repository links updated

### ✅ Package Configuration
- [x] package.json has correct version
- [x] package.json has correct repository URL
- [x] package.json has all required fields
- [x] .npmignore excludes unnecessary files
- [x] LICENSE file is present

### ✅ Testing
- [ ] Manual testing completed
- [ ] Test in Claude Desktop
- [ ] Test mode verified
- [ ] Production mode verified
- [ ] All 20+ tools tested

## Publishing to GitHub

### 1. Initialize Git Repository

```bash
cd /Users/selenium39/src/nodejs/mcp-server-creem

# Initialize git (if not already done)
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial release: MCP Server for Creem.io v1.0.0"
```

### 2. Add Remote and Push

```bash
# Add GitHub remote
git remote add origin https://github.com/Selenium39/mcp-server-creem.git

# Push to GitHub
git branch -M main
git push -u origin main
```

### 3. Create GitHub Release

1. Go to https://github.com/Selenium39/mcp-server-creem/releases
2. Click "Create a new release"
3. Tag version: `v1.0.0`
4. Release title: `v1.0.0 - Initial Release`
5. Description:

```markdown
# MCP Server for Creem.io v1.0.0

First stable release of the MCP Server for Creem.io!

## Features

- 20+ tools for managing Creem products, subscriptions, and payments
- Full TypeScript support
- Test mode for safe development
- Comprehensive documentation
- Modular architecture

## Installation

```bash
npm install mcp-server-creem
```

## Quick Start

See [QUICKSTART.md](https://github.com/Selenium39/mcp-server-creem/blob/main/QUICKSTART.md)

## What's Included

- Product management tools
- Checkout session creation
- Subscription management
- Customer management
- License key operations
- Discount code management
- Transaction history

## Sponsored By

This project is supported by [ChatTempMail](https://chat-tempmail.com)
```

6. Click "Publish release"

## Publishing to npm

### 1. Login to npm

```bash
npm login
```

### 2. Verify Package Contents

```bash
# See what will be published
npm pack --dry-run

# Or create a tarball to inspect
npm pack
tar -tzf mcp-server-creem-1.0.0.tgz
```

### 3. Publish to npm

```bash
# For first publish
npm publish

# For updates
npm version patch  # 1.0.0 -> 1.0.1
npm version minor  # 1.0.0 -> 1.1.0
npm version major  # 1.0.0 -> 2.0.0
npm publish
```

### 4. Verify Publication

```bash
# Check on npm
npm view mcp-server-creem

# Test installation
npm install -g mcp-server-creem
```

## Post-Publishing Tasks

### 1. Update Repository

- [ ] Add GitHub topics: `mcp`, `creem`, `saas`, `payments`, `subscriptions`
- [ ] Add repository description
- [ ] Add website: https://docs.creem.io
- [ ] Enable issues
- [ ] Add README badges

### 2. Add Badges to README

Add to the top of README.md:

```markdown
# MCP Server for Creem.io

[![npm version](https://badge.fury.io/js/mcp-server-creem.svg)](https://www.npmjs.com/package/mcp-server-creem)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![GitHub issues](https://img.shields.io/github/issues/Selenium39/mcp-server-creem)](https://github.com/Selenium39/mcp-server-creem/issues)
[![GitHub stars](https://img.shields.io/github/stars/Selenium39/mcp-server-creem)](https://github.com/Selenium39/mcp-server-creem/stargazers)
```

### 3. Announce Release

- [ ] Post on Twitter/X
- [ ] Share in Discord communities
- [ ] Update ChatTempMail website
- [ ] Create blog post (optional)

## Version Management

### Semantic Versioning

- **MAJOR** version (1.0.0 -> 2.0.0): Breaking changes
- **MINOR** version (1.0.0 -> 1.1.0): New features, backwards compatible
- **PATCH** version (1.0.0 -> 1.0.1): Bug fixes

### Release Process

1. Update CHANGELOG.md
2. Update version in package.json
3. Commit changes
4. Create git tag
5. Push to GitHub
6. Publish to npm
7. Create GitHub release

```bash
# Example release workflow
npm version minor
git push
git push --tags
npm publish
```

## Troubleshooting

### npm publish fails

**Error:** "You do not have permission to publish"
**Solution:** Make sure you're logged in: `npm login`

**Error:** "Package name already exists"
**Solution:** The package name might be taken. Choose a different name in package.json

### Git push fails

**Error:** "Authentication failed"
**Solution:** Set up SSH key or use personal access token

### Package not found after publishing

**Solution:** Wait a few minutes, npm registry needs time to update

## Maintenance

### Regular Updates

- Keep dependencies updated
- Respond to issues
- Review and merge pull requests
- Update documentation as needed

### Security

- Monitor for security vulnerabilities
- Update dependencies with security patches
- Review and respond to security reports

## Resources

- [npm Publishing Guide](https://docs.npmjs.com/cli/v8/commands/npm-publish)
- [GitHub Releases](https://docs.github.com/en/repositories/releasing-projects-on-github)
- [Semantic Versioning](https://semver.org/)
- [Keep a Changelog](https://keepachangelog.com/)

---

**Ready to publish?** Make sure all checklist items are completed!

