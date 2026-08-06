---
description: "Testing strategy, quality gates"
paths:
  - "**/*.ts"
  - "**/*.tsx"
  - "**/*.test.ts"
  - "**/*.test.tsx"
  - "**/*.spec.ts"
  - "**/*.spec.tsx"
  - "app/**"
  - "lib/**"
  - "cms/**"
  - "features/**"
  - "!node_modules/**"
---

# Testing Guidelines

## Philosophy

- **Goal:** Increase confidence and prevent regressions.
- **Rule:** **No** tests for coverage numbers only.
- **Focus:** Protect critical workflows, business rules, security, data integrity, and integrations.

## Testing Strategy & Priorities

Prioritize tests in this order:

1. **Critical Business Logic** (Unit/Integration)
2. **Auth & Authorization** (Integration/E2E)
3. **Payments & Transactions** (Integration/E2E)
4. **Data Mutations** (Integration)
5. **User Workflows** (E2E)
6. **Complex UI Behavior** (E2E)

**Avoid:** Testing trivial implementation details, private methods, or framework behavior.

## Test Types

- **Unit:** Isolated logic (utilities, validation, business rules, calculations). Must be fast.
- **Integration:** Multi-component interactions (DB, API, Auth, External Services). Verify real system behavior.
- **End-to-End (E2E):** Critical user journeys (Registration, Login, Purchase, Protected Access).
  - **Rule:** Do not create E2E tests for every small feature.

## Mandatory Coverage

All features must include tests for:

- **Valid Input:** Accepts correct data.
- **Invalid Input:** Rejects bad data with useful errors.
- **Failure Scenarios:** Network errors, unauthorized access, service failures.
- **Auth/Permissions:** Protected routes, session behavior, role checks.
- **Payments:** Success, failure, duplicates, webhooks, access provisioning.

## Quality Standards

- **Clear:** Explain expected behavior.
- **Reliable:** No flaky tests.
- **Maintainable:** Easy to update and understand.
- **Behavior-First:** Test outcomes, not internal structure.

## Quality Gate (Before Completion)

**Do not mark work complete** until:

- ✅ App builds successfully.
- ✅ Types pass.
- ✅ Lint passes.
- ✅ Critical tests pass.
- ✅ Affected workflows work correctly.

## Maintenance

- **Update:** Related tests immediately when changing functionality.
- **Remove:** Outdated tests that no longer reflect valid behavior.
- **Never:** Keep dead tests just for coverage.

## Workflow

1. Build feature.
2. Verify manually.
3. Add appropriate tests.
4. Run checks (Build, Lint, Test).
5. Update docs if needed.
   _Testing is part of development, not a final step._
