INSERT INTO "company" ("id", "name", "cnpj")
VALUES (
  '11111111-1111-1111-1111-111111111111',
  'Momesso Seed Company',
  '00.000.000/0001-00'
)
ON CONFLICT ("cnpj") DO NOTHING;

INSERT INTO "user" ("id", "name", "email", "password", "role", "companyId")
VALUES (
  '22222222-2222-2222-2222-222222222222',
  'Administrador',
  'admin@momesso.com',
  '$2b$10$w812HJag1XE9GJNIwEEy3ey5cArTcUO2JXCnt7DfVW7dV7QZ9JS0m',
  'ADMIN',
  '11111111-1111-1111-1111-111111111111'
)
ON CONFLICT ("email") DO NOTHING;
