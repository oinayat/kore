import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { s3Storage } from "@payloadcms/storage-s3";
import path from "path";
import { buildConfig } from "payload";
import sharp from "sharp";
import { fileURLToPath } from "url";
import { resendAdapter } from "@payloadcms/email-resend";

import { Enquiries } from "./cms/collections/Enquiries";
import { Exercises } from "./cms/collections/Exercises";
import { Faqs } from "./cms/collections/Faqs";
import { Media } from "./cms/collections/Media";
import { NutritionGuides } from "./cms/collections/NutritionGuides";
import { Pages } from "./cms/collections/Pages";
import { PrivateMedia } from "./cms/collections/PrivateMedia";
import { ProgrammeDays } from "./cms/collections/ProgrammeDays";
import { ProgrammePhases } from "./cms/collections/ProgrammePhases";
import { Programmes } from "./cms/collections/Programmes";
import { Purchases } from "./cms/collections/Purchases";
import { Testimonials } from "./cms/collections/Testimonials";
import { Users } from "./cms/collections/Users";
import { Workouts } from "./cms/collections/Workouts";

import { Footer } from "./cms/globals/Footer";
import { Header } from "./cms/globals/Header";
import { SiteSettings } from "./cms/globals/SiteSettings";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

export default buildConfig({
  admin: {
    user: Users.slug,
    components: {
      graphics: {
        Logo: "/cms/admin/components/Logo",
        Icon: "/cms/admin/components/Icon",
      },
    },
    livePreview: {
      url: ({ data }) => {
        const baseURL =
          process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

        return data?.slug === "home"
          ? baseURL
          : `${baseURL}/${data?.slug ?? ""}`;
      },
      collections: ["pages"],
    },
    meta: {
      titleSuffix: "— Kore Admin",
      icons: [
        {
          rel: "icon",
          type: "image/png",
          url: "/icon",
        },
      ],
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [
    Users,
    Media,
    PrivateMedia,
    Programmes,
    ProgrammePhases,
    ProgrammeDays,
    Workouts,
    Exercises,
    Purchases,
    Testimonials,
    Faqs,
    NutritionGuides,
    Enquiries,
    Pages,
  ],

  globals: [SiteSettings, Header, Footer],

  email: resendAdapter({
    defaultFromAddress: process.env.EMAIL_FROM_ADDRESS || "",
    defaultFromName: "Kore",
    apiKey: process.env.RESEND_API_KEY || "",
  }),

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

  plugins: [
    s3Storage({
      collections: { media: true },
      bucket: process.env.S3_BUCKET!,
      config: {
        endpoint: process.env.S3_ENDPOINT,
        region: process.env.S3_REGION ?? "auto",
        forcePathStyle: process.env.S3_FORCE_PATH_STYLE === "true",
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID!,
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
        },
      },
    }),
    s3Storage({
      collections: { "private-media": true },
      bucket: process.env.PRIVATE_S3_BUCKET!,
      config: {
        endpoint: process.env.PRIVATE_S3_ENDPOINT,
        region: process.env.PRIVATE_S3_REGION ?? "auto",
        forcePathStyle: process.env.PRIVATE_S3_FORCE_PATH_STYLE === "true",
        credentials: {
          accessKeyId: process.env.PRIVATE_S3_ACCESS_KEY_ID!,
          secretAccessKey: process.env.PRIVATE_S3_SECRET_ACCESS_KEY!,
        },
      },
    }),
  ],
});
