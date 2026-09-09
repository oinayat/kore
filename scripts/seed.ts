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

import config from "@payload-config";
import { getPayload, type Payload } from "payload";

import { enquiriesData } from "./seed/data/enquiries";
import { exercisesData } from "./seed/data/exercises";
import { faqsData } from "./seed/data/faqs";
import { nutritionGuidesData } from "./seed/data/nutrition-guides";
import { programmesData } from "./seed/data/programmes";
import { testimonialsData } from "./seed/data/testimonials";
import { SEED_PASSWORD, usersData } from "./seed/data/users";
import { createMediaImage } from "./seed/lib/media";
import { richText } from "./seed/lib/rich-text";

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
    "exercises",
    "testimonials",
    "faqs",
    "nutrition-guides",
    "users",
    "media",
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
    filename: "hero.jpg",
    sourcePath: "scripts/seed/assets/athlete-back-squat.jpg",
    alt: "Kore hero image — athletic training under dynamic gym lighting",
  });
  const aboutImage = await createMediaImage(payload, {
    filename: "coach.jpg",
    sourcePath: "scripts/seed/assets/coach.jpg",
    alt: "Coach portrait in the gym",
  });
  const exerciseImage = await createMediaImage(payload, {
    filename: "training-community.jpg",
    sourcePath: "scripts/seed/assets/training-community.jpg",
    alt: "Training community exercising together in the gym",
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
        image: exerciseImage.id,
      },
    });
    exerciseMap.set(e.key, created.id);
  }

  // --- Programmes (with nested phases/days/workout/exercises) ------------
  console.log(`Creating ${programmesData.length} programmes...`);
  const programmeMap = new Map<string, { id: number; price: number }>();
  for (const p of programmesData) {
    const cover = await createMediaImage(payload, {
      filename: `${p.slug}.jpg`,
      alt: `${p.title} cover`,
      sourcePath: `scripts/seed/assets/${p.image}`,
    });

    const created = await payload.create({
      collection: "programmes",
      data: {
        title: p.title,
        slug: p.slug,
        description: richText(p.description),
        price: p.price,
        coverImage: cover.id,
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
    programmeMap.set(p.key, { id: created.id, price: p.price });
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
      filename: `${n.slug}.jpg`,
      alt: `${n.title} cover`,
      sourcePath: `scripts/seed/assets/${n.image}`,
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
        {
          blockType: "testimonialGrid",
          eyebrow: "Member stories",
          heading: "Client Results",
        },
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
          subtitle:
            "Kore designed for those who refuse to settle. Custom training, precision nutrition, and unwavering support to unlock your true potential.",
          backgroundImage: heroImage.id,
          link: {
            label: "find yout porgramme",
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
          blockType: "nutrition",
          eyebrow: "Nutrition guidance",
          heading: "Eat to perform.",
          accentWord: "No fad diets.",
          intro:
            "Training is only half the equation. Every coach builds your nutrition around how you actually live — real food, clear targets, zero guesswork.",
          image: aboutImage.id,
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
