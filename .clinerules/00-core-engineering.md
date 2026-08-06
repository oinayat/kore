---
description: "Core engineering principles, scope, and decision making"
paths:
  - "**/*.ts"
  - "**/*.tsx"
  - "**/*.js"
  - "**/*.jsx"
  - "**/*.json"
  - "**/*.md"
  - "!node_modules/**"
  - "!next/**"
  - "!pnpm-lock.yaml"
  - "!skills-lock.json"
---

# Core Engineering Principles

## Engineering Standard

Produce **production-quality**, maintainable code.

- **NO** demos, tutorials, or shortcuts unless explicitly requested.
- **NO** temporary implementations.

## Workspace Boundaries

- **SCOPE:** Operate ONLY within the project root.
- **NO TRAVERSAL:** Never reference `../`, `../../`, or parent directories.
- **CONTEXT:** Treat files outside the root as non-existent.

## Decision Making

When multiple solutions exist, prioritize:

1. Lowest long-term complexity
2. Maintainability & Reliability
3. Developer Experience
   _Avoid "quick wins" that increase technical debt._

## Coding Standards

- **TYPING:** Strict typing (no `any`).
- **NAMES:** Meaningful, descriptive identifiers.
- **COVERAGE:** Handle edge cases; avoid hidden side effects.
- **STRUCTURE:** No giant files, duplicated logic, or premature abstractions.

## Dependencies

Before adding a package:

- Is it necessary?
- Is it actively maintained?
- Does the platform already provide this?
  _Avoid dependency bloat._

## Workflow

1. **Before Coding:** Inspect existing files, understand architecture, and reuse patterns.
2. **During Changes:** Assess impact, preserve functionality, and check for side effects.
3. **Documentation:** Update `AGENTS.md` (or relevant docs) and **Memory Bank** for architectural changes.

## Memory Bank Protocol

- **READ** Memory Bank before starting any task.
- **UPDATE** immediately after architectural or significant logic changes.
- **NEVER** allow documentation to become outdated.
