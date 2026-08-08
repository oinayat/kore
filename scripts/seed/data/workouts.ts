export type WorkoutSeed = {
  key: string;
  title: string;
  description: string;
  duration: number;
  videoUrl?: string;
  exerciseKeys: string[];
};

export const workoutsData: WorkoutSeed[] = [
  {
    key: "upper-a",
    title: "Upper Body Strength A",
    description:
      "A compound-lift focused upper body session targeting chest, back, and shoulders.",
    duration: 50,
    videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    exerciseKeys: ["bench", "row", "ohp"],
  },
  {
    key: "lower-a",
    title: "Lower Body Strength A",
    description:
      "Squat and hinge focused session for building lower body strength.",
    duration: 55,
    videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    exerciseKeys: ["squat", "rdl", "lunges"],
  },
  {
    key: "full-body-conditioning",
    title: "Full Body Conditioning",
    description:
      "A metabolic conditioning session combining strength and cardio elements.",
    duration: 35,
    exerciseKeys: ["kb-swing", "lunges", "plank"],
  },
  {
    key: "mobility-flow",
    title: "Mobility & Recovery Flow",
    description: "A gentle mobility session designed for active recovery days.",
    duration: 25,
    exerciseKeys: ["plank"],
  },
  {
    key: "fat-loss-circuit",
    title: "Fat Loss Circuit A",
    description:
      "High-intensity circuit training designed to maximise calorie burn.",
    duration: 40,
    exerciseKeys: ["kb-swing", "lunges", "plank"],
  },
  {
    key: "upper-b",
    title: "Upper Body Strength B",
    description: "A second upper body variation for programme progression.",
    duration: 50,
    exerciseKeys: ["bench", "row", "ohp"],
  },
  {
    key: "lower-b",
    title: "Lower Body Strength B",
    description: "A second lower body variation emphasising posterior chain.",
    duration: 45,
    exerciseKeys: ["squat", "rdl"],
  },
  {
    key: "active-rest",
    title: "Active Rest Day",
    description:
      "Light movement and stretching to support recovery between training days.",
    duration: 20,
    exerciseKeys: ["plank"],
  },
];
