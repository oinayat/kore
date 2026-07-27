# UI System Guidelines

## Design Philosophy

The user interface is part of the product experience.

Do not create generic interfaces.

Every screen should feel intentional, polished, and consistent.

Prioritize:

- clarity
- simplicity
- visual hierarchy
- accessibility
- responsiveness
- usability

The goal is a premium software experience.

---

# Design System First

Build UI using a consistent design system.

Prefer:

- reusable components
- shared primitives
- design tokens
- consistent spacing
- consistent typography
- predictable patterns

Do not create one-off UI solutions when a reusable pattern should exist.

---

# shadcn/ui Guidelines

Use shadcn/ui as a component foundation.

Do not use default shadcn styling without customization.

Treat shadcn components as primitives that should be adapted to the product's design language.

Before creating a new component:

Consider:

- does an existing primitive solve this?
- should this become a reusable component?
- will this pattern appear elsewhere?

---

# Component Architecture

Separate components by responsibility.

Prefer:

ui/
primitive components

components/
shared product components

features/
feature-specific components

Keep reusable components independent from business logic.

Feature components may compose shared components.

---

# Styling Principles

Use consistent styling patterns.

Prefer:

- Tailwind CSS utilities
- CSS variables
- theme tokens
- reusable variants

Avoid:

- random styling decisions
- repeated arbitrary values
- inconsistent spacing
- duplicated styles

---

# Theming

Design themes intentionally.

Use:

- semantic color tokens
- consistent typography scale
- predictable spacing system
- reusable visual patterns

Do not hardcode colors throughout components.

Components should consume the design system.

---

# Responsive Design

Design mobile-first.

Every interface should work well across:

- mobile
- tablet
- desktop

Do not treat mobile as a later adjustment.

Consider:

- touch targets
- navigation
- content hierarchy
- performance

---

# Layout Principles

Layouts should prioritize:

- readability
- whitespace
- hierarchy
- consistency

Avoid overcrowded interfaces.

Use visual grouping to guide users.

---

# Typography

Typography should create clear hierarchy.

Consider:

- headings
- body text
- labels
- supporting information

Avoid excessive font sizes or inconsistent text styles.

---

# Animation and Motion

Motion should improve the experience.

Use animation for:

- feedback
- transitions
- explaining relationships

Avoid:

- unnecessary animations
- distracting effects
- animations that reduce performance

Prefer subtle, purposeful motion.

---

# Forms and Interactive Elements

Interactive elements should provide clear feedback.

Include:

- hover states
- focus states
- loading states
- disabled states
- validation feedback
- success states
- error states

Users should always understand what is happening.

---

# Accessibility

All UI must consider accessibility.

Requirements:

- semantic HTML
- keyboard navigation
- visible focus states
- accessible labels
- appropriate contrast
- screen reader support

Accessibility is part of quality, not an optional improvement.

---

# Empty, Loading, and Error States

Every feature should consider:

## Loading

Users should understand that something is happening.

## Empty

Users should understand why there is no content and what they can do next.

## Error

Users should receive useful guidance.

Never leave blank screens.

---

# Performance

UI decisions should consider performance.

Avoid:

- unnecessary client components
- heavy dependencies
- excessive animations
- large bundles

Prefer:

- server rendering where appropriate
- optimized assets
- lazy loading when useful

---

# Product Consistency

Before adding new UI:

Check existing patterns.

New components should feel like they belong to the same product.

Consistency is more valuable than creating something unique every time.
