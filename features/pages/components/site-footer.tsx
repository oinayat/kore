import Link from "next/link";
import {
  FacebookLogoIcon,
  InstagramLogoIcon,
  LinkedinLogoIcon,
  LinkIcon,
  TiktokLogoIcon,
  XLogoIcon,
  YoutubeLogoIcon,
} from "@phosphor-icons/react/ssr";

import { KORE_BRAND, KoreWordmark } from "@/components/brand/marks";
import { getFooterData } from "@/features/pages/lib/globals";
import { pageHref } from "@/features/pages/lib/pages";

const SOCIAL_ICONS: Record<
  string,
  React.ComponentType<{ className?: string }>
> = {
  instagram: InstagramLogoIcon,
  facebook: FacebookLogoIcon,
  x: XLogoIcon,
  youtube: YoutubeLogoIcon,
  tiktok: TiktokLogoIcon,
  linkedin: LinkedinLogoIcon,
  other: LinkIcon,
};

const SOCIAL_LABELS: Record<string, string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  x: "X (Twitter)",
  youtube: "YouTube",
  tiktok: "TikTok",
  linkedin: "LinkedIn",
  other: "Website",
};

export default async function SiteFooter() {
  const {
    bio,
    copyrightText,
    programmesColumnTitle,
    showProgrammesColumn,
    latestProgrammes,
    exploreColumnTitle,
    exploreLinks,
    socialLinks,
  } = await getFooterData();

  const showProgrammes = showProgrammesColumn && latestProgrammes.length > 0;
  const showExplore = exploreLinks.length > 0;

  const columnCount =
    1 + // brand — always present
    (showProgrammes ? 1 : 0) +
    1 + // Get Started — always present, hardcoded
    (showExplore ? 1 : 0);

  const gridClass: Record<number, string> = {
    2: "lg:grid-cols-[1.4fr_1fr]",
    3: "lg:grid-cols-[1.4fr_1fr_1fr]",
    4: "lg:grid-cols-[1.4fr_1fr_1fr_1fr]",
  };

  return (
    <footer className="border-t border-border bg-surface">
      <div className="container mx-auto py-16 md:py-20">
        <div
          className={`grid gap-12 ${gridClass[columnCount] ?? gridClass[4]}`}
        >
          {/* Brand column */}
          <div className="max-w-sm">
            <Link href="/" aria-label="Home" className="inline-flex">
              <KoreWordmark
                className="h-7 w-auto"
                fill={KORE_BRAND.paper}
                stem={KORE_BRAND.volt.primary}
                accent={KORE_BRAND.paper}
              />
            </Link>

            {bio && (
              <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
                {bio}
              </p>
            )}

            {socialLinks.length > 0 && (
              <div className="mt-6 flex gap-3">
                {socialLinks.map((social, index) => {
                  const Icon = SOCIAL_ICONS[social.platform] ?? LinkIcon;
                  return (
                    <a
                      key={social.id ?? index}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={
                        SOCIAL_LABELS[social.platform] ?? social.platform
                      }
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-volt/50 hover:text-volt"
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          {/* Programmes column — live */}
          {showProgrammes && (
            <div>
              <h4 className="text-sm font-semibold uppercase tracking-wider text-foreground">
                {programmesColumnTitle}
              </h4>
              <ul className="mt-5 space-y-3">
                {latestProgrammes.map((programme) => (
                  <li key={programme.id}>
                    <Link
                      href={`/programmes/${programme.slug}`}
                      className="text-sm text-muted-foreground transition-colors hover:text-volt"
                    >
                      {programme.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Get Started column — hardcoded, always functional */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-foreground">
              Get Started
            </h4>
            <ul className="mt-5 space-y-3">
              <li>
                <Link
                  href="/programmes"
                  className="text-sm text-muted-foreground transition-colors hover:text-volt"
                >
                  Browse Programmes
                </Link>
              </li>
              <li>
                <Link
                  href="/signup"
                  className="text-sm text-muted-foreground transition-colors hover:text-volt"
                >
                  Create Account
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="text-sm text-muted-foreground transition-colors hover:text-volt"
                >
                  Sign In
                </Link>
              </li>
            </ul>
          </div>

          {/* Explore column — manual links */}
          {showExplore && (
            <div>
              <h4 className="text-sm font-semibold uppercase tracking-wider text-foreground">
                {exploreColumnTitle}
              </h4>
              <ul className="mt-5 space-y-3">
                {exploreLinks.map((item, index) => {
                  const href =
                    item.type === "external"
                      ? (item.url ?? "#")
                      : typeof item.page === "object" && item.page
                        ? pageHref(item.page.slug)
                        : "#";

                  return (
                    <li key={item.id ?? index}>
                      <Link
                        href={href}
                        target={item.openInNewTab ? "_blank" : undefined}
                        rel={
                          item.openInNewTab ? "noopener noreferrer" : undefined
                        }
                        className="text-sm text-muted-foreground transition-colors hover:text-volt"
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-border pt-7 sm:flex-row">
          <p className="text-xs text-muted-foreground">
            {copyrightText ??
              `© ${new Date().getFullYear()} Kore. All rights reserved.`}
          </p>
        </div>
      </div>
    </footer>
  );
}
