# Architecture Guidelines

## Architecture Philosophy

Build systems that are easy to understand, extend, and maintain.

Optimize for long-term clarity over short-term speed.

Avoid unnecessary complexity.

Do not introduce abstractions before they are needed.

Prefer simple, explicit solutions that can grow naturally.

---

# Project Structure

Organize code around business features rather than technical categories.

Prefer feature-based architecture.

A feature should contain the code that belongs together:

- UI components
- business logic
- validation
- types
- server actions
- hooks
- utilities

Avoid spreading one feature across many unrelated folders.

---

# Separation of Concerns

Keep clear boundaries between:

- presentation layer
- business logic
- data access
- external services
- configuration

UI components should not contain complex business rules.

Business logic should not depend on UI implementation.

External integrations should be isolated behind clear interfaces.

---

# Components

Components should have a single responsibility.

Prefer:

- small focused components
- composition
- reusable patterns

Avoid:

- large components
- deeply nested conditional rendering
- components handling unrelated responsibilities

---

# Business Logic

Business rules should have a clear home.

Do not place important business logic inside:

- UI components
- route handlers
- database queries
- CMS configuration

Keep business logic reusable and testable.

---

# Data Flow

Make data flow predictable.

Prefer:

- clear inputs
- clear outputs
- explicit state changes

Avoid:

- hidden mutations
- unnecessary global state
- unclear dependencies

---

# Server and Client Boundaries

Use server-side capabilities by default.

Prefer server execution when possible.

Use client-side code only when interaction requires it.

Do not convert components to client components without a reason.

---

# External Services

Third-party services should be isolated.

Examples:

- payments
- email
- storage
- analytics
- authentication

Do not scatter external API calls throughout the application.

Create clear integration boundaries.

---

# Scalability

Design for future growth without overengineering.

When adding a feature, consider:

- Will this be reused?
- Will this need permissions?
- Will this need auditing?
- Will this need background processing?
- Will this affect existing users?

Do not build imaginary complexity.

Build foundations that support realistic growth.

---

# Architecture Decisions

When making significant architecture decisions:

Document:

- the decision
- why it was chosen
- alternatives considered
- future implications

Update the Memory Bank when architecture changes.
