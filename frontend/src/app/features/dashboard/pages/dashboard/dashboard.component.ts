import { Component, OnInit, computed, inject, signal, DestroyRef } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, startWith } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';

import { AuthService } from '../../../../core/services/auth.service';
import { CompanyService } from '../../../../core/services/company.service';
import { DashboardService } from '../../services/dashboard.service';
import { Company } from '../../../../core/models/company.model';

import { StatCardComponent } from '../../components/stat-card/stat-card.component';
import { ChartsComponent } from '../../components/charts/charts.component';
import { RecentActivitiesComponent } from '../../components/recent-activities/recent-activities.component';
import { AlertsComponent } from '../../components/alerts/alerts.component';

import { DashboardStats, CompanyDistribution, RecentActivity, DashboardAlerts } from '../../models/dashboard.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    StatCardComponent,
    ChartsComponent,
    RecentActivitiesComponent,
    AlertsComponent,
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly dashboardService = inject(DashboardService);
  private readonly companyService = inject(CompanyService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly authService = inject(AuthService);

  // States
  protected readonly stats = signal<DashboardStats | null>(null);
  protected readonly machinesByCompany = signal<CompanyDistribution[]>([]);
  protected readonly usersByCompany = signal<CompanyDistribution[]>([]);
  protected readonly recentActivities = signal<RecentActivity[]>([]);
  protected readonly alerts = signal<DashboardAlerts>({
    machinesWithoutResponsible: [],
    companiesWithoutUsers: [],
    machinesWithoutPatrimonio: [],
    incompleteRegistrations: [],
  });

  protected readonly companies = signal<Company[]>([]);
  protected readonly loading = signal(false);
  protected readonly errorMessage = signal('');

  // Form for global filters
  protected readonly filterForm = this.formBuilder.group({
    companyId: [''],
    startDate: [''],
    endDate: [''],
  });

  // Computed helper for status chart input
  protected readonly activeVsInactiveMachines = computed(() => {
    const data = this.stats();
    return {
      active: data?.activeMachines ?? 0,
      inactive: data?.inactiveMachines ?? 0,
    };
  });

  ngOnInit() {
    // Load companies list for admin filter dropdown
    if (this.authService.isAdmin()) {
      this.companyService.getAll().subscribe({
        next: (companies) => this.companies.set(companies),
        error: (err) => console.error('Erro ao carregar empresas:', err),
      });
    } else {
      // Force non-admin filter context to their own company
      const user = this.authService.currentUser();
      if (user) {
        this.filterForm.patchValue({ companyId: user.companyId });
      }
    }

    // Set up reactive dashboard updates based on filters
    this.filterForm.valueChanges
      .pipe(
        startWith(this.filterForm.value),
        debounceTime(200),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((filters) => {
        this.fetchDashboardData(
          filters.companyId || '',
          filters.startDate || '',
          filters.endDate || ''
        );
      });
  }

  private fetchDashboardData(companyId: string, startDate: string, endDate: string) {
    this.loading.set(true);
    this.errorMessage.set('');

    // Fetch dashboard statistics
    this.dashboardService.getStats(companyId, startDate, endDate).subscribe({
      next: (res) => this.stats.set(res),
      error: (err) => this.handleError('estatísticas', err),
    });

    // Fetch chart distributions
    this.dashboardService.getMachinesByCompany(companyId, startDate, endDate).subscribe({
      next: (res) => this.machinesByCompany.set(res),
      error: (err) => this.handleError('distribuição de máquinas', err),
    });

    this.dashboardService.getUsersByCompany(companyId, startDate, endDate).subscribe({
      next: (res) => this.usersByCompany.set(res),
      error: (err) => this.handleError('distribuição de usuários', err),
    });

    // Fetch recent activities
    this.dashboardService.getRecentActivities(companyId, startDate, endDate).subscribe({
      next: (res) => this.recentActivities.set(res),
      error: (err) => this.handleError('atividades recentes', err),
    });

    // Fetch alerts
    this.dashboardService.getAlerts(companyId).subscribe({
      next: (res) => {
        this.alerts.set(res);
        this.loading.set(false);
      },
      error: (err) => {
        this.handleError('alertas', err);
        this.loading.set(false);
      },
    });
  }

  private handleError(section: string, error: any) {
    console.error(`Erro ao carregar ${section}:`, error);
    this.errorMessage.set(`Não foi possível carregar os dados de ${section}. Verifique a conexão.`);
  }

  protected clearFilters() {
    this.filterForm.reset({
      companyId: this.authService.isAdmin() ? '' : this.authService.currentUser()?.companyId ?? '',
      startDate: '',
      endDate: '',
    });
  }
}
