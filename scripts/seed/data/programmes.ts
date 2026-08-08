export type ProgrammeDaySeed = {
  title: string;
  dayNumber: number;
  workoutKeys: string[];
};

export type ProgrammePhaseSeed = {
  title: string;
  description: string;
  order: number;
  days: ProgrammeDaySeed[];
};

export type ProgrammeSeed = {
  key: string;
  title: string;
  slug: string;
  description: string[];
  price: number;
  coverColor: string;
  phases: ProgrammePhaseSeed[];
};

export const programmesData: ProgrammeSeed[] = [
  {
    key: "strength-builder",
    title: "12-Week Strength Builder",
    slug: "12-week-strength-builder",
    price: 149,
    coverColor: "#b45309",
    description: [
      "A comprehensive 12-week strength programme designed to build muscle and increase your major lifts.",
      "Includes full guidance, progressive overload structure, and built-in deload weeks.",
    ],
    phases: [
      {
        title: "Phase 1: Foundation (Weeks 1-4)",
        description:
          "Build a solid strength base with compound lifts and controlled progression.",
        order: 1,
        days: [
          {
            title: "Day 1: Upper Body",
            dayNumber: 1,
            workoutKeys: ["upper-a"],
          },
          {
            title: "Day 2: Lower Body",
            dayNumber: 2,
            workoutKeys: ["lower-a"],
          },
          {
            title: "Day 3: Rest / Mobility",
            dayNumber: 3,
            workoutKeys: ["mobility-flow"],
          },
          {
            title: "Day 4: Full Body Conditioning",
            dayNumber: 4,
            workoutKeys: ["full-body-conditioning"],
          },
        ],
      },
    ],
  },
  {
    key: "fat-loss-kickstart",
    title: "8-Week Fat Loss Kickstart",
    slug: "8-week-fat-loss-kickstart",
    price: 99,
    coverColor: "#a16207",
    description: [
      "A high-intensity 8-week programme combining strength training and metabolic conditioning.",
      "Perfect for anyone looking to build sustainable habits while seeing fast results.",
    ],
    phases: [
      {
        title: "Phase 1: Kickstart (Weeks 1-2)",
        description:
          "High-intensity circuits to jumpstart fat loss and build consistency.",
        order: 1,
        days: [
          {
            title: "Day 1: Fat Loss Circuit",
            dayNumber: 1,
            workoutKeys: ["fat-loss-circuit"],
          },
          {
            title: "Day 2: Active Rest",
            dayNumber: 2,
            workoutKeys: ["active-rest"],
          },
        ],
      },
    ],
  },
  {
    key: "mobility-foundations",
    title: "Mobility & Recovery Foundations",
    slug: "mobility-recovery-foundations",
    price: 0,
    coverColor: "#0f766e",
    description: [
      "A gentle, accessible programme focused on improving mobility, reducing injury risk, and supporting recovery.",
      "Ideal as a standalone programme or as a complement to strength training.",
    ],
    phases: [
      {
        title: "Phase 1: Foundations",
        description:
          "Gentle mobility and recovery work suitable for all fitness levels.",
        order: 1,
        days: [
          {
            title: "Day 1: Mobility Flow",
            dayNumber: 1,
            workoutKeys: ["mobility-flow"],
          },
        ],
      },
    ],
  },
  {
    key: "powerlifting-prep",
    title: "Advanced Powerlifting Prep",
    slug: "advanced-powerlifting-prep",
    price: 199,
    coverColor: "#1e3a8a",
    description: [
      "A focused peaking programme for lifters preparing for a powerlifting meet or strength test.",
      "Emphasises the big three lifts with structured intensity progression.",
    ],
    phases: [
      {
        title: "Phase 1: Peaking",
        description:
          "Heavier loads, lower volume, focused on the competition lifts.",
        order: 1,
        days: [
          {
            title: "Day 1: Upper Body",
            dayNumber: 1,
            workoutKeys: ["upper-b"],
          },
          {
            title: "Day 2: Lower Body",
            dayNumber: 2,
            workoutKeys: ["lower-b"],
          },
        ],
      },
    ],
  },
  {
    key: "home-starter",
    title: "4-Week Home Workout Starter",
    slug: "4-week-home-workout-starter",
    price: 39,
    coverColor: "#4d7c0f",
    description: [
      "A short introductory programme requiring minimal equipment — perfect for building a habit.",
    ],
    phases: [
      {
        title: "Phase 1: Starter",
        description:
          "Simple full-body sessions to build a consistent training habit.",
        order: 1,
        days: [
          {
            title: "Day 1: Full Body",
            dayNumber: 1,
            workoutKeys: ["full-body-conditioning"],
          },
        ],
      },
    ],
  },
  {
    key: "beginner-basics",
    title: "Beginner Full Body Basics",
    slug: "beginner-full-body-basics",
    price: 59,
    coverColor: "#a21caf",
    description: [
      "An entry-level programme covering the fundamental movement patterns with clear coaching cues.",
    ],
    phases: [
      {
        title: "Phase 1: Basics",
        description:
          "Learn the core lifts with manageable volume and plenty of guidance.",
        order: 1,
        days: [
          {
            title: "Day 1: Lower Body",
            dayNumber: 1,
            workoutKeys: ["lower-a"],
          },
        ],
      },
    ],
  },
  {
    key: "postnatal-return",
    title: "Postnatal Return to Fitness",
    slug: "postnatal-return-to-fitness",
    price: 79,
    coverColor: "#be185d",
    description: [
      "A gentle, progressive programme designed to safely rebuild strength and confidence postpartum.",
    ],
    phases: [
      {
        title: "Phase 1: Gentle Start",
        description:
          "Low-impact movement focused on core and pelvic floor recovery.",
        order: 1,
        days: [
          {
            title: "Day 1: Mobility & Core",
            dayNumber: 1,
            workoutKeys: ["mobility-flow"],
          },
        ],
      },
    ],
  },
  {
    key: "busy-professional",
    title: "Busy Professional 20-Minute Workouts",
    slug: "busy-professional-20-minute-workouts",
    price: 69,
    coverColor: "#0e7490",
    description: [
      "Short, efficient sessions designed to fit into a packed schedule without sacrificing results.",
    ],
    phases: [
      {
        title: "Phase 1: Quick Sessions",
        description:
          "Time-efficient full body sessions for consistent progress.",
        order: 1,
        days: [
          {
            title: "Day 1: Quick Full Body",
            dayNumber: 1,
            workoutKeys: ["full-body-conditioning"],
          },
        ],
      },
    ],
  },
];
