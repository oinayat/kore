export type EnquirySeed = {
  name: string;
  email: string;
  phone?: string;
  message: string;
  programmeKey?: string;
  status: "new" | "contacted" | "closed";
};

export const enquiriesData: EnquirySeed[] = [
  {
    name: "Emma Wilson",
    email: "emma.wilson@example.com",
    phone: "+44 7700 900123",
    message:
      "Interested in the Strength Builder programme — is it suitable returning after a year off?",
    programmeKey: "strength-builder",
    status: "new",
  },
  {
    name: "Tom Baker",
    email: "tom.baker@example.com",
    message:
      "Do you offer any one-to-one coaching alongside the online programmes?",
    status: "contacted",
  },
  {
    name: "Lucy Chen",
    email: "lucy.chen@example.com",
    phone: "+44 7700 900456",
    message:
      "Loved the Fat Loss Kickstart programme — is there a follow-on you'd recommend?",
    programmeKey: "fat-loss-kickstart",
    status: "closed",
  },
  {
    name: "Ryan Ahmed",
    email: "ryan.ahmed@example.com",
    message:
      "Curious about the Powerlifting Prep programme timeline before a meet in 10 weeks.",
    programmeKey: "advanced-powerlifting-prep",
    status: "new",
  },
  {
    name: "Olivia Turner",
    email: "olivia.turner@example.com",
    phone: "+44 7700 900789",
    message:
      "Is the Postnatal Return programme safe to start at 6 weeks postpartum?",
    programmeKey: "postnatal-return",
    status: "new",
  },
  {
    name: "Ben Foster",
    email: "ben.foster@example.com",
    message:
      "Just wanted to say the free Mobility programme has been brilliant for my bad back.",
    programmeKey: "mobility-foundations",
    status: "closed",
  },
  {
    name: "Grace Kim",
    email: "grace.kim@example.com",
    message:
      "Do you have any programmes shorter than 4 weeks for a quick trial?",
    status: "contacted",
  },
  {
    name: "Noah Patel",
    email: "noah.patel@example.com",
    phone: "+44 7700 900321",
    message:
      "Interested in the Busy Professional programme — how much equipment is really needed?",
    programmeKey: "busy-professional",
    status: "new",
  },
];
