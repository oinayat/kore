export type UserSeed = {
  name: string;
  email: string;
  role: "admin" | "coach" | "customer";
};

export const usersData: UserSeed[] = [
  { name: "Alex Admin", email: "admin@kore.demo", role: "admin" },
  { name: "Jordan Coach", email: "coach@kore.demo", role: "coach" },
  { name: "Sam Customer", email: "sam@kore.demo", role: "customer" },
  { name: "Riley Client", email: "riley@kore.demo", role: "customer" },
  { name: "Morgan Fields", email: "morgan@kore.demo", role: "customer" },
  { name: "Casey Nguyen", email: "casey@kore.demo", role: "customer" },
  { name: "Taylor Brooks", email: "taylor@kore.demo", role: "customer" },
  { name: "Jamie Ortiz", email: "jamie@kore.demo", role: "customer" },
];

export const SEED_PASSWORD = "Password123!";
