import RefreshRouteOnSave from "@/features/pages/components/refresh-route-on-save";
import SiteFooter from "@/features/pages/components/site-footer";
import SiteHeader from "@/features/pages/components/site-header";
import { cn } from "@/lib/utils";
import type { Metadata } from "next";
import { Geist, Geist_Mono, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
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
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-app=""
      className={cn(
        "h-full",
        "antialiased",
        geistSans.variable,
        geistMono.variable,
        "font-mono",
        jetbrainsMono.variable,
      )}
    >
      <body className="min-h-full flex flex-col">
        <RefreshRouteOnSave />
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
