export type TestimonialSeed = {
  name: string;
  role: string;
  content: string;
  /**
   * Full randomuser.me portrait URL rendered as the card image by the
   * testimonials grid. No media is uploaded for testimonials.
   */
  image: string;
  featured: boolean;
};

/**
 * Testimonial avatars — from randomuser.me
 *
 * Browse: https://randomuser.me/api/portraits/
 *   women: https://randomuser.me/api/portraits/women/{0-99}.jpg
 *   men:   https://randomuser.me/api/portraits/men/{0-99}.jpg
 *
 * Pick IDs that look diverse. These are throwaway seed data,
 * not real people. Do NOT use randomuser.me for any non-testimonial image.
 * Set each entry's `image` to the full portrait URL you picked.
 */
export const testimonialsData: TestimonialSeed[] = [
  {
    name: "Sarah M.",
    role: "Strength Builder graduate",
    content:
      "I never thought I'd enjoy strength training this much. Hit a 20kg squat PR by week 10.",
    image: "https://randomuser.me/api/portraits/women/44.jpg",
    featured: true,
  },
  {
    name: "David R.",
    role: "Fat Loss Kickstart graduate",
    content:
      "Lost 8kg in 8 weeks and actually kept it off. The coaching support made all the difference.",
    image: "https://randomuser.me/api/portraits/men/32.jpg",
    featured: true,
  },
  {
    name: "Priya K.",
    role: "Mobility Foundations graduate",
    content:
      "This programme gave me the confidence to move again without fear after an old injury.",
    image: "https://randomuser.me/api/portraits/women/68.jpg",
    featured: true,
  },
  {
    name: "Marcus T.",
    role: "Strength Builder graduate",
    content:
      "Best investment I've made in my own health. Clear instructions and genuinely motivating.",
    image: "https://randomuser.me/api/portraits/men/75.jpg",
    featured: false,
  },
  {
    name: "Elena G.",
    role: "Beginner Basics graduate",
    content:
      "As a complete beginner I was nervous, but every session was clearly explained.",
    image: "https://randomuser.me/api/portraits/women/12.jpg",
    featured: false,
  },
  {
    name: "James O.",
    role: "Powerlifting Prep client",
    content:
      "Hit two new competition PRs after following the peaking phase exactly as programmed.",
    image: "https://randomuser.me/api/portraits/men/22.jpg",
    featured: true,
  },
  {
    name: "Fatima A.",
    role: "Postnatal Return client",
    content:
      "Finally a programme that respected where my body was at. Gentle, effective, and encouraging.",
    image: "https://randomuser.me/api/portraits/women/90.jpg",
    featured: false,
  },
  {
    name: "Chris B.",
    role: "Busy Professional client",
    content:
      "20 minutes was all I had most days and it was genuinely enough to see real progress.",
    image: "https://randomuser.me/api/portraits/men/11.jpg",
    featured: false,
  },
];
