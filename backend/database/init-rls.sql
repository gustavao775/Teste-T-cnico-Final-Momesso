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

ALTER TABLE "company" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "company" FORCE ROW LEVEL SECURITY;
ALTER TABLE "user" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "user" FORCE ROW LEVEL SECURITY;
ALTER TABLE "machine" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "machine" FORCE ROW LEVEL SECURITY;

CREATE POLICY company_select_policy
ON "company"
FOR SELECT
USING (
  current_setting('app.current_user_role', true) = 'ADMIN'
  OR "id" = NULLIF(current_setting('app.current_company_id', true), '')::uuid
);

CREATE POLICY company_insert_policy
ON "company"
FOR INSERT
WITH CHECK (
  current_setting('app.current_user_role', true) = 'ADMIN'
);

CREATE POLICY company_update_policy
ON "company"
FOR UPDATE
USING (
  current_setting('app.current_user_role', true) = 'ADMIN'
  OR "id" = NULLIF(current_setting('app.current_company_id', true), '')::uuid
)
WITH CHECK (
  current_setting('app.current_user_role', true) = 'ADMIN'
);

CREATE POLICY company_delete_policy
ON "company"
FOR DELETE
USING (
  current_setting('app.current_user_role', true) = 'ADMIN'
);

CREATE POLICY user_select_policy
ON "user"
FOR SELECT
USING (
  current_setting('app.current_user_role', true) = 'ADMIN'
  OR "companyId" = NULLIF(current_setting('app.current_company_id', true), '')::uuid
);

CREATE POLICY user_insert_policy
ON "user"
FOR INSERT
WITH CHECK (
  current_setting('app.current_user_role', true) = 'ADMIN'
  OR "companyId" = NULLIF(current_setting('app.current_company_id', true), '')::uuid
);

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
);

CREATE POLICY user_delete_policy
ON "user"
FOR DELETE
USING (
  current_setting('app.current_user_role', true) = 'ADMIN'
  OR "companyId" = NULLIF(current_setting('app.current_company_id', true), '')::uuid
);

CREATE POLICY machine_select_policy
ON "machine"
FOR SELECT
USING (
  current_setting('app.current_user_role', true) = 'ADMIN'
  OR "companyId" = NULLIF(current_setting('app.current_company_id', true), '')::uuid
);

CREATE POLICY machine_insert_policy
ON "machine"
FOR INSERT
WITH CHECK (
  current_setting('app.current_user_role', true) = 'ADMIN'
  OR "companyId" = NULLIF(current_setting('app.current_company_id', true), '')::uuid
);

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
);

CREATE POLICY machine_delete_policy
ON "machine"
FOR DELETE
USING (
  current_setting('app.current_user_role', true) = 'ADMIN'
  OR "companyId" = NULLIF(current_setting('app.current_company_id', true), '')::uuid
);
