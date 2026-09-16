/**
 * Admin banner shown at the top of the Payload Admin Panel in demo mode.
 * Server component — rendered via admin.components.header.
 *
 * Styled inline with Kore's CSS variables (from app/(app)/styles/base.css,
 * loaded into the admin bundle via app/(payload)/custom.scss) so it picks up
 * the same semantic tokens — primary on primary-foreground — as the rest of
 * the admin panel. Inline styles are used because admin components do not
 * share the public app's Tailwind utility bundle.
 */
export default function DemoBanner() {
  if (process.env.NEXT_PUBLIC_DEMO_MODE !== "true") return null;

  return (
    <div
      style={{
        width: "100%",
        padding: "6px 16px",
        textAlign: "center",
        fontSize: 12,
        fontWeight: 600,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        background: "var(--color-primary)",
        color: "var(--color-primary-foreground)",
      }}
    >
      DEMO MODE — This is a read-only preview. All changes are disabled.
    </div>
  );
}
