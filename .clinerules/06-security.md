---
description: "Security, Auth, Validation, Secrets"
paths:
  - "**/*.ts"
  - "**/*.tsx"
  - "**/*.env"
  - "**/.env.example"
  - "app/api/**"
  - "lib/auth/**"
  - "cms/access/**"
  - "payload.config.ts"
  - "!node_modules/**"
---

# Security Guidelines

## Philosophy

- **Mandatory:** Security is a core requirement, not an afterthought.
- **Mindset:** Assume users make mistakes and attackers exist.
- **Standard:** Follow OWASP principles.
- **Scope:** Every feature must consider Auth, Data Protection, Input Validation, and Abuse Prevention.

## Authentication & Authorization

- **AuthN (Who):** Secure sessions, password handling, recovery, verification, expiration.
  - **Rule:** Never expose auth data. **No secrets in client code.**
- **AuthZ (What):** Explicit server-side checks for every action.
  - **Rule:** **Never** rely on frontend restrictions (hiding buttons/routes is not security).
  - **Check:** Verify permissions on every request.

## Input Validation

- **Rule:** **Never trust external input.**
- **Boundaries:** Forms, API requests, query params, file uploads, external responses.
- **Strategy:** Use schemas (e.g., Zod) at all system boundaries. Reject invalid data early.

## Data Protection

- **Principle:** Least privilege access.
- **Handling:** Secure storage, minimal data collection, safe error messages.
- **Never Expose:** Secrets, private user data, internal system details.

## Secrets Management

- **Rule:** **Never commit secrets.** Use environment variables only.
- **Scope:** DB credentials, API keys, payment/auth secrets.
- **Practice:** Maintain safe `.env.example` (no real credentials).

## API & Database Security

- **API:** Auth, AuthZ, validation, rate limiting, secure error handling.
  - **Rule:** Assume all requests are untrusted.
- **DB:** Validate inputs, use parameterized queries, limit permissions.
  - **Rule:** **No** direct unsafe DB operations from user input.

## File Uploads

- **Requirements:** Validate type/size, enforce storage permissions, scan for malware.
- **Rule:** **Never trust** filenames or metadata.

## Payments

- **Rule:** **Server-side verification only.**
- **Checks:** Webhook signatures, event validation, idempotency (prevent duplicates).
- **Never:** Grant access based on client-side state.

## Third-Party Services

- **Integration:** Protect API keys, handle failures/outages gracefully.
- **Rule:** **Never expose** third-party credentials.

## Error Handling

- **User View:** Helpful, safe messages (no stack traces, secrets, or config).
- **Dev View:** Log useful info securely.

## Dependencies

- **Check:** Maintenance status, known vulnerabilities, update frequency.
- **Rule:** Avoid abandoned or high-risk libraries.

## Security Review Checklist

Before merging, verify:

- [ ] Can users access unauthorized data?
- [ ] Can input be manipulated?
- [ ] Can permissions be bypassed?
- [ ] Can secrets leak?
- [ ] Can actions be abused?
      _Security checks happen during development, not post-release._
