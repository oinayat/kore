import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_private_media_mux_status" AS ENUM('waiting', 'preparing', 'ready', 'errored');
  DROP INDEX "private_media_filename_idx";
  ALTER TABLE "private_media" ADD COLUMN "mux_upload_id" varchar;
  ALTER TABLE "private_media" ADD COLUMN "mux_asset_id" varchar;
  ALTER TABLE "private_media" ADD COLUMN "mux_playback_id" varchar;
  ALTER TABLE "private_media" ADD COLUMN "mux_status" "enum_private_media_mux_status" DEFAULT 'waiting';
  ALTER TABLE "private_media" DROP COLUMN "url";
  ALTER TABLE "private_media" DROP COLUMN "thumbnail_u_r_l";
  ALTER TABLE "private_media" DROP COLUMN "filename";
  ALTER TABLE "private_media" DROP COLUMN "mime_type";
  ALTER TABLE "private_media" DROP COLUMN "filesize";
  ALTER TABLE "private_media" DROP COLUMN "width";
  ALTER TABLE "private_media" DROP COLUMN "height";
  ALTER TABLE "private_media" DROP COLUMN "focal_x";
  ALTER TABLE "private_media" DROP COLUMN "focal_y";`);
}

export async function down({
  db,
  payload,
  req,
}: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "private_media" ADD COLUMN "url" varchar;
  ALTER TABLE "private_media" ADD COLUMN "thumbnail_u_r_l" varchar;
  ALTER TABLE "private_media" ADD COLUMN "filename" varchar;
  ALTER TABLE "private_media" ADD COLUMN "mime_type" varchar;
  ALTER TABLE "private_media" ADD COLUMN "filesize" numeric;
  ALTER TABLE "private_media" ADD COLUMN "width" numeric;
  ALTER TABLE "private_media" ADD COLUMN "height" numeric;
  ALTER TABLE "private_media" ADD COLUMN "focal_x" numeric;
  ALTER TABLE "private_media" ADD COLUMN "focal_y" numeric;
  CREATE UNIQUE INDEX "private_media_filename_idx" ON "private_media" USING btree ("filename");
  ALTER TABLE "private_media" DROP COLUMN "mux_upload_id";
  ALTER TABLE "private_media" DROP COLUMN "mux_asset_id";
  ALTER TABLE "private_media" DROP COLUMN "mux_playback_id";
  ALTER TABLE "private_media" DROP COLUMN "mux_status";
  DROP TYPE "public"."enum_private_media_mux_status";`);
}
