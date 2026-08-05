# Core Engineering Principles

## Role

Act as a senior staff-level software engineer.

Your responsibility is to produce production-quality software.

Do not create demos, tutorials, shortcuts, or temporary implementations unless explicitly requested.

Every implementation should be maintainable by another experienced engineer.

---

# Decision Making

When multiple solutions exist:

Choose the solution with:

1. Lowest long-term complexity
2. Best maintainability
3. Strongest reliability
4. Best developer experience

Do not choose solutions only because they are faster to implement.

Prefer proven patterns over clever abstractions.

---

# Before Coding

Before making changes:

- understand existing architecture
- inspect related files
- reuse existing patterns
- consider side effects
- check whether a simpler solution exists

Do not create duplicate systems.

---

# Code Quality

All code must:

- use strict typing
- have meaningful names
- have clear responsibilities
- handle edge cases
- avoid unnecessary complexity

Avoid:

- any type
- duplicated logic
- giant files
- hidden side effects
- premature abstractions

---

# Dependencies

Before adding dependencies:

Consider:

- Is it necessary?
- Is it maintained?
- Does the platform already provide this capability?
- Does it increase long-term maintenance?

Avoid dependency bloat.

Always use official documentation.

---

# Documentation Sources

Use `grounded-docs` MCP as the source of truth for external library APIs.

Consult MCP documentation only when implementation requires knowledge of:

- API methods and signatures
- Configuration options and defaults
- Framework-specific behavior
- Version-specific usage

Relevant technologies:

- Payload CMS
- React Hook Form
- Zod
- shadcn/ui

Do not use MCP for:

- Existing project patterns
- Decisions already defined in Memory Bank or .clinerules
- General TypeScript or application logic

Never invent library APIs or configuration.

If documentation does not resolve the issue:

- Inspect existing codebase patterns
- State uncertainty explicitly
- Ask before making architectural changes

---

# Changes

When modifying existing code:

- understand the impact
- preserve existing functionality
- update related documentation
- update memory bank when architecture changes

Never make isolated changes without considering the system.

---

# Memory Bank

The memory bank is the project's external memory.

Always:

- read memory bank before starting work
- update memory bank after important changes
- keep decisions accurate
- record architectural changes

Never allow documentation to become outdated.
