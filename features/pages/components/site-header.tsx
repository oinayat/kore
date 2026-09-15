import { getHeader } from "@/features/pages/lib/globals";
import { pageHref, resolvePageSlug } from "@/features/pages/lib/pages";
import { getCurrentUser } from "@/lib/auth/session";
import SiteHeaderClient from "./site-header-client";
import type { NavItem } from "./site-header-client";

/**
 * App routes that always appear in the nav regardless of CMS content.
 * These are hardcoded Next.js routes, not CMS-managed pages.
 * Order matters — they appear before CMS nav items.
 */
const APP_NAV_ITEMS: NavItem[] = [
  {
    key: "programmes",
    label: "Programmes",
    href: "/programmes",
    openInNewTab: false,
  },
];

export default async function SiteHeader() {
  const [header, user] = await Promise.all([
    getHeader(),
    getCurrentUser().catch(() => null),
  ]);

  // CMS-managed content page links (About, Contact, Nutrition etc.).
  // `page` may arrive either populated (an object) or as a bare id when the
  // relationship is not expanded, so both shapes are resolved to a slug.
  const resolvedNavItems = await Promise.all(
    (header.navItems ?? []).map(async (item, index) => {
      if (item.type === "external") {
        return {
          key: String(item.id ?? index),
          label: item.label,
          href: item.url ?? null,
          openInNewTab: item.openInNewTab ?? false,
        };
      }

      const slug = await resolvePageSlug(item.page);

      return {
        key: String(item.id ?? index),
        label: item.label,
        href: slug ? pageHref(slug) : null,
        openInNewTab: item.openInNewTab ?? false,
      };
    }),
  );

  // Drop unresolvable internal links so the nav never advertises a dead anchor.
  const cmsNavItems: NavItem[] = resolvedNavItems.filter(
    (item): item is NavItem => item.href !== null,
  );

  // Hardcoded app routes come first, CMS content links follow
  const navItems: NavItem[] = [...APP_NAV_ITEMS, ...cmsNavItems];

  return <SiteHeaderClient navItems={navItems} isAuthenticated={!!user} />;
}
