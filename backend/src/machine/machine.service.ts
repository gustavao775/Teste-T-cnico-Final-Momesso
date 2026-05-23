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
    this.ensureUserCanManageCompany(currentUser, createMachineDto.companyId);

    try {
      return await this.rlsService.withUserContext(currentUser, async (manager) => {
        const repository = manager.getRepository(Machine);
        const machine = repository.create(createMachineDto);
        const savedMachine = await repository.save(machine);

        return repository.findOneByOrFail({ id: savedMachine.id });
      });
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async findAll(currentUser: AuthenticatedUser) {
    return this.rlsService.withUserContext(currentUser, async (manager) =>
      manager.getRepository(Machine).find({
        order: { createdAt: 'DESC' },
      }),
    );
  }

  async findOne(id: string, currentUser: AuthenticatedUser) {
    return this.rlsService.withUserContext(currentUser, async (manager) => {
      const machine = await manager.getRepository(Machine).findOne({
        where: { id },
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
    if (updateMachineDto.companyId) {
      this.ensureUserCanManageCompany(currentUser, updateMachineDto.companyId);
    }

    try {
      return await this.rlsService.withUserContext(currentUser, async (manager) => {
        const repository = manager.getRepository(Machine);
        const machine = await repository.findOne({ where: { id } });

        if (!machine) {
          throw new NotFoundException('Máquina não encontrada.');
        }

        Object.assign(machine, updateMachineDto);
        await repository.save(machine);

        return repository.findOneByOrFail({ id });
      });
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async remove(id: string, currentUser: AuthenticatedUser) {
    return this.rlsService.withUserContext(currentUser, async (manager) => {
      const repository = manager.getRepository(Machine);
      const machine = await repository.findOne({ where: { id } });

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
