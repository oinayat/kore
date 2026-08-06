---
description: "Documentation standards, Memory Bank protocol"
paths:
  - "**/*.md"
  - "README.md"
  - "AGENTS.md"
  - "CLAUDE.md"
  - "memory-bank/**"
  - "**/*.ts"
  - "**/*.tsx"
  - "!node_modules/**"
---

# Documentation Guidelines

## Philosophy

- **Purpose:** Preserve knowledge for future development.
- **Rule:** Document only what aids future work. **Accuracy > Completeness.**
- **Standard:** Clear, accurate, and always up-to-date.

## Memory Bank Protocol

- **Role:** Source of truth between sessions.
- **Mandatory:**
  - **READ** before starting any task.
  - **UPDATE** immediately after significant changes (architecture, features, tech choices, patterns, workflows, limitations).
- **Rule:** Never allow outdated information. Incorrect docs are worse than missing docs.

## Architecture Decisions

- **Record:** Decision, Rationale, Alternatives, Trade-offs, Future Implications.
- **Context:** Never document decisions without explaining _why_.

## Code Comments

- **Principle:** Prefer self-explanatory code (clear names/structure).
- **Use Comments For:**
  - Complex business logic
  - Non-obvious behavior
  - Important constraints
  - Unusual implementation choices
- **Avoid:** Comments that simply repeat the code.

## Project Documentation

- **README:** Must include purpose, setup, workflow, commands, env requirements.
- **Environment:** Maintain `.env.example` (no secrets) and setup instructions.
- **Features:** Document purpose, behavior, flows, decisions, and limitations for complex features.

## Change Awareness

- **Before:** Review existing docs before major changes.
- **After:** Update docs immediately after changes.
- **Rule:** Code and documentation must always match.
