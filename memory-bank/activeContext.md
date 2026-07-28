# Active Context

## Current Focus

Phase 1 is in progress: CMS collections created and public layout built.

---

## Current Phase

Phase 1: Project Foundation

### Completed

- `.clinerules` and Memory Bank structure created
- Next.js 16.2.12 + Payload CMS 3.86.0 initialized
- shadcn/ui with Tailwind CSS v4 configured
- PostgreSQL adapter configured
- ESLint and TypeScript strict mode configured

### CMS Collections Created

**Fitness Content group:**

- `Programmes` — Fitness programmes with pricing, cover image, phases
- `Programme Phases` — Phases within a programme
- `Programme Days` — Days within a phase
- `Workouts` — Workout sessions with video, exercises
- `Exercises` — Exercise definitions with sets/reps/video

**Commerce group:**

- `Purchases` — Payment records with Stripe tracking

**Content group:**

- `Testimonials` — Client testimonials
- `FAQs` — Frequently asked questions
- `Pages` — Editable CMS pages

**Users:**

- Added `role` field (admin / coach / customer)
- Added `name` field

### Access Control

- `cms/access/index.ts` created with role-based access functions
- Admin and coach roles have full content access
- Customers are scoped to their own data

### Public Frontend

- Root layout with header, footer, site metadata
- Homepage with hero, features, and CTA sections
- Navigation links to Programmes, About, Sign In

### Environment

- `.env.example` created with all required variables

---

## Next Steps

1. Set up Husky and GitHub Actions CI/CD (need user to install Husky)
2. Build auth routes (login, signup)
3. Build programme listing and detail pages
4. Build member dashboard
5. Integrate Stripe payments
6. Add Sentry monitoring
7. Configure testing infrastructure

---

## Active Considerations

- `payload-types.ts` needs regeneration (requires database connection)
- Deployment platform still flexible
- Database hosting to be decided during deployment phase
- Media storage strategy to be finalized
