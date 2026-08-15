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
- **Video**: Mux architecture decided; test player proof-of-concept complete.
- **Routing**: Single-canonical CMS routing implemented.

## Remaining Tasks

### High Priority (Current Focus)

- [ ] **Mux Video Streaming (Production Flow)**:
  - Add Mux environment variables to `.env.example`.
  - Implement video upload/asset pipeline (map `private-media` to Mux assets).
  - Create entitlement-gated signed-playback route (auth → purchase check → signed URL).
  - Replace test player with production integration.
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
- **Video Gaps**: Mux player works, but no upload pipeline or entitlement flow exists.
- **Admin UI**: No custom admin dashboard welcome view (intentional).

## Constraints

- Do not modify `app/(payload)/` except for explicit layout fixes.
- Use `pnpm` exclusively.
- Run `pnpm generate:types` after Payload schema changes.
- Authentication must remain server-side; never trust client state.
- Signup must force `role: "customer"`.
- Public `media` and purchase-gated `private-media` remain separate.
- All email flows must use the configured Resend adapter.
