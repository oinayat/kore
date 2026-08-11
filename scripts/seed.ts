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

import { getPayload, type Payload } from "payload";
import config from "@payload-config";

import { richText } from "./seed/lib/rich-text";
import { createMediaImage } from "./seed/lib/media";
import { usersData, SEED_PASSWORD } from "./seed/data/users";
import { exercisesData } from "./seed/data/exercises";
import { workoutsData } from "./seed/data/workouts";
import { programmesData } from "./seed/data/programmes";
import { testimonialsData } from "./seed/data/testimonials";
import { faqsData } from "./seed/data/faqs";
import { nutritionGuidesData } from "./seed/data/nutrition-guides";
import { enquiriesData } from "./seed/data/enquiries";

if (process.env.NODE_ENV === "production") {
  throw new Error(
    "Refusing to run seed script with NODE_ENV=production. This script " +
      "performs a full destructive reset of demo content.",
  );
}

async function resetAll(payload: Payload) {
  console.log("Resetting existing content...");

  await payload.updateGlobal({ slug: "header", data: { navItems: [] } });
  await payload.updateGlobal({
    slug: "footer",
    data: {
      bio: undefined,
      navItems: [],
      copyrightText: undefined,
      showProgrammesColumn: true,
      programmesColumnTitle: "Programmes",
      programmesLimit: 5,
      exploreColumnTitle: "Explore",
    },
  });

  const collections = [
    "purchases",
    "enquiries",
    "pages",
    "programmes",
    "programme-phases",
    "programme-days",
    "workouts",
    "exercises",
    "testimonials",
    "faqs",
    "nutrition-guides",
    "users",
    "media",
    "private-media",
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
  await resetAll(payload);

  // --- Branding media ------------------------------------------------
  console.log("Creating branding media...");
  const logo = await createMediaImage(payload, {
    filename: "logo.png",
    alt: "Kore logo",
    width: 200,
    height: 200,
    color: "#7c2d12",
  });
  const heroImage = await createMediaImage(payload, {
    filename: "hero.png",
    alt: "Coach guiding a client through a strength training session",
    width: 1920,
    height: 1080,
    color: "#78350f",
  });
  const aboutImage = await createMediaImage(payload, {
    filename: "about.png",
    alt: "Coach portrait in the gym",
    width: 1200,
    height: 1200,
    color: "#9a3412",
  });
  const exerciseImage = await createMediaImage(payload, {
    filename: "exercise-generic.png",
    alt: "Exercise demonstration reference image",
    width: 800,
    height: 600,
    color: "#57534e",
  });

  // --- Users -----------------------------------------------------------
  console.log(`Creating ${usersData.length} users...`);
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
  const primaryCustomerId = userMap.get(
    usersData.find((u) => u.role === "customer")!.email,
  )!;

  // --- Exercises ---------------------------------------------------------
  console.log(`Creating ${exercisesData.length} exercises...`);
  const exerciseMap = new Map<string, number>();
  for (const e of exercisesData) {
    const created = await payload.create({
      collection: "exercises",
      data: {
        name: e.name,
        description: richText(e.description),
        sets: e.sets,
        reps: e.reps,
        restTime: e.restTime,
        image: exerciseImage.id,
      },
    });
    exerciseMap.set(e.key, created.id);
  }

  // --- Workouts ------------------------------------------------------
  console.log(`Creating ${workoutsData.length} workouts...`);
  const workoutMap = new Map<string, number>();
  for (const w of workoutsData) {
    const created = await payload.create({
      collection: "workouts",
      data: {
        title: w.title,
        description: richText(w.description),
        videoUrl: w.videoUrl,
        duration: w.duration,
        exercises: w.exerciseKeys.map((k) => exerciseMap.get(k)!),
      },
    });
    workoutMap.set(w.key, created.id);
  }

  // --- Programmes (with nested phases/days) ---------------------------
  console.log(`Creating ${programmesData.length} programmes...`);
  const programmeMap = new Map<string, { id: number; price: number }>();
  for (const p of programmesData) {
    const cover = await createMediaImage(payload, {
      filename: `${p.slug}.png`,
      alt: `${p.title} cover`,
      color: p.coverColor,
    });

    const phaseIds: number[] = [];
    for (const phase of p.phases) {
      const dayIds: number[] = [];
      for (const day of phase.days) {
        const createdDay = await payload.create({
          collection: "programme-days",
          data: {
            title: day.title,
            dayNumber: day.dayNumber,
            workouts: day.workoutKeys.map((k) => workoutMap.get(k)!),
          },
        });
        dayIds.push(createdDay.id);
      }

      const createdPhase = await payload.create({
        collection: "programme-phases",
        data: {
          title: phase.title,
          description: richText(phase.description),
          order: phase.order,
          days: dayIds,
        },
      });
      phaseIds.push(createdPhase.id);
    }

    const createdProgramme = await payload.create({
      collection: "programmes",
      data: {
        title: p.title,
        slug: p.slug,
        description: richText(p.description),
        price: p.price,
        coverImage: cover.id,
        phases: phaseIds,
        _status: "published",
      },
    });
    programmeMap.set(p.key, { id: createdProgramme.id, price: p.price });
  }

  // --- Testimonials --------------------------------------------------
  console.log(`Creating ${testimonialsData.length} testimonials...`);
  for (const t of testimonialsData) {
    const photo = await createMediaImage(payload, {
      filename: `testimonial-${t.name.toLowerCase().replace(/[^a-z]/g, "-")}.png`,
      alt: `Photo of ${t.name}`,
      width: 400,
      height: 400,
      color: t.color,
    });
    await payload.create({
      collection: "testimonials",
      data: {
        name: t.name,
        role: t.role,
        content: t.content,
        image: photo.id,
        featured: t.featured,
      },
    });
  }

  // --- FAQs ------------------------------------------------------------
  console.log(`Creating ${faqsData.length} FAQs...`);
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

  // --- Nutrition Guides ------------------------------------------------
  console.log(`Creating ${nutritionGuidesData.length} nutrition guides...`);
  for (const n of nutritionGuidesData) {
    const cover = await createMediaImage(payload, {
      filename: `${n.slug}.png`,
      alt: `${n.title} cover`,
      color: n.color,
    });
    await payload.create({
      collection: "nutrition-guides",
      data: {
        title: n.title,
        slug: n.slug,
        summary: n.summary,
        content: richText(n.content),
        coverImage: cover.id,
        featured: n.featured,
        _status: "published",
      },
    });
  }

  // --- Enquiries -----------------------------------------------------
  console.log(`Creating ${enquiriesData.length} enquiries...`);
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

  // --- Pages -----------------------------------------------------------
  console.log("Creating pages...");
  const contactPage = await payload.create({
    collection: "pages",
    data: {
      title: "Contact",
      slug: "contact",
      _status: "published",
      layout: [
        {
          blockType: "hero",
          heading: "Get In Touch",
          subtitle: "Have a question about a programme? Send a message below.",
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
          blockType: "hero",
          heading: "Nutrition Guides",
          subtitle: "Practical nutrition advice to support your training.",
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
          blockType: "hero",
          heading: "About Kore",
          subtitle: "Coaching built on experience, honesty, and results.",
        },
        {
          blockType: "imageWithText",
          heading: "Our Story",
          content: richText([
            "Kore was founded to make high-quality fitness coaching accessible without sacrificing the personal touch.",
            "Every programme is designed from real coaching experience — not generic templates.",
          ]),
          image: aboutImage.id,
          imageOnRight: false,
        },
        { blockType: "testimonialGrid", heading: "Client Results" },
        {
          blockType: "ctaBanner",
          heading: "Want to work together?",
          description:
            "Get in touch to discuss which programme is right for you.",
          link: { label: "Contact Us", type: "internal", page: contactPage.id },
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
          blockType: "hero",
          heading: "Privacy Policy",
          subtitle: `Last updated ${new Date().toLocaleDateString("en-GB", { year: "numeric", month: "long" })}`,
        },
        {
          blockType: "richText",
          content: richText([
            "This is placeholder privacy policy content for demo purposes.",
            "Replace with your actual privacy policy before going live — covering what data is collected, how it's used, and user rights under applicable law (e.g. GDPR).",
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
          blockType: "hero",
          heading: "Terms of Service",
          subtitle: `Last updated ${new Date().toLocaleDateString("en-GB", { year: "numeric", month: "long" })}`,
        },
        {
          blockType: "richText",
          content: richText([
            "This is placeholder terms of service content for demo purposes.",
            "Replace with actual terms covering programme purchases, refund policy, and platform usage before going live.",
          ]),
        },
      ],
    },
  });

  const homePage = await payload.create({
    collection: "pages",
    data: {
      title: "Home",
      slug: "home",
      _status: "published",
      layout: [
        {
          blockType: "hero",
          heading: "Train With Purpose. Live With Confidence.",
          subtitle:
            "Expert-led fitness programmes built to fit your life, not the other way around.",
          backgroundImage: heroImage.id,
          link: {
            label: "Get In Touch",
            type: "internal",
            page: contactPage.id,
          },
        },
        { blockType: "programmeGrid", heading: "Our Programmes", limit: 3 },
        {
          blockType: "imageWithText",
          heading: "Coaching That Actually Fits Your Life",
          content: richText(
            "Every programme is built around real-world consistency — not perfection.",
          ),
          image: aboutImage.id,
          imageOnRight: true,
        },
        {
          blockType: "testimonialGrid",
          heading: "What Our Clients Say",
          featuredOnly: true,
        },
        { blockType: "faqAccordion", heading: "Frequently Asked Questions" },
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

  // --- Site Settings / Header / Footer ---------------------------------
  console.log("Updating site settings, header, footer...");
  await payload.updateGlobal({
    slug: "site-settings",
    data: {
      siteName: "Kore",
      tagline: "Personal Training & Fitness Coaching",
      logo: logo.id,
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
        {
          label: "Home",
          type: "internal",
          page: homePage.id,
          openInNewTab: false,
        },
        {
          label: "Programmes",
          type: "external",
          url: "/programmes",
          openInNewTab: false,
        },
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

  // --- Demo purchase (seed-only direct insert) -------------------------
  console.log("Creating demo purchase...");
  const strength = programmeMap.get("strength-builder")!;
  await payload.create({
    collection: "purchases",
    data: {
      user: primaryCustomerId,
      programme: strength.id,
      stripePaymentId: "seed_demo_payment_intent",
      amount: strength.price,
      status: "completed",
    },
  });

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
