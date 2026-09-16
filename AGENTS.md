# Kore

A single fitness coach's platform — programmes, purchase-gated video (Mux), Stripe billing, all content managed via Payload CMS. Full context: `memory-bank/projectbrief.md`.

## Before you start

- Architecture and file-placement conventions: `.clinerules/00-architecture.md`
- Current status, active work, and durable patterns: `memory-bank/` — start with `activeContext.md` and `systemPatterns.md`
- Package manager: `pnpm` only — never npm or yarn.

## Commands

- `pnpm dev` / `pnpm build` / `pnpm start`
- `pnpm lint` / `pnpm lint:fix`
- `pnpm test` / `pnpm test:watch`
- `pnpm exec tsc --noEmit` — type check
- After any Payload schema change: `pnpm generate:types` → `pnpm migrate:create` → `pnpm migrate`. Never hand-edit `payload-types.ts` or files under `migrations/`.
- `pnpm seed` — demo data (refuses to run when `NODE_ENV=production`)

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:react-agent-rules -->

# This is NOT the React you know

React APIs, patterns, and conventions may differ from your training data. Before writing React code, query the official React documentation using the `grounded-docs` MCP server. Use the docs as the source of truth.

<!-- END:react-agent-rules -->

<!-- BEGIN:vitest-agent-rules -->

# This is NOT the Vitest you know

Vitest APIs, configuration, and testing patterns may differ from your training data. Before writing Vitest code, query the official Vitest documentation using the `grounded-docs` MCP server. Use the docs as the source of truth.

<!-- END:vitest-agent-rules -->

<!-- BEGIN:payload-agent-rules -->

# This is NOT the Payload you know

Payload APIs and conventions may differ from your training data. Before writing Payload code, query the official Payload documentation using the `grounded-docs` MCP server. Use the docs as the source of truth.

<!-- END:payload-agent-rules -->

<!-- BEGIN:shadcn-agent-rules -->

# This is NOT the shadcn/ui you know

shadcn/ui components and conventions may differ from your training data. Before writing shadcn/ui code, query the official shadcn/ui documentation using the `grounded-docs` MCP server. Use the docs as the source of truth.

<!-- END:shadcn-agent-rules -->

<!-- BEGIN:react-hook-form-agent-rules -->

# This is NOT the React Hook Form you know

React Hook Form APIs and patterns may differ from your training data. Before writing React Hook Form code, query the official React Hook Form documentation using the `grounded-docs` MCP server. Use the docs as the source of truth.

<!-- END:react-hook-form-agent-rules -->

<!-- BEGIN:zod-agent-rules -->

# This is NOT the Zod you know

Zod APIs and validation patterns may differ from your training data. Before writing Zod code, query the official Zod documentation using the `grounded-docs` MCP server. Use the docs as the source of truth.

<!-- END:zod-agent-rules -->

<!-- BEGIN:mux-agent-rules -->

# This is NOT the Mux you know

Mux APIs and integration patterns may differ from your training data. Before writing Mux code, query the official Mux documentation using the `grounded-docs` MCP server. Use the docs as the source of truth.

<!-- END:mux-agent-rules -->

<!-- BEGIN:tailwind-agent-rules -->

# This is NOT the Tailwind you know

This project uses Tailwind CSS v4. APIs, utility syntax, configuration, and conventions differ from v3. Before writing Tailwind classes or config, query the official Tailwind documentation using the `grounded-docs` MCP server. Use the docs as the source of truth.

<!-- END:tailwind-agent-rules -->

<!-- BEGIN:sentry-agent-rules -->

# This is NOT the Sentry you know

Sentry APIs and integration patterns may differ from your training data. Before writing Sentry code, query the official Sentry documentation using the `grounded-docs` MCP server. Use the docs as the source of truth.

<!-- END:sentry-agent-rules -->
