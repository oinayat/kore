# System Patterns

## Architecture Overview

The platform follows a modern full-stack application architecture focused on:

- maintainability
- scalability
- clean separation of responsibilities
- premium user experience
- independent content management

The system combines a public marketing experience, content management, digital product delivery, and authenticated customer experiences.

---

# Application Architecture

The application is organized around clear boundaries:

Frontend Experience
|
Application Logic
|
Backend Services
|
CMS / Database / External Services

Each layer has a clear responsibility.

Business logic should not be tightly coupled to presentation.

---

# Frontend Architecture

The frontend follows a modern React and Next.js architecture.

Core principles:

- Server Components by default
- Client Components only when interaction requires them
- reusable component patterns
- feature-oriented organization
- shared design system

The application should avoid unnecessary client-side complexity.

---

# Rendering Strategy

Different parts of the application use different rendering approaches.

## Public Experience

Examples:

- homepage
- programme pages
- informational pages
- SEO content

Preferred approach:

- Server Components
- server-side data access
- SEO-focused rendering
- optimized performance

---

## Authenticated Experience

Examples:

- member dashboard
- account area
- purchased content
- user-specific features

Preferred approach:

- interactive application patterns
- TanStack Query for server state
- predictable client-side updates

---

# Data Flow Pattern

Data flow should remain predictable:

User Interaction
|
UI Component
|
Action / Service Layer
|
Backend Logic
|
Database / External Service

Avoid placing business rules directly inside UI components.

---

# Data Management Strategy

## Public Data

Public content should primarily use server-side access.

Examples:

- marketing content
- programme information
- public pages

The goal:

- strong SEO
- fast initial load
- simple architecture

---

## Application Data

Authenticated application data should use TanStack Query where appropriate.

Examples:

- customer account data
- purchased programmes
- progress information
- interactive dashboard data

Benefits:

- caching
- mutations
- invalidation
- optimistic updates
- background synchronization

Do not duplicate server state unnecessarily.

---

# CMS Architecture

Payload acts as the content management and backend platform.

Responsibilities include:

- content management
- administrative workflows
- authentication capabilities
- structured content
- backend operations

CMS structures should represent business concepts rather than technical database structures.

---

# Business Logic Pattern

Business logic should be isolated from:

- UI components
- CMS configuration
- database implementation details

Important workflows should have clear locations.

Examples:

- purchases
- access control
- customer workflows
- content permissions

---

# Component Architecture

The UI follows a layered component approach.

ui/
reusable primitives

components/
shared product components

features/
feature-specific components

Shared components should be created when reuse is meaningful.

Avoid premature abstraction.

---

# Design System Pattern

The application uses:

- shadcn/ui as component foundations
- Tailwind CSS for styling
- custom theme tokens
- reusable UI patterns

The goal is a unique premium product experience rather than default component styling.

---

# Authentication and Permissions

Authentication and authorization are treated as backend responsibilities.

Frontend restrictions are only user experience improvements.

Actual permissions must always be enforced server-side.

---

# External Services Pattern

External services should be isolated.

Examples:

- payments
- email
- file storage
- analytics

Integrations should not be scattered throughout the application.

---

# Media Architecture

Media handling should support:

- workout videos
- images
- content resources

Media workflows should consider:

- storage
- permissions
- performance
- organization

---

# Architectural Decision Principles

When introducing new patterns:

Consider:

- Does this reduce complexity?
- Does this improve maintainability?
- Does this support future growth?
- Does this fit existing patterns?

Avoid adding complexity without a clear requirement.
