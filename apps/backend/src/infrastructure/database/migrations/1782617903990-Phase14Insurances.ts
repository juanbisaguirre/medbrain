import { MigrationInterface, QueryRunner } from "typeorm";

export class Phase14Insurances1782617903990 implements MigrationInterface {
    name = 'Phase14Insurances1782617903990'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "health_insurances" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "name" character varying(150) NOT NULL, "code" character varying(50), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_ea672bb1dc10675ffc7790c4ff4" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_8a284340c81b85552463497f6a" ON "health_insurances"  ("tenant_id") `);
        await queryRunner.query(`CREATE TABLE "health_insurance_plans" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "insurance_id" uuid NOT NULL, "name" character varying(150) NOT NULL, "requires_token" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_4f133a3d0be17a23e70ea2b5a4c" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_413361265c5d5fcba1356b54ce" ON "health_insurance_plans"  ("insurance_id") `);
        await queryRunner.query(`CREATE TABLE "patient_insurances" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "patient_id" uuid NOT NULL, "plan_id" uuid NOT NULL, "affiliate_number" character varying(100) NOT NULL, "is_primary" boolean NOT NULL DEFAULT false, "expiration_date" date, CONSTRAINT "PK_ca27a06a47c4b34d0ca63311714" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_484878785c461fc566f5c978db" ON "patient_insurances"  ("patient_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_39c0d093fb7a00a49af2dad808" ON "patient_insurances"  ("plan_id") `);
        await queryRunner.query(`ALTER TABLE "health_insurances" ADD CONSTRAINT "FK_8a284340c81b85552463497f6a4" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "health_insurance_plans" ADD CONSTRAINT "FK_413361265c5d5fcba1356b54cee" FOREIGN KEY ("insurance_id") REFERENCES "health_insurances"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "patient_insurances" ADD CONSTRAINT "FK_484878785c461fc566f5c978db0" FOREIGN KEY ("patient_id") REFERENCES "patients"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "patient_insurances" ADD CONSTRAINT "FK_39c0d093fb7a00a49af2dad808f" FOREIGN KEY ("plan_id") REFERENCES "health_insurance_plans"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "patient_insurances" DROP CONSTRAINT "FK_39c0d093fb7a00a49af2dad808f"`);
        await queryRunner.query(`ALTER TABLE "patient_insurances" DROP CONSTRAINT "FK_484878785c461fc566f5c978db0"`);
        await queryRunner.query(`ALTER TABLE "health_insurance_plans" DROP CONSTRAINT "FK_413361265c5d5fcba1356b54cee"`);
        await queryRunner.query(`ALTER TABLE "health_insurances" DROP CONSTRAINT "FK_8a284340c81b85552463497f6a4"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_39c0d093fb7a00a49af2dad808"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_484878785c461fc566f5c978db"`);
        await queryRunner.query(`DROP TABLE "patient_insurances"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_413361265c5d5fcba1356b54ce"`);
        await queryRunner.query(`DROP TABLE "health_insurance_plans"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_8a284340c81b85552463497f6a"`);
        await queryRunner.query(`DROP TABLE "health_insurances"`);
    }

}
