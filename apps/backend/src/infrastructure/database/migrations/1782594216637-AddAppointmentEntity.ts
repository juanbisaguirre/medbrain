import { MigrationInterface, QueryRunner } from "typeorm";

export class AddAppointmentEntity1782594216637 implements MigrationInterface {
    name = 'AddAppointmentEntity1782594216637'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "appointments" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "patient_id" uuid NOT NULL, "professional_id" uuid NOT NULL, "start_time" TIMESTAMP NOT NULL, "end_time" TIMESTAMP NOT NULL, "reason" text NOT NULL, "status" character varying(20) NOT NULL DEFAULT 'SCHEDULED', "reminder_sent_at" TIMESTAMP, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_4a437a9a27e948726b8bb3e36ad" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_75b2a97fbf18573d71d1056113" ON "appointments"  ("tenant_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_3330f054416745deaa2cc13070" ON "appointments"  ("patient_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_60b7a60cf6727d87d525a75041" ON "appointments"  ("professional_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_a00d02569b080f2ad57cd133ef" ON "appointments"  ("start_time") `);
        await queryRunner.query(`ALTER TABLE "appointments" ADD CONSTRAINT "FK_75b2a97fbf18573d71d10561135" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "appointments" ADD CONSTRAINT "FK_3330f054416745deaa2cc130700" FOREIGN KEY ("patient_id") REFERENCES "patients"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "appointments" ADD CONSTRAINT "FK_60b7a60cf6727d87d525a750414" FOREIGN KEY ("professional_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "appointments" DROP CONSTRAINT "FK_60b7a60cf6727d87d525a750414"`);
        await queryRunner.query(`ALTER TABLE "appointments" DROP CONSTRAINT "FK_3330f054416745deaa2cc130700"`);
        await queryRunner.query(`ALTER TABLE "appointments" DROP CONSTRAINT "FK_75b2a97fbf18573d71d10561135"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_a00d02569b080f2ad57cd133ef"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_60b7a60cf6727d87d525a75041"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_3330f054416745deaa2cc13070"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_75b2a97fbf18573d71d1056113"`);
        await queryRunner.query(`DROP TABLE "appointments"`);
    }

}
