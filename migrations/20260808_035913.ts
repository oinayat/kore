import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_nutrition_guides_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__nutrition_guides_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_enquiries_status" AS ENUM('new', 'contacted', 'closed');
  CREATE TABLE "nutrition_guides" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"slug" varchar,
  	"summary" varchar,
  	"content" jsonb,
  	"cover_image_id" integer,
  	"featured" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_nutrition_guides_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_nutrition_guides_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_summary" varchar,
  	"version_content" jsonb,
  	"version_cover_image_id" integer,
  	"version_featured" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__nutrition_guides_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "enquiries" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"phone" varchar,
  	"message" varchar NOT NULL,
  	"interested_in_id" integer,
  	"status" "enum_enquiries_status" DEFAULT 'new' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "pages_blocks_nutrition_guide_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"limit" numeric,
  	"featured_only" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_contact_form" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"subtext" varchar,
  	"show_programme_field" boolean DEFAULT false,
  	"submit_label" varchar,
  	"success_message" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_nutrition_guide_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"limit" numeric,
  	"featured_only" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_contact_form" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"subtext" varchar,
  	"show_programme_field" boolean DEFAULT false,
  	"submit_label" varchar,
  	"success_message" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "nutrition_guides_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "enquiries_id" integer;
  ALTER TABLE "nutrition_guides" ADD CONSTRAINT "nutrition_guides_cover_image_id_media_id_fk" FOREIGN KEY ("cover_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_nutrition_guides_v" ADD CONSTRAINT "_nutrition_guides_v_parent_id_nutrition_guides_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."nutrition_guides"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_nutrition_guides_v" ADD CONSTRAINT "_nutrition_guides_v_version_cover_image_id_media_id_fk" FOREIGN KEY ("version_cover_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "enquiries" ADD CONSTRAINT "enquiries_interested_in_id_programmes_id_fk" FOREIGN KEY ("interested_in_id") REFERENCES "public"."programmes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_nutrition_guide_grid" ADD CONSTRAINT "pages_blocks_nutrition_guide_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_contact_form" ADD CONSTRAINT "pages_blocks_contact_form_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_nutrition_guide_grid" ADD CONSTRAINT "_pages_v_blocks_nutrition_guide_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_contact_form" ADD CONSTRAINT "_pages_v_blocks_contact_form_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE UNIQUE INDEX "nutrition_guides_slug_idx" ON "nutrition_guides" USING btree ("slug");
  CREATE INDEX "nutrition_guides_cover_image_idx" ON "nutrition_guides" USING btree ("cover_image_id");
  CREATE INDEX "nutrition_guides_updated_at_idx" ON "nutrition_guides" USING btree ("updated_at");
  CREATE INDEX "nutrition_guides_created_at_idx" ON "nutrition_guides" USING btree ("created_at");
  CREATE INDEX "nutrition_guides__status_idx" ON "nutrition_guides" USING btree ("_status");
  CREATE INDEX "_nutrition_guides_v_parent_idx" ON "_nutrition_guides_v" USING btree ("parent_id");
  CREATE INDEX "_nutrition_guides_v_version_version_slug_idx" ON "_nutrition_guides_v" USING btree ("version_slug");
  CREATE INDEX "_nutrition_guides_v_version_version_cover_image_idx" ON "_nutrition_guides_v" USING btree ("version_cover_image_id");
  CREATE INDEX "_nutrition_guides_v_version_version_updated_at_idx" ON "_nutrition_guides_v" USING btree ("version_updated_at");
  CREATE INDEX "_nutrition_guides_v_version_version_created_at_idx" ON "_nutrition_guides_v" USING btree ("version_created_at");
  CREATE INDEX "_nutrition_guides_v_version_version__status_idx" ON "_nutrition_guides_v" USING btree ("version__status");
  CREATE INDEX "_nutrition_guides_v_created_at_idx" ON "_nutrition_guides_v" USING btree ("created_at");
  CREATE INDEX "_nutrition_guides_v_updated_at_idx" ON "_nutrition_guides_v" USING btree ("updated_at");
  CREATE INDEX "_nutrition_guides_v_latest_idx" ON "_nutrition_guides_v" USING btree ("latest");
  CREATE INDEX "enquiries_interested_in_idx" ON "enquiries" USING btree ("interested_in_id");
  CREATE INDEX "enquiries_updated_at_idx" ON "enquiries" USING btree ("updated_at");
  CREATE INDEX "enquiries_created_at_idx" ON "enquiries" USING btree ("created_at");
  CREATE INDEX "pages_blocks_nutrition_guide_grid_order_idx" ON "pages_blocks_nutrition_guide_grid" USING btree ("_order");
  CREATE INDEX "pages_blocks_nutrition_guide_grid_parent_id_idx" ON "pages_blocks_nutrition_guide_grid" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_nutrition_guide_grid_path_idx" ON "pages_blocks_nutrition_guide_grid" USING btree ("_path");
  CREATE INDEX "pages_blocks_contact_form_order_idx" ON "pages_blocks_contact_form" USING btree ("_order");
  CREATE INDEX "pages_blocks_contact_form_parent_id_idx" ON "pages_blocks_contact_form" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_contact_form_path_idx" ON "pages_blocks_contact_form" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_nutrition_guide_grid_order_idx" ON "_pages_v_blocks_nutrition_guide_grid" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_nutrition_guide_grid_parent_id_idx" ON "_pages_v_blocks_nutrition_guide_grid" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_nutrition_guide_grid_path_idx" ON "_pages_v_blocks_nutrition_guide_grid" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_contact_form_order_idx" ON "_pages_v_blocks_contact_form" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_contact_form_parent_id_idx" ON "_pages_v_blocks_contact_form" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_contact_form_path_idx" ON "_pages_v_blocks_contact_form" USING btree ("_path");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_nutrition_guides_fk" FOREIGN KEY ("nutrition_guides_id") REFERENCES "public"."nutrition_guides"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_enquiries_fk" FOREIGN KEY ("enquiries_id") REFERENCES "public"."enquiries"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_nutrition_guides_id_idx" ON "payload_locked_documents_rels" USING btree ("nutrition_guides_id");
  CREATE INDEX "payload_locked_documents_rels_enquiries_id_idx" ON "payload_locked_documents_rels" USING btree ("enquiries_id");`);
}

export async function down({
  db,
  payload,
  req,
}: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "nutrition_guides" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_nutrition_guides_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "enquiries" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_nutrition_guide_grid" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_contact_form" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_nutrition_guide_grid" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_contact_form" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "nutrition_guides" CASCADE;
  DROP TABLE "_nutrition_guides_v" CASCADE;
  DROP TABLE "enquiries" CASCADE;
  DROP TABLE "pages_blocks_nutrition_guide_grid" CASCADE;
  DROP TABLE "pages_blocks_contact_form" CASCADE;
  DROP TABLE "_pages_v_blocks_nutrition_guide_grid" CASCADE;
  DROP TABLE "_pages_v_blocks_contact_form" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_nutrition_guides_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_enquiries_fk";
  
  DROP INDEX "payload_locked_documents_rels_nutrition_guides_id_idx";
  DROP INDEX "payload_locked_documents_rels_enquiries_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "nutrition_guides_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "enquiries_id";
  DROP TYPE "public"."enum_nutrition_guides_status";
  DROP TYPE "public"."enum__nutrition_guides_v_version_status";
  DROP TYPE "public"."enum_enquiries_status";`);
}
