import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { map, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse, AuthUser, LoginPayload } from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly tokenStorageKey = 'momesso_token';
  private readonly userStorageKey = 'momesso_user';

  private readonly currentUserSignal = signal<AuthUser | null>(this.readStoredUser());

  readonly currentUser = this.currentUserSignal.asReadonly();
  readonly isAdmin = computed(() => this.currentUserSignal()?.role === 'ADMIN');

  login(payload: LoginPayload) {
    return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/login`, payload).pipe(
      tap((response) => {
        const token = this.extractToken(response);

        if (!token) {
          throw new Error('Token JWT não retornado pelo backend.');
        }

        this.setSession(token, response.user);
        console.debug('[auth] login success', {
          email: response.user.email,
          tokenStored: Boolean(this.getToken()),
        });
      }),
      map(() => void 0),
    );
  }

  logout() {
    this.clearSession();
    this.router.navigate(['/login']);
  }

  getToken() {
    const token = localStorage.getItem(this.tokenStorageKey);

    if (!token || token === 'undefined' || token === 'null') {
      return null;
    }

    return token;
  }

  isAuthenticated() {
    return Boolean(this.getToken());
  }

  private readStoredUser(): AuthUser | null {
    const userJson = localStorage.getItem(this.userStorageKey);

    if (!userJson) {
      return null;
    }

    try {
      return JSON.parse(userJson) as AuthUser;
    } catch {
      localStorage.removeItem(this.userStorageKey);
      return null;
    }
  }

  private setSession(token: string, user: AuthUser) {
    localStorage.setItem(this.tokenStorageKey, token);
    localStorage.setItem(this.userStorageKey, JSON.stringify(user));
    this.currentUserSignal.set(user);
  }

  private clearSession() {
    localStorage.removeItem(this.tokenStorageKey);
    localStorage.removeItem(this.userStorageKey);
    this.currentUserSignal.set(null);
  }

  private extractToken(response: AuthResponse) {
    return response.accessToken ?? response.access_token ?? null;
  }
}
