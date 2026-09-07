---
description: "Definition of Done — completion checklist"
paths:
  - "**/*.ts"
  - "**/*.tsx"
  - "app/**"
  - "cms/**"
  - "components/**"
  - "features/**"
  - "lib/**"
  - "memory-bank/**"
  - "!node_modules/**"
---

# Definition of Done

A task is NOT complete until every item below passes. If any answer is NO, fix it before declaring done.

## Checklist

### Build & Types

- [ ] `pnpm build` passes. Zero TypeScript errors.
- [ ] Lint passes. No unused imports.

### Functional

- [ ] Happy path works.
- [ ] Loading, empty, and error states handled.
- [ ] Edge cases: invalid input, unauthorized access, missing data.

### Security

- [ ] Auth/authz enforced server-side on all changed code paths.
- [ ] Input validated at the boundary (Zod).
- [ ] No secrets, stack traces, or internal details exposed in responses.

### Architecture

- [ ] File placed correctly per `01-architecture.md`.
- [ ] No business logic in components or route handlers.
- [ ] External service calls go through `lib/integrations/`.

### Tests

- [ ] Relevant tests added or updated (co-located `*.test.ts`).
- [ ] Tests pass.

### Documentation

- [ ] `memory-bank/progress.md` updated: what changed, decisions made, remaining work.
- [ ] `.env.example` updated if new env vars were added.
- [ ] `README` updated if setup/commands changed.

## Before Starting (every session)

Read `memory-bank/progress.md` and `memory-bank/systemPatterns.md` for current state.
