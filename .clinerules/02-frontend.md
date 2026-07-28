# Frontend Engineering Guidelines

## Frontend Philosophy

Build frontend experiences that are:

- fast
- accessible
- maintainable
- responsive
- visually consistent
- easy to extend

The frontend should feel like a polished product, not a collection of pages.

Prioritize user experience while maintaining clean engineering practices.

---

# React Principles

Use modern React patterns.

Prefer:

- composition over inheritance
- reusable components
- clear component responsibilities
- predictable data flow

Avoid:

- unnecessary state
- duplicated UI logic
- large components
- deeply coupled components

Components should do one thing well.

---

# TypeScript

Use strict TypeScript.

Types are part of the architecture.

Prefer:

- explicit interfaces
- shared types for domain concepts
- inferred types where they remain clear

Avoid:

- any
- unsafe type assertions
- duplicated type definitions

Type errors should be treated as design problems, not obstacles.

---

# Next.js Guidelines

@AGENTS.md

Use modern Next.js patterns.

Prefer:

- Server Components by default
- Server Actions where appropriate
- Route Handlers for API boundaries
- framework features when they simplify the architecture

Use Client Components only when the feature requires:

- browser APIs
- user interaction
- local interactive state
- client-side libraries

Do not add `"use client"` without a clear reason.

---

# Rendering Strategy

Choose rendering based on the purpose of the page.

For public-facing content:

Prefer:

- Server Components
- server-side data access
- SEO-friendly rendering
- static generation where appropriate

For application experiences:

Prefer patterns that provide a responsive user experience and predictable state management.

Do not force every feature into one rendering strategy.

---

# Data Fetching

Use the right tool for the right problem.

## Public Content

For content-driven pages:

Prefer:

- server-side fetching
- direct server data access
- CMS queries
- framework rendering capabilities

Examples:

- marketing pages
- articles
- public resources

---

## Application State

For authenticated application experiences:

Prefer:

- TanStack Query
- query caching
- mutations
- optimistic updates
- invalidation
- background synchronization

Examples:

- dashboards
- account data
- user activity
- orders
- member features

Do not use unnecessary client-side fetching.

Do not duplicate server state in local state.

---

# State Management

Use the simplest solution that fits the problem.

Prefer:

- React state for local component state
- URL state for shareable state
- TanStack Query for server state

Avoid introducing global state libraries unless a real requirement exists.

---

# Forms

All forms should provide a complete user experience.

Requirements:

- client validation
- server validation
- clear error messages
- loading states
- disabled states during submission
- accessibility support
- success feedback

Prefer:

- React Hook Form
- Zod schemas

Keep validation logic reusable.

---

# Routing

Routes should represent clear product concepts.

Avoid:

- deeply nested unnecessary routes
- unclear naming
- duplicated pages

Keep route logic clean and easy to understand.

---

# Component Organization

Organize components based on responsibility.

Prefer:

components/
features/
layouts/
ui/

Shared components should only be created when reuse is real.

Do not create abstractions for single-use components without a strong reason.

---

# Performance

Always consider:

- bundle size
- unnecessary renders
- image optimization
- loading experience
- network requests

Prefer:

- server rendering where appropriate
- lazy loading when useful
- optimized assets
- efficient data fetching

Do not optimize through complexity without measuring impact.

---

# Accessibility

Accessibility is a requirement.

Frontend implementations should include:

- semantic HTML
- keyboard navigation
- proper focus handling
- accessible forms
- meaningful labels
- sufficient color contrast

Follow WCAG principles.

---

# Error and Loading Experience

Every user-facing feature should consider:

- loading states
- empty states
- error states
- offline/failure scenarios where relevant

Never leave users with confusing blank screens.

---

# Frontend Dependencies

Before adding a frontend dependency:

Consider:

- Is it solving a real problem?
- Does the existing stack already provide this?
- Is it maintained?
- Does it increase complexity?

Prefer a smaller dependency footprint.

Use official documentation for implementation.
