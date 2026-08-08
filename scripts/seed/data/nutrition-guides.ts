export type NutritionGuideSeed = {
  title: string;
  slug: string;
  summary: string;
  content: string[];
  color: string;
  featured: boolean;
};

export const nutritionGuidesData: NutritionGuideSeed[] = [
  {
    title: "High-Protein Meal Prep Made Simple",
    slug: "high-protein-meal-prep",
    summary:
      "A practical guide to prepping a week of high-protein meals in under two hours.",
    content: [
      "Meal prep doesn't have to be complicated. A few staple proteins and batch-cooked carbs set you up for a full week.",
      "Start with 2-3 protein sources, 2 carb sources, and plenty of vegetables.",
    ],
    color: "#166534",
    featured: true,
  },
  {
    title: "Understanding Macros: A Beginner's Guide",
    slug: "understanding-macros",
    summary:
      "What protein, carbs, and fats actually do — and how to balance them for your goals.",
    content: [
      "Protein supports muscle repair, carbohydrates fuel training, and fats support hormone health.",
      "Focus on consistent protein intake and adjust carbs based on activity level.",
    ],
    color: "#b91c1c",
    featured: true,
  },
  {
    title: "Hydration for Performance",
    slug: "hydration-for-performance",
    summary:
      "Why hydration matters more than most people think, and simple habits to stay on top of it.",
    content: [
      "Even mild dehydration can reduce strength and endurance performance measurably.",
      "Drink a glass of water first thing in the morning and one before each meal.",
    ],
    color: "#0369a1",
    featured: false,
  },
  {
    title: "Pre-Workout Nutrition Basics",
    slug: "pre-workout-nutrition-basics",
    summary:
      "What to eat before training to maximise energy without feeling weighed down.",
    content: [
      "A balanced pre-workout meal 1-2 hours before training combines carbs and a moderate amount of protein.",
      "Avoid heavy fats and fibre too close to training to prevent discomfort.",
    ],
    color: "#ca8a04",
    featured: false,
  },
  {
    title: "Post-Workout Recovery Meals",
    slug: "post-workout-recovery-meals",
    summary:
      "The recovery window matters less than total daily intake — here's what actually helps.",
    content: [
      "Protein and carbs post-workout support glycogen replenishment and muscle repair.",
      "Consistency across the day matters more than hitting a narrow post-workout window.",
    ],
    color: "#7c3aed",
    featured: false,
  },
  {
    title: "Meal Timing for Busy Schedules",
    slug: "meal-timing-for-busy-schedules",
    summary:
      "Practical strategies for eating well when your schedule is unpredictable.",
    content: [
      "Meal timing matters less than total daily nutrition — prioritise getting enough protein across the day.",
      "Keep portable, high-protein snacks on hand for unpredictable days.",
    ],
    color: "#be123c",
    featured: false,
  },
  {
    title: "Building a Balanced Plate",
    slug: "building-a-balanced-plate",
    summary:
      "A simple visual framework for building nutritious meals without tracking every gram.",
    content: [
      "Fill half your plate with vegetables, a quarter with protein, and a quarter with carbohydrates.",
      "Add a small amount of healthy fat and adjust portions based on your goals.",
    ],
    color: "#059669",
    featured: true,
  },
  {
    title: "Snack Ideas for Fat Loss",
    slug: "snack-ideas-for-fat-loss",
    summary:
      "Satisfying, high-protein snacks that support fat loss goals without constant hunger.",
    content: [
      "Pairing protein with fibre helps snacks feel more satisfying and supports appetite control.",
      "Greek yoghurt, cottage cheese, and boiled eggs are simple, versatile options.",
    ],
    color: "#d97706",
    featured: false,
  },
];
