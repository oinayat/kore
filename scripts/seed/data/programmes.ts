import type { SeedMediaKey } from "./media";

export type ProgrammeDaySeed = {
  title: string;
  dayNumber: number;
  description?: string;
  workout?: {
    title: string;
    description: string;
    exercises: {
      exerciseKey: string;
      sets: number;
      reps: number;
      restTime: number;
    }[];
  };
};

export type ProgrammePhaseSeed = {
  title: string;
  description: string;
  days: ProgrammeDaySeed[];
};

export type ProgrammeSeed = {
  key: string;
  title: string;
  slug: string;
  description: string[];
  /** Price in minor units (US cents) — e.g. 14900 = $149.00; 0 = free. */
  price: number;
  /** Cached seed media slot used as the programme cover (see data/media.ts). */
  mediaKey: SeedMediaKey;
  phases: ProgrammePhaseSeed[];
};

// Prices are in minor units (US cents) — e.g. 14900 = $149.00 — the exact unit
// Stripe charges in, so they are sent to Checkout as `unit_amount` verbatim.
export const programmesData: ProgrammeSeed[] = [
  {
    key: "strength-builder",
    title: "12-Week Strength Builder",
    slug: "12-week-strength-builder",
    price: 14900, // $149.00
    mediaKey: "strengthBuilderCover",
    description: [
      "A comprehensive 12-week strength programme designed to build muscle and increase your major lifts.",
      "Includes full guidance, progressive overload structure, and built-in deload weeks.",
    ],
    phases: [
      {
        title: "Phase 1: Foundation (Weeks 1-4)",
        description:
          "Build rock-solid technique and a strength base. Moderate loads, higher reps, every rep crisp. Leave 2-3 reps in the tank on every set this phase.",
        days: [
          {
            title: "Day 1: Upper Body — Push Focus",
            dayNumber: 1,
            description:
              "Chest and shoulders lead, back finishes the session. Log every set: weights go up when all prescribed reps feel clean.",
            workout: {
              title: "Upper A — Foundation",
              description:
                "Volume-focused upper session. Warm up with 2 light sets on the bench before working weight. Rest 75-90s on compounds, 60s on accessories.",
              exercises: [
                { exerciseKey: "bench", sets: 3, reps: 10, restTime: 75 },
                { exerciseKey: "row", sets: 3, reps: 10, restTime: 75 },
                { exerciseKey: "ohp", sets: 3, reps: 12, restTime: 60 },
                {
                  exerciseKey: "lat-pulldown",
                  sets: 3,
                  reps: 12,
                  restTime: 60,
                },
                { exerciseKey: "plank", sets: 3, reps: 40, restTime: 45 },
              ],
            },
          },
          {
            title: "Day 2: Lower Body — Squat Focus",
            dayNumber: 2,
            description:
              "Squat pattern first, then single-leg work and posterior chain. Expect some next-day soreness early — that's normal.",
            workout: {
              title: "Lower A — Foundation",
              description:
                "Squat-led lower session. Two ramp-up sets on the barbell squat before your working sets. Keep RPE around 7.",
              exercises: [
                { exerciseKey: "squat", sets: 3, reps: 8, restTime: 90 },
                { exerciseKey: "rdl", sets: 3, reps: 10, restTime: 90 },
                { exerciseKey: "split-squat", sets: 3, reps: 10, restTime: 60 },
                {
                  exerciseKey: "glute-bridge",
                  sets: 3,
                  reps: 15,
                  restTime: 45,
                },
                { exerciseKey: "dead-bug", sets: 3, reps: 10, restTime: 45 },
              ],
            },
          },
          {
            title: "Day 3: Rest / Mobility",
            dayNumber: 3,
            description:
              "Full recovery day with an optional 15-minute mobility flow. Walk, hydrate, sleep — this is where the adaptation happens.",
            workout: {
              title: "Mobility Flow — Spine & Hips",
              description:
                "Gentle flow to keep you moving between heavy sessions. Move slowly, breathe into the belly, never force a position.",
              exercises: [
                { exerciseKey: "cat-cow", sets: 2, reps: 10, restTime: 30 },
                { exerciseKey: "wgs", sets: 2, reps: 8, restTime: 30 },
                { exerciseKey: "deep-squat", sets: 3, reps: 45, restTime: 45 },
              ],
            },
          },
          {
            title: "Day 4: Full Body Conditioning",
            dayNumber: 4,
            description:
              "Hinge power and carries. This session builds work capacity without wrecking recovery for next week.",
            workout: {
              title: "Conditioning — Power & Carry",
              description:
                "Circuit style: move briskly between exercises, keeping quality on every rep. Two to three rounds as written.",
              exercises: [
                { exerciseKey: "kb-swing", sets: 4, reps: 15, restTime: 60 },
                { exerciseKey: "step-up", sets: 3, reps: 10, restTime: 60 },
                {
                  exerciseKey: "farmer-carry",
                  sets: 3,
                  reps: 40,
                  restTime: 60,
                },
                {
                  exerciseKey: "mountain-climber",
                  sets: 3,
                  reps: 30,
                  restTime: 45,
                },
                { exerciseKey: "side-plank", sets: 2, reps: 30, restTime: 45 },
              ],
            },
          },
        ],
      },
      {
        title: "Phase 2: Build (Weeks 5-8)",
        description:
          "Load increases, reps come down. The goal this phase is adding 5-10% to your working weights while holding the technique standards from Phase 1.",
        days: [
          {
            title: "Day 1: Upper Body — Strength Focus",
            dayNumber: 1,
            description:
              "Heavier barbell work with longer rests. Strength is built with quality reps at higher intensity, not grindy singles.",
            workout: {
              title: "Upper B — Strength",
              description:
                "Low-rep, high-intensity upper session. Take real rest on the main lifts (2 minutes) — the accessories keep the session efficient.",
              exercises: [
                { exerciseKey: "bench", sets: 4, reps: 6, restTime: 120 },
                { exerciseKey: "row", sets: 4, reps: 8, restTime: 90 },
                { exerciseKey: "ohp", sets: 4, reps: 8, restTime: 90 },
                { exerciseKey: "chin-up", sets: 3, reps: 8, restTime: 90 },
                { exerciseKey: "face-pull", sets: 3, reps: 15, restTime: 45 },
              ],
            },
          },
          {
            title: "Day 2: Lower Body — Strength Focus",
            dayNumber: 2,
            description:
              "Squat and deadlift patterns share the session. Warm up thoroughly — 3 ramp sets minimum before the heavy squat.",
            workout: {
              title: "Lower B — Strength",
              description:
                "The heavy lower day. Squat first with a full ramp-up, then conventional deadlift at moderate rep ranges. Stop any set that loses position.",
              exercises: [
                { exerciseKey: "squat", sets: 4, reps: 6, restTime: 120 },
                { exerciseKey: "deadlift", sets: 3, reps: 5, restTime: 150 },
                { exerciseKey: "split-squat", sets: 3, reps: 8, restTime: 75 },
                { exerciseKey: "hip-thrust", sets: 3, reps: 10, restTime: 90 },
                {
                  exerciseKey: "pallof-press",
                  sets: 3,
                  reps: 12,
                  restTime: 45,
                },
              ],
            },
          },
          {
            title: "Day 3: Rest / Mobility",
            dayNumber: 3,
            description:
              "Recovery between the two heaviest days of the week. Optional flow only — don't add volume here.",
            workout: {
              title: "Mobility Flow — T-Spine & Hips",
              description:
                "Rotation-focused flow. Upper-back rotation and hip openers support your bench and squat positions.",
              exercises: [
                { exerciseKey: "t-spine", sets: 2, reps: 8, restTime: 30 },
                { exerciseKey: "wgs", sets: 2, reps: 8, restTime: 30 },
                { exerciseKey: "bird-dog", sets: 3, reps: 8, restTime: 30 },
              ],
            },
          },
          {
            title: "Day 4: Full Body Conditioning",
            dayNumber: 4,
            description:
              "Slightly heavier conditioning than Phase 1. Same structure, more load on the swings and carries.",
            workout: {
              title: "Conditioning — Strength Endurance",
              description:
                "Circuit with intent. Pick loads that make the last two reps of each exercise honest without form breakdown.",
              exercises: [
                { exerciseKey: "kb-swing", sets: 5, reps: 12, restTime: 60 },
                { exerciseKey: "push-up", sets: 4, reps: 12, restTime: 60 },
                { exerciseKey: "lunges", sets: 3, reps: 10, restTime: 60 },
                {
                  exerciseKey: "farmer-carry",
                  sets: 3,
                  reps: 45,
                  restTime: 75,
                },
                { exerciseKey: "plank", sets: 3, reps: 45, restTime: 45 },
              ],
            },
          },
        ],
      },
      {
        title: "Phase 3: Peak & Deload (Weeks 9-12)",
        description:
          "Weeks 9-11 push intensity with lower reps; week 12 deloads so you test your new strength fresh. Everything peaks in week 11.",
        days: [
          {
            title: "Day 1: Upper Body — Intensity",
            dayNumber: 1,
            description:
              "Heavy fives on the bench. If you hit all 5×5 clean, add 2.5kg next week — that's the whole game.",
            workout: {
              title: "Upper C — Intensity",
              description:
                "Top-set focus: the first set of 5 is the working set that matters. Match it or beat it on following sets only if technique holds.",
              exercises: [
                { exerciseKey: "bench", sets: 5, reps: 5, restTime: 150 },
                { exerciseKey: "row", sets: 4, reps: 6, restTime: 90 },
                { exerciseKey: "ohp", sets: 3, reps: 8, restTime: 90 },
                { exerciseKey: "face-pull", sets: 3, reps: 15, restTime: 45 },
              ],
            },
          },
          {
            title: "Day 2: Lower Body — Intensity",
            dayNumber: 2,
            description:
              "Heavy squats, moderate deadlifts. Week 12 replaces this session with a light technique day.",
            workout: {
              title: "Lower C — Intensity",
              description:
                "Heaviest lower session of the programme. Full ramp-up on the squat; deadlift stays at a weight you could double for a sixth rep.",
              exercises: [
                { exerciseKey: "squat", sets: 5, reps: 5, restTime: 180 },
                { exerciseKey: "rdl", sets: 4, reps: 6, restTime: 120 },
                {
                  exerciseKey: "farmer-carry",
                  sets: 3,
                  reps: 45,
                  restTime: 90,
                },
                { exerciseKey: "dead-bug", sets: 3, reps: 10, restTime: 45 },
              ],
            },
          },
          {
            title: "Day 3: Rest / Mobility",
            dayNumber: 3,
            description:
              "Non-negotiable rest during the peak. Sleep is the priority this phase.",
            workout: {
              title: "Recovery Flow",
              description:
                "Easy flow, half the normal volume. You should feel better at the end than the start.",
              exercises: [
                { exerciseKey: "cat-cow", sets: 2, reps: 8, restTime: 30 },
                { exerciseKey: "deep-squat", sets: 2, reps: 45, restTime: 45 },
              ],
            },
          },
          {
            title: "Day 4: Full Body — Peak Conditioning",
            dayNumber: 4,
            description:
              "Short, sharp, and done. This session keeps you athletic without adding fatigue into the peak.",
            workout: {
              title: "Conditioning — Peak Week",
              description:
                "One quality circuit. If it feels heavy, that's accumulated fatigue — trim one round rather than grinding.",
              exercises: [
                { exerciseKey: "kb-swing", sets: 4, reps: 10, restTime: 60 },
                { exerciseKey: "step-up", sets: 3, reps: 8, restTime: 60 },
                { exerciseKey: "side-plank", sets: 2, reps: 30, restTime: 45 },
              ],
            },
          },
        ],
      },
    ],
  },
  {
    key: "fat-loss-kickstart",
    title: "8-Week Fat Loss Kickstart",
    slug: "8-week-fat-loss-kickstart",
    price: 9900, // $99.00
    mediaKey: "fatLossKickstartCover",
    description: [
      "An 8-week metabolism-building programme that pairs full-body strength circuits with progressive conditioning — no endless treadmill sessions.",
      "Three to four short sessions a week, each finished in 45 minutes. Weeks 1-4 build the engine; weeks 5-8 turn up the intensity as your work capacity grows.",
      "Pair it with the free nutrition guides for steady, sustainable fat loss of 0.5-1% bodyweight per week.",
    ],
    phases: [
      {
        title: "Phase 1: Kickstart (Weeks 1-4)",
        description:
          "Learn the circuit patterns at moderate intensity. Focus on smooth transitions and honest reps — the calorie burn takes care of itself.",
        days: [
          {
            title: "Day 1: Full-Body Circuit A",
            dayNumber: 1,
            description:
              "Hinge, squat, push, core. Move briskly between exercises but never sacrifice rep quality for speed.",
            workout: {
              title: "Circuit A — Kickstart",
              description:
                "Three to four rounds as written. Rest only as long as listed — the clock, not the feel, sets the pace.",
              exercises: [
                { exerciseKey: "kb-swing", sets: 4, reps: 15, restTime: 45 },
                {
                  exerciseKey: "goblet-squat",
                  sets: 4,
                  reps: 12,
                  restTime: 45,
                },
                { exerciseKey: "push-up", sets: 4, reps: 10, restTime: 45 },
                {
                  exerciseKey: "mountain-climber",
                  sets: 3,
                  reps: 30,
                  restTime: 45,
                },
                { exerciseKey: "plank", sets: 3, reps: 40, restTime: 45 },
              ],
            },
          },
          {
            title: "Day 2: Active Recovery",
            dayNumber: 2,
            description:
              "Light movement only. A 20-30 minute walk plus this short flow keeps recovery high and habits intact.",
            workout: {
              title: "Recovery Flow — Reset",
              description:
                "Easy breathing-led mobility. If you're not sore, still do it — tomorrow's circuit depends on today's recovery.",
              exercises: [
                { exerciseKey: "cat-cow", sets: 2, reps: 10, restTime: 30 },
                { exerciseKey: "wgs", sets: 2, reps: 8, restTime: 30 },
                { exerciseKey: "dead-bug", sets: 2, reps: 10, restTime: 30 },
              ],
            },
          },
          {
            title: "Day 3: Full-Body Circuit B",
            dayNumber: 3,
            description:
              "Single-leg strength meets carry work. This session builds the muscle that keeps your metabolism ticking.",
            workout: {
              title: "Circuit B — Legs & Carry",
              description:
                "Unilateral focus. Keep the torso tall on lunges and own every step of the carries.",
              exercises: [
                { exerciseKey: "lunges", sets: 4, reps: 12, restTime: 45 },
                { exerciseKey: "step-up", sets: 3, reps: 10, restTime: 45 },
                {
                  exerciseKey: "farmer-carry",
                  sets: 3,
                  reps: 40,
                  restTime: 60,
                },
                { exerciseKey: "push-up", sets: 3, reps: 12, restTime: 45 },
                { exerciseKey: "side-plank", sets: 2, reps: 30, restTime: 45 },
              ],
            },
          },
          {
            title: "Day 4: Interval Finisher",
            dayNumber: 4,
            description:
              "Short and sharp. Twenty minutes of work that leaves you breathing hard but recoverable for next week.",
            workout: {
              title: "Conditioning — Intervals",
              description:
                "Work intervals at a pace you could hold for 10 minutes, not 30 seconds. Full rest between rounds.",
              exercises: [
                { exerciseKey: "kb-swing", sets: 5, reps: 12, restTime: 45 },
                { exerciseKey: "split-squat", sets: 3, reps: 10, restTime: 45 },
                {
                  exerciseKey: "mountain-climber",
                  sets: 4,
                  reps: 30,
                  restTime: 45,
                },
                {
                  exerciseKey: "glute-bridge",
                  sets: 3,
                  reps: 15,
                  restTime: 45,
                },
              ],
            },
          },
        ],
      },
      {
        title: "Phase 2: Accelerate (Weeks 5-8)",
        description:
          "Same structure, more density: extra rounds, less rest, and heavier loads on the strength moves. Week 8 finishes with a retest of your Day 1 circuit.",
        days: [
          {
            title: "Day 1: Full-Body Circuit A+",
            dayNumber: 1,
            description:
              "Phase 1's circuit with added rounds and load. Week 8: note your total time and how it compares to week 1.",
            workout: {
              title: "Circuit A — Accelerate",
              description:
                "Four to five rounds. Load the goblet squat 2.5-5kg heavier than Phase 1 provided form held.",
              exercises: [
                { exerciseKey: "kb-swing", sets: 5, reps: 15, restTime: 40 },
                {
                  exerciseKey: "goblet-squat",
                  sets: 5,
                  reps: 12,
                  restTime: 40,
                },
                { exerciseKey: "push-up", sets: 4, reps: 12, restTime: 40 },
                {
                  exerciseKey: "mountain-climber",
                  sets: 4,
                  reps: 30,
                  restTime: 40,
                },
                { exerciseKey: "plank", sets: 3, reps: 45, restTime: 40 },
              ],
            },
          },
          {
            title: "Day 2: Active Recovery",
            dayNumber: 2,
            description:
              "Protect the recovery window — intensity is rising and sleep matters more each week.",
            workout: {
              title: "Recovery Flow — Open Hips",
              description:
                "Hip-focused flow. Long, slow exhales; the goal is leaving the session looser, not tired.",
              exercises: [
                { exerciseKey: "wgs", sets: 2, reps: 8, restTime: 30 },
                { exerciseKey: "deep-squat", sets: 3, reps: 45, restTime: 45 },
                { exerciseKey: "t-spine", sets: 2, reps: 8, restTime: 30 },
              ],
            },
          },
          {
            title: "Day 3: Full-Body Circuit B+",
            dayNumber: 3,
            description:
              "Heavier carries, more step volume. Bracing quality decides how good this session feels.",
            workout: {
              title: "Circuit B — Accelerate",
              description:
                "Unilateral strength plus grip-heavy carries. Add load to the carry before adding steps.",
              exercises: [
                { exerciseKey: "lunges", sets: 4, reps: 12, restTime: 40 },
                { exerciseKey: "step-up", sets: 4, reps: 10, restTime: 40 },
                {
                  exerciseKey: "farmer-carry",
                  sets: 4,
                  reps: 45,
                  restTime: 60,
                },
                { exerciseKey: "push-up", sets: 4, reps: 12, restTime: 40 },
                { exerciseKey: "side-plank", sets: 3, reps: 30, restTime: 40 },
              ],
            },
          },
          {
            title: "Day 4: Interval Finisher+",
            dayNumber: 4,
            description:
              "The last session of each week, now with less rest. Keep the swing crisp — hips snap, arms hang.",
            workout: {
              title: "Conditioning — Intervals+",
              description:
                "Trim rest to 30-40s where listed. Quality over grind: stop a round if rep speed drops noticeably.",
              exercises: [
                { exerciseKey: "kb-swing", sets: 5, reps: 15, restTime: 40 },
                { exerciseKey: "split-squat", sets: 4, reps: 10, restTime: 40 },
                {
                  exerciseKey: "mountain-climber",
                  sets: 4,
                  reps: 40,
                  restTime: 40,
                },
                {
                  exerciseKey: "glute-bridge",
                  sets: 3,
                  reps: 15,
                  restTime: 40,
                },
              ],
            },
          },
        ],
      },
    ],
  },
  {
    key: "mobility-foundations",
    title: "Mobility & Recovery Foundations",
    slug: "mobility-recovery-foundations",
    price: 0, // free
    mediaKey: "mobilityFoundationsCover",
    description: [
      "A free, gentle 4-week programme for desk workers and anyone rebuilding the basics: hip mobility, thoracic rotation, and core control.",
      "Three short sessions a week, 15-20 minutes each, no equipment needed. Run it standalone or alongside any strength programme as dedicated recovery work.",
    ],
    phases: [
      {
        title: "Phase 1: Foundations",
        description:
          "Relearn the positions your body has been missing. Slow, controlled, and breath-led — never force a stretch.",
        days: [
          {
            title: "Day 1: Spine & Hips Flow",
            dayNumber: 1,
            description:
              "The cornerstone session. Do it first thing in the morning or after long sitting days.",
            workout: {
              title: "Flow — Spine & Hips",
              description:
                "Move with the breath: one movement per slow inhale-exhale cycle. Two calm rounds.",
              exercises: [
                { exerciseKey: "cat-cow", sets: 2, reps: 10, restTime: 30 },
                { exerciseKey: "wgs", sets: 2, reps: 8, restTime: 30 },
                { exerciseKey: "deep-squat", sets: 3, reps: 45, restTime: 45 },
              ],
            },
          },
          {
            title: "Day 2: Core & Control",
            dayNumber: 2,
            description:
              "Gentle anti-extension and anti-rotation work — the base every other programme builds on.",
            workout: {
              title: "Core Control Basics",
              description:
                "Quality over quantity: stop each set well before form breaks. These should feel almost too easy.",
              exercises: [
                { exerciseKey: "dead-bug", sets: 3, reps: 8, restTime: 30 },
                { exerciseKey: "bird-dog", sets: 3, reps: 8, restTime: 30 },
                {
                  exerciseKey: "glute-bridge",
                  sets: 3,
                  reps: 12,
                  restTime: 30,
                },
              ],
            },
          },
          {
            title: "Day 3: Upper Back & Shoulders",
            dayNumber: 3,
            description:
              "Rotation and shoulder-blade control for desk-tired upper backs.",
            workout: {
              title: "T-Spine Reset",
              description:
                "Side-lying rotations plus scapular work. Keep the knees stacked — that's where the rotation comes from.",
              exercises: [
                { exerciseKey: "t-spine", sets: 2, reps: 8, restTime: 30 },
                { exerciseKey: "face-pull", sets: 2, reps: 15, restTime: 30 },
                { exerciseKey: "push-up", sets: 2, reps: 8, restTime: 45 },
              ],
            },
          },
        ],
      },
      {
        title: "Phase 2: Integration",
        description:
          "The same movements, now flowing together with slightly more range and less rest. Finish the programme moving better than you started.",
        days: [
          {
            title: "Day 1: Full-Body Flow",
            dayNumber: 1,
            description:
              "Links Phase 1's patterns into one continuous sequence.",
            workout: {
              title: "Flow — Full Body",
              description:
                "Minimal rest, maximal control. Three smooth rounds; the transitions are the exercise.",
              exercises: [
                { exerciseKey: "wgs", sets: 3, reps: 8, restTime: 20 },
                { exerciseKey: "deep-squat", sets: 3, reps: 60, restTime: 45 },
                { exerciseKey: "bird-dog", sets: 3, reps: 10, restTime: 20 },
                { exerciseKey: "cat-cow", sets: 2, reps: 10, restTime: 20 },
              ],
            },
          },
          {
            title: "Day 2: Strength Support",
            dayNumber: 2,
            description:
              "Light strength work that cements the mobility gains — bridges, split squats, carries.",
            workout: {
              title: "Move Strong — Light Session",
              description:
                "Bodyweight-plus loads only. If you have a light kettlebell or dumbbell, use it; otherwise pure bodyweight works.",
              exercises: [
                { exerciseKey: "split-squat", sets: 3, reps: 8, restTime: 45 },
                {
                  exerciseKey: "glute-bridge",
                  sets: 3,
                  reps: 15,
                  restTime: 30,
                },
                {
                  exerciseKey: "farmer-carry",
                  sets: 3,
                  reps: 40,
                  restTime: 45,
                },
                { exerciseKey: "side-plank", sets: 2, reps: 25, restTime: 30 },
              ],
            },
          },
          {
            title: "Day 3: Reset & Review",
            dayNumber: 3,
            description:
              "Final flow of the programme. Note how today's deep squat hold compares to Day 1 of Phase 1.",
            workout: {
              title: "Flow — Reset & Review",
              description:
                "Everything you've learned in one gentle circuit. This is your benchmark for future training.",
              exercises: [
                { exerciseKey: "cat-cow", sets: 2, reps: 10, restTime: 20 },
                { exerciseKey: "t-spine", sets: 2, reps: 8, restTime: 20 },
                { exerciseKey: "deep-squat", sets: 3, reps: 60, restTime: 45 },
                { exerciseKey: "dead-bug", sets: 2, reps: 10, restTime: 20 },
              ],
            },
          },
        ],
      },
    ],
  },
  {
    key: "powerlifting-prep",
    title: "Advanced Powerlifting Prep",
    slug: "advanced-powerlifting-prep",
    price: 19900, // $199.00
    mediaKey: "powerliftingPrepCover",
    description: [
      "A 12-week meet-prep cycle for the squat, bench and deadlift: hypertrophy base → strength block → peaking with openers and attempts.",
      "Three sessions a week plus optional light accessory days. Assumes you can already squat, bench and deadlift with solid technique — this programme polishes and peaks, it doesn't teach.",
      "Includes attempt-selection guidance for meet day and a built-in taper so you step onto the platform fresh.",
    ],
    phases: [
      {
        title: "Phase 1: Hypertrophy Base (Weeks 1-4)",
        description:
          "Higher-rep 'volume' work on the big three. Boring, effective, and it buys the strength you'll express in Phase 3.",
        days: [
          {
            title: "Day 1: Squat Focus",
            dayNumber: 1,
            description:
              "Comp squat plus squat accessories. Belt optional this phase — save it for heavier weeks.",
            workout: {
              title: "Squat — Volume",
              description:
                "Work sets at RPE 7-8 (about 3 reps left in the tank). Accessories are there for tissue work, not maximum effort.",
              exercises: [
                { exerciseKey: "squat", sets: 4, reps: 8, restTime: 120 },
                { exerciseKey: "rdl", sets: 3, reps: 10, restTime: 90 },
                { exerciseKey: "split-squat", sets: 3, reps: 10, restTime: 75 },
                { exerciseKey: "hip-thrust", sets: 3, reps: 12, restTime: 75 },
              ],
            },
          },
          {
            title: "Day 2: Bench Focus",
            dayNumber: 2,
            description:
              "Comp bench plus upper back volume — the pull work that makes your bench press stronger.",
            workout: {
              title: "Bench — Volume",
              description:
                "Pause the first rep of every set on the chest. That's the standard you'll be judged on.",
              exercises: [
                { exerciseKey: "bench", sets: 4, reps: 8, restTime: 120 },
                { exerciseKey: "row", sets: 4, reps: 10, restTime: 90 },
                { exerciseKey: "ohp", sets: 3, reps: 10, restTime: 90 },
                { exerciseKey: "face-pull", sets: 3, reps: 15, restTime: 45 },
              ],
            },
          },
          {
            title: "Day 3: Deadlift Focus",
            dayNumber: 3,
            description:
              "Comp deadlift plus back thickness. Keep total hard sets controlled — this lift taxes recovery heavily.",
            workout: {
              title: "Deadlift — Volume",
              description:
                "Every rep starts from a dead stop. No touch-and-go this phase; you're rehearsing competition style.",
              exercises: [
                { exerciseKey: "deadlift", sets: 4, reps: 6, restTime: 150 },
                {
                  exerciseKey: "lat-pulldown",
                  sets: 4,
                  reps: 10,
                  restTime: 75,
                },
                {
                  exerciseKey: "farmer-carry",
                  sets: 3,
                  reps: 40,
                  restTime: 75,
                },
                {
                  exerciseKey: "pallof-press",
                  sets: 3,
                  reps: 12,
                  restTime: 45,
                },
              ],
            },
          },
        ],
      },
      {
        title: "Phase 2: Strength Block (Weeks 5-8)",
        description:
          "Reps drop, load climbs. The goal is bar speed at 80-87% — if the bar grinds, the weight is too heavy for this block.",
        days: [
          {
            title: "Day 1: Squat Focus",
            dayNumber: 1,
            description:
              "Heavy fives on the comp squat. Film your top set every week — technique drift shows up on video.",
            workout: {
              title: "Squat — Strength",
              description:
                "Belt on from the first warm-up set. Rest a full 3 minutes between working sets.",
              exercises: [
                { exerciseKey: "squat", sets: 5, reps: 5, restTime: 180 },
                { exerciseKey: "rdl", sets: 3, reps: 6, restTime: 120 },
                { exerciseKey: "split-squat", sets: 2, reps: 8, restTime: 75 },
              ],
            },
          },
          {
            title: "Day 2: Bench Focus",
            dayNumber: 2,
            description:
              "Heavy triples on comp bench with a pause. Overhead press drops back as support work.",
            workout: {
              title: "Bench — Strength",
              description:
                "Paused triples at 80-85%. If rep 3 is slower than rep 1, end the set there.",
              exercises: [
                { exerciseKey: "bench", sets: 4, reps: 3, restTime: 180 },
                { exerciseKey: "row", sets: 4, reps: 8, restTime: 90 },
                { exerciseKey: "ohp", sets: 3, reps: 8, restTime: 90 },
                { exerciseKey: "chin-up", sets: 3, reps: 6, restTime: 90 },
              ],
            },
          },
          {
            title: "Day 3: Deadlift Focus",
            dayNumber: 3,
            description:
              "Singles-and-doubles territory in the deadlift. Command-style setup: still, braced, then pull.",
            workout: {
              title: "Deadlift — Strength",
              description:
                "Weeks 5-6: 4×3. Weeks 7-8: work up to 5×2 at a heavier top weight. Reset the setup on every rep.",
              exercises: [
                { exerciseKey: "deadlift", sets: 4, reps: 3, restTime: 180 },
                { exerciseKey: "lat-pulldown", sets: 4, reps: 8, restTime: 75 },
                {
                  exerciseKey: "farmer-carry",
                  sets: 3,
                  reps: 45,
                  restTime: 75,
                },
              ],
            },
          },
        ],
      },
      {
        title: "Phase 3: Peak & Taper (Weeks 9-12)",
        description:
          "Weeks 9-10 build to openers, week 11 is attempt practice at meet-day commands, week 12 is a short taper into the platform.",
        days: [
          {
            title: "Day 1: Squat — Openers",
            dayNumber: 1,
            description:
              "Work to your planned opener (a weight you can triple confidently), then one back-off set.",
            workout: {
              title: "Squat — Peaking",
              description:
                "Opener ≈ 91-93% of your best triple. One clean single at opener, then 2 light back-off sets.",
              exercises: [
                { exerciseKey: "squat", sets: 4, reps: 2, restTime: 180 },
                { exerciseKey: "rdl", sets: 2, reps: 6, restTime: 120 },
                { exerciseKey: "hip-thrust", sets: 2, reps: 10, restTime: 75 },
              ],
            },
          },
          {
            title: "Day 2: Bench — Openers",
            dayNumber: 2,
            description:
              "Opener singles with a full competition pause. This is rehearsal, not a max-out day.",
            workout: {
              title: "Bench — Peaking",
              description:
                "Pause every rep and wait for an imaginary 'press' command. Accessories stay light.",
              exercises: [
                { exerciseKey: "bench", sets: 4, reps: 2, restTime: 180 },
                { exerciseKey: "row", sets: 3, reps: 8, restTime: 90 },
                { exerciseKey: "face-pull", sets: 3, reps: 15, restTime: 45 },
              ],
            },
          },
          {
            title: "Day 3: Deadlift — Openers",
            dayNumber: 3,
            description:
              "Final heavy session of the cycle. Everything after this week is freshen-up work.",
            workout: {
              title: "Deadlift — Peaking",
              description:
                "Opener single, one second-attempt-style single at +5-7.5%, done. Leave the gym feeling great.",
              exercises: [
                { exerciseKey: "deadlift", sets: 3, reps: 1, restTime: 240 },
                { exerciseKey: "lat-pulldown", sets: 3, reps: 8, restTime: 75 },
                {
                  exerciseKey: "farmer-carry",
                  sets: 2,
                  reps: 40,
                  restTime: 90,
                },
              ],
            },
          },
        ],
      },
    ],
  },
  {
    key: "home-starter",
    title: "4-Week Home Workout Starter",
    slug: "4-week-home-workout-starter",
    price: 3900, // $39.00
    mediaKey: "homeWorkoutStarterCover",
    description: [
      "A 4-week habit-builder that needs nothing more than your bodyweight and a patch of floor — perfect if you're starting (or restarting) from zero.",
      "Three 20-minute sessions a week. One light kettlebell or backpack makes it harder in Phase 2, but is never required.",
    ],
    phases: [
      {
        title: "Phase 1: Build the Habit",
        description:
          "The goal this phase isn't soreness — it's showing up. Every session leaves you feeling better than it found you.",
        days: [
          {
            title: "Day 1: Full Body Foundations",
            dayNumber: 1,
            description:
              "Squat, push, brace. The essential pattern session for total beginners.",
            workout: {
              title: "Full Body — Foundations",
              description:
                "Two to three rounds, smooth and controlled. Rest as needed between rounds — this is a ramp-up week.",
              exercises: [
                {
                  exerciseKey: "goblet-squat",
                  sets: 3,
                  reps: 10,
                  restTime: 45,
                },
                { exerciseKey: "push-up", sets: 3, reps: 8, restTime: 45 },
                {
                  exerciseKey: "glute-bridge",
                  sets: 3,
                  reps: 12,
                  restTime: 30,
                },
                { exerciseKey: "plank", sets: 2, reps: 30, restTime: 30 },
              ],
            },
          },
          {
            title: "Day 2: Legs & Core",
            dayNumber: 2,
            description:
              "Single-leg balance and core control — the two things beginners skip and veterans never do.",
            workout: {
              title: "Legs & Core — Basics",
              description:
                "Hold onto a wall for balance on the split squats if you need to. Balance improves fast.",
              exercises: [
                { exerciseKey: "split-squat", sets: 3, reps: 8, restTime: 45 },
                { exerciseKey: "step-up", sets: 3, reps: 10, restTime: 45 },
                { exerciseKey: "dead-bug", sets: 3, reps: 8, restTime: 30 },
                { exerciseKey: "side-plank", sets: 2, reps: 20, restTime: 30 },
              ],
            },
          },
          {
            title: "Day 3: Heart & Hinge",
            dayNumber: 3,
            description:
              "The swing or hip-hinge session that gets you breathing hard without any equipment.",
            workout: {
              title: "Conditioning — Heart & Hinge",
              description:
                "No kettlebell? Do hip hinges with a backpack instead. Keep the pace honest and the hips snappy.",
              exercises: [
                { exerciseKey: "kb-swing", sets: 3, reps: 12, restTime: 45 },
                {
                  exerciseKey: "mountain-climber",
                  sets: 3,
                  reps: 20,
                  restTime: 45,
                },
                {
                  exerciseKey: "glute-bridge",
                  sets: 3,
                  reps: 15,
                  restTime: 30,
                },
                { exerciseKey: "bird-dog", sets: 2, reps: 8, restTime: 30 },
              ],
            },
          },
        ],
      },
      {
        title: "Phase 2: Build the Strength",
        description:
          "Same patterns, more reps and slower lowering. Week 4 adds a simple retest so you can see the progress.",
        days: [
          {
            title: "Day 1: Full Body Progression",
            dayNumber: 1,
            description:
              "Three-second lowering on squats and push-ups. Week 4: compare push-up form to week 1.",
            workout: {
              title: "Full Body — Progression",
              description:
                "Add a rep or a round wherever the prescribed reps feel easy. Slow is the new heavy this phase.",
              exercises: [
                {
                  exerciseKey: "goblet-squat",
                  sets: 3,
                  reps: 12,
                  restTime: 45,
                },
                { exerciseKey: "push-up", sets: 4, reps: 10, restTime: 45 },
                {
                  exerciseKey: "glute-bridge",
                  sets: 3,
                  reps: 15,
                  restTime: 30,
                },
                { exerciseKey: "plank", sets: 3, reps: 40, restTime: 30 },
              ],
            },
          },
          {
            title: "Day 2: Legs & Core Progression",
            dayNumber: 2,
            description:
              "More single-leg volume. The wall is gone now if balance allows.",
            workout: {
              title: "Legs & Core — Progression",
              description:
                "Free-standing split squats if you can, otherwise keep light support. Breathe through the sets.",
              exercises: [
                { exerciseKey: "split-squat", sets: 4, reps: 8, restTime: 45 },
                { exerciseKey: "step-up", sets: 4, reps: 10, restTime: 45 },
                { exerciseKey: "dead-bug", sets: 3, reps: 10, restTime: 30 },
                { exerciseKey: "side-plank", sets: 2, reps: 30, restTime: 30 },
              ],
            },
          },
          {
            title: "Day 3: Heart & Hinge Progression",
            dayNumber: 3,
            description:
              "Your first heavier hinge week. If a kettlebell appeared, now it earns its place.",
            workout: {
              title: "Conditioning — Progression",
              description:
                "Five rounds of swings plus push volume. Finish with the flow work — you've earned the easy finish.",
              exercises: [
                { exerciseKey: "kb-swing", sets: 4, reps: 15, restTime: 45 },
                {
                  exerciseKey: "mountain-climber",
                  sets: 3,
                  reps: 30,
                  restTime: 45,
                },
                {
                  exerciseKey: "farmer-carry",
                  sets: 3,
                  reps: 40,
                  restTime: 45,
                },
                { exerciseKey: "cat-cow", sets: 2, reps: 10, restTime: 20 },
              ],
            },
          },
        ],
      },
    ],
  },
  {
    key: "beginner-basics",
    title: "Beginner Full Body Basics",
    slug: "beginner-full-body-basics",
    price: 5900, // $59.00
    mediaKey: "beginnerBasicsCover",
    description: [
      "A 6-week introduction to barbell training covering the five fundamental patterns: squat, hinge, push, pull and carry.",
      "Two coached sessions a week in a commercial gym, with clear video demos and load-selection rules so you always know exactly what weight to pick.",
    ],
    phases: [
      {
        title: "Phase 1: Learn the Patterns (Weeks 1-3)",
        description:
          "Empty bar and light dumbbells only. Technique is the whole programme this phase — loads stay honest.",
        days: [
          {
            title: "Day 1: Lower Body Basics",
            dayNumber: 1,
            description:
              "Squat and hinge patterns. Start with the empty bar for every lift until form is automatic.",
            workout: {
              title: "Lower Body — Learn",
              description:
                "Goblet squats before barbell squats, bridges before RDLs. The warm-up teaches the movement; the workout rehearses it.",
              exercises: [
                {
                  exerciseKey: "goblet-squat",
                  sets: 3,
                  reps: 10,
                  restTime: 60,
                },
                { exerciseKey: "squat", sets: 3, reps: 10, restTime: 90 },
                { exerciseKey: "rdl", sets: 3, reps: 10, restTime: 60 },
                {
                  exerciseKey: "glute-bridge",
                  sets: 2,
                  reps: 15,
                  restTime: 45,
                },
                { exerciseKey: "dead-bug", sets: 2, reps: 10, restTime: 30 },
              ],
            },
          },
          {
            title: "Day 2: Upper Body Basics",
            dayNumber: 2,
            description:
              "Push and pull patterns with machines and dumbbells before the barbell.",
            workout: {
              title: "Upper Body — Learn",
              description:
                "Push-ups and pulldowns build the base; light barbell work teaches the positions. Leave every set feeling strong.",
              exercises: [
                { exerciseKey: "push-up", sets: 3, reps: 8, restTime: 60 },
                {
                  exerciseKey: "lat-pulldown",
                  sets: 3,
                  reps: 12,
                  restTime: 60,
                },
                { exerciseKey: "bench", sets: 3, reps: 10, restTime: 90 },
                { exerciseKey: "row", sets: 3, reps: 10, restTime: 90 },
                { exerciseKey: "plank", sets: 2, reps: 30, restTime: 30 },
              ],
            },
          },
        ],
      },
      {
        title: "Phase 2: Load the Patterns (Weeks 4-6)",
        description:
          "Same lifts, sensible loads now added using the 2-for-2 rule: if you hit all reps on the last two sets, add 2.5kg.",
        days: [
          {
            title: "Day 1: Lower Body — Loading",
            dayNumber: 1,
            description:
              "Barbell squat and RDL with real weight. Film your top set once a week.",
            workout: {
              title: "Lower Body — Load",
              description:
                "Compounds first with a full ramp-up, then accessories. 2-for-2 load progression on the squat.",
              exercises: [
                { exerciseKey: "squat", sets: 4, reps: 8, restTime: 120 },
                { exerciseKey: "rdl", sets: 3, reps: 8, restTime: 90 },
                { exerciseKey: "split-squat", sets: 3, reps: 8, restTime: 60 },
                {
                  exerciseKey: "farmer-carry",
                  sets: 3,
                  reps: 40,
                  restTime: 60,
                },
                { exerciseKey: "bird-dog", sets: 2, reps: 10, restTime: 30 },
              ],
            },
          },
          {
            title: "Day 2: Upper Body — Loading",
            dayNumber: 2,
            description:
              "Bench and row with real weight, chin-ups or assisted versions for the vertical pull.",
            workout: {
              title: "Upper Body — Load",
              description:
                "Add load only when all sets hit every rep cleanly. Accessories stay smooth and controlled.",
              exercises: [
                { exerciseKey: "bench", sets: 4, reps: 8, restTime: 120 },
                { exerciseKey: "row", sets: 4, reps: 8, restTime: 90 },
                { exerciseKey: "ohp", sets: 3, reps: 10, restTime: 60 },
                { exerciseKey: "chin-up", sets: 3, reps: 6, restTime: 90 },
                { exerciseKey: "face-pull", sets: 2, reps: 15, restTime: 30 },
              ],
            },
          },
        ],
      },
    ],
  },
  {
    key: "postnatal-return",
    title: "Postnatal Return to Fitness",
    slug: "postnatal-return-to-fitness",
    price: 7900, // $79.00
    mediaKey: "postnatalReturnCover",
    description: [
      "A gentle 8-week rebuild designed with women's-health physio guidance: breath-first core restoration, then progressive full-body strength.",
      "Start any time after your 6-week GP check. Sessions are 20-25 minutes, designed for interrupted sleep and unpredictable days — short is the point.",
      "Includes pelvic-floor-aware progression rules so you always know when to hold back and when to push on.",
    ],
    phases: [
      {
        title: "Phase 1: Restore (Weeks 1-4)",
        description:
          "Breath, connection and control before load. Every session starts with breathing and finishes feeling calm, not crushed.",
        days: [
          {
            title: "Day 1: Core & Breath",
            dayNumber: 1,
            description:
              "The foundation session. Exhale on every effort — the breath does more work than the muscles here.",
            workout: {
              title: "Core Restore — Breath & Control",
              description:
                "Low-effort, high-awareness. Stop any exercise that causes doming or pressure down below and shorten the range instead.",
              exercises: [
                { exerciseKey: "dead-bug", sets: 3, reps: 8, restTime: 45 },
                { exerciseKey: "bird-dog", sets: 3, reps: 8, restTime: 45 },
                {
                  exerciseKey: "glute-bridge",
                  sets: 3,
                  reps: 10,
                  restTime: 45,
                },
                { exerciseKey: "cat-cow", sets: 2, reps: 10, restTime: 30 },
              ],
            },
          },
          {
            title: "Day 2: Gentle Full Body",
            dayNumber: 2,
            description:
              "Everyday-strength patterns: getting off the floor, carrying a car seat, standing up tall.",
            workout: {
              title: "Full Body — Gentle",
              description:
                "Light loads only. The carry and the squat matter more than their weights — form first, always.",
              exercises: [
                {
                  exerciseKey: "goblet-squat",
                  sets: 2,
                  reps: 10,
                  restTime: 60,
                },
                {
                  exerciseKey: "farmer-carry",
                  sets: 3,
                  reps: 40,
                  restTime: 60,
                },
                { exerciseKey: "push-up", sets: 2, reps: 8, restTime: 60 },
                { exerciseKey: "wgs", sets: 2, reps: 6, restTime: 30 },
              ],
            },
          },
        ],
      },
      {
        title: "Phase 2: Rebuild (Weeks 5-8)",
        description:
          "Gradual strength return: slightly heavier loads, side planks return, and impact stays off the menu until symptoms are consistently clear.",
        days: [
          {
            title: "Day 1: Strength Rebuild",
            dayNumber: 1,
            description:
              "The core work now carries light load. Keep exhaling on effort — that habit stays for life.",
            workout: {
              title: "Rebuild — Strength",
              description:
                "Progress loads only when symptoms (doming, leaking, heaviness) are completely absent at the current level.",
              exercises: [
                {
                  exerciseKey: "goblet-squat",
                  sets: 3,
                  reps: 10,
                  restTime: 60,
                },
                { exerciseKey: "hip-thrust", sets: 3, reps: 10, restTime: 60 },
                { exerciseKey: "split-squat", sets: 2, reps: 8, restTime: 45 },
                {
                  exerciseKey: "pallof-press",
                  sets: 3,
                  reps: 10,
                  restTime: 45,
                },
              ],
            },
          },
          {
            title: "Day 2: Full Body Confidence",
            dayNumber: 2,
            description:
              "Longer carries and more push volume — real-world strength for real life with a baby.",
            workout: {
              title: "Full Body — Confidence",
              description:
                "A longer session than Phase 1. Finish with the flow and note how much further the deep squat goes than in week 1.",
              exercises: [
                {
                  exerciseKey: "farmer-carry",
                  sets: 3,
                  reps: 45,
                  restTime: 60,
                },
                { exerciseKey: "push-up", sets: 3, reps: 10, restTime: 60 },
                {
                  exerciseKey: "glute-bridge",
                  sets: 3,
                  reps: 15,
                  restTime: 45,
                },
                { exerciseKey: "deep-squat", sets: 2, reps: 45, restTime: 45 },
                { exerciseKey: "side-plank", sets: 2, reps: 20, restTime: 30 },
              ],
            },
          },
        ],
      },
    ],
  },
  {
    key: "busy-professional",
    title: "Busy Professional 20-Minute Workouts",
    slug: "busy-professional-20-minute-workouts",
    price: 6900, // $69.00
    mediaKey: "busyProCover",
    description: [
      "Six weeks of 20-minute sessions built for hotel rooms, home offices and packed calendars — a kettlebell or dumbbell is the only equipment.",
      "Two full-body strength sessions and one conditioning session a week. Superset structure keeps you moving; the timer keeps you honest.",
    ],
    phases: [
      {
        title: "Phase 1: Efficiency (Weeks 1-3)",
        description:
          "Learn the superset flow: two moves back-to-back, minimal rest, done in 20 minutes. Warm-up is built into the first superset.",
        days: [
          {
            title: "Day 1: Strength Superset A",
            dayNumber: 1,
            description:
              "Hinge + push + core. The first superset doubles as your warm-up — start lighter than feels necessary.",
            workout: {
              title: "Strength A — 20 Minutes",
              description:
                "Do the pairs back-to-back (swing then push-up), rest after the pair. Three pairs, one core finisher.",
              exercises: [
                { exerciseKey: "kb-swing", sets: 3, reps: 12, restTime: 40 },
                { exerciseKey: "push-up", sets: 3, reps: 10, restTime: 40 },
                {
                  exerciseKey: "goblet-squat",
                  sets: 3,
                  reps: 10,
                  restTime: 40,
                },
                { exerciseKey: "plank", sets: 2, reps: 40, restTime: 30 },
              ],
            },
          },
          {
            title: "Day 2: Strength Superset B",
            dayNumber: 2,
            description:
              "Single-leg + pull + core. Balance work doubles as active rest between harder sets.",
            workout: {
              title: "Strength B — 20 Minutes",
              description:
                "Split squats and rows as a superset, then carries. Any heavy bag works as the weight.",
              exercises: [
                { exerciseKey: "split-squat", sets: 3, reps: 8, restTime: 40 },
                { exerciseKey: "row", sets: 3, reps: 10, restTime: 40 },
                {
                  exerciseKey: "farmer-carry",
                  sets: 3,
                  reps: 40,
                  restTime: 45,
                },
                { exerciseKey: "dead-bug", sets: 2, reps: 10, restTime: 30 },
              ],
            },
          },
          {
            title: "Day 3: 20-Minute Conditioning",
            dayNumber: 3,
            description:
              "The lunch-break burner. Breathing hard is the point — form standards still apply.",
            workout: {
              title: "Conditioning — 20 Minutes",
              description:
                "Rounds of swings, climbers and squats. Choose a kettlebell you could swing 20 times fresh.",
              exercises: [
                { exerciseKey: "kb-swing", sets: 4, reps: 15, restTime: 30 },
                {
                  exerciseKey: "mountain-climber",
                  sets: 4,
                  reps: 30,
                  restTime: 30,
                },
                {
                  exerciseKey: "goblet-squat",
                  sets: 3,
                  reps: 12,
                  restTime: 30,
                },
                { exerciseKey: "side-plank", sets: 2, reps: 30, restTime: 30 },
              ],
            },
          },
        ],
      },
      {
        title: "Phase 2: Progression (Weeks 4-6)",
        description:
          "Load goes up, rest stays the same. By week 6 your 20 minutes produce noticeably more work than week 1.",
        days: [
          {
            title: "Day 1: Strength Superset A+",
            dayNumber: 1,
            description:
              "Heavier swings, harder push-up variations. Same 20-minute window, more work inside it.",
            workout: {
              title: "Strength A+ — 20 Minutes",
              description:
                "Add load to the swing and squat before adding reps. Push-ups: feet elevated once 12 reps feel smooth.",
              exercises: [
                { exerciseKey: "kb-swing", sets: 4, reps: 12, restTime: 40 },
                { exerciseKey: "push-up", sets: 4, reps: 12, restTime: 40 },
                {
                  exerciseKey: "goblet-squat",
                  sets: 3,
                  reps: 12,
                  restTime: 40,
                },
                {
                  exerciseKey: "pallof-press",
                  sets: 2,
                  reps: 12,
                  restTime: 30,
                },
              ],
            },
          },
          {
            title: "Day 2: Strength Superset B+",
            dayNumber: 2,
            description:
              "Heavier carries and rows. Your grip will complain first — that's normal and it's training too.",
            workout: {
              title: "Strength B+ — 20 Minutes",
              description:
                "One-and-a-half times the Phase 1 carry distance with the same load, or same distance with more load.",
              exercises: [
                { exerciseKey: "split-squat", sets: 4, reps: 8, restTime: 40 },
                { exerciseKey: "row", sets: 4, reps: 10, restTime: 40 },
                {
                  exerciseKey: "farmer-carry",
                  sets: 3,
                  reps: 45,
                  restTime: 45,
                },
                { exerciseKey: "side-plank", sets: 2, reps: 30, restTime: 30 },
              ],
            },
          },
          {
            title: "Day 3: 20-Minute Conditioning+",
            dayNumber: 3,
            description:
              "Less rest, same exercises. This is the session that shows how far your engine has come.",
            workout: {
              title: "Conditioning+ — 20 Minutes",
              description:
                "Rest drops to 30 seconds or less. Cap it at whatever leaves you able to work tomorrow.",
              exercises: [
                { exerciseKey: "kb-swing", sets: 5, reps: 15, restTime: 25 },
                {
                  exerciseKey: "mountain-climber",
                  sets: 5,
                  reps: 40,
                  restTime: 25,
                },
                {
                  exerciseKey: "goblet-squat",
                  sets: 4,
                  reps: 12,
                  restTime: 25,
                },
                { exerciseKey: "plank", sets: 3, reps: 45, restTime: 25 },
              ],
            },
          },
        ],
      },
    ],
  },
];
