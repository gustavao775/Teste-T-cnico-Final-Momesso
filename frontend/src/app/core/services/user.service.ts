import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { UpdateUserPayload, User, UserPayload } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/users`;

  getAll() {
    return this.http.get<User[]>(this.apiUrl);
  }

  create(payload: UserPayload) {
    return this.http.post<User>(this.apiUrl, payload);
  }

  update(id: string, payload: UpdateUserPayload) {
    return this.http.patch<User>(`${this.apiUrl}/${id}`, payload);
  }

  remove(id: string) {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`);
  }
}
