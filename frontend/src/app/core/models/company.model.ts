export interface Company {
  id: string;
  name: string;
  cnpj: string;
  createdAt: string;
}

export interface CompanyPayload {
  name: string;
  cnpj: string;
}
