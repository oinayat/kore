export type ExerciseSeed = {
  key: string;
  name: string;
  description: string;
};

export const exercisesData: ExerciseSeed[] = [
  {
    key: "squat",
    name: "Barbell Back Squat",
    description: "Keep chest up and drive through the heels on the way up.",
  },
  {
    key: "rdl",
    name: "Romanian Deadlift",
    description:
      "Hinge at the hips, keep the bar close, feel the hamstring stretch.",
  },
  {
    key: "bench",
    name: "Bench Press",
    description:
      "Retract the shoulder blades and control the bar on the way down.",
  },
  {
    key: "row",
    name: "Bent-Over Row",
    description:
      "Pull to the lower ribcage, squeeze the shoulder blades together.",
  },
  {
    key: "ohp",
    name: "Overhead Press",
    description: "Brace the core, press straight up without arching the back.",
  },
  {
    key: "lunges",
    name: "Walking Lunges",
    description:
      "Take controlled strides, keep the front knee tracking over the toes.",
  },
  {
    key: "plank",
    name: "Plank",
    description:
      "Hold a straight line from shoulders to ankles, brace the core.",
  },
  {
    key: "kb-swing",
    name: "Kettlebell Swing",
    description: "Drive the hips forward explosively, let the arms float.",
  },
];
