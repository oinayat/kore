import Link from "next/link";

import { KORE_BRAND, KoreWordmark } from "@/components/brand/marks";
import { getHeader } from "@/features/pages/lib/globals";
import { pageHref } from "@/features/pages/lib/pages";

/**
 * Site header rendered from the `header` Global — nav items are managed
 * by the coach in the admin panel, not hardcoded here.
 */
export default async function SiteHeader() {
  const header = await getHeader();
  const items = header.navItems ?? [];

  return (
    <header className="border-b border-border">
      <div className="container mx-auto flex items-center justify-between px-4 py-4">
        {/* <Link href="/" className="text-xl font-bold tracking-tight">
          Kore
        </Link> */}
        <Link
          href="/"
          aria-label="Kore home"
          className="inline-flex items-center"
        >
          <KoreWordmark
            className="h-8 w-auto"
            fill={KORE_BRAND.ink}
            stem={KORE_BRAND.volt.primary}
            accent={KORE_BRAND.ink}
          />
        </Link>
        <nav className="flex items-center gap-6">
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
          <Link href="/login" className="text-sm font-medium">
            Sign In
          </Link>
        </nav>
      </div>
    </header>
  );
}
