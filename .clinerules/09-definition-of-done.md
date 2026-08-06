---
description: "Definition of Done, completion criteria"
paths:
  - "**/*.ts"
  - "**/*.tsx"
  - "**/*.js"
  - "**/*.jsx"
  - "app/**"
  - "cms/**"
  - "components/**"
  - "lib/**"
  - "features/**"
  - "memory-bank/**"
  - "!node_modules/**"
---

# Definition of Done (DoD)

## Philosophy

A task is **NOT** complete until:

1. Implemented
2. Verified (Tests + Manual)
3. Maintainable (Clean code + Docs)
4. Secure
5. Ready for future development

**Never** mark work as finished without verification.

## Mandatory Pre-Completion Checklist

Before declaring a task done, confirm:

### 1. Implementation & Quality

- [ ] Requirements understood and met.
- [ ] Matches project architecture (`01-architecture.md`).
- [ ] Reusable patterns used (`02-frontend.md`, `04-backend.md`).
- [ ] **Code Quality:**
  - TypeScript errors: 0
  - Lint: Pass
  - Formatting: Consistent
  - Imports: Clean
  - Naming: Clear
  - No temp code or unused imports.

### 2. Functional Verification

- [ ] Happy path works.
- [ ] Edge cases handled.
- [ ] Error/Loading/Empty states implemented (`05-ui-system.md`).
- [ ] Permission/Auth checks work (`06-security.md`).
- [ ] Mobile/Responsive behavior verified.

### 3. Security & Performance

- [ ] Auth/Authorization enforced server-side.
- [ ] Input validated.
- [ ] No sensitive data exposed.
- [ ] Performance optimized (no unnecessary renders/requests).

### 4. Testing

- [ ] Relevant tests added/updated (`07-testing.md`).
- [ ] Build process passes.
- [ ] Type checking passes.

### 5. Documentation

- [ ] README updated (if needed).
- [ ] `.env.example` updated (if needed).
- [ ] **Memory Bank updated** (Architecture, decisions, progress, issues).
- [ ] Docs match current implementation.

## Final Review Questions

If any answer is **NO**, improve the code before finishing:

- **Maintainable:** Can another engineer understand/modify this easily?
- **Reliable:** Does it handle failures gracefully?
- **Secure:** Could it be misused?
- **UX:** Does it feel complete and intuitive?
- **Scalable:** Will this create future limitations?

## Memory Bank Protocol

**After every significant change:**

- Record: What changed, decisions made, current progress, remaining work, known issues.
- **Goal:** The next session must continue without relying on chat history.
