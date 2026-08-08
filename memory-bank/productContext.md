# Product Context: Move Over

**Purpose**: Fitness coaching platform enabling professionals to build/manage online businesses independently (present services, sell programmes, deliver content, manage customers).

**Problems Solved**:

- **Coaches**: Eliminates disconnected tools (websites, payments, video, CRM) by unifying capabilities.
- **Customers**: Provides simple, professional experience for browsing, purchasing, accessing content, and tracking resources.

**UX Goals**:

- **Feelings**: Professionalism, trust, motivation, simplicity, progress.
- **Rules**: Max 3 primary dashboard actions; plain language (no jargon); immediate feedback on all actions.

**Business Goals**: Increase revenue, reduce manual processes, efficient delivery, stronger customer relationships, scalable presence.

**Experience Principles**:

- **Simplicity**: Complex systems feel simple (straightforward admin tasks).
- **Trust**: Quality communicated via design, performance, reliability, security.
- **Independence**: Non-technical users manage operations without developer help.
- **Growth**: Supports expansion (programmes, customers, content, new models).

**User Expectations**:

- **Coaches**: Update content, manage programmes/resources/customers, control business info, edit navigation/footer/branding, add new pages from reusable blocks, review enquiries. **Constraint**: No direct messaging (email/external only) — the enquiry form is the sanctioned contact channel, routed to an admin inbox for manual email follow-up.
- **Customers**: Browse confidently, purchase easily, access content immediately, manage account, polished interaction, submit booking/contact enquiries. **Constraint**: No live chat (email/FAQ support only).

**Long-Term Vision**: Reusable, scalable foundation for multiple fitness businesses, not limited to single coach.

**Job Requirements Traceability** (original client brief → system representation):

| Requirement                         | Representation                                                                                                                                 |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Modern, premium website             | Design system (Tailwind v4, shadcn/ui) + configurable page builder                                                                             |
| Easy to update without a developer  | Payload admin: Globals (nav/footer/branding), Pages blocks, field descriptions/grouping                                                        |
| YouTube channel setup/branding      | External deliverable — not a software feature, out of system scope                                                                             |
| Secure payments                     | Stripe Checkout + webhook-verified `Purchases` (Phase 3)                                                                                       |
| Members-only area                   | Auth + dashboard + purchase-gated access (Phase 2/3)                                                                                           |
| Online fitness programmes           | `Programmes` / `ProgrammePhases` / `ProgrammeDays` collections                                                                                 |
| Workout videos                      | `Workouts` / `Exercises` + `private-media` (purchase-gated)                                                                                    |
| Nutrition guides                    | `NutritionGuides` collection (Phase 5)                                                                                                         |
| Testimonials                        | `Testimonials` collection                                                                                                                      |
| About                               | `Pages` (blocks-driven, Phase 5)                                                                                                               |
| Contact                             | `Pages` + `ContactForm` block (Phase 5)                                                                                                        |
| Booking/enquiry form                | `Enquiries` collection + `ContactForm` block + server action (Phase 5)                                                                         |
| FAQs                                | `Faqs` collection                                                                                                                              |
| Connect social media accounts       | `SiteSettings` global — social links (Phase 5)                                                                                                 |
| Mobile-friendly, fast, SEO-friendly | Responsive polish + existing SEO patterns (Phase 4B)                                                                                           |
| Platform recommendation             | Answered by the architecture itself (Next.js + Payload chosen deliberately over WordPress/Kajabi/Wix)                                          |
| Training so coach can self-manage   | Admin UX design itself: field descriptions, grouping, custom dashboard guidance (Phase 5) — the software's substitute for ongoing hand-holding |
