import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_nutrition_topics_icon" AS ENUM('knife', 'bowl', 'drop', 'flame', 'recovery', 'timer', 'bread', 'egg');
  CREATE TYPE "public"."enum__pages_v_blocks_nutrition_topics_icon" AS ENUM('knife', 'bowl', 'drop', 'flame', 'recovery', 'timer', 'bread', 'egg');
  CREATE TABLE "pages_blocks_nutrition_targets" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" varchar,
  	"percent" numeric DEFAULT 0
  );
  
  CREATE TABLE "pages_blocks_nutrition_topics" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"description" varchar,
  	"icon" "enum_pages_blocks_nutrition_topics_icon" DEFAULT 'knife'
  );
  
  CREATE TABLE "pages_blocks_nutrition_sample_meals" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"time" varchar,
  	"meal" varchar,
  	"item" varchar,
  	"macro" varchar
  );
  
  CREATE TABLE "pages_blocks_nutrition" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Nutrition guidance',
  	"heading" varchar,
  	"accent_word" varchar,
  	"intro" varchar,
  	"image_id" integer,
  	"image_alt" varchar,
  	"targets_label" varchar DEFAULT 'Today''s targets',
  	"targets_meta" varchar DEFAULT 'Set by coach',
  	"sample_label" varchar DEFAULT 'A day on Kore',
  	"sample_title" varchar,
  	"sample_intro" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_nutrition_targets" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" varchar,
  	"percent" numeric DEFAULT 0,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_nutrition_topics" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"description" varchar,
  	"icon" "enum__pages_v_blocks_nutrition_topics_icon" DEFAULT 'knife',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_nutrition_sample_meals" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"time" varchar,
  	"meal" varchar,
  	"item" varchar,
  	"macro" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_nutrition" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Nutrition guidance',
  	"heading" varchar,
  	"accent_word" varchar,
  	"intro" varchar,
  	"image_id" integer,
  	"image_alt" varchar,
  	"targets_label" varchar DEFAULT 'Today''s targets',
  	"targets_meta" varchar DEFAULT 'Set by coach',
  	"sample_label" varchar DEFAULT 'A day on Kore',
  	"sample_title" varchar,
  	"sample_intro" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  ALTER TABLE "pages_blocks_nutrition_targets" ADD CONSTRAINT "pages_blocks_nutrition_targets_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_nutrition"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_nutrition_topics" ADD CONSTRAINT "pages_blocks_nutrition_topics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_nutrition"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_nutrition_sample_meals" ADD CONSTRAINT "pages_blocks_nutrition_sample_meals_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_nutrition"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_nutrition" ADD CONSTRAINT "pages_blocks_nutrition_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_nutrition" ADD CONSTRAINT "pages_blocks_nutrition_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_nutrition_targets" ADD CONSTRAINT "_pages_v_blocks_nutrition_targets_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_nutrition"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_nutrition_topics" ADD CONSTRAINT "_pages_v_blocks_nutrition_topics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_nutrition"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_nutrition_sample_meals" ADD CONSTRAINT "_pages_v_blocks_nutrition_sample_meals_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_nutrition"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_nutrition" ADD CONSTRAINT "_pages_v_blocks_nutrition_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_nutrition" ADD CONSTRAINT "_pages_v_blocks_nutrition_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_nutrition_targets_order_idx" ON "pages_blocks_nutrition_targets" USING btree ("_order");
  CREATE INDEX "pages_blocks_nutrition_targets_parent_id_idx" ON "pages_blocks_nutrition_targets" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_nutrition_topics_order_idx" ON "pages_blocks_nutrition_topics" USING btree ("_order");
  CREATE INDEX "pages_blocks_nutrition_topics_parent_id_idx" ON "pages_blocks_nutrition_topics" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_nutrition_sample_meals_order_idx" ON "pages_blocks_nutrition_sample_meals" USING btree ("_order");
  CREATE INDEX "pages_blocks_nutrition_sample_meals_parent_id_idx" ON "pages_blocks_nutrition_sample_meals" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_nutrition_order_idx" ON "pages_blocks_nutrition" USING btree ("_order");
  CREATE INDEX "pages_blocks_nutrition_parent_id_idx" ON "pages_blocks_nutrition" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_nutrition_path_idx" ON "pages_blocks_nutrition" USING btree ("_path");
  CREATE INDEX "pages_blocks_nutrition_image_idx" ON "pages_blocks_nutrition" USING btree ("image_id");
  CREATE INDEX "_pages_v_blocks_nutrition_targets_order_idx" ON "_pages_v_blocks_nutrition_targets" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_nutrition_targets_parent_id_idx" ON "_pages_v_blocks_nutrition_targets" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_nutrition_topics_order_idx" ON "_pages_v_blocks_nutrition_topics" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_nutrition_topics_parent_id_idx" ON "_pages_v_blocks_nutrition_topics" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_nutrition_sample_meals_order_idx" ON "_pages_v_blocks_nutrition_sample_meals" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_nutrition_sample_meals_parent_id_idx" ON "_pages_v_blocks_nutrition_sample_meals" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_nutrition_order_idx" ON "_pages_v_blocks_nutrition" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_nutrition_parent_id_idx" ON "_pages_v_blocks_nutrition" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_nutrition_path_idx" ON "_pages_v_blocks_nutrition" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_nutrition_image_idx" ON "_pages_v_blocks_nutrition" USING btree ("image_id");`);
}

export async function down({
  db,
  payload,
  req,
}: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pages_blocks_nutrition_targets" CASCADE;
  DROP TABLE "pages_blocks_nutrition_topics" CASCADE;
  DROP TABLE "pages_blocks_nutrition_sample_meals" CASCADE;
  DROP TABLE "pages_blocks_nutrition" CASCADE;
  DROP TABLE "_pages_v_blocks_nutrition_targets" CASCADE;
  DROP TABLE "_pages_v_blocks_nutrition_topics" CASCADE;
  DROP TABLE "_pages_v_blocks_nutrition_sample_meals" CASCADE;
  DROP TABLE "_pages_v_blocks_nutrition" CASCADE;
  DROP TYPE "public"."enum_pages_blocks_nutrition_topics_icon";
  DROP TYPE "public"."enum__pages_v_blocks_nutrition_topics_icon";`);
}
