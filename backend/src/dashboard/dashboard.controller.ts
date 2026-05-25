import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../common/interfaces/authenticated-user.interface';
import { DashboardService } from './dashboard.service';

@UseGuards(JwtAuthGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('stats')
  getStats(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Query('companyId') companyId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.dashboardService.getStats(currentUser, companyId, startDate, endDate);
  }

  @Get('machines-by-company')
  getMachinesByCompany(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Query('companyId') companyId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.dashboardService.getMachinesByCompany(currentUser, companyId, startDate, endDate);
  }

  @Get('users-by-company')
  getUsersByCompany(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Query('companyId') companyId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.dashboardService.getUsersByCompany(currentUser, companyId, startDate, endDate);
  }

  @Get('recent-activities')
  getRecentActivities(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Query('companyId') companyId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.dashboardService.getRecentActivities(currentUser, companyId, startDate, endDate);
  }

  @Get('alerts')
  getAlerts(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Query('companyId') companyId?: string,
  ) {
    return this.dashboardService.getAlerts(currentUser, companyId);
  }
}
