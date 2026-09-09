import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_outcomes_outcomes_icon" AS ENUM('dumbbell', 'flame', 'footprints', 'shieldCheck', 'repeat', 'timer');
  CREATE TYPE "public"."enum_pages_blocks_outcomes_link_type" AS ENUM('internal', 'external');
  CREATE TYPE "public"."enum__pages_v_blocks_outcomes_outcomes_icon" AS ENUM('dumbbell', 'flame', 'footprints', 'shieldCheck', 'repeat', 'timer');
  CREATE TYPE "public"."enum__pages_v_blocks_outcomes_link_type" AS ENUM('internal', 'external');
  CREATE TABLE "pages_blocks_outcomes_outcomes" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"description" varchar,
  	"icon" "enum_pages_blocks_outcomes_outcomes_icon" DEFAULT 'dumbbell'
  );
  
  CREATE TABLE "pages_blocks_outcomes_exercises" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar
  );
  
  CREATE TABLE "pages_blocks_outcomes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Why Kore',
  	"heading" varchar,
  	"accent_word" varchar,
  	"intro" varchar,
  	"stat_value" varchar,
  	"stat_label" varchar,
  	"link_label" varchar,
  	"link_type" "enum_pages_blocks_outcomes_link_type" DEFAULT 'internal',
  	"link_page_id" integer,
  	"link_url" varchar,
  	"library_label" varchar DEFAULT 'The Kore movement library',
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_outcomes_outcomes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"description" varchar,
  	"icon" "enum__pages_v_blocks_outcomes_outcomes_icon" DEFAULT 'dumbbell',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_outcomes_exercises" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_outcomes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Why Kore',
  	"heading" varchar,
  	"accent_word" varchar,
  	"intro" varchar,
  	"stat_value" varchar,
  	"stat_label" varchar,
  	"link_label" varchar,
  	"link_type" "enum__pages_v_blocks_outcomes_link_type" DEFAULT 'internal',
  	"link_page_id" integer,
  	"link_url" varchar,
  	"library_label" varchar DEFAULT 'The Kore movement library',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  ALTER TABLE "pages_blocks_outcomes_outcomes" ADD CONSTRAINT "pages_blocks_outcomes_outcomes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_outcomes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_outcomes_exercises" ADD CONSTRAINT "pages_blocks_outcomes_exercises_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_outcomes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_outcomes" ADD CONSTRAINT "pages_blocks_outcomes_link_page_id_pages_id_fk" FOREIGN KEY ("link_page_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_outcomes" ADD CONSTRAINT "pages_blocks_outcomes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_outcomes_outcomes" ADD CONSTRAINT "_pages_v_blocks_outcomes_outcomes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_outcomes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_outcomes_exercises" ADD CONSTRAINT "_pages_v_blocks_outcomes_exercises_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_outcomes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_outcomes" ADD CONSTRAINT "_pages_v_blocks_outcomes_link_page_id_pages_id_fk" FOREIGN KEY ("link_page_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_outcomes" ADD CONSTRAINT "_pages_v_blocks_outcomes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_outcomes_outcomes_order_idx" ON "pages_blocks_outcomes_outcomes" USING btree ("_order");
  CREATE INDEX "pages_blocks_outcomes_outcomes_parent_id_idx" ON "pages_blocks_outcomes_outcomes" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_outcomes_exercises_order_idx" ON "pages_blocks_outcomes_exercises" USING btree ("_order");
  CREATE INDEX "pages_blocks_outcomes_exercises_parent_id_idx" ON "pages_blocks_outcomes_exercises" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_outcomes_order_idx" ON "pages_blocks_outcomes" USING btree ("_order");
  CREATE INDEX "pages_blocks_outcomes_parent_id_idx" ON "pages_blocks_outcomes" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_outcomes_path_idx" ON "pages_blocks_outcomes" USING btree ("_path");
  CREATE INDEX "pages_blocks_outcomes_link_link_page_idx" ON "pages_blocks_outcomes" USING btree ("link_page_id");
  CREATE INDEX "_pages_v_blocks_outcomes_outcomes_order_idx" ON "_pages_v_blocks_outcomes_outcomes" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_outcomes_outcomes_parent_id_idx" ON "_pages_v_blocks_outcomes_outcomes" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_outcomes_exercises_order_idx" ON "_pages_v_blocks_outcomes_exercises" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_outcomes_exercises_parent_id_idx" ON "_pages_v_blocks_outcomes_exercises" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_outcomes_order_idx" ON "_pages_v_blocks_outcomes" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_outcomes_parent_id_idx" ON "_pages_v_blocks_outcomes" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_outcomes_path_idx" ON "_pages_v_blocks_outcomes" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_outcomes_link_link_page_idx" ON "_pages_v_blocks_outcomes" USING btree ("link_page_id");`);
}

export async function down({
  db,
  payload,
  req,
}: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pages_blocks_outcomes_outcomes" CASCADE;
  DROP TABLE "pages_blocks_outcomes_exercises" CASCADE;
  DROP TABLE "pages_blocks_outcomes" CASCADE;
  DROP TABLE "_pages_v_blocks_outcomes_outcomes" CASCADE;
  DROP TABLE "_pages_v_blocks_outcomes_exercises" CASCADE;
  DROP TABLE "_pages_v_blocks_outcomes" CASCADE;
  DROP TYPE "public"."enum_pages_blocks_outcomes_outcomes_icon";
  DROP TYPE "public"."enum_pages_blocks_outcomes_link_type";
  DROP TYPE "public"."enum__pages_v_blocks_outcomes_outcomes_icon";
  DROP TYPE "public"."enum__pages_v_blocks_outcomes_link_type";`);
}
