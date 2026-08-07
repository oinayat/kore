import * as migration_20260807_104411 from "./20260807_104411";

export const migrations = [
  {
    up: migration_20260807_104411.up,
    down: migration_20260807_104411.down,
    name: "20260807_104411",
  },
];
