# Technical Context

## Technology Philosophy

The project uses modern, production-ready technologies with a focus on:

- maintainability
- scalability
- developer experience
- performance
- security
- ecosystem maturity

Prefer official documentation and stable solutions.

Avoid unnecessary dependencies and complexity.

---

# Application Framework

## Next.js

The application uses Next.js as the primary web application framework.

Responsibilities:

- application routing
- rendering strategies
- server-side capabilities
- frontend architecture
- application structure

Preferred approach:

- Server Components by default
- Client Components only when required
- modern Next.js patterns
- official framework capabilities where appropriate

---

# Programming Language

## TypeScript

The project uses TypeScript with strict type safety.

Goals:

- predictable code
- safer refactoring
- better developer experience
- clear application boundaries

Types should represent real business concepts.

---

# CMS and Backend Platform

## Payload CMS

Payload is used as the CMS and backend platform.

Responsibilities:

- content management
- administrative interface
- structured content
- authentication capabilities
- backend functionality

Payload should support business workflows without forcing poor architecture decisions.

---

# Database

## PostgreSQL

PostgreSQL is used as the primary database.

Database design should prioritize:

- data integrity
- clear relationships
- maintainability
- performance

Database changes should be intentional and documented.

---

# Data Management

## TanStack Query

TanStack Query is used for application server-state management where interactive experiences require it.

Use cases:

- authenticated dashboards
- user-specific data
- mutations
- background synchronization
- interactive application flows

Do not use it unnecessarily for static public content.

---

# UI Framework

## Tailwind CSS

Tailwind CSS is used for styling.

Goals:

- consistent styling
- maintainable design patterns
- efficient development

Use design tokens and reusable patterns.

---

# Component System

## shadcn/ui

shadcn/ui is used as the component foundation.

The project should:

- customize components
- create a unique visual identity
- maintain reusable UI primitives

Do not rely on default styling without adapting it to the product.

---

# Forms and Validation

Preferred tools:

- React Hook Form
- Zod

Use shared validation schemas where appropriate.

Validation should exist at both:

- user interaction level
- server boundary level

---

# Payments

## Stripe

Stripe is used for payment functionality.

Payment flows must handle:

- secure checkout
- webhook verification
- purchase confirmation
- access control
- payment failures

Never trust client-side payment state.

---

# File Storage

## Cloudflare R2

Cloudflare R2 is used for scalable media storage.

Potential use cases:

- workout videos
- images
- downloadable resources

Media handling should consider:

- access control
- performance
- organization
- scalability

---

# Email

## Resend

Resend is used for transactional email capabilities.

Potential use cases:

- account emails
- notifications
- transactional communication

Email sending should be isolated behind clear service boundaries.

---

# Monitoring and Observability

## Sentry

Sentry is used for application monitoring and error tracking.

Purpose:

- detect production issues
- understand failures
- improve reliability

Sensitive information must never be exposed in logs.

---

# Analytics

## PostHog

PostHog may be used for product analytics.

Analytics implementation should respect:

- privacy
- user expectations
- data minimization

---

# Deployment

The deployment strategy should prioritize:

- reliability
- performance
- simple operations

Deployment decisions should be documented as the project evolves.

---

# Environment Configuration

Environment variables should:

- contain secrets only when necessary
- never be committed
- be documented through `.env.example`

Required configuration should be clear for local development.

---

# Development Workflow

Preferred workflow:

1. Understand existing architecture
2. Implement changes following project patterns
3. Validate locally
4. Run checks
5. Update documentation
6. Update Memory Bank when necessary

---

# Current Technical Decisions

Major technical decisions should be recorded here when finalized.

Examples:

- deployment platform
- storage strategy
- authentication approach
- database changes
- major dependencies
