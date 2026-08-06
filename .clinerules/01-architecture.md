---
description: "Feature-first architecture, separation of concerns"
paths:
  - "**/*.ts"
  - "**/*.tsx"
  - "**/*.js"
  - "**/*.jsx"
  - "app/**"
  - "cms/**"
  - "components/**"
  - "features/**"
  - "lib/**"
  - "memory-bank/**"
  - "!node_modules/**"
---

# Architecture Guidelines

## Philosophy

- **Long-term Clarity > Short-term Speed.**
- **Simplicity First:** No abstractions until a pattern repeats 3x.
- **Explicit > Implicit:** Favor clear, simple solutions over clever ones.

## Project Structure

- **Feature-First:** Organize by business feature, not technical type.
  - A feature folder must contain: UI, logic, validation, types, actions, hooks, and utils for _that feature_.
- **No Spreading:** Keep a feature's code co-located. Do not split one feature across unrelated folders.

## Separation of Concerns

- **Boundaries:** Strictly separate Presentation, Logic, Data, External Services, and Config.
- **UI:** Pure presentation only. No complex business rules.
- **Logic:** Independent of UI implementation.
- **Integrations:** Isolate external services behind clear interfaces.

## Components

- **SRP:** Single Responsibility Principle only.
- **Prefer:** Small, composable, reusable.
- **Avoid:** Large components, deep nesting, mixed responsibilities.

## Business Logic

- **Location:** Must live in dedicated logic layers, NOT in:
  - UI components
  - Route handlers
  - DB queries
  - CMS config
- **Requirement:** Logic must be reusable and testable.

## Data Flow

- **Predictability:** Clear inputs, clear outputs, explicit state.
- **Avoid:** Hidden mutations, unnecessary global state, implicit dependencies.

## Server/Client Boundaries

- **Server-Default:** Execute on the server whenever possible.
- **Client-Only:** Use client code strictly for interaction/interactivity.
- **No Unnecessary Client Components:** Do not 'use client' without a specific reason.

## External Services

- **Isolation:** Isolate payments, email, storage, auth, etc.
- **Centralization:** Never scatter API calls. Use dedicated integration layers.

## Scalability

- **Realistic Growth:** Design for actual needs, not hypothetical complexity.
- **Check:** Before adding features, verify reusability, permissions, auditing, and background processing needs.

## Documentation

- **Decisions:** Document significant changes (Decision, Why, Alternatives, Future Impact).
- **Memory Bank:** Update immediately upon architectural shifts.
