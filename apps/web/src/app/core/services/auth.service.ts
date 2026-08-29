import { Injectable, signal, inject, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { TokenService } from '../token.service';
import { environment } from '../../../environments/environment';

export interface AuthUser {
  id:    string;
  name:  string;
  email: string;
  role:  'admin' | 'manager' | 'member' | 'viewer';
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http         = inject(HttpClient);
  private router       = inject(Router);
  private tokenService = inject(TokenService);

  private _user = signal<AuthUser | null>(null);

  readonly currentUser    = this._user.asReadonly();
  readonly isAuthenticated = computed(() => !!this._user());

  login(email: string, password: string): Observable<any> {
    return this.http.post<{ user: AuthUser; accessToken: string }>(
      `${environment.apiUrl}/auth/login`,
      { email, password },
      { withCredentials: true },
    ).pipe(
      tap(({ user, accessToken }) => {
        this.tokenService.setAccessToken(accessToken);
        this._user.set(user);
      }),
    );
  }

  register(email: string, password: string, name: string): Observable<any> {
    return this.http.post<{ user: AuthUser; accessToken: string }>(
      `${environment.apiUrl}/auth/register`,
      { email, password, name },
      { withCredentials: true },
    ).pipe(
      tap(({ user, accessToken }) => {
        this.tokenService.setAccessToken(accessToken);
        this._user.set(user);
      }),
    );
  }

  refreshToken(): Observable<{ accessToken: string }> {
    return this.http.post<{ accessToken: string }>(
      `${environment.apiUrl}/auth/refresh`,
      {},
      { withCredentials: true },
    ).pipe(
      tap(({ accessToken }) => this.tokenService.setAccessToken(accessToken)),
    );
  }

  logout(): void {
    this.http.post(`${environment.apiUrl}/auth/logout`, {}, { withCredentials: true })
      .subscribe({ error: () => {} });
    this.tokenService.clearAccessToken();
    this._user.set(null);
    this.router.navigate(['/auth/login']);
  }

  loadCurrentUser(): Observable<any> {
    return this.http.get<{ user: AuthUser }>(`${environment.apiUrl}/auth/me`).pipe(
      tap(({ user }) => this._user.set(user)),
    );
  }
}
