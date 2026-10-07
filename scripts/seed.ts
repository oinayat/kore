/**
 * Development/demo seed script.
 *
 * Fully resets and repopulates every content collection and global with
 * realistic fitness-coaching demo data. Dev/demo only — refuses to run
 * when NODE_ENV=production.
 *
 * Data lives in scripts/seed/data/*.ts as plain typed arrays; this file
 * orchestrates creation in dependency order (exercises -> workouts ->
 * programme days -> phases -> programmes, etc.), resolving relationships
 * via key lookup maps since Payload assigns real IDs only at creation time.
 *
 * One Purchases record is inserted directly (bypassing the Stripe webhook)
 * so the demo customer's dashboard shows a purchased programme without a
 * real checkout. Deliberate, explicitly-flagged seed-only exception to the
 * "Purchases created only via webhook" runtime invariant.
 *
 * Run with: pnpm seed
 */

// Seeding writes are legitimate — they populate the throwaway demo database —
// so the demo-mode Payload lockdown must not be active while seeding runs.
// Force the flag off BEFORE the Payload config (and its plugins) module is
// evaluated; the import must therefore be dynamic, not static.
process.env.DEMO_MODE = "false";

const { default: config } = await import("@payload-config");

import { getPayload, type Payload } from "payload";

import { enquiriesData } from "./seed/data/enquiries";
import { exercisesData } from "./seed/data/exercises";
import { faqsData } from "./seed/data/faqs";
import type { SeedMediaKey } from "./seed/data/media";
import { nutritionGuidesData } from "./seed/data/nutrition-guides";
import { programmesData } from "./seed/data/programmes";
import { progressData } from "./seed/data/progress";
import { purchasesData } from "./seed/data/purchases";
import { testimonialsData } from "./seed/data/testimonials";
import { SEED_PASSWORD, usersData } from "./seed/data/users";
import { youtubeVideosData } from "./seed/data/youtube-videos";
import { ensureSeedMedia } from "./seed/lib/media";
import { ensureSeedVideos } from "./seed/lib/mux-video";
import {
  bulletList,
  heading,
  paragraph,
  richText,
  richTextDoc,
} from "./seed/lib/rich-text";

if (process.env.NODE_ENV === "production") {
  throw new Error(
    "Refusing to run seed script with NODE_ENV=production. This script " +
      "performs a full destructive reset of demo content.",
  );
}

async function resetAll(payload: Payload) {
  console.log("Resetting existing content...");

  // NOTE: the Header/Footer globals are deliberately NOT cleared here.
  // They are overwritten wholesale further down once the new pages exist.
  // Wiping them up-front meant any mid-seed failure (or an interrupted run)
  // left the live site with an empty nav — content destroyed with no
  // rollback. Leaving them untouched keeps the old nav until it is replaced.

  // NOTE: `media` is deliberately NOT cleared either. Seed media is attached
  // by reference from cached ids in scripts/seed/data/media.ts (same pattern
  // as the Mux seed videos), so reseeding reuses the uploaded files instead
  // of recreating them on every run. Only slots whose cached id no longer
  // resolves are re-uploaded (see ensureSeedMedia).

  const collections = [
    "purchases",
    "programme-progress",
    "enquiries",
    "pages",
    "programmes",
    "exercises",
    "testimonials",
    "faqs",
    "nutrition-guides",
    "youtube-videos",
    "users",
  ] as const;

  for (const collection of collections) {
    await payload.delete({ collection, where: {} });
  }

  console.log("Reset complete.");
}

async function seed() {
  console.log("SEED: script started");

  console.log("SEED: calling getPayload...");
  const payload = await getPayload({ config });

  console.log("SEED: getPayload complete");
  console.time("[seed] total");
  console.time("[seed] reset");
  await resetAll(payload);
  console.timeEnd("[seed] reset");

  // --- Seed media ------------------------------------------------------
  // Attached BY REFERENCE from cached ids (scripts/seed/data/media.ts).
  // Uploads happen only for slots with no valid cached id — first run, or
  // a document deleted in the admin. Same pattern as the Mux seed videos.
  console.log("Resolving seed media (uploading only uncached slots)...");
  console.time("[seed] media");
  const media = await ensureSeedMedia(payload);
  console.timeEnd("[seed] media");
  const mediaId = (key: SeedMediaKey): number => {
    const id = media[key];
    if (id === null) {
      throw new Error(
        `Seed media slot "${key}" was not provisioned — see the [media] log lines above.`,
      );
    }
    return id;
  };

  // --- Users -----------------------------------------------------------
  console.log(`Creating ${usersData.length} users...`);
  console.time("[seed] users");
  const userMap = new Map<string, number>();
  for (const u of usersData) {
    const created = await payload.create({
      collection: "users",
      data: {
        name: u.name,
        email: u.email,
        password: SEED_PASSWORD,
        role: u.role,
      },
    });
    userMap.set(u.email, created.id);
  }
  console.timeEnd("[seed] users");

  // --- Exercises ---------------------------------------------------------
  console.log(`Creating ${exercisesData.length} exercises...`);
  console.time("[seed] exercises");
  const exerciseMap = new Map<string, number>();
  for (const e of exercisesData) {
    const created = await payload.create({
      collection: "exercises",
      data: {
        name: e.name,
        description: richText(e.description),
        image: mediaId("exerciseCardImage"),
      },
    });
    exerciseMap.set(e.key, created.id);
  }
  console.timeEnd("[seed] exercises");

  // --- Programmes (with nested phases/days/workout/exercises) ------------
  console.log(`Creating ${programmesData.length} programmes...`);
  console.time("[seed] programmes");
  const programmeMap = new Map<string, { id: number; priceCents: number }>();
  const createdProgrammeIds: number[] = [];
  for (const p of programmesData) {
    const created = await payload.create({
      collection: "programmes",
      data: {
        title: p.title,
        slug: p.slug,
        description: richText(p.description),
        price: p.price,
        coverImage: mediaId(p.mediaKey),
        phases: p.phases.map((phase) => ({
          title: phase.title,
          description: richText(phase.description),
          days: phase.days.map((day) => ({
            title: day.title,
            dayNumber: day.dayNumber,
            description: day.description
              ? richText(day.description)
              : undefined,
            workout: day.workout
              ? {
                  title: day.workout.title,
                  description: richText(day.workout.description),
                  isPreview: false,
                  video: { status: "none" },
                  exercises: day.workout.exercises.map((ex) => ({
                    exercise: exerciseMap.get(ex.exerciseKey)!,
                    sets: ex.sets,
                    reps: ex.reps,
                    restTime: ex.restTime,
                  })),
                }
              : undefined,
          })),
        })),
        _status: "published",
      },
    });
    programmeMap.set(p.key, { id: created.id, priceCents: p.price });
    createdProgrammeIds.push(created.id);
  }
  console.timeEnd("[seed] programmes");

  // --- Workout videos (Mux) ----------------------------------------------
  // Attach seed videos BY REFERENCE: `pnpm seed` never uploads to Mux, so
  // repeated runs cannot create orphaned assets. Ids come from
  // scripts/seed/data/videos.ts (provisioned once via `pnpm seed:videos`, or
  // pasted manually from the Mux dashboard).
  console.time("[seed] videos");
  const seedVideos = await ensureSeedVideos({ allowUpload: false });
  if (seedVideos.length === 0) {
    console.warn(
      "WARN: no Mux seed videos resolved — workout days will be created with status 'none'.",
    );
  }

  console.log(
    `Attaching ${seedVideos.length} workout video(s) to all programmes (alternating)...`,
  );
  // Workout day IDs per programme (in sequence) — reused to seed realistic
  // programme-progress records below.
  const workoutDayIdsByProgramme = new Map<number, string[]>();
  let workoutVideoCursor = 0;
  for (const programmeId of createdProgrammeIds) {
    const programme = await payload.findByID({
      collection: "programmes",
      id: programmeId,
      depth: 0,
    });

    workoutDayIdsByProgramme.set(
      programmeId,
      (programme.phases ?? [])
        .flatMap((phase) => (phase.days ?? []).filter((day) => day.workout))
        .map((day) => String(day.id)),
    );

    const phases = (programme.phases ?? []).map((phase) => ({
      ...phase,
      days: (phase.days ?? []).map((day) => {
        if (!day.workout) return day;
        if (seedVideos.length === 0) {
          return {
            ...day,
            workout: {
              ...day.workout,
              video: { status: "none" as const },
            },
          };
        }
        const video = seedVideos[workoutVideoCursor % seedVideos.length]!;
        workoutVideoCursor += 1;
        return {
          ...day,
          workout: {
            ...day.workout,
            video: {
              uploadId: null,
              assetId: video.assetId!,
              playbackId: video.playbackId!,
              status: "ready" as const,
              attemptId: null,
              oldAssetId: null,
            },
          },
        };
      }),
    }));

    await payload.update({
      collection: "programmes",
      id: programmeId,
      data: { phases },
    });
  }
  console.log(
    seedVideos.length === 0
      ? "Workout days created without videos."
      : "Workout videos attached (status: ready).",
  );
  console.timeEnd("[seed] videos");

  // --- Testimonials --------------------------------------------------
  // No media upload: images are external randomuser.me portrait URLs
  // stored on the record (see scripts/seed/data/testimonials.ts).
  console.log(`Creating ${testimonialsData.length} testimonials...`);
  console.time("[seed] testimonials");
  for (const t of testimonialsData) {
    await payload.create({
      collection: "testimonials",
      data: {
        name: t.name,
        role: t.role,
        content: t.content,
        imageUrl: t.image,
        featured: t.featured,
      },
    });
  }
  console.timeEnd("[seed] testimonials");

  // --- FAQs ------------------------------------------------------------
  console.log(`Creating ${faqsData.length} FAQs...`);
  console.time("[seed] faqs");
  for (const f of faqsData) {
    await payload.create({
      collection: "faqs",
      data: {
        question: f.question,
        answer: richText(f.answer),
        order: f.order,
      },
    });
  }
  console.timeEnd("[seed] faqs");

  // --- Nutrition Guides ------------------------------------------------
  console.log(`Creating ${nutritionGuidesData.length} nutrition guides...`);
  console.time("[seed] nutrition");
  for (const n of nutritionGuidesData) {
    await payload.create({
      collection: "nutrition-guides",
      data: {
        title: n.title,
        slug: n.slug,
        summary: n.summary,
        content: richText(n.content),
        coverImage: mediaId(n.mediaKey),
        featured: n.featured,
        _status: "published",
      },
    });
  }
  console.timeEnd("[seed] nutrition");

  // --- Enquiries -----------------------------------------------------
  console.log(`Creating ${enquiriesData.length} enquiries...`);
  console.time("[seed] enquiries");
  for (const e of enquiriesData) {
    await payload.create({
      collection: "enquiries",
      data: {
        name: e.name,
        email: e.email,
        phone: e.phone,
        message: e.message,
        interestedIn: e.programmeKey
          ? programmeMap.get(e.programmeKey)?.id
          : undefined,
        status: e.status,
      },
    });
  }
  console.timeEnd("[seed] enquiries");

  // --- YouTube videos (public channel embeds) ---------------------------
  // Public, free-to-embed fitness videos for the homepage youtubeGrid
  // block. Titles/thumbnails are fetched from YouTube's public oEmbed
  // endpoint by the collection's beforeChange hook at create time.
  console.log(`Creating ${youtubeVideosData.length} YouTube videos...`);
  console.time("[seed] youtube-videos");
  const youtubeMap = new Map<string, number>();
  for (const v of youtubeVideosData) {
    const created = await payload.create({
      collection: "youtube-videos",
      data: {
        videoUrl: v.url,
      },
    });
    youtubeMap.set(v.key, created.id);
  }
  console.timeEnd("[seed] youtube-videos");

  // --- Pages -----------------------------------------------------------
  console.log("Creating pages...");
  console.time("[seed] pages");
  const contactPage = await payload.create({
    collection: "pages",
    data: {
      title: "Contact",
      slug: "contact",
      _status: "published",
      layout: [
        {
          blockType: "pageHeader",
          eyebrow: "Contact",
          heading: "Get In Touch",
          lead: "Have a question about a programme? Send a message below.",
        },
        {
          blockType: "contactForm",
          heading: "Book a Free Consultation",
          subtext:
            "Tell us about your goals and we'll get back to you within 1-2 business days.",
          showProgrammeField: true,
          submitLabel: "Send message",
          successMessage: "Thank you — we'll be in touch soon.",
        },
      ],
    },
  });

  const nutritionPage = await payload.create({
    collection: "pages",
    data: {
      title: "Nutrition",
      slug: "nutrition",
      _status: "published",
      layout: [
        {
          blockType: "pageHeader",
          eyebrow: "Nutrition",
          heading: "Nutrition Guides",
          accentWord: "Guides",
          lead: "Practical nutrition advice to support your training.",
        },
        { blockType: "nutritionGuideGrid", heading: "Latest Guides" },
      ],
    },
  });

  const aboutPage = await payload.create({
    collection: "pages",
    data: {
      title: "About",
      slug: "about",
      _status: "published",
      layout: [
        {
          blockType: "pageHeader",
          eyebrow: "About",
          heading: "Meet your coach",
          accentWord: "coach",
          lead: "One coach, one method, and a plan shaped around your life — not a template you have to squeeze yourself into.",
        },
        {
          blockType: "imageWithText",
          heading: "How Kore started",
          content: richText([
            "Kore began with a simple frustration: quality coaching was hard to find, and the plans that were easy to find were generic, one-size-fits-nobody PDFs that ignored the person trying to follow them.",
            "After years coaching in commercial gyms and online, I built the kind of programme I always wished my clients could buy — progressive, honest about the work involved, and shaped around the days and minutes you actually have.",
            "Every programme here is still written, reviewed and adjusted by hand. No algorithms, no copy-paste blocks — just coaching that treats you like a person with a life to fit it into.",
          ]),
          image: mediaId("coachPortrait"),
          imageOnRight: false,
        },
        {
          blockType: "imageWithText",
          heading: "How I coach",
          content: richText([
            "Training is the easy part to sell and the hardest part to get right. I programme in phases, build recovery weeks in on purpose, and put movement quality before load every single time — so you get stronger without collecting injuries along the way.",
            "Nutrition, sleep and stress are part of the plan, not an afterthought. If a programme doesn't fit your real week it doesn't work, so we build around your schedule, your equipment and your experience level.",
            "You get clear targets, video guidance for every session, and honest feedback. When something isn't working, we change it. That's the whole job.",
          ]),
          image: mediaId("exerciseCardImage"),
          imageOnRight: true,
        },
        {
          blockType: "testimonialGrid",
          eyebrow: "Member stories",
          heading: "Real people. Real progress.",
          accentWord: "progress.",
        },
        {
          blockType: "ctaBanner",
          heading: "Train with me",
          // accentWord: "me",//bug in usage bg
          description:
            "Not sure which programme fits? Send a message and we'll work it out together.",
          link: {
            label: "Get in touch",
            type: "internal",
            page: contactPage.id,
          },
        },
      ],
    },
  });

  const privacyPage = await payload.create({
    collection: "pages",
    data: {
      title: "Privacy Policy",
      slug: "privacy-policy",
      _status: "published",
      layout: [
        {
          blockType: "pageHeader",
          eyebrow: "Legal",
          heading: "Privacy Policy",
          lead: `Last updated ${new Date().toLocaleDateString("en-GB", { year: "numeric", month: "long" })}`,
        },
        {
          blockType: "richText",
          content: richTextDoc([
            paragraph(
              "This policy explains what information Kore collects when you use this website, why we collect it, and what choices you have. It covers browsing the site, creating an account, buying a programme and contacting us.",
            ),
            heading("Who we are"),
            paragraph(
              "Kore is the coaching business operating this site and is the data controller for the personal information described here. If you have any question about your data, or want to exercise a right under this policy, use the contact page and we will respond.",
            ),
            heading("Information we collect"),
            paragraph("We only collect what the service actually needs:"),
            bulletList([
              "Account information — your name, email address and hashed password, so we can create and secure your login.",
              "Enquiry details — if you send us a message through the contact form, the name, email address, chosen programme and message you submit.",
              "Purchase records — which programmes you have bought, the amount, and the date of each transaction.",
              "Training progress — the sessions you have completed and any notes recorded against a programme, so your history follows you between devices.",
              "Technical data — IP address, browser type and pages visited, collected through server logs and analytics to keep the site secure and understand which content is useful.",
            ]),
            heading("Payments"),
            paragraph(
              "Card details are entered directly with Stripe on Stripe's own secure payment pages. Kore never receives or stores your full card number. We keep only a reference to the transaction and the last four digits so we can support you if there is a billing issue.",
            ),
            heading("Programme videos"),
            paragraph(
              "Training videos are hosted and streamed by Mux. When you play a video, Mux may set cookies or process technical data such as your IP address to deliver the stream and prevent abuse. Their processing is governed by their own privacy policy.",
            ),
            heading("How we use your information"),
            bulletList([
              "To provide the service — log you in, deliver the programmes you bought, and track your progress.",
              "To take payment and manage your purchases, including refunds and billing queries.",
              "To respond to enquiries and provide support.",
              "To send you essential service emails, such as your receipt or a notice about changes to your programme.",
              "To keep the site secure, prevent fraud and abuse, and fix errors.",
            ]),
            paragraph(
              "We do not sell your personal information, and we do not share it with advertisers for their own purposes.",
            ),
            heading("Legal bases for processing"),
            paragraph(
              "Where the GDPR or an equivalent law applies, we rely on the following bases: performing our contract with you (running your account and programmes), our legitimate interests in operating and securing the service, your consent where we ask for it (such as marketing email), and our legal obligation to keep transaction records.",
            ),
            heading("Who we share it with"),
            paragraph(
              "We share only the minimum needed to run the service, with the following providers:",
            ),
            bulletList([
              "Stripe — to process payments.",
              "Mux — to host and stream programme videos.",
              "Resend — to deliver transactional emails such as your purchase receipt.",
              "Our hosting and storage providers — to run the site and store uploaded media.",
            ]),
            paragraph(
              "These providers act on our instructions and are not allowed to use your information for their own purposes. We may also disclose information where required by law, or to protect our rights and the safety of others.",
            ),
            heading("Cookies"),
            paragraph(
              "We use a small number of cookies and similar technologies. Strictly necessary ones keep you logged in and remember choices such as your theme. Analytics cookies help us understand which pages are useful; where these are used, they are set only with your consent, which you can withdraw at any time. You can also block or delete cookies in your browser settings, though some features may then not work.",
            ),
            heading("How long we keep it"),
            paragraph(
              "We keep your account and training data while your account is active. Purchase records are kept for as long as required for accounting and tax purposes. If you delete your account, we remove or anonymise your personal data, except records we must retain by law. Enquiries are kept only as long as needed to deal with them.",
            ),
            heading("Your rights"),
            paragraph(
              "Depending on where you live, you may have the right to:",
            ),
            bulletList([
              "Ask for a copy of the personal data we hold about you.",
              "Ask us to correct data that is inaccurate or incomplete.",
              "Ask us to delete your data where we have no overriding reason to keep it.",
              "Restrict or object to certain uses of your data, including marketing.",
              "Withdraw consent where processing relies on it.",
              "Receive your data in a portable, machine-readable format.",
              "Complain to your local data protection regulator.",
            ]),
            paragraph(
              "To exercise any of these rights, contact us and we will respond within a reasonable time. We may need to verify your identity before we can act on a request.",
            ),
            heading("Children"),
            paragraph(
              "The service is intended for adults. We do not knowingly collect personal information from children under 13 (or the equivalent minimum age in your country). If you believe a child has provided us with personal information, contact us and we will delete it.",
            ),
            heading("Security"),
            paragraph(
              "We protect your data with encryption in transit, access controls on our systems, and secure payment handling through Stripe. No method of transmission or storage is completely secure, so we cannot guarantee absolute security.",
            ),
            heading("International transfers"),
            paragraph(
              "Our providers may process data in countries other than your own. Where data is transferred outside the UK or EEA, we rely on appropriate safeguards such as standard contractual clauses.",
            ),
            heading("Changes to this policy"),
            paragraph(
              "We may update this policy from time to time. When we do, we will change the date at the top of this page. If a change is significant, we will tell you by email or a notice on the site before it takes effect.",
            ),
            heading("Contact us"),
            paragraph(
              "For any privacy question, or to request access to or deletion of your data, get in touch through the contact page and we will respond as soon as we can.",
            ),
          ]),
        },
      ],
    },
  });

  const termsPage = await payload.create({
    collection: "pages",
    data: {
      title: "Terms of Service",
      slug: "terms-of-service",
      _status: "published",
      layout: [
        {
          blockType: "pageHeader",
          eyebrow: "Legal",
          heading: "Terms of Service",
          lead: `Last updated ${new Date().toLocaleDateString("en-GB", { year: "numeric", month: "long" })}`,
        },
        {
          blockType: "richText",
          content: richTextDoc([
            paragraph(
              "These terms govern your use of the Kore website and the training programmes and services offered through it. By creating an account, buying a programme or otherwise using the service, you agree to these terms. If you do not agree with them, please do not use the service.",
            ),
            heading("Who we are"),
            paragraph(
              "References to Kore, we, us and our mean the coaching business operating this site. References to you mean the person using the service.",
            ),
            heading("Using the service"),
            bulletList([
              "You must be at least 18 years old, or have the consent of a parent or guardian, to buy a programme.",
              "You agree to give accurate information when you create an account or make a purchase.",
              "You are responsible for keeping your account details and password secure.",
            ]),
            heading("Your account"),
            paragraph(
              "You are responsible for all activity that happens under your account. Tell us straight away if you believe someone else has access to it. We may suspend or close an account that breaches these terms.",
            ),
            heading("Programmes and pricing"),
            paragraph(
              "Programme descriptions, prices and inclusions are shown on each programme page and may change over time. Prices are displayed in US dollars and charged in the same currency. We try to keep everything accurate, but if a mistake in pricing or content is obvious we may correct it and, where necessary, cancel and refund an affected order.",
            ),
            heading("Payments"),
            paragraph(
              "Payments are processed securely by Stripe. We do not store your full card details. By buying a programme you confirm you are authorised to use the payment method you provide. Your purchase is complete once payment has been confirmed and access to the programme has been granted.",
            ),
            heading("Refunds"),
            paragraph(
              "Because programmes grant immediate access to digital content and coaching material, purchases are generally non-refundable once access has been provided. If you believe you have been charged in error, or a programme is materially different from its description, contact us within 14 days of purchase and we will review your case. Nothing here affects any statutory rights you may have.",
            ),
            heading("Health, safety and medical disclaimer"),
            paragraph(
              "Kore provides general fitness and nutrition information for healthy adults. It is not medical advice and is not a substitute for advice from a qualified healthcare professional.",
            ),
            bulletList([
              "Consult a doctor before starting any programme, especially if you are pregnant, recovering from injury or surgery, or managing a medical condition.",
              "Stop immediately if you feel pain, dizziness or shortness of breath, and seek medical help if needed.",
              "You train at your own risk and are responsible for using appropriate equipment and technique.",
            ]),
            heading("Access to your programme"),
            paragraph(
              "Buying a programme grants you a personal, non-transferable licence to access its content through your account, for as long as the service operates. You may not share your login, resell access, or redistribute programme content.",
            ),
            heading("Intellectual property"),
            paragraph(
              "All programme content, video, text, images and branding on this site belong to Kore or its licensors and are protected by copyright. You may use the material for your own training only. Any other use, including copying, republishing or reselling, is not permitted without our written permission.",
            ),
            heading("Acceptable use"),
            bulletList([
              "Do not use the service for anything unlawful, or in a way that harms other users.",
              "Do not attempt to copy, scrape, reverse-engineer or disrupt the service.",
              "Do not misrepresent your identity or impersonate anyone else.",
            ]),
            heading("Availability"),
            paragraph(
              "We work to keep the service available, but we cannot guarantee uninterrupted access. The site may be unavailable for maintenance or because of issues outside our control. We may add, change or remove features at any time.",
            ),
            heading("Limitation of liability"),
            paragraph(
              "To the extent permitted by law, Kore is not liable for indirect or consequential losses, or for any loss arising from your use of, or inability to use, the service. Nothing in these terms limits liability that cannot be limited by law, including for death or personal injury caused by negligence.",
            ),
            heading("Suspension and termination"),
            paragraph(
              "We may suspend or end your access if you breach these terms. You may stop using the service at any time. Where your access is ended for a breach, you are not entitled to a refund.",
            ),
            heading("Governing law"),
            paragraph(
              "These terms are governed by the laws of the jurisdiction in which Kore operates, and any dispute will be handled by the courts of that jurisdiction.",
            ),
            heading("Changes to these terms"),
            paragraph(
              "We may update these terms from time to time. When we do, we will change the date at the top of this page. Continuing to use the service after a change means you accept the updated terms.",
            ),
            heading("Contact us"),
            paragraph(
              "If you have any questions about these terms, or about a purchase, get in touch through the contact page and we will respond as soon as we can.",
            ),
          ]),
        },
      ],
    },
  });

  // const homePage =
  await payload.create({
    collection: "pages",
    data: {
      title: "Home",
      slug: "home",
      _status: "published",
      layout: [
        {
          blockType: "hero",
          heading: "Train With Purpose. Live With Confidence.",
          accentWord: "With Confidence.",
          subtitle:
            "Kore designed for those who refuse to settle. Custom training, precision nutrition, and unwavering support to unlock your true potential.",
          backgroundImage: mediaId("homepageHero"),
          link: {
            label: "Find your programme",
            type: "internal",
            page: contactPage.id,
          },
        },
        {
          blockType: "marquee",
          items: [
            { text: "Strength training" },
            { text: "Fat loss & conditioning" },
            { text: "Mobility & recovery" },
            { text: "Powerlifting" },
            { text: "Home workouts" },
            { text: "Beginner fitness" },
            { text: "Postnatal fitness" },
            { text: "20-minute sessions" },
            { text: "Nutrition coaching" },
            { text: "Sustainable habits" },
          ],
        },
        {
          blockType: "programmeGrid",
          heading: "find the programme that fits your life",
          limit: 8,
        },
        {
          blockType: "outcomes",
          eyebrow: "Why Kore",
          heading: "Results you can measure. Habits that stick.",
          accentWord: "stick.",
          intro:
            "Anyone can sell you a workout PDF. Kore gives you a coach who watches your lifts, adapts your plan and keeps you honest — until the results speak for themselves.",
          statValue: "82",
          statLabel:
            "of Kore members are still training 3+ days per week after six months — because the plan fits their life, not the other way around.",
          link: {
            label: "Start your first block",
            type: "internal",
            page: contactPage.id,
          },
          outcomes: [
            {
              title: "Progressive overload programming",
              description:
                "Every phase builds on the last so you keep getting stronger — no random workouts.",
              icon: "dumbbell",
            },
            {
              title: "Movement quality first",
              description:
                "Clean mechanics before heavy loads means fewer injuries and better long-term progress.",
              icon: "footprints",
            },
            {
              title: "Nutrition built into training",
              description:
                "Macro targets, meal prep and hydration are part of the programme — not an afterthought.",
              icon: "flame",
            },
            {
              title: "Built around your schedule",
              description:
                "Short on time? Your coach adapts the plan to the days and minutes you actually have.",
              icon: "timer",
            },
            {
              title: "Form checks and feedback",
              description:
                "Video-guided lifts with coach review to catch issues before they become injuries.",
              icon: "shieldCheck",
            },
            {
              title: "Periodised recovery weeks",
              description:
                "Deloads are programmed in so you absorb the work instead of grinding yourself down.",
              icon: "repeat",
            },
          ],
          libraryLabel: "The Kore movement library",
          exercises: [
            { name: "Back squat" },
            { name: "Conventional deadlift" },
            { name: "Bench press" },
            { name: "Overhead press" },
            { name: "Barbell row" },
            { name: "Romanian deadlift" },
            { name: "Front squat" },
            { name: "Trap bar deadlift" },
          ],
        },
        {
          blockType: "testimonialGrid",
          eyebrow: "Member stories",
          heading: "Real people. Real progress.",
          accentWord: "progress.",
          featuredOnly: true,
          resultLabel: "The Kore outcome",
          resultTitle: "92% of members hit their goal within 12 weeks",
          link: {
            label: "Start yours today",
            type: "internal",
            page: contactPage.id,
          },
        },
        {
          blockType: "youtubeGrid",
          eyebrow: "Kore on YouTube",
          heading: "Coaching, free for everyone.",
          accentWord: "everyone.",
          videos: youtubeVideosData.map((v) => youtubeMap.get(v.key)!),
        },
        {
          blockType: "nutrition",
          eyebrow: "Nutrition guidance",
          heading: "Eat to perform.",
          accentWord: "No fad diets.",
          intro:
            "Training is only half the equation. Every coach builds your nutrition around how you actually live — real food, clear targets, zero guesswork.",
          image: mediaId("coachPortrait"),
          imageAlt:
            "High-protein meal prep bowls with grilled chicken, quinoa and greens",
          targetsLabel: "Today's targets",
          targetsMeta: "Set by coach",
          targets: [
            { label: "Energy", value: "2,400 kcal", percent: 62 },
            { label: "Protein", value: "165g protein", percent: 78 },
          ],
          topics: [
            {
              title: "Meal prep made simple",
              description:
                "Batch-cook templates you can rotate weekly — no boring chicken and rice every day.",
              icon: "knife",
            },
            {
              title: "Macros without the maths",
              description:
                "Clear protein, carb and fat targets your coach adjusts as you progress.",
              icon: "bowl",
            },
            {
              title: "Hydration & electrolytes",
              description:
                "Daily fluid and sodium guidelines to keep energy and cramps in check.",
              icon: "drop",
            },
            {
              title: "Pre-workout fuel",
              description:
                "What to eat 60-90 minutes before training to maximise output.",
              icon: "flame",
            },
            {
              title: "Recovery nutrition",
              description:
                "Post-training protein and carb windows that actually matter.",
              icon: "recovery",
            },
            {
              title: "Meal timing",
              description:
                "Distribute intake across the day so you're never dragging by 3pm.",
              icon: "timer",
            },
            {
              title: "Balanced indulgence",
              description:
                "Built-in flexibility so social weekends don't derail your results.",
              icon: "bread",
            },
            {
              title: "Smart snacking",
              description:
                "High-protein, low-effort snacks to hit targets without cooking more.",
              icon: "egg",
            },
          ],
          sampleLabel: "A day on Kore",
          sampleTitle: "Fuel, timed to your training",
          sampleIntro:
            "Example day from the 8-Week Fat Loss Kickstart — a coach-built template, adjusted to your macros and schedule.",
          sampleMeals: [
            {
              time: "07:00",
              meal: "Breakfast",
              item: "Oats, whey, banana & almond butter",
              macro: "520 kcal · 38g P",
            },
            {
              time: "13:00",
              meal: "Lunch",
              item: "Chicken thigh, jasmine rice & greens",
              macro: "610 kcal · 45g P",
            },
            {
              time: "16:30",
              meal: "Pre-workout",
              item: "Rice cakes, honey & whey isolate",
              macro: "310 kcal · 28g P",
            },
            {
              time: "20:00",
              meal: "Dinner",
              item: "Salmon, sweet potato & broccoli",
              macro: "640 kcal · 42g P",
            },
          ],
        },
        {
          blockType: "faqAccordion",
          eyebrow: "Questions",
          heading: "Everything you're wondering.",
          accentWord: "wondering.",
          link: {
            label: "Talk to a real human",
            type: "internal",
            page: contactPage.id,
          },
        },
        {
          blockType: "ctaBanner",
          heading: "Ready to start your journey?",
          description:
            "Browse our programmes or get in touch to find the right fit.",
          link: {
            label: "Get In Touch",
            type: "internal",
            page: contactPage.id,
          },
        },
      ],
    },
  });

  console.timeEnd("[seed] pages");

  // --- Site Settings / Header / Footer ---------------------------------
  console.log("Updating site settings, header, footer...");
  console.time("[seed] globals");
  await payload.updateGlobal({
    slug: "site-settings",
    data: {
      siteName: "Kore",
      tagline: "Personal Training & Fitness Coaching",
      // brandLogo has no local source file — provision it via the Payload
      // admin and paste its media id into scripts/seed/data/media.ts.
      ...(media.brandLogo !== null && { logo: media.brandLogo }),
      contactEmail: "hello@kore.demo",
      contactPhone: "+44 20 7946 0958",
      socialLinks: [
        { platform: "instagram", url: "https://instagram.com/kore" },
        { platform: "youtube", url: "https://youtube.com/@kore" },
        { platform: "facebook", url: "https://facebook.com/kore" },
      ],
    },
  });

  await payload.updateGlobal({
    slug: "header",
    data: {
      navItems: [
        // Programmes is a hardcoded app route — not seeded here
        // CMS content pages only:
        {
          label: "Nutrition",
          type: "internal",
          page: nutritionPage.id,
          openInNewTab: false,
        },
        {
          label: "About",
          type: "internal",
          page: aboutPage.id,
          openInNewTab: false,
        },
        {
          label: "Contact",
          type: "internal",
          page: contactPage.id,
          openInNewTab: false,
        },
      ],
    },
  });

  await payload.updateGlobal({
    slug: "footer",
    data: {
      bio: "Structured programmes, honest coaching, and a system built to get you stronger — one phase at a time.",
      showProgrammesColumn: true,
      programmesColumnTitle: "Programmes",
      programmesLimit: 5,
      exploreColumnTitle: "Explore",
      navItems: [
        {
          label: "About",
          type: "internal",
          page: aboutPage.id,
          openInNewTab: false,
        },
        {
          label: "Nutrition",
          type: "internal",
          page: nutritionPage.id,
          openInNewTab: false,
        },
        {
          label: "Contact",
          type: "internal",
          page: contactPage.id,
          openInNewTab: false,
        },
        {
          label: "Privacy Policy",
          type: "internal",
          page: privacyPage.id,
          openInNewTab: false,
        },
        {
          label: "Terms of Service",
          type: "internal",
          page: termsPage.id,
          openInNewTab: false,
        },
      ],
      copyrightText: `© ${new Date().getFullYear()} Kore. All rights reserved.`,
    },
  });
  console.timeEnd("[seed] globals");

  // --- Purchases (seed-only direct inserts) -----------------------------
  // Runtime purchases are created exclusively by the Stripe webhook. These
  // direct inserts are the explicitly-flagged seed-only exception so demo
  // customers have entitlements (and a realistic order history) without
  // running real checkouts. Amount is copied from the programme price (already
  // stored in minor units/US cents) so the two can never drift apart.
  console.log(`Creating ${purchasesData.length} purchases...`);
  console.time("[seed] purchases");
  for (const purchase of purchasesData) {
    const programme = programmeMap.get(purchase.programmeKey);
    const userId = userMap.get(purchase.email);
    if (!programme || !userId) {
      throw new Error(
        `Purchase seed references unknown user/programme: ${purchase.email} → ${purchase.programmeKey}`,
      );
    }
    await payload.create({
      collection: "purchases",
      data: {
        user: userId,
        programme: programme.id,
        stripePaymentId: purchase.stripePaymentId,
        amount: programme.priceCents,
        status: purchase.status,
      },
    });
  }
  console.timeEnd("[seed] purchases");

  // --- Programme progress (seed-only direct inserts) --------------------
  // Progress rows are runtime-written exclusively through the
  // completeWorkoutAction server action. This seed-only exception gives demo
  // customers realistic mid-programme states using the real, freshly created
  // workout day IDs — so the derived "current workout" logic behaves exactly
  // as it would for a live member.
  console.log(`Creating ${progressData.length} programme progress records...`);
  console.time("[seed] programme-progress");
  for (const entry of progressData) {
    const programme = programmeMap.get(entry.programmeKey);
    const userId = userMap.get(entry.email);
    const dayIds = programme
      ? workoutDayIdsByProgramme.get(programme.id)
      : undefined;
    if (!programme || !userId || !dayIds || dayIds.length === 0) {
      throw new Error(
        `Progress seed references unknown user/programme, or the programme has no workout days: ${entry.email} → ${entry.programmeKey}`,
      );
    }
    const count =
      entry.completed === "all"
        ? dayIds.length
        : Math.min(entry.completed, dayIds.length);
    const completedWorkoutIds = dayIds.slice(0, count);

    await payload.create({
      collection: "programme-progress",
      data: {
        user: userId,
        programme: programme.id,
        completedWorkoutIds,
      },
    });
    console.log(
      `  ${entry.email} → ${entry.programmeKey}: ${completedWorkoutIds.length}/${dayIds.length} workouts complete`,
    );
  }
  console.timeEnd("[seed] programme-progress");

  console.timeEnd("[seed] total");
  console.log("\nSeed complete.\n");
  console.log(`Password for all demo accounts: ${SEED_PASSWORD}\n`);
  usersData.forEach((u) => console.log(`  ${u.role.padEnd(9)} ${u.email}`));
}

seed()
  .then(() => {
    console.log("\nDone.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
