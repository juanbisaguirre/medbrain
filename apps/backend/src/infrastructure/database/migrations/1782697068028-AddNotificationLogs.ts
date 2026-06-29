import { MigrationInterface, QueryRunner } from "typeorm";

export class AddNotificationLogs1782697068028 implements MigrationInterface {
    name = 'AddNotificationLogs1782697068028'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "notification_logs" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "patient_id" uuid NOT NULL, "appointment_id" uuid, "type" character varying(50) NOT NULL, "message" text NOT NULL, "status" character varying(50) NOT NULL DEFAULT 'SENT', "sent_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_19c524e644cdeaebfcffc284871" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_fe6690289c5e319b2ac0d809d7" ON "notification_logs"  ("tenant_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_43db13eb018bfd1ea63614c8f3" ON "notification_logs"  ("patient_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_fa2a0e3463510d5a23e0c71851" ON "notification_logs"  ("appointment_id") `);
        await queryRunner.query(`ALTER TABLE "notification_logs" ADD CONSTRAINT "FK_fe6690289c5e319b2ac0d809d72" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "notification_logs" ADD CONSTRAINT "FK_43db13eb018bfd1ea63614c8f3f" FOREIGN KEY ("patient_id") REFERENCES "patients"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "notification_logs" ADD CONSTRAINT "FK_fa2a0e3463510d5a23e0c718511" FOREIGN KEY ("appointment_id") REFERENCES "appointments"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "notification_logs" DROP CONSTRAINT "FK_fa2a0e3463510d5a23e0c718511"`);
        await queryRunner.query(`ALTER TABLE "notification_logs" DROP CONSTRAINT "FK_43db13eb018bfd1ea63614c8f3f"`);
        await queryRunner.query(`ALTER TABLE "notification_logs" DROP CONSTRAINT "FK_fe6690289c5e319b2ac0d809d72"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_fa2a0e3463510d5a23e0c71851"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_43db13eb018bfd1ea63614c8f3"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_fe6690289c5e319b2ac0d809d7"`);
        await queryRunner.query(`DROP TABLE "notification_logs"`);
    }

}
