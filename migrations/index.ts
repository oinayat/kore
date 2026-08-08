import * as migration_20260807_104411 from "./20260807_104411";
import * as migration_20260808_015949_add_site_globals from "./20260808_015949_add_site_globals";

export const migrations = [
  {
    up: migration_20260807_104411.up,
    down: migration_20260807_104411.down,
    name: "20260807_104411",
  },
  {
    up: migration_20260808_015949_add_site_globals.up,
    down: migration_20260808_015949_add_site_globals.down,
    name: "20260808_015949_add_site_globals",
  },
];
