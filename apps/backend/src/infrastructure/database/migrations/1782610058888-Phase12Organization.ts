import { MigrationInterface, QueryRunner } from "typeorm";

export class Phase12Organization1782610058888 implements MigrationInterface {
    name = 'Phase12Organization1782610058888'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "branches" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "name" character varying(150) NOT NULL, "address" text, "phone" character varying(50), "is_active" boolean NOT NULL DEFAULT true, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_7f37d3b42defea97f1df0d19535" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_fda619979f40a6a44fc9baf02c" ON "branches"  ("tenant_id") `);
        await queryRunner.query(`CREATE TABLE "rooms" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "branch_id" uuid NOT NULL, "name" character varying(100) NOT NULL, "floor" character varying(50), CONSTRAINT "PK_0368a2d7c215f2d0458a54933f2" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_d660a352f1befcb3f97bf24a84" ON "rooms"  ("branch_id") `);
        await queryRunner.query(`CREATE TABLE "specialties" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "name" character varying(100) NOT NULL, "description" text, CONSTRAINT "PK_ba01cec5aa8ac48778a1d097e98" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_8b38f767bf32701d79b738834c" ON "specialties"  ("tenant_id") `);
        await queryRunner.query(`CREATE TABLE "professional_specialties" ("professional_id" uuid NOT NULL, "specialty_id" uuid NOT NULL, CONSTRAINT "PK_5628e3402c7a03f1b422a9a146d" PRIMARY KEY ("professional_id", "specialty_id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_df2ec3898f9c874a5e5278667f" ON "professional_specialties"  ("professional_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_7ce1103c67ea34ec7c82115ff5" ON "professional_specialties"  ("specialty_id") `);
        await queryRunner.query(`CREATE TABLE "professional_branches" ("professional_id" uuid NOT NULL, "branch_id" uuid NOT NULL, CONSTRAINT "PK_bf9876e5d3d54bab2b5f6a6b13e" PRIMARY KEY ("professional_id", "branch_id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_9e4b1a6ebd5cbc305851cb889d" ON "professional_branches"  ("professional_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_8d98793833b2ef50c7dc380934" ON "professional_branches"  ("branch_id") `);
        await queryRunner.query(`ALTER TABLE "professional_profiles" ADD "medical_license" character varying(50)`);
        await queryRunner.query(`ALTER TABLE "professional_profiles" ADD "digital_signature_hash" text`);
        await queryRunner.query(`ALTER TABLE "branches" ADD CONSTRAINT "FK_fda619979f40a6a44fc9baf02c3" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "rooms" ADD CONSTRAINT "FK_d660a352f1befcb3f97bf24a84a" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "specialties" ADD CONSTRAINT "FK_8b38f767bf32701d79b738834c2" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "professional_specialties" ADD CONSTRAINT "FK_df2ec3898f9c874a5e5278667f0" FOREIGN KEY ("professional_id") REFERENCES "professional_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "professional_specialties" ADD CONSTRAINT "FK_7ce1103c67ea34ec7c82115ff56" FOREIGN KEY ("specialty_id") REFERENCES "specialties"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "professional_branches" ADD CONSTRAINT "FK_9e4b1a6ebd5cbc305851cb889d7" FOREIGN KEY ("professional_id") REFERENCES "professional_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "professional_branches" ADD CONSTRAINT "FK_8d98793833b2ef50c7dc3809345" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "professional_branches" DROP CONSTRAINT "FK_8d98793833b2ef50c7dc3809345"`);
        await queryRunner.query(`ALTER TABLE "professional_branches" DROP CONSTRAINT "FK_9e4b1a6ebd5cbc305851cb889d7"`);
        await queryRunner.query(`ALTER TABLE "professional_specialties" DROP CONSTRAINT "FK_7ce1103c67ea34ec7c82115ff56"`);
        await queryRunner.query(`ALTER TABLE "professional_specialties" DROP CONSTRAINT "FK_df2ec3898f9c874a5e5278667f0"`);
        await queryRunner.query(`ALTER TABLE "specialties" DROP CONSTRAINT "FK_8b38f767bf32701d79b738834c2"`);
        await queryRunner.query(`ALTER TABLE "rooms" DROP CONSTRAINT "FK_d660a352f1befcb3f97bf24a84a"`);
        await queryRunner.query(`ALTER TABLE "branches" DROP CONSTRAINT "FK_fda619979f40a6a44fc9baf02c3"`);
        await queryRunner.query(`ALTER TABLE "professional_profiles" DROP COLUMN "digital_signature_hash"`);
        await queryRunner.query(`ALTER TABLE "professional_profiles" DROP COLUMN "medical_license"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_8d98793833b2ef50c7dc380934"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_9e4b1a6ebd5cbc305851cb889d"`);
        await queryRunner.query(`DROP TABLE "professional_branches"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_7ce1103c67ea34ec7c82115ff5"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_df2ec3898f9c874a5e5278667f"`);
        await queryRunner.query(`DROP TABLE "professional_specialties"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_8b38f767bf32701d79b738834c"`);
        await queryRunner.query(`DROP TABLE "specialties"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_d660a352f1befcb3f97bf24a84"`);
        await queryRunner.query(`DROP TABLE "rooms"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_fda619979f40a6a44fc9baf02c"`);
        await queryRunner.query(`DROP TABLE "branches"`);
    }

}
