# Security Guidelines

## Security Philosophy

Security is a fundamental part of engineering.

Do not treat security as a final step.

Every feature should consider:

- authentication
- authorization
- data protection
- input validation
- failure scenarios
- abuse prevention

Design systems assuming users can make mistakes and attackers may attempt misuse.

Follow OWASP security principles.

---

# Authentication

Authentication systems must be designed securely.

Consider:

- secure sessions
- password handling
- account recovery
- email verification
- session expiration
- protected routes

Never expose sensitive authentication data.

Never store secrets in client-side code.

---

# Authorization

Authentication answers:

"Who is this user?"

Authorization answers:

"What is this user allowed to do?"

Always implement authorization checks on the server.

Never rely only on frontend restrictions.

Examples:

- hiding a button is not security
- protecting a route is not enough
- checking permissions must happen server-side

---

# Input Validation

Never trust external input.

Validate:

- forms
- API requests
- query parameters
- uploaded files
- external service responses

Use schemas and validation at system boundaries.

Invalid data should be rejected early.

---

# Data Protection

Protect user information.

Consider:

- least privilege access
- secure storage
- minimal data collection
- safe error messages

Never expose:

- secrets
- private user data
- internal system details

---

# Environment Variables and Secrets

Secrets must:

- never be committed
- never appear in frontend code
- use environment variables
- have clear documentation

Examples:

- database credentials
- API keys
- payment secrets
- authentication secrets

Maintain a safe `.env.example` without real credentials.

---

# API Security

APIs should always consider:

- authentication
- authorization
- validation
- rate limiting
- error handling

Never assume requests are trustworthy.

---

# Database Security

Database access should:

- validate inputs
- use safe queries
- limit permissions
- avoid unnecessary exposure

Never allow direct unsafe database operations from user input.

---

# File Upload Security

All uploads must consider:

- allowed file types
- file size limits
- storage permissions
- malicious files
- access control

Never trust uploaded filenames or metadata.

---

# Payments Security

Payment systems require server-side verification.

Always:

- verify webhook signatures
- validate payment events
- prevent duplicate processing
- protect purchase access

Never grant paid access based only on client-side state.

---

# Third-Party Services

External services must be integrated safely.

Consider:

- API key protection
- failed requests
- unexpected responses
- service outages

Do not expose third-party credentials.

---

# Error Handling

Errors should help developers without revealing sensitive information.

Do not expose:

- database details
- internal stack traces
- secrets
- system configuration

Log useful information securely.

---

# Dependencies

Keep dependencies secure.

Before adding packages:

- check maintenance status
- avoid abandoned libraries
- update regularly
- review security concerns

---

# Security Review

When implementing a new feature, consider:

- Can users access data they should not?
- Can input be manipulated?
- Can permissions be bypassed?
- Can secrets leak?
- Can actions be abused?

Security checks should happen during development, not after release.
