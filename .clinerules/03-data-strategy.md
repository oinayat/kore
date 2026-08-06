---
description: "Data flow, state management, and caching"
paths:
  - "**/*.ts"
  - "**/*.tsx"
  - "app/**"
  - "cms/**"
  - "lib/**"
  - "features/**"
  - "memory-bank/**"
  - "!node_modules/**"
---

# Data Strategy Guidelines

## Philosophy

- **Core Product:** Data architecture is critical.
- **Flow:** Predictable, secure, maintainable, debuggable, extensible.
- **Simplicity:** No patterns without a clear problem. Avoid unnecessary complexity.

## Data Categories

- **Server Data:** External sources (DB, CMS, APIs, Auth, Payments). Must have clear ownership. **No duplication.**
- **Local UI State:** Transient interface state (modals, form inputs, temporary selections). Keep close to the owning component.
- **URL State:** Shareable, bookmarkable, navigable state (filters, search, pagination, tabs).

## Server Data Management

- **Public Content:** Server-side access only. SSR, direct DB/CMS access, SEO-focused. **No client fetching.**
- **Application Data (Authenticated):** Use **TanStack Query** (caching, mutations, invalidation, optimistic updates, background sync).
- **Rule:** Do not duplicate server state in local client state.

## TanStack Query Rules

- **Server State Only:** Never use for local React state.
- **Consistency:** Query keys must be consistent.
- **Invalidation:** Mutations must invalidate affected queries.
- **Safety:** Optimistic updates only when safe.
- **Handling:** Always handle loading and error states.
- **Avoid:** Unnecessary refetching.

## Data Access Layer

- **Boundary:** Strict separation. Never scatter DB/API calls in UI components.
- **Flow:**
  `UI` → `Actions / Services` → `Data Access` → `External Systems`
- **Goal:** Testable, maintainable features.

## API Design

- **Mandatory:** Predictable, validated, secure, documented.
- **Checks:** Input validation, AuthZ/AuthN, error responses, rate limits.
- **Rule:** **Never trust client-provided data.**

## Validation

- **Boundaries:** User input, API requests, forms, external services, DB writes.
- **Strategy:** Client (UX) + Server (Security).
- **Tooling:** Use shared schemas (e.g., Zod) wherever possible.

## Data Mutations

- **Requirements:** Clear action name, input validation, failure handling, useful results, state updates.
- **Rule:** **No hidden side effects.** Business actions must be traceable.

## Caching

- **Prerequisite:** Understand data ownership, freshness, and invalidation rules.
- **Rule:** Avoid multiple competing caching layers unless necessary.

## Database & CMS

- **Abstraction:** Treat DB/CMS as implementation details.
- **Rule:** No tight coupling between UI and database structure.

## External Integrations

- **Isolation:** Isolate payments, email, storage, analytics, third-party APIs.
- **Rule:** Do not spread logic throughout the app. Use dedicated integration layers.

## Error Handling

- **Coverage:** Network, validation, permission, missing data, unexpected responses.
- **Output:** Useful information only. Never expose sensitive details.

## Documentation

- **Trigger:** Update Memory Bank when changing:
  - Data models
  - API contracts
  - CMS structures
  - Critical workflows
- **Requirement:** Document architectural decisions and rationale.
