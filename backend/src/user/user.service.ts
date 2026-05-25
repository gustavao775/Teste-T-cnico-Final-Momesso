import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { AuthenticatedUser } from '../common/interfaces/authenticated-user.interface';
import { UserRole } from '../common/enums/user-role.enum';
import { handleDatabaseError } from '../common/utils/database-error.util';
import { RlsService } from '../database/rls.service';
import { User } from './entities/user.entity';

@Injectable()
export class UserService {
  constructor(private readonly rlsService: RlsService) {}

  async create(createUserDto: CreateUserDto, currentUser: AuthenticatedUser) {
    if (currentUser.role !== UserRole.ADMIN) {
      createUserDto.companyId = currentUser.companyId;
    }
    this.ensureUserCanManageCompany(currentUser, createUserDto.companyId);

    try {
      return await this.rlsService.withUserContext(currentUser, async (manager) => {
        const repository = manager.getRepository(User);
        const user = repository.create({
          ...createUserDto,
          email: createUserDto.email.toLowerCase().trim(),
          password: await bcrypt.hash(createUserDto.password, 10),
        });

        const savedUser = await repository.save(user);
        const persistedUser = await repository.findOne({ where: { id: savedUser.id } });

        if (!persistedUser) {
          throw new NotFoundException('Usuário não encontrado após criação.');
        }

        return this.toResponse(persistedUser);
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
      const users = await manager.getRepository(User).find({
        where,
        order: { createdAt: 'DESC' },
      });

      return users.map((user) => this.toResponse(user));
    });
  }

  async findOne(id: string, currentUser: AuthenticatedUser) {
    return this.rlsService.withUserContext(currentUser, async (manager) => {
      const where: any = { id };
      if (currentUser.role !== UserRole.ADMIN) {
        where.companyId = currentUser.companyId;
      }
      const user = await manager.getRepository(User).findOne({
        where,
      });

      if (!user) {
        throw new NotFoundException('Usuário não encontrado.');
      }

      return this.toResponse(user);
    });
  }

  async update(
    id: string,
    updateUserDto: UpdateUserDto,
    currentUser: AuthenticatedUser,
  ) {
    if (currentUser.role !== UserRole.ADMIN) {
      // Non-admins cannot move users to another company
      updateUserDto.companyId = currentUser.companyId;
    }
    if (updateUserDto.companyId) {
      this.ensureUserCanManageCompany(currentUser, updateUserDto.companyId);
    }

    try {
      return await this.rlsService.withUserContext(currentUser, async (manager) => {
        const repository = manager.getRepository(User);
        const where: any = { id };
        if (currentUser.role !== UserRole.ADMIN) {
          where.companyId = currentUser.companyId;
        }
        const user = await repository.findOne({ where });

        if (!user) {
          throw new NotFoundException('Usuário não encontrado.');
        }

        if (updateUserDto.name !== undefined) {
          user.name = updateUserDto.name;
        }

        if (updateUserDto.email !== undefined) {
          user.email = updateUserDto.email.toLowerCase().trim();
        }

        if (updateUserDto.role !== undefined) {
          user.role = updateUserDto.role;
        }

        if (updateUserDto.companyId !== undefined) {
          user.companyId = updateUserDto.companyId;
        }

        if (updateUserDto.password) {
          user.password = await bcrypt.hash(updateUserDto.password, 10);
        }

        await repository.save(user);

        const persistedUser = await repository.findOne({ where });

        if (!persistedUser) {
          throw new NotFoundException('Usuário não encontrado após atualização.');
        }

        return this.toResponse(persistedUser);
      });
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  async remove(id: string, currentUser: AuthenticatedUser) {
    return this.rlsService.withUserContext(currentUser, async (manager) => {
      const repository = manager.getRepository(User);
      const where: any = { id };
      if (currentUser.role !== UserRole.ADMIN) {
        where.companyId = currentUser.companyId;
      }
      const user = await repository.findOne({ where });

      if (!user) {
        throw new NotFoundException('Usuário não encontrado.');
      }

      await repository.remove(user);

      return { message: 'Usuário removido com sucesso.' };
    });
  }

  private ensureUserCanManageCompany(currentUser: AuthenticatedUser, companyId: string) {
    if (currentUser.role === UserRole.USER && currentUser.companyId !== companyId) {
      throw new ForbiddenException(
        'Usuários comuns só podem manipular registros da própria empresa.',
      );
    }
  }

  private toResponse(user: User) {
    const { password: _password, company: _company, ...response } = user as User & {
      password?: string;
      company?: unknown;
    };

    return response;
  }
}
