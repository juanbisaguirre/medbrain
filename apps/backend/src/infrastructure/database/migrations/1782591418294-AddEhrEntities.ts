import { MigrationInterface, QueryRunner } from "typeorm";

export class AddEhrEntities1782591418294 implements MigrationInterface {
    name = 'AddEhrEntities1782591418294'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "medical_records" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "patient_id" uuid NOT NULL, "blood_type" character varying(10), "allergies" text, "chronic_conditions" text, "family_history" text, "surgeries" text, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "REL_43e2800e756c913a6c7a07cc27" UNIQUE ("patient_id"), CONSTRAINT "PK_c200c0b76638124b7ed51424823" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_43e2800e756c913a6c7a07cc27" ON "medical_records"  ("patient_id") `);
        await queryRunner.query(`CREATE TABLE "consultations" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "medical_record_id" uuid NOT NULL, "professional_id" uuid NOT NULL, "date" TIMESTAMP NOT NULL, "reason" text NOT NULL, "symptoms" text NOT NULL, "diagnosis" text NOT NULL, "treatment" text NOT NULL, "notes" text, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_c5b78e9424d9bc68464f6a12103" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_1a32b10865e22d4b59b92aebe4" ON "consultations"  ("medical_record_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_4894c8c0927142c3ba91f74de0" ON "consultations"  ("professional_id") `);
        await queryRunner.query(`ALTER TABLE "medical_records" ADD CONSTRAINT "FK_43e2800e756c913a6c7a07cc271" FOREIGN KEY ("patient_id") REFERENCES "patients"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "consultations" ADD CONSTRAINT "FK_1a32b10865e22d4b59b92aebe41" FOREIGN KEY ("medical_record_id") REFERENCES "medical_records"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "consultations" ADD CONSTRAINT "FK_4894c8c0927142c3ba91f74de08" FOREIGN KEY ("professional_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "consultations" DROP CONSTRAINT "FK_4894c8c0927142c3ba91f74de08"`);
        await queryRunner.query(`ALTER TABLE "consultations" DROP CONSTRAINT "FK_1a32b10865e22d4b59b92aebe41"`);
        await queryRunner.query(`ALTER TABLE "medical_records" DROP CONSTRAINT "FK_43e2800e756c913a6c7a07cc271"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_4894c8c0927142c3ba91f74de0"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_1a32b10865e22d4b59b92aebe4"`);
        await queryRunner.query(`DROP TABLE "consultations"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_43e2800e756c913a6c7a07cc27"`);
        await queryRunner.query(`DROP TABLE "medical_records"`);
    }

}
