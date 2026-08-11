# Tech Context

## Stack

- Next.js 16.2.12
- React 19.2.4
- Payload CMS 3.86.0
- TypeScript 5, strict mode
- PostgreSQL
- pnpm
- Tailwind CSS v4
- shadcn/ui
- Zod v4
- React Hook Form
- TanStack Query
- Stripe 22.4.0
- `@payloadcms/storage-s3` 3.86.0
- `@payloadcms/email-resend` 3.86.0
- Vitest 4.1.10

## Development Setup

- Next.js uses the Payload integration via `withPayload`.
- Application routes are under `app/(app)/`.
- Payload admin routes are under `app/(payload)/`.
- TypeScript uses `strict: true` and `noEmit: true`.
- Path aliases include `@/*` and `@payload-config`.
- Payload uses PostgreSQL, Lexical rich text, and Sharp.
- Payload types are generated into `payload-types.ts`.
- Forms use React Hook Form with shared Zod schemas.
- Server actions use React's `useActionState`.
- Tests use Vitest with the Node environment.
- Test configuration supports the project's path aliases and server-only modules.

## Dependencies & Integrations

- **Authentication:** Payload email/password authentication with server-side session handling.
- **Payments:** Stripe Checkout and signed webhooks.
- **Storage:** `@payloadcms/storage-s3` for S3-compatible storage.
- **Testing:** Vitest.
- **CI:** GitHub Actions.
- **Git hooks:** Husky and lint-staged.
- **Email:** Payload is configured with the Resend adapter (`@payloadcms/email-resend` via `resendAdapter` in `payload.config.ts`; `RESEND_API_KEY` + `EMAIL_FROM_ADDRESS` documented in `.env.example` and working). Resend is **verified**: DNS/domain verification for `kore.work.gd` is complete and real delivery was confirmed via the Payload admin password-reset flow (Payload → Resend → real inbox). No application email flows (e.g., purchase/confirmation emails) are implemented yet — purchases still send no emails.
- **Monitoring:** Sentry is planned; only `SENTRY_DSN`/`SENTRY_ENABLED` env placeholders exist in `.env.example` — SDK not installed, not integrated.
- **Analytics:** PostHog is planned.

## Technical Constraints

- Use `pnpm` exclusively.
- Keep secrets in environment variables; never commit them.
- Authentication and authorization must be enforced server-side.
- Use PostgreSQL as the application database.
- Use Payload's S3-compatible storage adapter rather than a custom storage abstraction.
- Public and private media use separate Payload collections.
- Run `pnpm generate:types` after Payload schema changes.
- Keep purchase access checks server-side and based on verified purchase records.

## Storage

- `media` is the public media collection.
- `private-media` is the private media collection.
- Both use `@payloadcms/storage-s3`.
- S3-compatible providers can be changed through environment configuration.
- Development/demo storage uses Supabase Storage.
- Production storage uses Cloudflare R2.

## Commands

```text
pnpm dev
pnpm build
pnpm start
pnpm lint
pnpm lint:fix
pnpm test
pnpm test:watch
pnpm generate:types
pnpm migrate:create
pnpm migrate
pnpm seed
pnpm prepare
```

## Tool Usage

- Use Payload Local API for server-side CMS operations where appropriate.
- Use Zod for input validation.
- Use React Hook Form for client-side forms.
- Use server actions for form mutations where appropriate.
- Use Vitest for unit tests.
- Run lint, type-check, tests, and build when validating significant changes.
- Use GitHub Actions for CI validation.
