import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateMachineDto } from './dto/create-machine.dto';
import { UpdateMachineDto } from './dto/update-machine.dto';
import { AuthenticatedUser } from '../common/interfaces/authenticated-user.interface';
import { UserRole } from '../common/enums/user-role.enum';
import { handleDatabaseError } from '../common/utils/database-error.util';
import { RlsService } from '../database/rls.service';
import { Machine } from './entities/machine.entity';

@Injectable()
export class MachineService {
  constructor(private readonly rlsService: RlsService) {}

  async create(createMachineDto: CreateMachineDto, currentUser: AuthenticatedUser) {
    if (currentUser.role !== UserRole.ADMIN) {
      createMachineDto.companyId = currentUser.companyId;
    }
    this.ensureUserCanManageCompany(currentUser, createMachineDto.companyId);

    try {
      return await this.rlsService.withUserContext(currentUser, async (manager) => {
        const repository = manager.getRepository(Machine);
        const machine = repository.create(createMachineDto);
        const savedMachine = await repository.save(machine);

        return repository.findOneOrFail({
          where: { id: savedMachine.id },
          relations: ['responsible'],
        });
      });
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async findAll(currentUser: AuthenticatedUser) {
    return this.rlsService.withUserContext(currentUser, async (manager) => {
      const where: any = {};
      if (currentUser.role !== UserRole.ADMIN) {
        where.companyId = currentUser.companyId;
      }
      return manager.getRepository(Machine).find({
        where,
        relations: ['responsible'],
        order: { createdAt: 'DESC' },
      });
    });
  }

  async findOne(id: string, currentUser: AuthenticatedUser) {
    return this.rlsService.withUserContext(currentUser, async (manager) => {
      const where: any = { id };
      if (currentUser.role !== UserRole.ADMIN) {
        where.companyId = currentUser.companyId;
      }
      const machine = await manager.getRepository(Machine).findOne({
        where,
        relations: ['responsible'],
      });

      if (!machine) {
        throw new NotFoundException('Máquina não encontrada.');
      }

      return machine;
    });
  }

  async update(
    id: string,
    updateMachineDto: UpdateMachineDto,
    currentUser: AuthenticatedUser,
  ) {
    if (currentUser.role !== UserRole.ADMIN) {
      updateMachineDto.companyId = currentUser.companyId;
    }
    if (updateMachineDto.companyId) {
      this.ensureUserCanManageCompany(currentUser, updateMachineDto.companyId);
    }

    try {
      return await this.rlsService.withUserContext(currentUser, async (manager) => {
        const repository = manager.getRepository(Machine);
        const where: any = { id };
        if (currentUser.role !== UserRole.ADMIN) {
          where.companyId = currentUser.companyId;
        }
        const machine = await repository.findOne({ where });

        if (!machine) {
          throw new NotFoundException('Máquina não encontrada.');
        }

        // Handle setting responsibleId to null explicitly if passed as null
        Object.assign(machine, updateMachineDto);
        await repository.save(machine);

        return repository.findOneOrFail({
          where: { id },
          relations: ['responsible'],
        });
      });
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async remove(id: string, currentUser: AuthenticatedUser) {
    return this.rlsService.withUserContext(currentUser, async (manager) => {
      const repository = manager.getRepository(Machine);
      const where: any = { id };
      if (currentUser.role !== UserRole.ADMIN) {
        where.companyId = currentUser.companyId;
      }
      const machine = await repository.findOne({ where });

      if (!machine) {
        throw new NotFoundException('Máquina não encontrada.');
      }

      await repository.remove(machine);

      return { message: 'Máquina removida com sucesso.' };
    });
  }

  private ensureUserCanManageCompany(currentUser: AuthenticatedUser, companyId: string) {
    if (currentUser.role === UserRole.USER && currentUser.companyId !== companyId) {
      throw new ForbiddenException(
        'Usuários comuns só podem manipular registros da própria empresa.',
      );
    }
  }
}
