import * as migration_20260827_175841_initial from "./20260827_175841_initial";

export const migrations = [
  {
    up: migration_20260827_175841_initial.up,
    down: migration_20260827_175841_initial.down,
    name: "20260827_175841_initial",
  },
];
