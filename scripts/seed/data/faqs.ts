export type FaqSeed = { question: string; answer: string; order: number };

export const faqsData: FaqSeed[] = [
  {
    question: "Do I need gym access to follow these programmes?",
    answer:
      "Most programmes use standard gym equipment, with home modifications noted where relevant.",
    order: 10,
  },
  {
    question: "How long do I have access to a programme after purchasing?",
    answer:
      "You have lifetime access to the programme and all its content through your member dashboard.",
    order: 20,
  },
  {
    question: "Can I ask questions while following a programme?",
    answer:
      "Yes — use the contact form and we'll respond by email, usually within 1-2 business days.",
    order: 30,
  },
  {
    question: "Are the programmes suitable for beginners?",
    answer:
      "Each programme notes the recommended experience level, with modification guidance included.",
    order: 40,
  },
  {
    question: "What payment methods are accepted?",
    answer:
      "All major debit and credit cards are accepted through our secure Stripe checkout.",
    order: 50,
  },
  {
    question: "Can I get a refund if a programme isn't right for me?",
    answer:
      "Reach out via the contact form within 14 days of purchase and we'll review refund requests.",
    order: 60,
  },
  {
    question: "Can I switch to a different programme after purchasing?",
    answer:
      "Contact us and we'll discuss the best option based on your goals and progress so far.",
    order: 70,
  },
  {
    question: "Do you offer nutrition coaching alongside training programmes?",
    answer:
      "We publish free nutrition guides, and personalised coaching can be discussed via the contact form.",
    order: 80,
  },
];
