import * as migration_20260807_104411 from "./20260807_104411";
import * as migration_20260808_015949_add_site_globals from "./20260808_015949_add_site_globals";
import * as migration_20260808_022811_add_page_blocks from "./20260808_022811_add_page_blocks";
import * as migration_20260808_035913 from "./20260808_035913";
import * as migration_20260808_085406 from "./20260808_085406";
import * as migration_20260808_093232 from "./20260808_093232";
import * as migration_20260811_160320 from "./20260811_160320";
import * as migration_20260811_164749 from "./20260811_164749";
import * as migration_20260815_222605 from "./20260815_222605";
import * as migration_20260815_231019 from "./20260815_231019";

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
  {
    up: migration_20260808_022811_add_page_blocks.up,
    down: migration_20260808_022811_add_page_blocks.down,
    name: "20260808_022811_add_page_blocks",
  },
  {
    up: migration_20260808_035913.up,
    down: migration_20260808_035913.down,
    name: "20260808_035913",
  },
  {
    up: migration_20260808_085406.up,
    down: migration_20260808_085406.down,
    name: "20260808_085406",
  },
  {
    up: migration_20260808_093232.up,
    down: migration_20260808_093232.down,
    name: "20260808_093232",
  },
  {
    up: migration_20260811_160320.up,
    down: migration_20260811_160320.down,
    name: "20260811_160320",
  },
  {
    up: migration_20260811_164749.up,
    down: migration_20260811_164749.down,
    name: "20260811_164749",
  },
  {
    up: migration_20260815_222605.up,
    down: migration_20260815_222605.down,
    name: "20260815_222605",
  },
  {
    up: migration_20260815_231019.up,
    down: migration_20260815_231019.down,
    name: "20260815_231019",
  },
];
