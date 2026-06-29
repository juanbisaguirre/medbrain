import { MigrationInterface, QueryRunner } from "typeorm";

export class AddPrescriptions1782689440750 implements MigrationInterface {
    name = 'AddPrescriptions1782689440750'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "prescriptions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "consultation_id" uuid NOT NULL, "tenant_id" character varying NOT NULL, "patient_id" uuid NOT NULL, "professional_id" uuid NOT NULL, "date" TIMESTAMP NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_097b2cc2f2b7e56825468188503" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_e3442ce8d995f050ee83a52075" ON "prescriptions"  ("consultation_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_416055516c115bc14cf34f012d" ON "prescriptions"  ("tenant_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_9389db557647131856661f7d7b" ON "prescriptions"  ("patient_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_d8793efacef41ac7bc24f02675" ON "prescriptions"  ("professional_id") `);
        await queryRunner.query(`CREATE TABLE "prescription_items" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "prescription_id" uuid NOT NULL, "medicineName" character varying(255) NOT NULL, "dosage" character varying(255) NOT NULL, "frequency" character varying(255) NOT NULL, "duration" character varying(255) NOT NULL, CONSTRAINT "PK_6216831f49afc381b3934c9672c" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_a603d92d4a8459db5fbe45a4ae" ON "prescription_items"  ("prescription_id") `);
        await queryRunner.query(`CREATE TABLE "invoice_items" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "invoice_id" uuid NOT NULL, "description" character varying(255) NOT NULL, "quantity" integer NOT NULL DEFAULT '1', "unit_price" numeric(10,2) NOT NULL, "total_price" numeric(10,2) NOT NULL, CONSTRAINT "PK_53b99f9e0e2945e69de1a12b75a" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_dc991d555664682cfe892eea2c" ON "invoice_items"  ("invoice_id") `);
        await queryRunner.query(`CREATE TABLE "warehouses" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "branch_id" uuid NOT NULL, "name" character varying(150) NOT NULL, "type" character varying(50) NOT NULL DEFAULT 'GENERAL', CONSTRAINT "PK_56ae21ee2432b2270b48867e4be" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_09106b8068aeaf74fa33666df8" ON "warehouses"  ("tenant_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_d1a87bf9de7503bb1b6fc0cb85" ON "warehouses"  ("branch_id") `);
        await queryRunner.query(`CREATE TABLE "inventory_items" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "name" character varying(255) NOT NULL, "sku" character varying(100), "category" character varying(50) NOT NULL, "min_stock_level" integer NOT NULL DEFAULT '0', "base_price" numeric(10,2) NOT NULL DEFAULT '0', CONSTRAINT "PK_cf2f451407242e132547ac19169" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_94386c86b5a42f94b076ff4bcd" ON "inventory_items"  ("tenant_id") `);
        await queryRunner.query(`CREATE TABLE "inventory_batches" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "item_id" uuid NOT NULL, "warehouse_id" uuid NOT NULL, "batch_number" character varying(100) NOT NULL, "expiration_date" date, "current_quantity" integer NOT NULL DEFAULT '0', "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_1b670b7f687d8b8c58ef8d4629a" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_df9c67302148072b1ee1113d3e" ON "inventory_batches"  ("item_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_acf4184d2246fe1d167f5b9729" ON "inventory_batches"  ("warehouse_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_8c13bb440f11048656aef9fca7" ON "inventory_batches"  ("expiration_date") `);
        await queryRunner.query(`CREATE TABLE "stock_movements" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "batch_id" uuid NOT NULL, "movement_type" character varying(20) NOT NULL, "quantity" integer NOT NULL, "reference_document" character varying(100), "performed_by" uuid NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_57a26b190618550d8e65fb860e7" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_64c67f927d872a7e19700ab663" ON "stock_movements"  ("batch_id") `);
        await queryRunner.query(`ALTER TABLE "professional_profiles" ADD "base_price" numeric(10,2) NOT NULL DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "prescriptions" ADD CONSTRAINT "FK_e3442ce8d995f050ee83a520755" FOREIGN KEY ("consultation_id") REFERENCES "consultations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "prescriptions" ADD CONSTRAINT "FK_9389db557647131856661f7d7b5" FOREIGN KEY ("patient_id") REFERENCES "patients"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "prescriptions" ADD CONSTRAINT "FK_d8793efacef41ac7bc24f026753" FOREIGN KEY ("professional_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "prescription_items" ADD CONSTRAINT "FK_a603d92d4a8459db5fbe45a4aea" FOREIGN KEY ("prescription_id") REFERENCES "prescriptions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "invoice_items" ADD CONSTRAINT "FK_dc991d555664682cfe892eea2c1" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "warehouses" ADD CONSTRAINT "FK_09106b8068aeaf74fa33666df8f" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "warehouses" ADD CONSTRAINT "FK_d1a87bf9de7503bb1b6fc0cb859" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "inventory_items" ADD CONSTRAINT "FK_94386c86b5a42f94b076ff4bcdf" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "inventory_batches" ADD CONSTRAINT "FK_df9c67302148072b1ee1113d3e1" FOREIGN KEY ("item_id") REFERENCES "inventory_items"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "inventory_batches" ADD CONSTRAINT "FK_acf4184d2246fe1d167f5b9729a" FOREIGN KEY ("warehouse_id") REFERENCES "warehouses"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "stock_movements" ADD CONSTRAINT "FK_64c67f927d872a7e19700ab6637" FOREIGN KEY ("batch_id") REFERENCES "inventory_batches"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "stock_movements" ADD CONSTRAINT "FK_8a1479840f8ba413f8d5c95c52e" FOREIGN KEY ("performed_by") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "stock_movements" DROP CONSTRAINT "FK_8a1479840f8ba413f8d5c95c52e"`);
        await queryRunner.query(`ALTER TABLE "stock_movements" DROP CONSTRAINT "FK_64c67f927d872a7e19700ab6637"`);
        await queryRunner.query(`ALTER TABLE "inventory_batches" DROP CONSTRAINT "FK_acf4184d2246fe1d167f5b9729a"`);
        await queryRunner.query(`ALTER TABLE "inventory_batches" DROP CONSTRAINT "FK_df9c67302148072b1ee1113d3e1"`);
        await queryRunner.query(`ALTER TABLE "inventory_items" DROP CONSTRAINT "FK_94386c86b5a42f94b076ff4bcdf"`);
        await queryRunner.query(`ALTER TABLE "warehouses" DROP CONSTRAINT "FK_d1a87bf9de7503bb1b6fc0cb859"`);
        await queryRunner.query(`ALTER TABLE "warehouses" DROP CONSTRAINT "FK_09106b8068aeaf74fa33666df8f"`);
        await queryRunner.query(`ALTER TABLE "invoice_items" DROP CONSTRAINT "FK_dc991d555664682cfe892eea2c1"`);
        await queryRunner.query(`ALTER TABLE "prescription_items" DROP CONSTRAINT "FK_a603d92d4a8459db5fbe45a4aea"`);
        await queryRunner.query(`ALTER TABLE "prescriptions" DROP CONSTRAINT "FK_d8793efacef41ac7bc24f026753"`);
        await queryRunner.query(`ALTER TABLE "prescriptions" DROP CONSTRAINT "FK_9389db557647131856661f7d7b5"`);
        await queryRunner.query(`ALTER TABLE "prescriptions" DROP CONSTRAINT "FK_e3442ce8d995f050ee83a520755"`);
        await queryRunner.query(`ALTER TABLE "professional_profiles" DROP COLUMN "base_price"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_64c67f927d872a7e19700ab663"`);
        await queryRunner.query(`DROP TABLE "stock_movements"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_8c13bb440f11048656aef9fca7"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_acf4184d2246fe1d167f5b9729"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_df9c67302148072b1ee1113d3e"`);
        await queryRunner.query(`DROP TABLE "inventory_batches"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_94386c86b5a42f94b076ff4bcd"`);
        await queryRunner.query(`DROP TABLE "inventory_items"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_d1a87bf9de7503bb1b6fc0cb85"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_09106b8068aeaf74fa33666df8"`);
        await queryRunner.query(`DROP TABLE "warehouses"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_dc991d555664682cfe892eea2c"`);
        await queryRunner.query(`DROP TABLE "invoice_items"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_a603d92d4a8459db5fbe45a4ae"`);
        await queryRunner.query(`DROP TABLE "prescription_items"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_d8793efacef41ac7bc24f02675"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_9389db557647131856661f7d7b"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_416055516c115bc14cf34f012d"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_e3442ce8d995f050ee83a52075"`);
        await queryRunner.query(`DROP TABLE "prescriptions"`);
    }

}
