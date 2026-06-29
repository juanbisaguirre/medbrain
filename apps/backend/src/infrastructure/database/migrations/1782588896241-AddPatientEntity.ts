import { MigrationInterface, QueryRunner } from "typeorm";

export class AddPatientEntity1782588896241 implements MigrationInterface {
    name = 'AddPatientEntity1782588896241'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "patients" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "first_name" character varying NOT NULL, "last_name" character varying NOT NULL, "document_id" character varying NOT NULL, "email" character varying, "phone" character varying, "birth_date" date NOT NULL, "biological_sex" character varying(10) NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, CONSTRAINT "PK_a7f0b9fcbb3469d5ec0b0aceaa7" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_21b4c71c7ab2d8ac04be7691a4" ON "patients"  ("tenant_id") `);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_2deabb80b51645b4dc89474c28" ON "patients"  ("tenant_id", "document_id") `);
        await queryRunner.query(`ALTER TABLE "patients" ADD CONSTRAINT "FK_21b4c71c7ab2d8ac04be7691a42" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "patients" DROP CONSTRAINT "FK_21b4c71c7ab2d8ac04be7691a42"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_2deabb80b51645b4dc89474c28"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_21b4c71c7ab2d8ac04be7691a4"`);
        await queryRunner.query(`DROP TABLE "patients"`);
    }

}
