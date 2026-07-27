# Backend Engineering Guidelines

## Backend Philosophy

The backend is responsible for:

- business logic
- data integrity
- security
- authentication
- authorization
- integrations
- reliable application behavior

Keep backend systems predictable, testable, and maintainable.

Do not place important business rules inside frontend code.

---

# Backend Architecture

Separate responsibilities clearly.

Prefer:

Presentation Layer
|
Application Logic
|
Business Rules
|
Data Access
|
External Services

Each layer should have a clear responsibility.

Avoid tightly coupling business logic to:

- UI components
- CMS configuration
- database queries
- third-party APIs

---

# Business Logic

Business rules should have a dedicated location.

Examples:

- purchasing access
- permissions
- subscriptions
- user workflows
- content access rules

Do not hide important business logic inside:

- React components
- route handlers
- database hooks
- UI event handlers

Business logic should be reusable and testable.

---

# Server Actions

Use server actions where they improve the architecture.

Server actions should:

- validate input
- authenticate users
- authorize actions
- call business logic
- return predictable results

Avoid placing large amounts of business logic directly inside server actions.

---

# API Design

APIs should be designed intentionally.

Every API boundary should consider:

- authentication
- authorization
- validation
- error handling
- response consistency
- security

Never trust client input.

---

# Payload CMS Guidelines

Payload should be treated as part of the backend architecture.

Use Payload to provide:

- content management
- admin experience
- authentication
- structured content
- backend capabilities

Do not allow CMS structure to dictate poor application architecture.

---

# Payload Development Principles

When creating Payload features:

Prefer:

- clear collections
- reusable field structures
- strong validation
- meaningful access control
- maintainable hooks

Avoid:

- duplicated collection logic
- excessive hooks
- business rules hidden inside CMS configuration

---

# CMS Design

Design CMS structures around real business concepts.

Content models should be:

- understandable for administrators
- flexible for future growth
- reusable across the application

Editors should be able to manage content without developer involvement.

---

# Access Control

Authorization must be explicit.

Always consider:

- who can view data
- who can modify data
- ownership rules
- administrative permissions

Never rely only on frontend restrictions.

Security decisions belong on the server.

---

# Authentication

Authentication systems must handle:

- secure sessions
- user identity
- permissions
- protected resources
- account lifecycle

Never expose sensitive user information.

---

# File Uploads and Media

All uploads require consideration for:

- validation
- file types
- size limits
- storage strategy
- access control

Never trust uploaded files.

---

# External Services

Integrations should have clear boundaries.

Examples:

- Stripe
- email providers
- storage providers
- analytics

Do not call external services randomly throughout the application.

Create reusable integration logic.

---

# Payments and Transactions

Payment-related backend logic must:

- verify events server-side
- validate webhook signatures
- handle duplicate events
- handle failures safely
- protect user access

Never trust client-side payment confirmation.

---

# Database Access

Database access should be:

- consistent
- validated
- optimized

Avoid unnecessary queries.

Consider:

- relationships
- indexes
- migrations
- data integrity

---

# Error Handling

Backend errors should:

- be logged appropriately
- avoid leaking sensitive information
- return useful responses
- support debugging

Handle expected failures gracefully.

---

# Backend Changes

When changing:

- data structures
- authentication
- permissions
- integrations
- backend architecture

Update the Memory Bank.

Document important decisions and trade-offs.
