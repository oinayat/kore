import Link from "next/link";

import { getFooter } from "@/features/pages/lib/globals";
import { pageHref } from "@/features/pages/lib/pages";

const SOCIAL_LABELS: Record<string, string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  x: "X (Twitter)",
  youtube: "YouTube",
  tiktok: "TikTok",
  linkedin: "LinkedIn",
  other: "Website",
};

/**
 * Site footer rendered from the `footer` Global — nav items, social links,
 * and copyright text are managed by the coach in the admin panel.
 */
export default async function SiteFooter() {
  const footer = await getFooter();
  const items = footer.navItems ?? [];
  const socials = footer.socialLinks ?? [];

  return (
    <footer className="border-t border-border py-8">
      <div className="container mx-auto flex flex-col items-center gap-4 px-4 text-center">
        {items.length > 0 && (
          <nav className="flex flex-wrap items-center justify-center gap-6">
            {items.map((item, index) => {
              const href =
                item.type === "external"
                  ? (item.url ?? "#")
                  : typeof item.page === "object" && item.page
                    ? pageHref(item.page.slug)
                    : "#";

              return (
                <Link
                  key={item.id ?? index}
                  href={href}
                  target={item.openInNewTab ? "_blank" : undefined}
                  rel={item.openInNewTab ? "noopener noreferrer" : undefined}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        )}

        {socials.length > 0 && (
          <div className="flex items-center justify-center gap-4">
            {socials.map((social, index) => (
              <a
                key={social.id ?? index}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                {SOCIAL_LABELS[social.platform] ?? social.platform}
              </a>
            ))}
          </div>
        )}

        <p className="text-sm text-muted-foreground">
          {footer.copyrightText ??
            `© ${new Date().getFullYear()} Kore. All rights reserved.`}
        </p>
      </div>
    </footer>
  );
}
