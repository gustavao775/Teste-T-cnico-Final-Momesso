import { Injectable } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { AuthenticatedUser } from '../common/interfaces/authenticated-user.interface';

@Injectable()
export class RlsService {
  constructor(private readonly dataSource: DataSource) {}

  async withUserContext<T>(
    currentUser: AuthenticatedUser,
    callback: (manager: EntityManager) => Promise<T>,
  ): Promise<T> {
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      await queryRunner.query(`SELECT set_config('app.current_user_id', $1, true)`, [
        currentUser.id,
      ]);
      await queryRunner.query(`SELECT set_config('app.current_user_role', $1, true)`, [
        currentUser.role,
      ]);
      await queryRunner.query(`SELECT set_config('app.current_company_id', $1, true)`, [
        currentUser.companyId,
      ]);

      const result = await callback(queryRunner.manager);

      await queryRunner.commitTransaction();
      return result;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
