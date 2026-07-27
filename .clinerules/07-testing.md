# Testing Guidelines

## Testing Philosophy

Testing exists to increase confidence in the software.

Do not write tests only to increase coverage numbers.

Prioritize tests that protect:

- important user workflows
- business rules
- security boundaries
- data integrity
- critical integrations

Tests should provide value and prevent regressions.

---

# Testing Priorities

Prioritize testing in this order:

1. Critical business logic
2. Authentication and authorization
3. Payments and transactions
4. Data mutations
5. User workflows
6. Complex UI behavior

Do not spend excessive effort testing simple implementation details.

---

# Test Quality

Good tests should be:

- clear
- reliable
- maintainable
- focused
- easy to understand

A test should explain the expected behavior of the system.

Avoid tests that only verify implementation details.

---

# What To Test

Test behavior, not internal code structure.

Prefer testing:

- user actions
- expected outcomes
- business rules
- edge cases
- failure scenarios

Avoid testing:

- private implementation details
- framework behavior
- trivial getters/setters

---

# Unit Tests

Use unit tests for isolated logic.

Good candidates:

- utility functions
- validation logic
- business rules
- calculations
- data transformations

Keep unit tests fast and focused.

---

# Integration Tests

Use integration tests when multiple parts work together.

Good candidates:

- database interactions
- API behavior
- authentication flows
- permissions
- external service integrations

Integration tests should verify real system behavior.

---

# End-to-End Tests

Use end-to-end tests for important user journeys.

Examples:

- user registration
- login
- purchasing content
- accessing protected resources
- important application workflows

Do not create unnecessary end-to-end tests for every small feature.

---

# Forms and Validation Testing

Test that forms:

- accept valid input
- reject invalid input
- display useful errors
- handle submission states
- complete expected actions

Validation should be tested at the appropriate boundary.

---

# Authentication Testing

Authentication-related features should verify:

- users can sign in correctly
- protected areas are protected
- unauthorized users are rejected
- permissions work correctly
- sessions behave correctly

---

# Payment Testing

Payment-related flows require careful testing.

Consider:

- successful payments
- failed payments
- duplicate events
- webhook handling
- access provisioning

Never assume payment flows work without verification.

---

# Error Scenarios

Test failure conditions.

Examples:

- invalid input
- missing data
- network failure
- unauthorized access
- service failure

Applications should fail gracefully.

---

# Before Completing Features

Before considering work complete:

Verify:

- application builds successfully
- types pass
- lint passes
- important tests pass
- affected workflows work correctly

Do not mark incomplete features as finished.

---

# Test Maintenance

Keep tests healthy.

When changing functionality:

Update related tests.

Remove tests that no longer represent valid behavior.

Avoid keeping outdated tests just for coverage.

---

# Development Workflow

During implementation:

1. Build the feature
2. Verify behavior manually
3. Add appropriate tests
4. Run checks
5. Update documentation when necessary

Testing is part of development, not a final step.
