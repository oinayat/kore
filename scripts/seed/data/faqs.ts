export type FaqSeed = { question: string; answer: string; order: number };

export const faqsData: FaqSeed[] = [
  {
    question: "Do I need gym access to follow these programmes?",
    answer:
      "It depends on the programme. The Strength Builder, Powerlifting Prep and Beginner Basics assume a basic commercial gym (barbell, rack, bench, dumbbells). The Home Workout Starter and Busy Professional programmes need no gym at all — a kettlebell or a loaded backpack covers everything. The free Mobility Foundations programme needs no equipment whatsoever. Every programme page lists its exact equipment needs before you buy.",
    order: 10,
  },
  {
    question: "How long do I have access to a programme after purchasing?",
    answer:
      "Forever — it's a one-time purchase, not a subscription. You get lifetime access to the programme, every workout video, and any future updates we make to that programme. Your progress tracking stays in your member dashboard, so you can pause and resume on your own schedule.",
    order: 20,
  },
  {
    question: "Can I ask questions while following a programme?",
    answer:
      "Yes. Every purchase includes email support from the coaching team — use the contact form or reply to any programme email and we'll respond within 1-2 business days. Form-check videos of your lifts are welcome and genuinely the fastest way to get useful feedback.",
    order: 30,
  },
  {
    question: "Are the programmes suitable for beginners?",
    answer:
      "Most of them, and each one tells you its recommended level. Beginner Full Body Basics assumes zero experience and starts with an empty barbell; Home Workout Starter is designed for complete beginners at home. Strength Builder and Powerlifting Prep assume you can already perform the main lifts with solid technique. If you're unsure which fits, send us a message — we'd rather steer you right than sell you the wrong programme.",
    order: 40,
  },
  {
    question: "What payment methods are accepted?",
    answer:
      "All major debit and credit cards, plus Apple Pay and Google Pay, processed securely through Stripe checkout. We never see or store your card details — Stripe handles the payment end to end and your entitlement unlocks automatically the moment the payment completes.",
    order: 50,
  },
  {
    question: "Can I get a refund if a programme isn't right for me?",
    answer:
      "Yes — a 14-day, no-quibble refund window on every paid programme. Message us through the contact form within 14 days of purchase and we'll process the refund to your original payment method. We ask only that you tell us why, so we can keep improving the programmes.",
    order: 60,
  },
  {
    question: "Can I switch to a different programme after purchasing?",
    answer:
      "Within the first 14 days, treat it as a free exchange — message us and we'll transfer you to a better-fitting programme. After that, contact us anyway: we review switches case by case and will usually find a fair option, especially if an injury, schedule change, or travel is the reason.",
    order: 70,
  },
  {
    question: "Do the programmes include video guidance?",
    answer:
      "Every workout session has a full follow-along video, and the programme overview video walks you through the whole structure before you start. Videos stream securely through your member dashboard — no downloads to misplace, and nothing you need to watch outside the platform.",
    order: 80,
  },
  {
    question: "Do you offer nutrition coaching alongside training programmes?",
    answer:
      "We publish free, practical nutrition guides on the site — covering protein targets, meal timing and hydration — and every programme references the guide most relevant to its goal. Fully personalised nutrition coaching isn't part of the programmes yet; if that's what you're after, message us and we'll discuss options.",
    order: 90,
  },
  {
    question: "How many days per week do the programmes train?",
    answer:
      "Between two and four, depending on the programme: Powerlifting Prep is three focused days, Strength Builder is four, Fat Loss Kickstart is three to four short circuits, and the Home and Busy Professional programmes are three 20-minute sessions. Every programme also builds in rest and mobility days — recovery is programmed, not left to chance.",
    order: 100,
  },
];
