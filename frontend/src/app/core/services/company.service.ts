import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Company, CompanyPayload } from '../models/company.model';

@Injectable({ providedIn: 'root' })
export class CompanyService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/companies`;

  getAll() {
    return this.http.get<Company[]>(this.apiUrl);
  }

  create(payload: CompanyPayload) {
    return this.http.post<Company>(this.apiUrl, payload);
  }

  update(id: string, payload: CompanyPayload) {
    return this.http.patch<Company>(`${this.apiUrl}/${id}`, payload);
  }

  remove(id: string) {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`);
  }
}
