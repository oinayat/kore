import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_programmes_phases_days_workout_mux_status" AS ENUM('none', 'waiting', 'preparing', 'ready', 'errored');
  CREATE TYPE "public"."enum__programmes_v_version_phases_days_workout_mux_status" AS ENUM('none', 'waiting', 'preparing', 'ready', 'errored');
  CREATE TABLE "programmes_phases_days_workout_exercises" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"exercise_id" integer,
  	"sets" numeric,
  	"reps" numeric,
  	"rest_time" numeric
  );
  
  CREATE TABLE "programmes_phases_days" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"day_number" numeric,
  	"description" jsonb,
  	"workout_title" varchar,
  	"workout_description" jsonb,
  	"workout_is_preview" boolean DEFAULT false,
  	"workout_mux_upload_id" varchar,
  	"workout_mux_asset_id" varchar,
  	"workout_mux_playback_id" varchar,
  	"workout_mux_status" "enum_programmes_phases_days_workout_mux_status" DEFAULT 'none'
  );
  
  CREATE TABLE "programmes_phases" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"description" jsonb
  );
  
  CREATE TABLE "_programmes_v_version_phases_days_workout_exercises" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"exercise_id" integer,
  	"sets" numeric,
  	"reps" numeric,
  	"rest_time" numeric,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_programmes_v_version_phases_days" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"day_number" numeric,
  	"description" jsonb,
  	"workout_title" varchar,
  	"workout_description" jsonb,
  	"workout_is_preview" boolean DEFAULT false,
  	"workout_mux_upload_id" varchar,
  	"workout_mux_asset_id" varchar,
  	"workout_mux_playback_id" varchar,
  	"workout_mux_status" "enum__programmes_v_version_phases_days_workout_mux_status" DEFAULT 'none',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_programmes_v_version_phases" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"description" jsonb,
  	"_uuid" varchar
  );
  
  ALTER TABLE "private_media" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "programmes_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_programmes_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "programme_phases" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "programme_phases_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "programme_days" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "programme_days_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "workouts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "workouts_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "private_media" CASCADE;
  DROP TABLE "programmes_rels" CASCADE;
  DROP TABLE "_programmes_v_rels" CASCADE;
  DROP TABLE "programme_phases" CASCADE;
  DROP TABLE "programme_phases_rels" CASCADE;
  DROP TABLE "programme_days" CASCADE;
  DROP TABLE "programme_days_rels" CASCADE;
  DROP TABLE "workouts" CASCADE;
  DROP TABLE "workouts_rels" CASCADE;
  ALTER TABLE "exercises" DROP CONSTRAINT "exercises_video_id_private_media_id_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_private_media_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_programme_phases_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_programme_days_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_workouts_fk";
  
  DROP INDEX "exercises_video_idx";
  DROP INDEX "payload_locked_documents_rels_private_media_id_idx";
  DROP INDEX "payload_locked_documents_rels_programme_phases_id_idx";
  DROP INDEX "payload_locked_documents_rels_programme_days_id_idx";
  DROP INDEX "payload_locked_documents_rels_workouts_id_idx";
  ALTER TABLE "programmes_phases_days_workout_exercises" ADD CONSTRAINT "programmes_phases_days_workout_exercises_exercise_id_exercises_id_fk" FOREIGN KEY ("exercise_id") REFERENCES "public"."exercises"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "programmes_phases_days_workout_exercises" ADD CONSTRAINT "programmes_phases_days_workout_exercises_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."programmes_phases_days"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "programmes_phases_days" ADD CONSTRAINT "programmes_phases_days_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."programmes_phases"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "programmes_phases" ADD CONSTRAINT "programmes_phases_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."programmes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_programmes_v_version_phases_days_workout_exercises" ADD CONSTRAINT "_programmes_v_version_phases_days_workout_exercises_exercise_id_exercises_id_fk" FOREIGN KEY ("exercise_id") REFERENCES "public"."exercises"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_programmes_v_version_phases_days_workout_exercises" ADD CONSTRAINT "_programmes_v_version_phases_days_workout_exercises_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_programmes_v_version_phases_days"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_programmes_v_version_phases_days" ADD CONSTRAINT "_programmes_v_version_phases_days_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_programmes_v_version_phases"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_programmes_v_version_phases" ADD CONSTRAINT "_programmes_v_version_phases_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_programmes_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "programmes_phases_days_workout_exercises_order_idx" ON "programmes_phases_days_workout_exercises" USING btree ("_order");
  CREATE INDEX "programmes_phases_days_workout_exercises_parent_id_idx" ON "programmes_phases_days_workout_exercises" USING btree ("_parent_id");
  CREATE INDEX "programmes_phases_days_workout_exercises_exercise_idx" ON "programmes_phases_days_workout_exercises" USING btree ("exercise_id");
  CREATE INDEX "programmes_phases_days_order_idx" ON "programmes_phases_days" USING btree ("_order");
  CREATE INDEX "programmes_phases_days_parent_id_idx" ON "programmes_phases_days" USING btree ("_parent_id");
  CREATE INDEX "programmes_phases_order_idx" ON "programmes_phases" USING btree ("_order");
  CREATE INDEX "programmes_phases_parent_id_idx" ON "programmes_phases" USING btree ("_parent_id");
  CREATE INDEX "_programmes_v_version_phases_days_workout_exercises_order_idx" ON "_programmes_v_version_phases_days_workout_exercises" USING btree ("_order");
  CREATE INDEX "_programmes_v_version_phases_days_workout_exercises_parent_id_idx" ON "_programmes_v_version_phases_days_workout_exercises" USING btree ("_parent_id");
  CREATE INDEX "_programmes_v_version_phases_days_workout_exercises_exer_idx" ON "_programmes_v_version_phases_days_workout_exercises" USING btree ("exercise_id");
  CREATE INDEX "_programmes_v_version_phases_days_order_idx" ON "_programmes_v_version_phases_days" USING btree ("_order");
  CREATE INDEX "_programmes_v_version_phases_days_parent_id_idx" ON "_programmes_v_version_phases_days" USING btree ("_parent_id");
  CREATE INDEX "_programmes_v_version_phases_order_idx" ON "_programmes_v_version_phases" USING btree ("_order");
  CREATE INDEX "_programmes_v_version_phases_parent_id_idx" ON "_programmes_v_version_phases" USING btree ("_parent_id");
  ALTER TABLE "exercises" DROP COLUMN "sets";
  ALTER TABLE "exercises" DROP COLUMN "reps";
  ALTER TABLE "exercises" DROP COLUMN "rest_time";
  ALTER TABLE "exercises" DROP COLUMN "video_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "private_media_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "programme_phases_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "programme_days_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "workouts_id";
  DROP TYPE "public"."enum_private_media_mux_status";`);
}

export async function down({
  db,
  payload,
  req,
}: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_private_media_mux_status" AS ENUM('waiting', 'preparing', 'ready', 'errored');
  CREATE TABLE "private_media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar NOT NULL,
  	"mux_upload_id" varchar,
  	"mux_asset_id" varchar,
  	"mux_playback_id" varchar,
  	"mux_status" "enum_private_media_mux_status" DEFAULT 'waiting',
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "programmes_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"programme_phases_id" integer
  );
  
  CREATE TABLE "_programmes_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"programme_phases_id" integer
  );
  
  CREATE TABLE "programme_phases" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"description" jsonb,
  	"order" numeric NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "programme_phases_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"programme_days_id" integer
  );
  
  CREATE TABLE "programme_days" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"day_number" numeric NOT NULL,
  	"description" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "programme_days_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"workouts_id" integer
  );
  
  CREATE TABLE "workouts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"description" jsonb,
  	"video_id" integer,
  	"video_url" varchar,
  	"duration" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "workouts_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"exercises_id" integer
  );
  
  ALTER TABLE "programmes_phases_days_workout_exercises" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "programmes_phases_days" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "programmes_phases" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_programmes_v_version_phases_days_workout_exercises" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_programmes_v_version_phases_days" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_programmes_v_version_phases" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "programmes_phases_days_workout_exercises" CASCADE;
  DROP TABLE "programmes_phases_days" CASCADE;
  DROP TABLE "programmes_phases" CASCADE;
  DROP TABLE "_programmes_v_version_phases_days_workout_exercises" CASCADE;
  DROP TABLE "_programmes_v_version_phases_days" CASCADE;
  DROP TABLE "_programmes_v_version_phases" CASCADE;
  ALTER TABLE "exercises" ADD COLUMN "sets" numeric;
  ALTER TABLE "exercises" ADD COLUMN "reps" numeric;
  ALTER TABLE "exercises" ADD COLUMN "rest_time" numeric;
  ALTER TABLE "exercises" ADD COLUMN "video_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "private_media_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "programme_phases_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "programme_days_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "workouts_id" integer;
  ALTER TABLE "programmes_rels" ADD CONSTRAINT "programmes_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."programmes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "programmes_rels" ADD CONSTRAINT "programmes_rels_programme_phases_fk" FOREIGN KEY ("programme_phases_id") REFERENCES "public"."programme_phases"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_programmes_v_rels" ADD CONSTRAINT "_programmes_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_programmes_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_programmes_v_rels" ADD CONSTRAINT "_programmes_v_rels_programme_phases_fk" FOREIGN KEY ("programme_phases_id") REFERENCES "public"."programme_phases"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "programme_phases_rels" ADD CONSTRAINT "programme_phases_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."programme_phases"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "programme_phases_rels" ADD CONSTRAINT "programme_phases_rels_programme_days_fk" FOREIGN KEY ("programme_days_id") REFERENCES "public"."programme_days"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "programme_days_rels" ADD CONSTRAINT "programme_days_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."programme_days"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "programme_days_rels" ADD CONSTRAINT "programme_days_rels_workouts_fk" FOREIGN KEY ("workouts_id") REFERENCES "public"."workouts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "workouts" ADD CONSTRAINT "workouts_video_id_private_media_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."private_media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "workouts_rels" ADD CONSTRAINT "workouts_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."workouts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "workouts_rels" ADD CONSTRAINT "workouts_rels_exercises_fk" FOREIGN KEY ("exercises_id") REFERENCES "public"."exercises"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "private_media_updated_at_idx" ON "private_media" USING btree ("updated_at");
  CREATE INDEX "private_media_created_at_idx" ON "private_media" USING btree ("created_at");
  CREATE INDEX "programmes_rels_order_idx" ON "programmes_rels" USING btree ("order");
  CREATE INDEX "programmes_rels_parent_idx" ON "programmes_rels" USING btree ("parent_id");
  CREATE INDEX "programmes_rels_path_idx" ON "programmes_rels" USING btree ("path");
  CREATE INDEX "programmes_rels_programme_phases_id_idx" ON "programmes_rels" USING btree ("programme_phases_id");
  CREATE INDEX "_programmes_v_rels_order_idx" ON "_programmes_v_rels" USING btree ("order");
  CREATE INDEX "_programmes_v_rels_parent_idx" ON "_programmes_v_rels" USING btree ("parent_id");
  CREATE INDEX "_programmes_v_rels_path_idx" ON "_programmes_v_rels" USING btree ("path");
  CREATE INDEX "_programmes_v_rels_programme_phases_id_idx" ON "_programmes_v_rels" USING btree ("programme_phases_id");
  CREATE INDEX "programme_phases_updated_at_idx" ON "programme_phases" USING btree ("updated_at");
  CREATE INDEX "programme_phases_created_at_idx" ON "programme_phases" USING btree ("created_at");
  CREATE INDEX "programme_phases_rels_order_idx" ON "programme_phases_rels" USING btree ("order");
  CREATE INDEX "programme_phases_rels_parent_idx" ON "programme_phases_rels" USING btree ("parent_id");
  CREATE INDEX "programme_phases_rels_path_idx" ON "programme_phases_rels" USING btree ("path");
  CREATE INDEX "programme_phases_rels_programme_days_id_idx" ON "programme_phases_rels" USING btree ("programme_days_id");
  CREATE INDEX "programme_days_updated_at_idx" ON "programme_days" USING btree ("updated_at");
  CREATE INDEX "programme_days_created_at_idx" ON "programme_days" USING btree ("created_at");
  CREATE INDEX "programme_days_rels_order_idx" ON "programme_days_rels" USING btree ("order");
  CREATE INDEX "programme_days_rels_parent_idx" ON "programme_days_rels" USING btree ("parent_id");
  CREATE INDEX "programme_days_rels_path_idx" ON "programme_days_rels" USING btree ("path");
  CREATE INDEX "programme_days_rels_workouts_id_idx" ON "programme_days_rels" USING btree ("workouts_id");
  CREATE INDEX "workouts_video_idx" ON "workouts" USING btree ("video_id");
  CREATE INDEX "workouts_updated_at_idx" ON "workouts" USING btree ("updated_at");
  CREATE INDEX "workouts_created_at_idx" ON "workouts" USING btree ("created_at");
  CREATE INDEX "workouts_rels_order_idx" ON "workouts_rels" USING btree ("order");
  CREATE INDEX "workouts_rels_parent_idx" ON "workouts_rels" USING btree ("parent_id");
  CREATE INDEX "workouts_rels_path_idx" ON "workouts_rels" USING btree ("path");
  CREATE INDEX "workouts_rels_exercises_id_idx" ON "workouts_rels" USING btree ("exercises_id");
  ALTER TABLE "exercises" ADD CONSTRAINT "exercises_video_id_private_media_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."private_media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_private_media_fk" FOREIGN KEY ("private_media_id") REFERENCES "public"."private_media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_programme_phases_fk" FOREIGN KEY ("programme_phases_id") REFERENCES "public"."programme_phases"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_programme_days_fk" FOREIGN KEY ("programme_days_id") REFERENCES "public"."programme_days"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_workouts_fk" FOREIGN KEY ("workouts_id") REFERENCES "public"."workouts"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "exercises_video_idx" ON "exercises" USING btree ("video_id");
  CREATE INDEX "payload_locked_documents_rels_private_media_id_idx" ON "payload_locked_documents_rels" USING btree ("private_media_id");
  CREATE INDEX "payload_locked_documents_rels_programme_phases_id_idx" ON "payload_locked_documents_rels" USING btree ("programme_phases_id");
  CREATE INDEX "payload_locked_documents_rels_programme_days_id_idx" ON "payload_locked_documents_rels" USING btree ("programme_days_id");
  CREATE INDEX "payload_locked_documents_rels_workouts_id_idx" ON "payload_locked_documents_rels" USING btree ("workouts_id");
  DROP TYPE "public"."enum_programmes_phases_days_workout_mux_status";
  DROP TYPE "public"."enum__programmes_v_version_phases_days_workout_mux_status";`);
}
