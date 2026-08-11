import { getHeader } from "@/features/pages/lib/globals";
import { pageHref } from "@/features/pages/lib/pages";
import { getCurrentUser } from "@/lib/auth/session";
import SiteHeaderClient from "./site-header-client";

export default async function SiteHeader() {
  const [header, user] = await Promise.all([
    getHeader(),
    getCurrentUser().catch(() => null),
  ]);

  const navItems = (header.navItems ?? []).map((item, index) => {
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

  return <SiteHeaderClient navItems={navItems} isAuthenticated={!!user} />;
}
