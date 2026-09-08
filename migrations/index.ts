import * as migration_20260903_174043 from "./20260903_174043";
import * as migration_20260908_011602 from "./20260908_011602";

export const migrations = [
  {
    up: migration_20260903_174043.up,
    down: migration_20260903_174043.down,
    name: "20260903_174043",
  },
  {
    up: migration_20260908_011602.up,
    down: migration_20260908_011602.down,
    name: "20260908_011602",
  },
];
