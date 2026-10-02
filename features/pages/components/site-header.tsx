import { getHeader } from "@/features/pages/lib/globals";
import { resolveNavLinks } from "@/features/pages/lib/pages";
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

  // CMS-managed content page links (About, Contact, Nutrition etc.), resolved
  // through the shared nav helper — the same one the footer uses — so both
  // handle populated and bare-id page relationships identically. Unresolvable
  // internal links are dropped rather than rendered as a dead `#` anchor.
  const cmsNavItems = await resolveNavLinks(header.navItems);

  // Hardcoded app routes come first, CMS content links follow
  const navItems: NavItem[] = [...APP_NAV_ITEMS, ...cmsNavItems];

  return <SiteHeaderClient navItems={navItems} isAuthenticated={!!user} />;
}
