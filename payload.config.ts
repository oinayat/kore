import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import path from "path";
import { buildConfig } from "payload";
import { fileURLToPath } from "url";
import sharp from "sharp";

import { Users } from "./cms/collections/Users";
import { Media } from "./cms/collections/Media";
import { Programmes } from "./cms/collections/Programmes";
import { ProgrammePhases } from "./cms/collections/ProgrammePhases";
import { ProgrammeDays } from "./cms/collections/ProgrammeDays";
import { Workouts } from "./cms/collections/Workouts";
import { Exercises } from "./cms/collections/Exercises";
import { Purchases } from "./cms/collections/Purchases";
import { Testimonials } from "./cms/collections/Testimonials";
import { Faqs } from "./cms/collections/Faqs";
import { Pages } from "./cms/collections/Pages";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [
    Users,
    Media,
    Programmes,
    ProgrammePhases,
    ProgrammeDays,
    Workouts,
    Exercises,
    Purchases,
    Testimonials,
    Faqs,
    Pages,
  ],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || "",
  typescript: {
    outputFile: path.resolve(dirname, "payload-types.ts"),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || "",
    },
  }),
  sharp,
  plugins: [],
});
