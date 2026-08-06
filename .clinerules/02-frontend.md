---
description: "React, Next.js, TypeScript, and UI patterns"
paths:
  - "**/*.tsx"
  - "**/*.jsx"
  - "app/**"
  - "components/**"
  - "features/**"
  - "lib/**"
  - "!app/api/**"
  - "!cms/**"
  - "!node_modules/**"
---

# Frontend Engineering Guidelines

## Philosophy

- **Polished Product:** Fast, accessible, responsive, visually consistent.
- **Clean Engineering:** Maintainable, easy to extend, no technical debt.
- **UX First:** Prioritize user experience without sacrificing code quality.

## React Principles

- **Composition > Inheritance.**
- **SRP:** Components do one thing well.
- **Data Flow:** Predictable, explicit inputs/outputs.
- **Avoid:** Unnecessary state, duplicated UI logic, deep coupling, giant components.

## TypeScript

- **Strict Mode:** No `any`, no unsafe assertions.
- **Architecture:** Types are part of the design.
- **Prefer:** Explicit interfaces, shared domain types, inferred types where clear.
- **Mindset:** Type errors are design problems.

## Next.js Patterns

- **Server-Default:** Server Components and Server Actions by default.
- **Client-Only:** Use `'use client'` **only** for:
  - Browser APIs
  - Interactive state
  - Client-side libraries
- **API Boundaries:** Route Handlers for external APIs.
- **Reference:** Follow `@AGENTS.md` for implementation details.

## Rendering Strategy

- **Public Content:** Server Components, SSR, Static Generation, SEO-focused.
- **App Experiences:** Patterns ensuring responsiveness and state predictability.
- **No One-Size:** Do not force all features into a single rendering strategy.

## Data Fetching

- **Public Content:** Server-side fetching, direct DB/CMS access, framework rendering.
- **App State (Authenticated):**
  - **Tool:** TanStack Query (caching, mutations, optimistic updates, invalidation).
  - **Avoid:** Client-side fetching for server state, duplicating server state in local state.

## State Management

- **Hierarchy:**
  1. React State (local component)
  2. URL State (shareable state)
  3. TanStack Query (server state)
- **Global:** Avoid global state libraries unless a critical requirement exists.

## Forms

- **Requirements:** Client & Server validation, clear errors, loading/disabled states, accessibility, success feedback.
- **Tooling:** React Hook Form + Zod schemas.
- **Reusability:** Keep validation logic reusable.

## Routing

- **Concept:** Routes represent clear product concepts.
- **Avoid:** Deep nesting, unclear naming, duplicate pages.
- **Structure:** Keep logic clean and readable.

## Component Organization

- **Structure:**
  - `components/` (Shared)
  - `features/` (Feature-specific)
  - `layouts/`
  - `ui/`
- **Reuse:** Only abstract components for real reuse. No abstractions for single-use.

## Performance

- **Focus:** Bundle size, unnecessary renders, image optimization, loading, network.
- **Techniques:** Server rendering, lazy loading, optimized assets.
- **Rule:** Do not optimize through complexity without measuring impact.

## Accessibility (a11y)

- **Requirement:** WCAG compliance is mandatory.
- **Checklist:** Semantic HTML, keyboard nav, focus handling, accessible forms, labels, contrast.

## Error & Loading Experience

- **Mandatory:** Every feature must handle:
  - Loading states
  - Empty states
  - Error states
  - Offline/failure scenarios
- **Rule:** Never leave users with blank screens.

## Dependencies

- **Criteria:**
  - Solves a real problem?
  - Not already in stack?
  - Maintained?
  - Does it increase complexity?
- **Goal:** Minimal footprint. Follow official documentation.
