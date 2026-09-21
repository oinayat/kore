import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "pages_blocks_youtube_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"accent_word" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"youtube_videos_id" integer
  );
  
  CREATE TABLE "_pages_v_blocks_youtube_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"accent_word" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"youtube_videos_id" integer
  );
  
  CREATE TABLE "youtube_videos" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"video_url" varchar NOT NULL,
  	"youtube_id" varchar,
  	"title" varchar,
  	"author" varchar,
  	"thumbnail_url" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "pages_blocks_youtube_grid" ADD CONSTRAINT "pages_blocks_youtube_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_youtube_videos_fk" FOREIGN KEY ("youtube_videos_id") REFERENCES "public"."youtube_videos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_youtube_grid" ADD CONSTRAINT "_pages_v_blocks_youtube_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_youtube_videos_fk" FOREIGN KEY ("youtube_videos_id") REFERENCES "public"."youtube_videos"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_youtube_grid_order_idx" ON "pages_blocks_youtube_grid" USING btree ("_order");
  CREATE INDEX "pages_blocks_youtube_grid_parent_id_idx" ON "pages_blocks_youtube_grid" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_youtube_grid_path_idx" ON "pages_blocks_youtube_grid" USING btree ("_path");
  CREATE INDEX "pages_rels_order_idx" ON "pages_rels" USING btree ("order");
  CREATE INDEX "pages_rels_parent_idx" ON "pages_rels" USING btree ("parent_id");
  CREATE INDEX "pages_rels_path_idx" ON "pages_rels" USING btree ("path");
  CREATE INDEX "pages_rels_youtube_videos_id_idx" ON "pages_rels" USING btree ("youtube_videos_id");
  CREATE INDEX "_pages_v_blocks_youtube_grid_order_idx" ON "_pages_v_blocks_youtube_grid" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_youtube_grid_parent_id_idx" ON "_pages_v_blocks_youtube_grid" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_youtube_grid_path_idx" ON "_pages_v_blocks_youtube_grid" USING btree ("_path");
  CREATE INDEX "_pages_v_rels_order_idx" ON "_pages_v_rels" USING btree ("order");
  CREATE INDEX "_pages_v_rels_parent_idx" ON "_pages_v_rels" USING btree ("parent_id");
  CREATE INDEX "_pages_v_rels_path_idx" ON "_pages_v_rels" USING btree ("path");
  CREATE INDEX "_pages_v_rels_youtube_videos_id_idx" ON "_pages_v_rels" USING btree ("youtube_videos_id");
  CREATE UNIQUE INDEX "youtube_videos_youtube_id_idx" ON "youtube_videos" USING btree ("youtube_id");
  CREATE INDEX "youtube_videos_updated_at_idx" ON "youtube_videos" USING btree ("updated_at");
  CREATE INDEX "youtube_videos_created_at_idx" ON "youtube_videos" USING btree ("created_at");`);
}

export async function down({
  db,
  payload,
  req,
}: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pages_blocks_youtube_grid" CASCADE;
  DROP TABLE "pages_rels" CASCADE;
  DROP TABLE "_pages_v_blocks_youtube_grid" CASCADE;
  DROP TABLE "_pages_v_rels" CASCADE;
  DROP TABLE "youtube_videos" CASCADE;`);
}
