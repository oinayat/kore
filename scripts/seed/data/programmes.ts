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
  price: number;
  /** Asset filename (relative to scripts/seed/assets/) used as the programme cover. */
  image: string;
  phases: ProgrammePhaseSeed[];
};

export const programmesData: ProgrammeSeed[] = [
  {
    key: "strength-builder",
    title: "12-Week Strength Builder",
    slug: "12-week-strength-builder",
    price: 149,
    image: "strength.jpg",
    description: [
      "A comprehensive 12-week strength programme designed to build muscle and increase your major lifts.",
      "Includes full guidance, progressive overload structure, and built-in deload weeks.",
    ],
    phases: [
      {
        title: "Phase 1: Foundation (Weeks 1-4)",
        description:
          "Build a solid strength base with compound lifts and controlled progression.",
        days: [
          {
            title: "Day 1: Upper Body",
            dayNumber: 1,
            workout: {
              title: "Upper Body Strength A",
              description:
                "A compound-lift focused upper body session targeting chest, back, and shoulders.",
              exercises: [
                { exerciseKey: "bench", sets: 4, reps: 8, restTime: 90 },
                { exerciseKey: "row", sets: 4, reps: 8, restTime: 90 },
                { exerciseKey: "ohp", sets: 3, reps: 10, restTime: 60 },
              ],
            },
          },
          {
            title: "Day 2: Lower Body",
            dayNumber: 2,
            workout: {
              title: "Lower Body Strength A",
              description:
                "Squat and hinge focused session for building lower body strength.",
              exercises: [
                { exerciseKey: "squat", sets: 4, reps: 8, restTime: 90 },
                { exerciseKey: "rdl", sets: 3, reps: 10, restTime: 90 },
                { exerciseKey: "lunges", sets: 3, reps: 12, restTime: 60 },
              ],
            },
          },
          {
            title: "Day 3: Rest / Mobility",
            dayNumber: 3,
            workout: {
              title: "Mobility & Recovery Flow",
              description:
                "A gentle mobility session designed for active recovery days.",
              exercises: [
                { exerciseKey: "plank", sets: 3, reps: 30, restTime: 45 },
              ],
            },
          },
          {
            title: "Day 4: Full Body Conditioning",
            dayNumber: 4,
            workout: {
              title: "Full Body Conditioning",
              description:
                "A metabolic conditioning session combining strength and cardio elements.",
              exercises: [
                { exerciseKey: "kb-swing", sets: 4, reps: 15, restTime: 60 },
                { exerciseKey: "lunges", sets: 3, reps: 12, restTime: 60 },
                { exerciseKey: "plank", sets: 3, reps: 30, restTime: 45 },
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
    price: 99,
    image: "fatloss.jpg",
    description: [
      "A high-intensity 8-week programme combining strength training and metabolic conditioning.",
      "Perfect for anyone looking to build sustainable habits while seeing fast results.",
    ],
    phases: [
      {
        title: "Phase 1: Kickstart (Weeks 1-2)",
        description:
          "High-intensity circuits to jumpstart fat loss and build consistency.",
        days: [
          {
            title: "Day 1: Fat Loss Circuit",
            dayNumber: 1,
            workout: {
              title: "Fat Loss Circuit A",
              description:
                "High-intensity circuit training designed to maximise calorie burn.",
              exercises: [
                { exerciseKey: "kb-swing", sets: 4, reps: 15, restTime: 45 },
                { exerciseKey: "lunges", sets: 3, reps: 15, restTime: 45 },
                { exerciseKey: "plank", sets: 3, reps: 30, restTime: 45 },
              ],
            },
          },
          {
            title: "Day 2: Active Rest",
            dayNumber: 2,
            workout: {
              title: "Active Rest Day",
              description:
                "Light movement and stretching to support recovery between training days.",
              exercises: [
                { exerciseKey: "plank", sets: 3, reps: 30, restTime: 45 },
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
    price: 0,
    image: "mobility.jpg",
    description: [
      "A gentle, accessible programme focused on improving mobility, reducing injury risk, and supporting recovery.",
      "Ideal as a standalone programme or as a complement to strength training.",
    ],
    phases: [
      {
        title: "Phase 1: Foundations",
        description:
          "Gentle mobility and recovery work suitable for all fitness levels.",
        days: [
          {
            title: "Day 1: Mobility Flow",
            dayNumber: 1,
            workout: {
              title: "Mobility & Recovery Flow",
              description:
                "A gentle mobility session designed for active recovery days.",
              exercises: [
                { exerciseKey: "plank", sets: 3, reps: 30, restTime: 45 },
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
    price: 199,
    image: "powerlifting.jpg",
    description: [
      "A focused peaking programme for lifters preparing for a powerlifting meet or strength test.",
      "Emphasises the big three lifts with structured intensity progression.",
    ],
    phases: [
      {
        title: "Phase 1: Peaking",
        description:
          "Heavier loads, lower volume, focused on the competition lifts.",
        days: [
          {
            title: "Day 1: Upper Body",
            dayNumber: 1,
            workout: {
              title: "Upper Body Strength B",
              description:
                "A second upper body variation for programme progression.",
              exercises: [
                { exerciseKey: "bench", sets: 5, reps: 5, restTime: 120 },
                { exerciseKey: "row", sets: 4, reps: 8, restTime: 90 },
                { exerciseKey: "ohp", sets: 4, reps: 8, restTime: 90 },
              ],
            },
          },
          {
            title: "Day 2: Lower Body",
            dayNumber: 2,
            workout: {
              title: "Lower Body Strength B",
              description:
                "A second lower body variation emphasising posterior chain.",
              exercises: [
                { exerciseKey: "squat", sets: 5, reps: 5, restTime: 120 },
                { exerciseKey: "rdl", sets: 4, reps: 8, restTime: 90 },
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
    price: 39,
    image: "home-workout.jpg",
    description: [
      "A short introductory programme requiring minimal equipment — perfect for building a habit.",
    ],
    phases: [
      {
        title: "Phase 1: Starter",
        description:
          "Simple full-body sessions to build a consistent training habit.",
        days: [
          {
            title: "Day 1: Full Body",
            dayNumber: 1,
            workout: {
              title: "Full Body Conditioning",
              description:
                "A metabolic conditioning session combining strength and cardio elements.",
              exercises: [
                { exerciseKey: "kb-swing", sets: 3, reps: 12, restTime: 45 },
                { exerciseKey: "lunges", sets: 3, reps: 12, restTime: 45 },
                { exerciseKey: "plank", sets: 2, reps: 30, restTime: 45 },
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
    price: 59,
    image: "beginner.jpg",
    description: [
      "An entry-level programme covering the fundamental movement patterns with clear coaching cues.",
    ],
    phases: [
      {
        title: "Phase 1: Basics",
        description:
          "Learn the core lifts with manageable volume and plenty of guidance.",
        days: [
          {
            title: "Day 1: Lower Body",
            dayNumber: 1,
            workout: {
              title: "Lower Body Strength A",
              description:
                "Squat and hinge focused session for building lower body strength.",
              exercises: [
                { exerciseKey: "squat", sets: 3, reps: 10, restTime: 60 },
                { exerciseKey: "rdl", sets: 3, reps: 10, restTime: 60 },
                { exerciseKey: "lunges", sets: 3, reps: 10, restTime: 45 },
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
    price: 79,
    image: "postnatal.jpg",
    description: [
      "A gentle, progressive programme designed to safely rebuild strength and confidence postpartum.",
    ],
    phases: [
      {
        title: "Phase 1: Gentle Start",
        description:
          "Low-impact movement focused on core and pelvic floor recovery.",
        days: [
          {
            title: "Day 1: Mobility & Core",
            dayNumber: 1,
            workout: {
              title: "Mobility & Recovery Flow",
              description:
                "A gentle mobility session designed for active recovery days.",
              exercises: [
                { exerciseKey: "plank", sets: 2, reps: 20, restTime: 45 },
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
    price: 69,
    image: "busy-professional-workout.jpg",
    description: [
      "Short, efficient sessions designed to fit into a packed schedule without sacrificing results.",
    ],
    phases: [
      {
        title: "Phase 1: Quick Sessions",
        description:
          "Time-efficient full body sessions for consistent progress.",
        days: [
          {
            title: "Day 1: Quick Full Body",
            dayNumber: 1,
            workout: {
              title: "Full Body Conditioning",
              description:
                "A metabolic conditioning session combining strength and cardio elements.",
              exercises: [
                { exerciseKey: "kb-swing", sets: 4, reps: 15, restTime: 45 },
                { exerciseKey: "lunges", sets: 3, reps: 12, restTime: 45 },
                { exerciseKey: "plank", sets: 3, reps: 30, restTime: 45 },
              ],
            },
          },
        ],
      },
    ],
  },
];
