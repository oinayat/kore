# Progress

## Current Phase

**Phase 4B — Infrastructure & Polish** (Paused for Mux Video & Seed Image tasks)

## Completed Milestones

- **Foundation**: Project setup, CI/CD, Husky/lint-staged, Memory Bank structure.
- **CMS Core**: Payload CMS, role-based access, drafts, Lexical editor, Live Preview.
- **Authentication**: Server-side auth, protected dashboard, Stripe webhook integration, purchase flow.
- **Frontend**: Tailwind v4, dark mode, shadcn/ui, responsive design, SEO pages.
- **Content Management**: Page builder with reusable blocks, Globals (Header/Footer/SiteSettings), Nutrition Guides, Enquiries.
- **Branding**: Full KORE brand system (components, admin UI, favicons).
- **Email**: Resend adapter configured and DNS verified (admin password-reset flow working).
- **Video**: Mux architecture decided; **production upload/webhook/playback pipeline implemented** (coach-facing Payload Video field, `POST /api/mux/upload`, `POST /api/mux/webhook`, `GET /api/mux/playback`, `<WorkoutVideo>` frontend abstraction, seed fix).
- **Routing**: Single-canonical CMS routing implemented.

## Remaining Tasks

### High Priority (Current Focus)

- [ ] **Mux Video (verify end-to-end)**: add real credentials to `.env.local`; confirm live upload + webhook delivery + entitlement playback work.
- [ ] **Seed Images**: Implement remote URL strategy for Unsplash/Pexels images (replace in-memory solid-color PNGs).

### Phase 4B (Next)

- [ ] **Email Flows**: Implement custom application emails (purchase confirmations, receipts) using Resend.
- [ ] **Error Handling**: Add loading, error, and empty states across the app.
- [ ] **Polish**: Responsive polish, accessibility checks.
- [ ] **Monitoring**: Integrate Sentry.
- [ ] **Documentation**: Update README.md (remove boilerplate).

### Future (Phase 5+)

- [ ] Manual admin walkthrough verification (Globals, Pages builder, collections).

## Known Issues

- **Shared Database**: Preview and production share the same Neon database (acceptable for demo, needs separation for production).
- **Email Gaps**: Resend is verified, but no custom purchase/confirmation emails are sent yet.
- **Video Gaps**: End-to-end flow needs real Mux credentials in `.env.local`; admin preview auth in VideoField relies on Payload cookie in `/api/mux/playback` route (verify for admin sessions).
- **Admin UI**: No custom admin dashboard welcome view (intentional).

## Constraints

- Do not modify `app/(payload)/` except for explicit layout fixes.
- Use `pnpm` exclusively.
- Run `pnpm generate:types` after Payload schema changes.
- Authentication must remain server-side; never trust client state.
- Signup must force `role: "customer"`.
- Public `media` and purchase-gated `private-media` remain separate.
- All email flows must use the configured Resend adapter.
