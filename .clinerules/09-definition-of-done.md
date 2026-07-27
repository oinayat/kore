# Definition of Done Guidelines

## Completion Philosophy

A task is not complete when code is written.

A task is complete when the feature is:

- implemented
- verified
- maintainable
- documented
- ready for future development

Do not mark work as finished without verification.

---

# Implementation Checklist

Before considering a feature complete:

Confirm that:

- requirements are understood
- implementation matches the intended behavior
- existing functionality is not broken
- code follows project architecture
- reusable patterns are used where appropriate

---

# Code Quality Checks

Before completion:

Verify:

- TypeScript has no errors
- lint passes
- formatting is consistent
- imports are clean
- unused code is removed
- naming is clear

Avoid leaving temporary code behind.

---

# Functional Verification

Verify the feature works correctly.

Check:

- expected user flow
- edge cases
- error states
- loading states
- empty states
- permission behavior

Do not only verify the happy path.

---

# User Experience Checklist

Every user-facing feature should consider:

- clear feedback
- responsive behavior
- accessibility
- intuitive interactions
- mobile experience

Users should always understand:

- what happened
- what is happening
- what they can do next

---

# Security Verification

Before completion, consider:

- authentication requirements
- authorization rules
- input validation
- sensitive data exposure
- permission boundaries

Never assume frontend restrictions are enough.

---

# Testing Verification

Before completion:

Run appropriate checks:

- relevant tests
- build process
- type checking
- linting

Add tests when the feature contains important behavior.

---

# Documentation Verification

Before completion:

Update documentation when needed.

Consider:

- README updates
- environment changes
- architecture decisions
- Memory Bank updates

Documentation should match the current implementation.

---

# Memory Bank Update

After significant work:

Update relevant Memory Bank files.

Record:

- what changed
- important decisions
- current progress
- remaining work
- known issues

The next development session should be able to continue without relying on previous conversation history.

---

# Final Review

Before declaring completion, ask:

## Maintainability

Can another engineer understand and modify this easily?

## Reliability

Does it handle expected failures?

## Security

Could this be misused?

## User Experience

Does this feel complete?

## Future Growth

Will this decision create unnecessary limitations?

If the answer is no, improve the implementation before finishing.
