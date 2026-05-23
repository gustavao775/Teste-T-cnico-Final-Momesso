import { MigrationInterface, QueryRunner } from 'typeorm';

export class EnableRls1716390100000 implements MigrationInterface {
  name = 'EnableRls1716390100000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE OR REPLACE FUNCTION authenticate_user(user_email text)
      RETURNS TABLE (
        "id" uuid,
        "name" character varying,
        "email" character varying,
        "password" character varying,
        "role" "public"."user_role",
        "companyId" uuid,
        "createdAt" timestamptz
      )
      LANGUAGE plpgsql
      SECURITY DEFINER
      SET search_path = public
      AS $$
      BEGIN
        RETURN QUERY
        SELECT u.id, u.name, u.email, u.password, u.role, u."companyId", u."createdAt"
        FROM "user" u
        WHERE lower(u.email) = lower(user_email)
        LIMIT 1;
      END;
      $$;
    `);

    await queryRunner.query(`ALTER TABLE "company" ENABLE ROW LEVEL SECURITY`);
    await queryRunner.query(`ALTER TABLE "company" FORCE ROW LEVEL SECURITY`);
    await queryRunner.query(`ALTER TABLE "user" ENABLE ROW LEVEL SECURITY`);
    await queryRunner.query(`ALTER TABLE "user" FORCE ROW LEVEL SECURITY`);
    await queryRunner.query(`ALTER TABLE "machine" ENABLE ROW LEVEL SECURITY`);
    await queryRunner.query(`ALTER TABLE "machine" FORCE ROW LEVEL SECURITY`);

    await queryRunner.query(`
      CREATE POLICY company_select_policy
      ON "company"
      FOR SELECT
      USING (
        current_setting('app.current_user_role', true) = 'ADMIN'
        OR "id" = NULLIF(current_setting('app.current_company_id', true), '')::uuid
      )
    `);
    await queryRunner.query(`
      CREATE POLICY company_insert_policy
      ON "company"
      FOR INSERT
      WITH CHECK (
        current_setting('app.current_user_role', true) = 'ADMIN'
      )
    `);
    await queryRunner.query(`
      CREATE POLICY company_update_policy
      ON "company"
      FOR UPDATE
      USING (
        current_setting('app.current_user_role', true) = 'ADMIN'
        OR "id" = NULLIF(current_setting('app.current_company_id', true), '')::uuid
      )
      WITH CHECK (
        current_setting('app.current_user_role', true) = 'ADMIN'
      )
    `);
    await queryRunner.query(`
      CREATE POLICY company_delete_policy
      ON "company"
      FOR DELETE
      USING (
        current_setting('app.current_user_role', true) = 'ADMIN'
      )
    `);

    await queryRunner.query(`
      CREATE POLICY user_select_policy
      ON "user"
      FOR SELECT
      USING (
        current_setting('app.current_user_role', true) = 'ADMIN'
        OR "companyId" = NULLIF(current_setting('app.current_company_id', true), '')::uuid
      )
    `);
    await queryRunner.query(`
      CREATE POLICY user_insert_policy
      ON "user"
      FOR INSERT
      WITH CHECK (
        current_setting('app.current_user_role', true) = 'ADMIN'
        OR "companyId" = NULLIF(current_setting('app.current_company_id', true), '')::uuid
      )
    `);
    await queryRunner.query(`
      CREATE POLICY user_update_policy
      ON "user"
      FOR UPDATE
      USING (
        current_setting('app.current_user_role', true) = 'ADMIN'
        OR "companyId" = NULLIF(current_setting('app.current_company_id', true), '')::uuid
      )
      WITH CHECK (
        current_setting('app.current_user_role', true) = 'ADMIN'
        OR "companyId" = NULLIF(current_setting('app.current_company_id', true), '')::uuid
      )
    `);
    await queryRunner.query(`
      CREATE POLICY user_delete_policy
      ON "user"
      FOR DELETE
      USING (
        current_setting('app.current_user_role', true) = 'ADMIN'
        OR "companyId" = NULLIF(current_setting('app.current_company_id', true), '')::uuid
      )
    `);

    await queryRunner.query(`
      CREATE POLICY machine_select_policy
      ON "machine"
      FOR SELECT
      USING (
        current_setting('app.current_user_role', true) = 'ADMIN'
        OR "companyId" = NULLIF(current_setting('app.current_company_id', true), '')::uuid
      )
    `);
    await queryRunner.query(`
      CREATE POLICY machine_insert_policy
      ON "machine"
      FOR INSERT
      WITH CHECK (
        current_setting('app.current_user_role', true) = 'ADMIN'
        OR "companyId" = NULLIF(current_setting('app.current_company_id', true), '')::uuid
      )
    `);
    await queryRunner.query(`
      CREATE POLICY machine_update_policy
      ON "machine"
      FOR UPDATE
      USING (
        current_setting('app.current_user_role', true) = 'ADMIN'
        OR "companyId" = NULLIF(current_setting('app.current_company_id', true), '')::uuid
      )
      WITH CHECK (
        current_setting('app.current_user_role', true) = 'ADMIN'
        OR "companyId" = NULLIF(current_setting('app.current_company_id', true), '')::uuid
      )
    `);
    await queryRunner.query(`
      CREATE POLICY machine_delete_policy
      ON "machine"
      FOR DELETE
      USING (
        current_setting('app.current_user_role', true) = 'ADMIN'
        OR "companyId" = NULLIF(current_setting('app.current_company_id', true), '')::uuid
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP POLICY IF EXISTS machine_delete_policy ON "machine"`);
    await queryRunner.query(`DROP POLICY IF EXISTS machine_update_policy ON "machine"`);
    await queryRunner.query(`DROP POLICY IF EXISTS machine_insert_policy ON "machine"`);
    await queryRunner.query(`DROP POLICY IF EXISTS machine_select_policy ON "machine"`);
    await queryRunner.query(`DROP POLICY IF EXISTS user_delete_policy ON "user"`);
    await queryRunner.query(`DROP POLICY IF EXISTS user_update_policy ON "user"`);
    await queryRunner.query(`DROP POLICY IF EXISTS user_insert_policy ON "user"`);
    await queryRunner.query(`DROP POLICY IF EXISTS user_select_policy ON "user"`);
    await queryRunner.query(`DROP POLICY IF EXISTS company_delete_policy ON "company"`);
    await queryRunner.query(`DROP POLICY IF EXISTS company_update_policy ON "company"`);
    await queryRunner.query(`DROP POLICY IF EXISTS company_insert_policy ON "company"`);
    await queryRunner.query(`DROP POLICY IF EXISTS company_select_policy ON "company"`);

    await queryRunner.query(`ALTER TABLE "machine" NO FORCE ROW LEVEL SECURITY`);
    await queryRunner.query(`ALTER TABLE "machine" DISABLE ROW LEVEL SECURITY`);
    await queryRunner.query(`ALTER TABLE "user" NO FORCE ROW LEVEL SECURITY`);
    await queryRunner.query(`ALTER TABLE "user" DISABLE ROW LEVEL SECURITY`);
    await queryRunner.query(`ALTER TABLE "company" NO FORCE ROW LEVEL SECURITY`);
    await queryRunner.query(`ALTER TABLE "company" DISABLE ROW LEVEL SECURITY`);
    await queryRunner.query(`DROP FUNCTION IF EXISTS authenticate_user(text)`);
  }
}
