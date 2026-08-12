import { ThemeProvider } from "@/components/theme-provider";
import RefreshRouteOnSave from "@/features/pages/components/refresh-route-on-save";
import SiteFooter from "@/features/pages/components/site-footer";
import SiteHeader from "@/features/pages/components/site-header";

import { cn } from "@/lib/utils";
import type { Metadata } from "next";
import { Geist, Geist_Mono, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

// Headings — technical, edgy, fits performance brand
const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
  // Weight range — bold headings, lighter subheadings
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: {
    default: "Kore — Personal Training & Fitness Coaching",
    template: "%s | Kore",
  },
  description:
    "Transform your fitness journey with expert coaching, custom programmes, and proven results.",
  // icon.tsx and apple-icon.tsx are picked up automatically by Next.js —
  // no icons array needed here unless you want to override the defaults.
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "h-full",
        geistSans.variable,
        geistMono.variable,
        jetbrainsMono.variable,
      )}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <div data-app className="flex min-h-full flex-1 flex-col">
            <RefreshRouteOnSave />
            <SiteHeader />
            <main className="flex-1">{children}</main>
            <SiteFooter />
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
