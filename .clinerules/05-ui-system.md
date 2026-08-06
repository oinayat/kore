---
description: "Design system, shadcn/ui, theming"
paths:
  - "**/*.tsx"
  - "**/*.jsx"
  - "components/**"
  - "app/**"
  - "features/**"
  - "!app/api/**"
  - "!cms/**"
  - "!node_modules/**"
---

# UI System Guidelines

## Philosophy

- **Premium Experience:** Intentional, polished, consistent. No generic interfaces.
- **Priorities:** Clarity, hierarchy, accessibility, responsiveness.
- **Goal:** Every screen must feel part of a unified product.

## Design System First

- **Rule:** No one-off UI solutions. Use existing patterns.
- **Foundation:** Reusable components, shared primitives, design tokens.
- **Consistency:** Strict adherence to spacing, typography, and visual patterns.

## shadcn/ui Implementation

- **Role:** shadcn is a **primitive**, not the final product.
- **Customization:** **Never** use default styling without adapting to the product design.
- **Decision:** Before creating a component:
  1. Can an existing primitive solve this?
  2. Should this become a reusable pattern?
  3. Will it appear elsewhere?

## Component Architecture

Strict separation by responsibility:

- `ui/`: Primitive, generic components (buttons, inputs). **No business logic.**
- `components/`: Shared product components (headers, cards).
- `features/`: Feature-specific components (composing the above).

## Styling & Theming

- **Tokens:** Use CSS variables and semantic color tokens. **No hardcoded colors.**
- **Pattern:** Tailwind utilities + theme tokens.
- **Avoid:** Random values, repeated arbitrary classes, inconsistent spacing.
- **Theming:** Define semantic tokens (colors, typography, spacing) centrally.

## Interactive Feedback

- **Mandatory States:** Hover, focus, loading, disabled, validation, success, error.
- **Rule:** Users must always understand the current state.

## Motion

- **Purpose:** Feedback, transitions, explaining relationships.
- **Avoid:** Unnecessary, distracting, or performance-heavy animations.
- **Style:** Subtle and purposeful only.

## Empty, Loading, Error States

- **Requirement:** Every feature must handle:
  - **Loading:** Clear indication of activity.
  - **Empty:** Context + actionable next step.
  - **Error:** Helpful guidance, no blank screens.

## Performance

- **Rule:** Minimize client components and heavy dependencies.
- **Strategy:** Server rendering, optimized assets, lazy loading.

## Consistency Check

- **Before Coding:** Verify against existing patterns.
- **Goal:** New UI must feel native to the product.
