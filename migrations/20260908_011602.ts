import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_hero" ADD COLUMN "accent_word" varchar;
  ALTER TABLE "pages_blocks_programme_grid" ADD COLUMN "accent_word" varchar;
  ALTER TABLE "pages_blocks_cta_banner" ADD COLUMN "accent_word" varchar;
  ALTER TABLE "_pages_v_blocks_hero" ADD COLUMN "accent_word" varchar;
  ALTER TABLE "_pages_v_blocks_programme_grid" ADD COLUMN "accent_word" varchar;
  ALTER TABLE "_pages_v_blocks_cta_banner" ADD COLUMN "accent_word" varchar;`);
}

export async function down({
  db,
  payload,
  req,
}: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_hero" DROP COLUMN "accent_word";
  ALTER TABLE "pages_blocks_programme_grid" DROP COLUMN "accent_word";
  ALTER TABLE "pages_blocks_cta_banner" DROP COLUMN "accent_word";
  ALTER TABLE "_pages_v_blocks_hero" DROP COLUMN "accent_word";
  ALTER TABLE "_pages_v_blocks_programme_grid" DROP COLUMN "accent_word";
  ALTER TABLE "_pages_v_blocks_cta_banner" DROP COLUMN "accent_word";`);
}
