import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Machine, MachinePayload } from '../models/machine.model';

@Injectable({ providedIn: 'root' })
export class MachineService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/machines`;

  getAll() {
    return this.http.get<Machine[]>(this.apiUrl);
  }

  create(payload: MachinePayload) {
    return this.http.post<Machine>(this.apiUrl, payload);
  }

  update(id: string, payload: MachinePayload) {
    return this.http.patch<Machine>(`${this.apiUrl}/${id}`, payload);
  }

  remove(id: string) {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`);
  }
}
