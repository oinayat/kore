import { ArrowRightIcon, CheckIcon } from "@phosphor-icons/react/ssr";
import { RichText } from "@payloadcms/richtext-lexical/react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Reveal } from "@/components/reveal";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { hasProgrammeAccess } from "@/features/billing/access";
import CheckoutForm from "@/features/billing/components/checkout-form";
import {
  formatPrice,
  toProgrammeDetailData,
} from "@/features/programmes/lib/programme-presentation";
import { getPublishedProgrammeBySlug } from "@/features/programmes/queries";
import { getCurrentUser } from "@/lib/auth/session";
import { cn } from "@/lib/utils";

// Programmes are CMS-managed; always render the latest published content.
export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const programme = await getPublishedProgrammeBySlug(slug);

  if (!programme) return {};

  return {
    title: programme.title,
    description: `Train with the ${programme.title} programme from Kore — video guidance, set-by-set targets and progress tracking.`,
  };
}

/**
 * Public programme sales page.
 *
 * Deliberately does NOT render the full curriculum: the phase/day breakdown is
 * surfaced as a locked preview, and the workout content itself stays behind
 * server-side entitlement on `/dashboard/programmes/[slug]` — a completed
 * purchase, or an open/free programme for any signed-in member. Entitlement is
 * re-verified server-side here to show owners a "continue" CTA rather than a
 * purchase button.
 */
export default async function ProgrammeDetailPage({ params }: PageProps) {
  const { slug } = await params;

  const [programme, user] = await Promise.all([
    getPublishedProgrammeBySlug(slug),
    getCurrentUser().catch(() => null),
  ]);

  if (!programme) {
    notFound();
  }

  const detail = toProgrammeDetailData(programme);
  const owned = user ? await hasProgrammeAccess(user.id, programme.id) : false;
  const isFree = programme.price <= 0;

  return (
    <div className="relative">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-140 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute -top-48 right-[-10%] h-140 w-140 rounded-full bg-primary/10 blur-[160px]" />
        <div className="absolute bottom-[-20%] left-[-10%] h-120 w-120 rounded-full bg-muted blur-[120px]" />
      </div>

      <section className="relative py-22">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
            {/* Sales copy */}
            <div className="lg:col-span-7">
              <Reveal>
                <nav
                  aria-label="Breadcrumb"
                  className="mb-7 flex items-center gap-2 text-xs font-medium text-muted-foreground"
                >
                  <Link
                    href="/programmes"
                    className="transition-colors hover:text-foreground"
                  >
                    Programmes
                  </Link>
                  <span aria-hidden="true">/</span>
                  <span className="text-foreground">{detail.title}</span>
                </nav>
              </Reveal>

              <Reveal delay={60}>
                <Eyebrow variant="compact">{detail.category}</Eyebrow>
              </Reveal>

              <Reveal delay={90}>
                <h1 className="mt-5 text-[clamp(2.4rem,5.6vw,4.4rem)] font-black uppercase leading-[0.94] tracking-[-0.02em]">
                  {detail.title}
                </h1>
              </Reveal>

              {detail.tagline && (
                <Reveal delay={150}>
                  <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground md:text-xl">
                    {detail.tagline}
                  </p>
                </Reveal>
              )}

              <Reveal delay={210}>
                <dl className="mt-9 grid max-w-xl grid-cols-2 gap-x-8 gap-y-5 sm:grid-cols-3">
                  <div>
                    <dt className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                      Duration
                    </dt>
                    <dd className="mt-1.5 text-base font-semibold">
                      {detail.duration}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                      Sessions
                    </dt>
                    <dd className="mt-1.5 text-base font-semibold">
                      {detail.totalSessions > 0
                        ? detail.totalSessions
                        : detail.sessions}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                      Level
                    </dt>
                    <dd className="mt-1.5 text-base font-semibold">
                      {detail.level}
                    </dd>
                  </div>
                </dl>
              </Reveal>

              {detail.tags.length > 0 && (
                <Reveal delay={270}>
                  <div className="mt-7 flex flex-wrap gap-2">
                    {detail.tags.map((tag) => (
                      <Badge key={tag} variant="outline">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </Reveal>
              )}
            </div>

            {/* Purchase card */}
            <div className="lg:col-span-5">
              <Reveal delay={120}>
                <div className="overflow-hidden rounded-4xl border border-border/70 bg-card">
                  {detail.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={detail.image}
                      alt={detail.imageAlt}
                      className="aspect-4/3 w-full object-cover"
                    />
                  ) : (
                    <div className="aspect-4/3 w-full bg-muted" />
                  )}

                  <div className="p-7">
                    <div className="flex items-end justify-between gap-4">
                      <div>
                        <span className="text-4xl font-black tracking-tight">
                          {formatPrice(detail.price)}
                        </span>
                        {!isFree && (
                          <span className="ml-2 text-sm text-muted-foreground">
                            one-off
                          </span>
                        )}
                      </div>

                      {detail.popular && (
                        <Badge className="bg-primary text-primary-foreground">
                          Popular
                        </Badge>
                      )}
                    </div>

                    <div className="mt-7 flex flex-col gap-3">
                      {owned || (isFree && user) ? (
                        <Link
                          href={`/dashboard/programmes/${detail.slug}`}
                          className={cn(
                            buttonVariants({ size: "lg" }),
                            "w-full justify-between",
                          )}
                        >
                          {owned ? "Continue in dashboard" : "Start programme"}
                          <ArrowRightIcon weight="bold" className="size-4" />
                        </Link>
                      ) : isFree ? (
                        <Link
                          href="/login"
                          className={cn(
                            buttonVariants({ size: "lg" }),
                            "w-full justify-between",
                          )}
                        >
                          Sign in to start
                          <ArrowRightIcon weight="bold" className="size-4" />
                        </Link>
                      ) : (
                        <CheckoutForm
                          programmeId={programme.id}
                          price={programme.price}
                        />
                      )}
                    </div>

                    <ul className="mt-7 flex flex-col gap-3 border-t border-border pt-6">
                      {[
                        "Video guidance for every session",
                        "Set, rep and rest targets built in",
                        "Progress tracking across the programme",
                        isFree
                          ? "Free access — sign in to start"
                          : "Lifetime access after purchase",
                      ].map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-sm text-muted-foreground"
                        >
                          <CheckIcon
                            weight="bold"
                            className="mt-0.5 size-4 shrink-0 text-primary"
                          />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* Description + locked curriculum preview */}
      <section className="relative pb-24 md:pb-32">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
            {detail.description && (
              <div className="lg:col-span-7">
                <Reveal>
                  <h2 className="text-2xl font-bold uppercase tracking-tight md:text-3xl">
                    About this programme
                  </h2>
                  <div className="prose prose-muted mt-5">
                    <RichText data={detail.description} />
                  </div>
                </Reveal>
              </div>
            )}

            <div
              className={cn(
                "lg:col-span-5",
                !detail.description && "lg:col-span-12",
              )}
            >
              <Reveal delay={90}>
                <h2 className="text-2xl font-bold uppercase tracking-tight md:text-3xl">
                  What&apos;s included
                </h2>

                {detail.phases.length === 0 ? (
                  <p className="mt-5 text-sm text-muted-foreground">
                    Programme structure is being finalised — get in touch for
                    full details.
                  </p>
                ) : (
                  <div className="mt-6 flex flex-col gap-3">
                    {detail.phases.map((phase, index) => (
                      <div
                        key={phase.id}
                        className="rounded-2xl border border-border bg-card p-5"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
                              Phase {index + 1}
                            </span>
                            <h3 className="mt-1.5 text-base font-semibold">
                              {phase.title}
                            </h3>
                          </div>
                          <span className="shrink-0 text-xs font-medium text-muted-foreground">
                            {phase.sessions}{" "}
                            {phase.sessions === 1 ? "session" : "sessions"}
                          </span>
                        </div>

                        {phase.dayTitles.length > 0 && (
                          <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                            {phase.dayTitles.join(" · ")}
                          </p>
                        )}
                      </div>
                    ))}

                    {!owned && !isFree && (
                      <p className="mt-2 text-xs text-muted-foreground">
                        Unlock set-by-set instructions and coaching video for
                        every session when you purchase.
                      </p>
                    )}
                  </div>
                )}
              </Reveal>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
