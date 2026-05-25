export interface DashboardStats {
  totalCompanies: number;
  totalUsers: number;
  totalMachines: number;
  activeMachines: number;
  inactiveMachines: number;
  adminUsers: number;
}

export interface CompanyDistribution {
  companyName: string;
  count: number;
}

export interface RecentActivity {
  name: string;
  type: 'EMPRESA' | 'USUARIO' | 'MAQUINA';
  createdAt: string;
}

export interface DashboardAlerts {
  machinesWithoutResponsible: { id: string; name: string }[];
  companiesWithoutUsers: { id: string; name: string }[];
  machinesWithoutPatrimonio: { id: string; name: string }[];
  incompleteRegistrations: { id: string; name: string; type: string; detail: string }[];
}
