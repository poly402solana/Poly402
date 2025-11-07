# Security Policy

## 🔒 Supported Versions

We release patches for security vulnerabilities. Which versions are eligible for receiving such patches depends on the CVSS v3.0 Rating:

| Version | Supported          |
| ------- | ------------------ |
| 1.x.x   | :white_check_mark: |
| < 1.0   | :x:                |

## 🚨 Reporting a Vulnerability

The Poly402 team takes security bugs seriously. We appreciate your efforts to responsibly disclose your findings, and will make every effort to acknowledge your contributions.

### Where to Report

**Please do NOT report security vulnerabilities through public GitHub issues.**

Instead, please report them via email to: **security@poly402.com**

### What to Include

Please include the following information in your report:

- **Type of issue** (e.g. buffer overflow, SQL injection, cross-site scripting, etc.)
- **Full paths of source file(s)** related to the manifestation of the issue
- **The location of the affected source code** (tag/branch/commit or direct URL)
- **Any special configuration required** to reproduce the issue
- **Step-by-step instructions** to reproduce the issue
- **Proof-of-concept or exploit code** (if possible)
- **Impact of the issue**, including how an attacker might exploit the issue

### Response Timeline

- **Acknowledgment**: We will acknowledge receipt of your vulnerability report within 48 hours.
- **Initial Assessment**: We will provide an initial assessment within 5 business days.
- **Status Updates**: We will send status updates every 7 days until resolution.
- **Resolution**: We aim to resolve critical vulnerabilities within 30 days.

## 🛡️ Security Measures

### AI API Security
- All API keys are stored as environment variables
- Rate limiting implemented for all AI service calls
- API key rotation procedures in place
- Monitoring for unusual API usage patterns

### Wallet Security
- Private keys encrypted at rest
- Hardware security module (HSM) integration for production
- Multi-signature wallet support
- Transaction monitoring and alerts

### Data Protection
- End-to-end encryption for sensitive data
- Regular security audits and penetration testing
- GDPR and CCPA compliance measures
- Secure backup and recovery procedures

### Infrastructure Security
- Regular dependency updates and vulnerability scanning
- Container security scanning
- Network security monitoring
- Access control and authentication measures

## 🏆 Vulnerability Disclosure Program

We believe in rewarding security researchers who help make Poly402 safer:

### Scope
- The main Poly402 application (https://poly402.com)
- API endpoints (/api/*)
- Authentication and authorization systems
- Wallet and payment processing systems
- AI agent management systems

### Out of Scope
- Third-party services and integrations
- Social engineering attacks
- Physical attacks
- DoS/DDoS attacks
- Issues in dependencies (please report to the respective maintainers)

### Rewards
We offer rewards for qualifying vulnerabilities:

- **Critical**: $1,000 - $5,000
- **High**: $500 - $1,000
- **Medium**: $100 - $500
- **Low**: $50 - $100

### Criteria for Rewards
- First to report the vulnerability
- Provide clear reproduction steps
- Allow us to fix the issue before public disclosure
- Follow responsible disclosure guidelines

## 📋 Security Best Practices

### For Users
- Use strong, unique passwords
- Enable two-factor authentication when available
- Keep your wallet private keys secure
- Report suspicious activity immediately
- Regularly review your agent activities and transactions

### For Developers
- Follow secure coding practices
- Regular dependency updates
- Code review all changes
- Use static analysis tools
- Implement proper error handling
- Follow the principle of least privilege

## 🔄 Security Updates

### How We Communicate Security Issues
- Security advisories published on GitHub
- Email notifications to registered users
- Updates posted on our status page
- Critical issues communicated via in-app notifications

### Automatic Updates
- Dependencies are automatically updated for security patches
- Users are notified of important security updates
- Critical security fixes are deployed immediately

## 📞 Contact Information

- **Security Email**: security@poly402.com
- **General Contact**: hello@poly402.com
- **Emergency Contact**: +1-XXX-XXX-XXXX (for critical issues only)

---

## Legal

This policy is licensed under [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/).

Last updated: November 2025