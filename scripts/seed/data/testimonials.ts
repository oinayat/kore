export type TestimonialSeed = {
  name: string;
  role: string;
  content: string;
  color: string;
  featured: boolean;
};

export const testimonialsData: TestimonialSeed[] = [
  {
    name: "Sarah M.",
    role: "Strength Builder graduate",
    content:
      "I never thought I'd enjoy strength training this much. Hit a 20kg squat PR by week 10.",
    color: "var(--color-volt)",
    featured: true,
  },
  {
    name: "David R.",
    role: "Fat Loss Kickstart graduate",
    content:
      "Lost 8kg in 8 weeks and actually kept it off. The coaching support made all the difference.",
    color: "var(--color-accent)",
    featured: true,
  },
  {
    name: "Priya K.",
    role: "Mobility Foundations graduate",
    content:
      "This programme gave me the confidence to move again without fear after an old injury.",
    color: "var(--color-volt-dim)",
    featured: true,
  },
  {
    name: "Marcus T.",
    role: "Strength Builder graduate",
    content:
      "Best investment I've made in my own health. Clear instructions and genuinely motivating.",
    color: "var(--color-primary)",
    featured: false,
  },
  {
    name: "Elena G.",
    role: "Beginner Basics graduate",
    content:
      "As a complete beginner I was nervous, but every session was clearly explained.",
    color: "var(--color-secondary)",
    featured: false,
  },
  {
    name: "James O.",
    role: "Powerlifting Prep client",
    content:
      "Hit two new competition PRs after following the peaking phase exactly as programmed.",
    color: "var(--color-volt-bright)",
    featured: true,
  },
  {
    name: "Fatima A.",
    role: "Postnatal Return client",
    content:
      "Finally a programme that respected where my body was at. Gentle, effective, and encouraging.",
    color: "var(--color-muted)",
    featured: false,
  },
  {
    name: "Chris B.",
    role: "Busy Professional client",
    content:
      "20 minutes was all I had most days and it was genuinely enough to see real progress.",
    color: "var(--color-card)",
    featured: false,
  },
];
