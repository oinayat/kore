# Data Strategy Guidelines

## Data Philosophy

Treat data architecture as a core part of the product.

Data flow should be:

- predictable
- secure
- maintainable
- easy to debug
- easy to extend

Avoid unnecessary complexity.

Do not introduce data patterns without a clear problem they solve.

---

# Data Categories

Separate data into clear categories.

## Server Data

Data that comes from external sources:

Examples:

- database records
- CMS content
- user information
- orders
- payments
- API responses

Server data should have a clear ownership source.

Do not duplicate server data unnecessarily.

---

## Local UI State

Data that only exists for the current interface.

Examples:

- modal visibility
- form inputs before submission
- dropdown state
- temporary selections

Keep local state close to the component that owns it.

---

## URL State

Use the URL for state that should be:

- shareable
- bookmarkable
- navigable

Examples:

- filters
- search queries
- pagination
- tabs

---

# Server Data Management

Use the appropriate strategy based on the user experience.

## Public Content

Prefer server-side access for public content.

Prioritize:

- SEO
- performance
- simple data flow

Use:

- Server Components
- server-side data fetching
- CMS queries

Avoid unnecessary client fetching for static or content-focused pages.

---

## Application Data

For interactive authenticated experiences, prefer:

- TanStack Query
- query caching
- mutations
- invalidation
- optimistic updates
- background synchronization

Use this for experiences where users expect application-like behavior.

Examples:

- dashboards
- account management
- user-specific data
- order information
- interactive features

---

# TanStack Query Guidelines

Use TanStack Query for server state management when appropriate.

Follow these principles:

- query keys must be consistent
- mutations must invalidate affected queries
- optimistic updates should only be used when safe
- loading and error states must be handled
- avoid unnecessary refetching

Do not use TanStack Query as a replacement for local React state.

Do not store server data in global client state.

---

# Data Access Layer

Keep data access organized.

Do not scatter database or API calls throughout UI components.

Prefer clear boundaries:

UI
↓
Actions / Services
↓
Data Access
↓
External Systems

This makes features easier to test and maintain.

---

# API Design

APIs should be:

- predictable
- validated
- secure
- documented

Consider:

- input validation
- authentication
- authorization
- error responses
- rate limits

Never trust client-provided data.

---

# Validation

Validate data at system boundaries.

Important boundaries:

- user input
- API requests
- forms
- external services
- database writes

Use shared schemas where possible.

Validation should happen on both:

- client side for user experience
- server side for security

---

# Data Mutations

Mutations should:

- clearly describe the action
- validate input
- handle failures
- return useful results
- update affected state

Avoid hidden side effects.

Important business actions should be easy to trace.

---

# Caching Strategy

Caching should improve performance without creating confusion.

Before adding caching:

Understand:

- who owns the data
- how often it changes
- who needs fresh data
- what invalidates it

Avoid multiple competing caching layers unless necessary.

---

# Database and CMS Relationship

The database and CMS are implementation details.

The application should interact with clear business concepts.

Do not tightly couple UI components directly to database structure.

---

# External Integrations

External services should have isolated integration layers.

Examples:

- payments
- email
- storage
- analytics
- third-party APIs

Do not spread external service logic throughout the application.

---

# Error Handling

Data operations must handle:

- network failures
- validation errors
- permission failures
- missing data
- unexpected responses

Errors should provide useful information without exposing sensitive details.

---

# Data Changes and Documentation

When changing:

- data models
- API contracts
- CMS structures
- important workflows

Update the Memory Bank.

Document architectural decisions and reasons behind them.
