"use client";

import { ArrowUpRightIcon } from "@phosphor-icons/react/ssr";
import Link from "next/link";

import { KORE_BRAND, KoreWordmark } from "@/components/brand/marks";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import MobileNav from "./mobile-nav";

export type NavItem = {
  key: string;
  label: string;
  href: string;
  openInNewTab: boolean;
};

export default function SiteHeaderClient({
  navItems,
  isAuthenticated,
}: {
  navItems: NavItem[];
  isAuthenticated: boolean;
}) {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface/80 backdrop-blur-md">
      <div className="container mx-auto flex h-17 items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" aria-label="Kore home" className="shrink-0">
          <KoreWordmark
            className="h-7 w-auto"
            fill={KORE_BRAND.paper}
            stem={KORE_BRAND.volt.primary}
            accent={KORE_BRAND.paper}
          />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-8 lg:flex">
          {navItems.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              target={item.openInNewTab ? "_blank" : undefined}
              rel={item.openInNewTab ? "noopener noreferrer" : undefined}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Desktop CTA */}
        <div className="hidden items-center gap-3 lg:flex">
          {isAuthenticated ? (
            <Link
              href="/dashboard"
              className={cn(
                buttonVariants({ variant: "default", size: "default" }),
              )}
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "default" }),
                )}
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className={cn(
                  buttonVariants({ variant: "default", size: "default" }),
                  "group",
                )}
              >
                Get started
                <ArrowUpRightIcon
                  className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  weight="bold"
                />
              </Link>
            </>
          )}
        </div>

        {/* Mobile nav — Sheet-based, own component */}
        <MobileNav navItems={navItems} isAuthenticated={isAuthenticated} />
      </div>
    </header>
  );
}
