export interface Machine {
  id: string;
  name: string;
  serialNumber: string;
  companyId: string;
  patrimonio?: string;
  model?: string;
  status?: string; // 'ACTIVE' | 'INACTIVE'
  responsibleId?: string | null;
  responsible?: { id: string; name: string; email: string } | null;
  createdAt: string;
}

export interface MachinePayload {
  name: string;
  serialNumber: string;
  companyId: string;
  patrimonio?: string;
  model?: string;
  status?: string;
  responsibleId?: string | null;
}
