# Tech Context

## Stack

- **Frontend**: Next.js (App Router), React 19, Tailwind v4, shadcn/ui.
- **Backend**: Payload CMS 3, PostgreSQL, TypeScript 5.
- **State**: TanStack Query (client), Server Actions (mutations).
- **Forms**: React Hook Form + Zod v4.
- **Payments**: Stripe.
- **Storage**: S3-compatible (Supabase dev, R2 prod).
- **Video**: Mux (planned/POC), signed playback for entitlement-gated streaming.
- **Email**: Resend (configured).
- **Testing**: Vitest.

## Setup & Commands

```bash
pnpm dev          # Start dev server
pnpm build        # Production build
pnpm start        # Start production server
pnpm lint         # Lint code
pnpm test         # Run tests
pnpm generate:types # Regenerate Payload types (REQUIRED after schema changes)
pnpm seed         # Populate demo data (guarded in prod)
pnpm migrate      # Run DB migrations
```
