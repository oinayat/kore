---
description: "Backend logic, API design, Payload CMS"
paths:
  - "**/*.ts"
  - "**/*.tsx"
  - "app/api/**"
  - "app/**/route.ts"
  - "cms/**"
  - "lib/**"
  - "payload.config.ts"
  - "payload-types.ts"
  - "!node_modules/**"
---

# Backend Engineering Guidelines

## Philosophy

- **Core Responsibilities:** Business logic, data integrity, security, auth, integrations, reliability.
- **Rule:** **No** important business logic in frontend code.
- **Goal:** Predictable, testable, maintainable systems.

## Architecture Layers

Enforce strict separation:
`Presentation` → `Application Logic` → `Business Rules` → `Data Access` → `External Services`

- **Boundary:** Do not couple business logic to UI, CMS config, DB queries, or third-party APIs.
- **Requirement:** Each layer must have a single, clear responsibility.

## Business Logic

- **Location:** Dedicated logic layers only.
- **Forbidden:** React components, route handlers, DB hooks, UI event handlers.
- **Quality:** Must be reusable and testable.

## Server Actions

- **Role:** Orchestration only.
- **Mandatory:** Validate input, authenticate, authorize, call business logic, return predictable results.
- **Avoid:** Embedding complex business logic directly inside actions.

## API Design

- **Mandatory:** Authentication, Authorization, Validation, Error Handling, Security.
- **Rule:** **Never trust client input.**
- **Consistency:** Standardized error responses and security headers.

## Payload CMS Integration

- **Role:** CMS is a backend tool (content, auth, admin), not the architect.
- **Principles:**
  - Clear collections, reusable fields, strong validation.
  - Explicit access control.
  - Maintainable hooks.
- **Avoid:** Duplicated logic, excessive hooks, business rules hidden in CMS config.
- **Modeling:** Design around business concepts, not DB structure. Editors must manage content without dev help.

## Security & Access Control

- **Authorization:** Explicit rules for view/modify/ownership/admin. **Server-side only.** Never rely on frontend checks.
- **Authentication:** Secure sessions, identity, permissions, lifecycle. No sensitive data exposure.
- **File Uploads:** Validate type/size, enforce storage strategy, strict access control. **Never trust uploaded files.**

## External Services

- **Isolation:** Dedicated integration layers for Stripe, email, storage, analytics.
- **Rule:** No random API calls. Centralize logic.

## Payments & Transactions

- **Mandatory:** Server-side event verification, webhook signature validation, idempotency (handle duplicates), safe failure handling.
- **Rule:** **Never trust client-side payment confirmation.**

## Database Access

- **Quality:** Consistent, validated, optimized.
- **Checks:** Relationships, indexes, migrations, data integrity.
- **Avoid:** N+1 queries, unnecessary round trips.

## Error Handling

- **Logging:** Appropriate levels, no sensitive data leakage.
- **Response:** Useful for debugging, safe for users.
- **Grace:** Handle expected failures gracefully.

## Documentation

- **Trigger:** Update Memory Bank when changing:
  - Data structures
  - Auth/Permissions
  - Integrations
  - Backend architecture
- **Requirement:** Document decisions and trade-offs.
