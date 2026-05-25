import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { AuthenticatedUser } from '../common/interfaces/authenticated-user.interface';
import { UserRole } from '../common/enums/user-role.enum';
import { handleDatabaseError } from '../common/utils/database-error.util';
import { RlsService } from '../database/rls.service';
import { Company } from './entities/company.entity';

@Injectable()
export class CompanyService {
  constructor(private readonly rlsService: RlsService) {}

  async create(createCompanyDto: CreateCompanyDto, currentUser: AuthenticatedUser) {
    this.ensureAdmin(currentUser);

    try {
      return await this.rlsService.withUserContext(currentUser, async (manager) => {
        const repository = manager.getRepository(Company);
        const company = repository.create(createCompanyDto);
        const savedCompany = await repository.save(company);

        return repository.findOneByOrFail({ id: savedCompany.id });
      });
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async findAll(currentUser: AuthenticatedUser) {
    return this.rlsService.withUserContext(currentUser, async (manager) => {
      const where: any = {};
      if (currentUser.role !== UserRole.ADMIN) {
        where.id = currentUser.companyId;
      }
      return manager.getRepository(Company).find({
        where,
        order: { createdAt: 'DESC' },
      });
    });
  }

  async findOne(id: string, currentUser: AuthenticatedUser) {
    return this.rlsService.withUserContext(currentUser, async (manager) => {
      const where: any = { id };
      if (currentUser.role !== UserRole.ADMIN) {
        where.id = currentUser.companyId;
      }
      const company = await manager.getRepository(Company).findOne({
        where,
      });

      if (!company) {
        throw new NotFoundException('Empresa não encontrada.');
      }

      return company;
    });
  }

  async update(
    id: string,
    updateCompanyDto: UpdateCompanyDto,
    currentUser: AuthenticatedUser,
  ) {
    this.ensureAdmin(currentUser);

    try {
      return await this.rlsService.withUserContext(currentUser, async (manager) => {
        const repository = manager.getRepository(Company);
        const company = await repository.findOne({ where: { id } });

        if (!company) {
          throw new NotFoundException('Empresa não encontrada.');
        }

        Object.assign(company, updateCompanyDto);
        await repository.save(company);

        return repository.findOneByOrFail({ id });
      });
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async remove(id: string, currentUser: AuthenticatedUser) {
    this.ensureAdmin(currentUser);

    return this.rlsService.withUserContext(currentUser, async (manager) => {
      const repository = manager.getRepository(Company);
      const company = await repository.findOne({ where: { id } });

      if (!company) {
        throw new NotFoundException('Empresa não encontrada.');
      }

      await repository.remove(company);

      return { message: 'Empresa removida com sucesso.' };
    });
  }

  private ensureAdmin(currentUser: AuthenticatedUser) {
    if (currentUser.role !== UserRole.ADMIN) {
      throw new ForbiddenException('Apenas administradores podem gerenciar empresas.');
    }
  }
}
