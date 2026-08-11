import { getHeader } from "@/features/pages/lib/globals";
import { pageHref } from "@/features/pages/lib/pages";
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

  // CMS-managed content page links (About, Contact, Nutrition etc.)
  const cmsNavItems: NavItem[] = (header.navItems ?? []).map((item, index) => {
    const href =
      item.type === "external"
        ? (item.url ?? "#")
        : typeof item.page === "object" && item.page
          ? pageHref(item.page.slug)
          : "#";

    return {
      key: String(item.id ?? index),
      label: item.label,
      href,
      openInNewTab: item.openInNewTab ?? false,
    };
  });

  // Hardcoded app routes come first, CMS content links follow
  const navItems: NavItem[] = [...APP_NAV_ITEMS, ...cmsNavItems];

  return <SiteHeaderClient navItems={navItems} isAuthenticated={!!user} />;
}
