import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { DataSourceOptions } from 'typeorm';
import { Company } from '../company/entities/company.entity';
import { Machine } from '../machine/entities/machine.entity';
import { User } from '../user/entities/user.entity';

export function getDatabaseConfig(): DataSourceOptions & TypeOrmModuleOptions {
  return {
    type: 'postgres',
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 5432),
    username: process.env.DB_USERNAME ?? 'postgres',
    password: process.env.DB_PASSWORD ?? 'postgres',
    database: process.env.DB_NAME ?? 'momesso',
    entities: [Company, User, Machine],
    migrations: [`${__dirname}/migrations/*{.ts,.js}`],
    migrationsTableName: 'typeorm_migrations',
    synchronize: false,
  };
}
