# Documentation Guidelines

## Documentation Philosophy

Documentation exists to preserve knowledge.

Good documentation helps engineers:

- understand the system
- make better decisions
- continue work after interruptions
- avoid repeating mistakes

Documentation should be clear, accurate, and maintained.

Do not document everything.

Document the information that helps future development.

---

# Memory Bank

The Memory Bank is the project's external memory.

It is the source of truth between development sessions.

Always read the Memory Bank before starting work.

Always update the Memory Bank after significant changes.

---

# When To Update Memory Bank

Update relevant Memory Bank files when:

- architecture decisions change
- major features are completed
- technology choices change
- important patterns are introduced
- workflows change
- problems or limitations are discovered

Do not wait until the end of a project to document important decisions.

---

# Documentation Accuracy

Documentation must reflect the current state of the project.

Never leave outdated information.

If implementation changes:

Update related documentation.

Incorrect documentation is worse than missing documentation.

---

# Architecture Decisions

Important decisions should record:

- what was chosen
- why it was chosen
- alternatives considered
- trade-offs
- future implications

Avoid documenting decisions without context.

---

# Code Documentation

Prefer self-explanatory code.

Good naming and structure reduce the need for comments.

Use comments when explaining:

- complex business decisions
- non-obvious behavior
- important constraints
- unusual implementation choices

Do not add comments that simply repeat the code.

---

# README

Maintain a useful README.

It should explain:

- project purpose
- setup instructions
- development workflow
- important commands
- environment requirements

Keep it focused and useful.

---

# Environment Documentation

Document required environment variables.

Maintain:

- `.env.example`
- setup instructions
- required services
- local development steps

Never include real secrets.

---

# Feature Documentation

For complex features, document:

- purpose
- behavior
- important flows
- technical decisions
- limitations

Documentation should help future development.

---

# Change Awareness

Before making major changes:

Review existing documentation.

After making major changes:

Update documentation.

The code and documentation should always describe the same system.
