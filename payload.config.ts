import { postgresAdapter } from "@payloadcms/db-postgres";
import { resendAdapter } from "@payloadcms/email-resend";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { s3Storage } from "@payloadcms/storage-s3";
import path from "path";
import { buildConfig } from "payload";
import sharp from "sharp";
import { fileURLToPath } from "url";

import { demoMode } from "./cms/plugins/demo-mode";
import { Enquiries } from "./cms/collections/Enquiries";
import { Exercises } from "./cms/collections/Exercises";
import { Faqs } from "./cms/collections/Faqs";
import { Media } from "./cms/collections/Media";
import { NutritionGuides } from "./cms/collections/NutritionGuides";
import { Pages } from "./cms/collections/Pages";
import { ProgrammeProgress } from "./cms/collections/ProgrammeProgress";
import { Programmes } from "./cms/collections/Programmes";
import { Purchases } from "./cms/collections/Purchases";
import { Testimonials } from "./cms/collections/Testimonials";
import { Users } from "./cms/collections/Users";
import { YoutubeVideos } from "./cms/collections/YoutubeVideos";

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
      // Renders nothing outside demo mode (guards on NEXT_PUBLIC_DEMO_MODE), so it
      // is registered statically to keep the admin import map stable.
      header: ["/cms/admin/components/demo-banner"],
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
    Programmes,
    ProgrammeProgress,
    Exercises,
    Purchases,
    Testimonials,
    Faqs,
    NutritionGuides,
    Enquiries,
    Pages,
    YoutubeVideos,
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
    // Public media only — images (programme covers, testimonials, exercises).
    // Private video is handled by Mux directly; no S3 plugin needed for video.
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
    // Demo-mode lockdown — registered LAST so it wraps collections added by
    // other plugins, and maps only over our own collections (internal
    // payload-* tables are injected after plugins, keeping admin preferences
    // and migrations working). Reads DEMO_MODE (server-side enforcement flag);
    // the users collection keeps `update` so demo logins can write sessions.
    demoMode({
      enabled: process.env.DEMO_MODE === "true",
      allowWritesTo: [Users.slug],
    }),
  ],
});
