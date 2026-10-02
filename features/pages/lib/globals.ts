import { getPayload } from "payload";
import config from "@payload-config";

import type { Header, Footer, SiteSetting } from "@/payload-types";
import { getPublishedProgrammes, resolveNavLinks } from "./pages";

async function getPayloadClient() {
  return getPayload({ config });
}

export async function getHeader(): Promise<Header> {
  const payload = await getPayloadClient();
  return payload.findGlobal({ slug: "header", depth: 1 });
}

export async function getFooter(): Promise<Footer> {
  const payload = await getPayloadClient();
  return payload.findGlobal({ slug: "footer", depth: 1 });
}

export async function getSiteSettings(): Promise<SiteSetting> {
  const payload = await getPayloadClient();
  return payload.findGlobal({ slug: "site-settings", depth: 1 });
}

/**
 * Composes footer content: the Footer global, site-wide social links from
 * SiteSettings, and a live slice of published programmes (newest first).
 * Explore links are resolved to hrefs here — through the same helper the header
 * uses — so the footer component stays presentation-only and never has to
 * decide what an unresolvable page relationship means.
 */
export async function getFooterData() {
  const [footer, siteSettings, programmes] = await Promise.all([
    getFooter(),
    getSiteSettings(),
    getPublishedProgrammes(),
  ]);

  const limit = footer.programmesLimit ?? 5;
  const latestProgrammes = footer.showProgrammesColumn
    ? [...programmes]
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        )
        .slice(0, limit)
    : [];

  return {
    bio: footer.bio,
    tagline: siteSettings.tagline,
    copyrightText: footer.copyrightText,
    programmesColumnTitle: footer.programmesColumnTitle ?? "Programmes",
    showProgrammesColumn: footer.showProgrammesColumn ?? true,
    latestProgrammes,
    exploreColumnTitle: footer.exploreColumnTitle ?? "Explore",
    exploreLinks: await resolveNavLinks(footer.navItems),
    socialLinks: siteSettings.socialLinks ?? [],
    siteName: siteSettings.siteName,
  };
}
