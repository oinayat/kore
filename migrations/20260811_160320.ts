import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "footer_social_links" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "footer_social_links" CASCADE;
  ALTER TABLE "_pages_v" ADD COLUMN "autosave" boolean;
  ALTER TABLE "footer" ADD COLUMN "bio" varchar;
  ALTER TABLE "footer" ADD COLUMN "show_programmes_column" boolean DEFAULT true;
  ALTER TABLE "footer" ADD COLUMN "programmes_column_title" varchar DEFAULT 'Programmes';
  ALTER TABLE "footer" ADD COLUMN "programmes_limit" numeric DEFAULT 5;
  ALTER TABLE "footer" ADD COLUMN "explore_column_title" varchar DEFAULT 'Explore';
  CREATE INDEX "_pages_v_autosave_idx" ON "_pages_v" USING btree ("autosave");
  DROP TYPE "public"."enum_footer_social_links_platform";`);
}

export async function down({
  db,
  payload,
  req,
}: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_footer_social_links_platform" AS ENUM('instagram', 'facebook', 'x', 'youtube', 'tiktok', 'linkedin', 'other');
  CREATE TABLE "footer_social_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"platform" "enum_footer_social_links_platform" NOT NULL,
  	"url" varchar NOT NULL
  );
  
  DROP INDEX "_pages_v_autosave_idx";
  ALTER TABLE "footer_social_links" ADD CONSTRAINT "footer_social_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "footer_social_links_order_idx" ON "footer_social_links" USING btree ("_order");
  CREATE INDEX "footer_social_links_parent_id_idx" ON "footer_social_links" USING btree ("_parent_id");
  ALTER TABLE "_pages_v" DROP COLUMN "autosave";
  ALTER TABLE "footer" DROP COLUMN "bio";
  ALTER TABLE "footer" DROP COLUMN "show_programmes_column";
  ALTER TABLE "footer" DROP COLUMN "programmes_column_title";
  ALTER TABLE "footer" DROP COLUMN "programmes_limit";
  ALTER TABLE "footer" DROP COLUMN "explore_column_title";`);
}
