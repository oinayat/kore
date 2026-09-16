import type { SeedMediaKey } from "./media";

export type NutritionGuideSeed = {
  title: string;
  slug: string;
  summary: string;
  content: string[];
  /** Cached seed media slot used as the guide cover (see data/media.ts). */
  mediaKey: SeedMediaKey;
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
    mediaKey: "mealPrepGuideCover",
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
    mediaKey: "macrosGuideCover",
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
    mediaKey: "hydrationGuideCover",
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
    mediaKey: "preWorkoutGuideCover",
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
    mediaKey: "recoveryMealsGuideCover",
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
    mediaKey: "mealTimingGuideCover",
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
    mediaKey: "balancedPlateGuideCover",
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
    mediaKey: "fatLossSnacksGuideCover",
    featured: false,
  },
];
