import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "programme_progress" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"user_id" integer NOT NULL,
  	"programme_id" integer NOT NULL,
  	"completed_workout_ids" jsonb DEFAULT '[]'::jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "programme_progress_id" integer;
  ALTER TABLE "programme_progress" ADD CONSTRAINT "programme_progress_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "programme_progress" ADD CONSTRAINT "programme_progress_programme_id_programmes_id_fk" FOREIGN KEY ("programme_id") REFERENCES "public"."programmes"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "programme_progress_user_idx" ON "programme_progress" USING btree ("user_id");
  CREATE INDEX "programme_progress_programme_idx" ON "programme_progress" USING btree ("programme_id");
  CREATE INDEX "programme_progress_updated_at_idx" ON "programme_progress" USING btree ("updated_at");
  CREATE INDEX "programme_progress_created_at_idx" ON "programme_progress" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_programme_progress_fk" FOREIGN KEY ("programme_progress_id") REFERENCES "public"."programme_progress"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_programme_progress_id_idx" ON "payload_locked_documents_rels" USING btree ("programme_progress_id");`);
}

export async function down({
  db,
  payload,
  req,
}: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "programme_progress" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "programme_progress" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_programme_progress_fk";
  
  DROP INDEX "payload_locked_documents_rels_programme_progress_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "programme_progress_id";`);
}
