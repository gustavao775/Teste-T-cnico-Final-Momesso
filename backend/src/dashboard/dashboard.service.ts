import { Injectable } from '@nestjs/common';
import { RlsService } from '../database/rls.service';
import { AuthenticatedUser } from '../common/interfaces/authenticated-user.interface';
import { UserRole } from '../common/enums/user-role.enum';
import { Company } from '../company/entities/company.entity';
import { User } from '../user/entities/user.entity';
import { Machine } from '../machine/entities/machine.entity';

@Injectable()
export class DashboardService {
  constructor(private readonly rlsService: RlsService) {}

  async getStats(currentUser: AuthenticatedUser, companyId?: string, startDate?: string, endDate?: string) {
    const targetCompanyId = currentUser.role !== UserRole.ADMIN ? currentUser.companyId : companyId;

    return this.rlsService.withUserContext(currentUser, async (manager) => {
      // 1. Total Companies
      const companiesQuery = manager.getRepository(Company).createQueryBuilder('company');
      if (targetCompanyId) {
        companiesQuery.andWhere('company.id = :companyId', { companyId: targetCompanyId });
      }
      if (startDate) {
        companiesQuery.andWhere('company.createdAt >= :startDate', { startDate: new Date(startDate) });
      }
      if (endDate) {
        companiesQuery.andWhere('company.createdAt <= :endDate', { endDate: new Date(endDate) });
      }
      const totalCompanies = await companiesQuery.getCount();

      // 2. Users
      const usersQuery = manager.getRepository(User).createQueryBuilder('user');
      if (targetCompanyId) {
        usersQuery.andWhere('user.companyId = :companyId', { companyId: targetCompanyId });
      }
      if (startDate) {
        usersQuery.andWhere('user.createdAt >= :startDate', { startDate: new Date(startDate) });
      }
      if (endDate) {
        usersQuery.andWhere('user.createdAt <= :endDate', { endDate: new Date(endDate) });
      }
      const totalUsers = await usersQuery.getCount();

      // 3. Admin Users
      const adminUsersQuery = manager.getRepository(User).createQueryBuilder('user')
        .andWhere('user.role = :role', { role: UserRole.ADMIN });
      if (targetCompanyId) {
        adminUsersQuery.andWhere('user.companyId = :companyId', { companyId: targetCompanyId });
      }
      if (startDate) {
        adminUsersQuery.andWhere('user.createdAt >= :startDate', { startDate: new Date(startDate) });
      }
      if (endDate) {
        adminUsersQuery.andWhere('user.createdAt <= :endDate', { endDate: new Date(endDate) });
      }
      const adminUsers = await adminUsersQuery.getCount();

      // 4. Machines
      const machinesQuery = manager.getRepository(Machine).createQueryBuilder('machine');
      if (targetCompanyId) {
        machinesQuery.andWhere('machine.companyId = :companyId', { companyId: targetCompanyId });
      }
      if (startDate) {
        machinesQuery.andWhere('machine.createdAt >= :startDate', { startDate: new Date(startDate) });
      }
      if (endDate) {
        machinesQuery.andWhere('machine.createdAt <= :endDate', { endDate: new Date(endDate) });
      }
      const totalMachines = await machinesQuery.getCount();

      // 5. Active Machines
      const activeMachinesQuery = manager.getRepository(Machine).createQueryBuilder('machine')
        .andWhere('machine.status = :status', { status: 'ACTIVE' });
      if (targetCompanyId) {
        activeMachinesQuery.andWhere('machine.companyId = :companyId', { companyId: targetCompanyId });
      }
      if (startDate) {
        activeMachinesQuery.andWhere('machine.createdAt >= :startDate', { startDate: new Date(startDate) });
      }
      if (endDate) {
        activeMachinesQuery.andWhere('machine.createdAt <= :endDate', { endDate: new Date(endDate) });
      }
      const activeMachines = await activeMachinesQuery.getCount();

      // 6. Inactive Machines
      const inactiveMachinesQuery = manager.getRepository(Machine).createQueryBuilder('machine')
        .andWhere('machine.status = :status', { status: 'INACTIVE' });
      if (targetCompanyId) {
        inactiveMachinesQuery.andWhere('machine.companyId = :companyId', { companyId: targetCompanyId });
      }
      if (startDate) {
        inactiveMachinesQuery.andWhere('machine.createdAt >= :startDate', { startDate: new Date(startDate) });
      }
      if (endDate) {
        inactiveMachinesQuery.andWhere('machine.createdAt <= :endDate', { endDate: new Date(endDate) });
      }
      const inactiveMachines = await inactiveMachinesQuery.getCount();

      return {
        totalCompanies,
        totalUsers,
        totalMachines,
        activeMachines,
        inactiveMachines,
        adminUsers,
      };
    });
  }

  async getMachinesByCompany(currentUser: AuthenticatedUser, companyId?: string, startDate?: string, endDate?: string) {
    const targetCompanyId = currentUser.role !== UserRole.ADMIN ? currentUser.companyId : companyId;

    return this.rlsService.withUserContext(currentUser, async (manager) => {
      const query = manager.getRepository(Machine).createQueryBuilder('machine')
        .select('company.name', 'companyName')
        .addSelect('COUNT(machine.id)', 'count')
        .innerJoin('machine.company', 'company')
        .groupBy('company.name');

      if (targetCompanyId) {
        query.andWhere('machine.companyId = :companyId', { companyId: targetCompanyId });
      }
      if (startDate) {
        query.andWhere('machine.createdAt >= :startDate', { startDate: new Date(startDate) });
      }
      if (endDate) {
        query.andWhere('machine.createdAt <= :endDate', { endDate: new Date(endDate) });
      }

      const results = await query.getRawMany();
      return results.map((r) => ({
        companyName: r.companyName,
        count: Number(r.count),
      }));
    });
  }

  async getUsersByCompany(currentUser: AuthenticatedUser, companyId?: string, startDate?: string, endDate?: string) {
    const targetCompanyId = currentUser.role !== UserRole.ADMIN ? currentUser.companyId : companyId;

    return this.rlsService.withUserContext(currentUser, async (manager) => {
      const query = manager.getRepository(User).createQueryBuilder('user')
        .select('company.name', 'companyName')
        .addSelect('COUNT(user.id)', 'count')
        .innerJoin('user.company', 'company')
        .groupBy('company.name');

      if (targetCompanyId) {
        query.andWhere('user.companyId = :companyId', { companyId: targetCompanyId });
      }
      if (startDate) {
        query.andWhere('user.createdAt >= :startDate', { startDate: new Date(startDate) });
      }
      if (endDate) {
        query.andWhere('user.createdAt <= :endDate', { endDate: new Date(endDate) });
      }

      const results = await query.getRawMany();
      return results.map((r) => ({
        companyName: r.companyName,
        count: Number(r.count),
      }));
    });
  }

  async getRecentActivities(currentUser: AuthenticatedUser, companyId?: string, startDate?: string, endDate?: string) {
    const targetCompanyId = currentUser.role !== UserRole.ADMIN ? currentUser.companyId : companyId;

    return this.rlsService.withUserContext(currentUser, async (manager) => {
      // Query recent companies
      const companiesQuery = manager.getRepository(Company).createQueryBuilder('company');
      if (targetCompanyId) {
        companiesQuery.andWhere('company.id = :companyId', { companyId: targetCompanyId });
      }
      if (startDate) {
        companiesQuery.andWhere('company.createdAt >= :startDate', { startDate: new Date(startDate) });
      }
      if (endDate) {
        companiesQuery.andWhere('company.createdAt <= :endDate', { endDate: new Date(endDate) });
      }
      const recentCompanies = await companiesQuery.orderBy('company.createdAt', 'DESC').limit(5).getMany();

      // Query recent users
      const usersQuery = manager.getRepository(User).createQueryBuilder('user');
      if (targetCompanyId) {
        usersQuery.andWhere('user.companyId = :companyId', { companyId: targetCompanyId });
      }
      if (startDate) {
        usersQuery.andWhere('user.createdAt >= :startDate', { startDate: new Date(startDate) });
      }
      if (endDate) {
        usersQuery.andWhere('user.createdAt <= :endDate', { endDate: new Date(endDate) });
      }
      const recentUsers = await usersQuery.orderBy('user.createdAt', 'DESC').limit(5).getMany();

      // Query recent machines
      const machinesQuery = manager.getRepository(Machine).createQueryBuilder('machine');
      if (targetCompanyId) {
        machinesQuery.andWhere('machine.companyId = :companyId', { companyId: targetCompanyId });
      }
      if (startDate) {
        machinesQuery.andWhere('machine.createdAt >= :startDate', { startDate: new Date(startDate) });
      }
      if (endDate) {
        machinesQuery.andWhere('machine.createdAt <= :endDate', { endDate: new Date(endDate) });
      }
      const recentMachines = await machinesQuery.orderBy('machine.createdAt', 'DESC').limit(5).getMany();

      const activities = [
        ...recentCompanies.map((c) => ({ name: c.name, type: 'EMPRESA', createdAt: c.createdAt })),
        ...recentUsers.map((u) => ({ name: u.name, type: 'USUARIO', createdAt: u.createdAt })),
        ...recentMachines.map((m) => ({ name: m.name, type: 'MAQUINA', createdAt: m.createdAt })),
      ];

      return activities
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 10);
    });
  }

  async getAlerts(currentUser: AuthenticatedUser, companyId?: string) {
    const targetCompanyId = currentUser.role !== UserRole.ADMIN ? currentUser.companyId : companyId;

    return this.rlsService.withUserContext(currentUser, async (manager) => {
      // Machines without responsible
      const machinesWithoutRespQuery = manager.getRepository(Machine).createQueryBuilder('machine')
        .where('machine.responsibleId IS NULL');
      if (targetCompanyId) {
        machinesWithoutRespQuery.andWhere('machine.companyId = :companyId', { companyId: targetCompanyId });
      }
      const machinesWithoutResponsible = await machinesWithoutRespQuery.getMany();

      // Companies without users
      let companiesWithoutUsers: Company[] = [];
      if (currentUser.role === UserRole.ADMIN) {
        const companiesQuery = manager.getRepository(Company).createQueryBuilder('company')
          .leftJoin('company.users', 'user')
          .where('user.id IS NULL');
        if (targetCompanyId) {
          companiesQuery.andWhere('company.id = :companyId', { companyId: targetCompanyId });
        }
        companiesWithoutUsers = await companiesQuery.getMany();
      }

      // Machines without patrimonio
      const machinesWithoutPatrimonioQuery = manager.getRepository(Machine).createQueryBuilder('machine')
        .where('(machine.patrimonio IS NULL OR machine.patrimonio = :empty)', { empty: '' });
      if (targetCompanyId) {
        machinesWithoutPatrimonioQuery.andWhere('machine.companyId = :companyId', { companyId: targetCompanyId });
      }
      const machinesWithoutPatrimonio = await machinesWithoutPatrimonioQuery.getMany();

      // Incomplete registrations
      const incompleteRegistrations: any[] = [];

      // Check incomplete companies
      const companiesIncompleteQuery = manager.getRepository(Company).createQueryBuilder('company')
        .where('(company.cnpj IS NULL OR company.cnpj = :empty OR company.name IS NULL OR company.name = :empty)', { empty: '' });
      if (targetCompanyId) {
        companiesIncompleteQuery.andWhere('company.id = :companyId', { companyId: targetCompanyId });
      }
      const incompleteCompanies = await companiesIncompleteQuery.getMany();
      incompleteRegistrations.push(...incompleteCompanies.map((c) => ({ id: c.id, name: c.name, type: 'EMPRESA', detail: 'CNPJ ou Nome em branco' })));

      // Check incomplete users
      const usersIncompleteQuery = manager.getRepository(User).createQueryBuilder('user')
        .where('(user.name IS NULL OR user.name = :empty OR user.email IS NULL OR user.email = :empty)', { empty: '' });
      if (targetCompanyId) {
        usersIncompleteQuery.andWhere('user.companyId = :companyId', { companyId: targetCompanyId });
      }
      const incompleteUsers = await usersIncompleteQuery.getMany();
      incompleteRegistrations.push(...incompleteUsers.map((u) => ({ id: u.id, name: u.name, type: 'USUARIO', detail: 'Nome ou E-mail em branco' })));

      // Check incomplete machines
      const machinesIncompleteQuery = manager.getRepository(Machine).createQueryBuilder('machine')
        .where('(machine.name IS NULL OR machine.name = :empty OR machine.serialNumber IS NULL OR machine.serialNumber = :empty)', { empty: '' });
      if (targetCompanyId) {
        machinesIncompleteQuery.andWhere('machine.companyId = :companyId', { companyId: targetCompanyId });
      }
      const incompleteMachines = await machinesIncompleteQuery.getMany();
      incompleteRegistrations.push(...incompleteMachines.map((m) => ({ id: m.id, name: m.name, type: 'MAQUINA', detail: 'Nome ou Número de Série em branco' })));

      return {
        machinesWithoutResponsible: machinesWithoutResponsible.map((m) => ({ id: m.id, name: m.name })),
        companiesWithoutUsers: companiesWithoutUsers.map((c) => ({ id: c.id, name: c.name })),
        machinesWithoutPatrimonio: machinesWithoutPatrimonio.map((m) => ({ id: m.id, name: m.name })),
        incompleteRegistrations,
      };
    });
  }
}
