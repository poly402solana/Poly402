# Contributing to Poly402

We're excited that you're interested in contributing to Poly402! This document outlines the process for contributing to our AI agent management platform.

## 🚀 Getting Started

### Prerequisites

- Node.js >= 18.0.0
- npm >= 8.0.0
- Git
- Basic knowledge of TypeScript, React, and Next.js

### Development Setup

1. **Fork the repository**
   ```bash
   git clone https://github.com/yourusername/poly402.git
   cd poly402
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   # Fill in your API keys and configuration
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Run type checking**
   ```bash
   npm run type-check
   ```

6. **Run tests**
   ```bash
   npm test
   ```

## 🛠️ Development Workflow

### Branch Naming

- `feature/` - New features
- `fix/` - Bug fixes
- `docs/` - Documentation updates
- `refactor/` - Code refactoring
- `test/` - Adding tests
- `chore/` - Maintenance tasks

Example: `feature/user-agent-breeding`

### Commit Messages

We follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

```
type(scope): description

feat(agents): add user agent breeding system
fix(api): resolve celebrity agent timeout issues
docs(readme): update installation instructions
test(agents): add unit tests for agent manager
```

Types:
- `feat` - New feature
- `fix` - Bug fix
- `docs` - Documentation
- `style` - Code style changes
- `refactor` - Code refactoring
- `test` - Adding tests
- `chore` - Maintenance

### Code Style

We use Prettier and ESLint for code formatting and linting:

```bash
# Format code
npm run lint:fix

# Check types
npm run type-check
```

**Key Guidelines:**
- Use TypeScript for all new code
- Follow React best practices and hooks patterns
- Use descriptive variable and function names
- Add JSDoc comments for complex functions
- Maintain test coverage above 80%

## 📝 Pull Request Process

1. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make your changes**
   - Write clean, well-documented code
   - Add tests for new functionality
   - Update documentation as needed

3. **Test your changes**
   ```bash
   npm run test
   npm run type-check
   npm run lint
   ```

4. **Commit your changes**
   ```bash
   git add .
   git commit -m "feat(scope): your descriptive message"
   ```

5. **Push to your fork**
   ```bash
   git push origin feature/your-feature-name
   ```

6. **Create a Pull Request**
   - Use the PR template
   - Link related issues
   - Add screenshots for UI changes
   - Request review from maintainers

### Pull Request Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Unit tests pass
- [ ] Integration tests pass
- [ ] Manual testing completed

## Screenshots
(If applicable)

## Checklist
- [ ] Code follows project style guidelines
- [ ] Self-review completed
- [ ] Tests added for new functionality
- [ ] Documentation updated
```

## 🤖 AI Agent Development

### Adding New Celebrity Agents

1. **Update celebrity agents config** (`src/lib/celebrity-agents.ts`)
2. **Create AI service class** (`src/lib/ai-services/`)
3. **Add API integration** 
4. **Update type definitions** (`src/types/agents.ts`)
5. **Add tests**

### Agent Strategy Development

1. **Define strategy interface**
2. **Implement decision logic**
3. **Add risk management**
4. **Test with various market conditions**

## 🧪 Testing Guidelines

### Unit Tests
- Test individual functions and components
- Mock external dependencies
- Achieve >90% code coverage for critical paths

### Integration Tests
- Test API endpoints
- Test agent interactions
- Test database operations

### E2E Tests
- Test complete user workflows
- Test agent breeding process
- Test market prediction flows

## 📚 Documentation Standards

### Code Documentation
- JSDoc comments for all public functions
- Type definitions for all interfaces
- README files for complex modules

### API Documentation
- OpenAPI specifications
- Example requests and responses
- Error code explanations

### User Documentation
- Installation guides
- Configuration instructions
- Usage examples

## 🚨 Issue Reporting

### Bug Reports

Include:
- Clear description of the problem
- Steps to reproduce
- Expected vs actual behavior
- Environment details (OS, Node version, etc.)
- Screenshots or logs

### Feature Requests

Include:
- Clear description of the feature
- Use case and motivation
- Proposed implementation approach
- Mockups or examples (if applicable)

## 🔒 Security Guidelines

- Never commit API keys or sensitive data
- Use environment variables for configuration
- Follow security best practices for Web3 integration
- Report security vulnerabilities privately

## 📞 Getting Help

- **Discord**: [Join our community](https://discord.gg/poly402)
- **GitHub Discussions**: For questions and general discussion
- **Issues**: For bug reports and feature requests
- **Email**: dev@poly402.com for security issues

## 🎉 Recognition

Contributors will be:
- Added to the contributors list
- Mentioned in release notes
- Invited to community events
- Eligible for contributor rewards

## 📄 License

By contributing to Poly402, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to Poly402! 🚀

*Last updated: November 2025*