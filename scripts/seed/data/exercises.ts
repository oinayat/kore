export type ExerciseSeed = {
  key: string;
  name: string;
  sets: number;
  reps: number;
  restTime: number;
  description: string;
};

export const exercisesData: ExerciseSeed[] = [
  {
    key: "squat",
    name: "Barbell Back Squat",
    sets: 4,
    reps: 8,
    restTime: 90,
    description: "Keep chest up and drive through the heels on the way up.",
  },
  {
    key: "rdl",
    name: "Romanian Deadlift",
    sets: 4,
    reps: 10,
    restTime: 90,
    description:
      "Hinge at the hips, keep the bar close, feel the hamstring stretch.",
  },
  {
    key: "bench",
    name: "Bench Press",
    sets: 4,
    reps: 8,
    restTime: 90,
    description:
      "Retract the shoulder blades and control the bar on the way down.",
  },
  {
    key: "row",
    name: "Bent-Over Row",
    sets: 4,
    reps: 10,
    restTime: 75,
    description:
      "Pull to the lower ribcage, squeeze the shoulder blades together.",
  },
  {
    key: "ohp",
    name: "Overhead Press",
    sets: 3,
    reps: 10,
    restTime: 75,
    description: "Brace the core, press straight up without arching the back.",
  },
  {
    key: "lunges",
    name: "Walking Lunges",
    sets: 3,
    reps: 12,
    restTime: 60,
    description:
      "Take controlled strides, keep the front knee tracking over the toes.",
  },
  {
    key: "plank",
    name: "Plank",
    sets: 3,
    reps: 1,
    restTime: 45,
    description:
      "Hold a straight line from shoulders to ankles, brace the core.",
  },
  {
    key: "kb-swing",
    name: "Kettlebell Swing",
    sets: 4,
    reps: 15,
    restTime: 60,
    description: "Drive the hips forward explosively, let the arms float.",
  },
];
