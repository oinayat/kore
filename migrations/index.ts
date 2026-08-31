import * as migration_20260831_190508 from "./20260831_190508";

export const migrations = [
  {
    up: migration_20260831_190508.up,
    down: migration_20260831_190508.down,
    name: "20260831_190508",
  },
];
