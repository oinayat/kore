export type UserSeed = {
  name: string;
  email: string;
  role: "admin" | "coach" | "customer";
};

export const usersData: UserSeed[] = [
  { name: "Alex Admin", email: "admin@moveover.demo", role: "admin" },
  { name: "Jordan Coach", email: "coach@moveover.demo", role: "coach" },
  { name: "Sam Customer", email: "sam@moveover.demo", role: "customer" },
  { name: "Riley Client", email: "riley@moveover.demo", role: "customer" },
  { name: "Morgan Fields", email: "morgan@moveover.demo", role: "customer" },
  { name: "Casey Nguyen", email: "casey@moveover.demo", role: "customer" },
  { name: "Taylor Brooks", email: "taylor@moveover.demo", role: "customer" },
  { name: "Jamie Ortiz", email: "jamie@moveover.demo", role: "customer" },
];

export const SEED_PASSWORD = "Password123!";
