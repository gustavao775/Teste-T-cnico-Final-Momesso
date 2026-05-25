import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddMachineFields1716390200000 implements MigrationInterface {
  name = 'AddMachineFields1716390200000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "machine" ADD COLUMN "patrimonio" character varying`);
    await queryRunner.query(`ALTER TABLE "machine" ADD COLUMN "model" character varying`);
    await queryRunner.query(`ALTER TABLE "machine" ADD COLUMN "status" character varying NOT NULL DEFAULT 'ACTIVE'`);
    await queryRunner.query(`ALTER TABLE "machine" ADD COLUMN "responsibleId" uuid`);
    await queryRunner.query(`
      ALTER TABLE "machine"
      ADD CONSTRAINT "FK_machine_responsible"
      FOREIGN KEY ("responsibleId")
      REFERENCES "user"("id")
      ON DELETE SET NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "machine" DROP CONSTRAINT "FK_machine_responsible"`);
    await queryRunner.query(`ALTER TABLE "machine" DROP COLUMN "responsibleId"`);
    await queryRunner.query(`ALTER TABLE "machine" DROP COLUMN "status"`);
    await queryRunner.query(`ALTER TABLE "machine" DROP COLUMN "model"`);
    await queryRunner.query(`ALTER TABLE "machine" DROP COLUMN "patrimonio"`);
  }
}
