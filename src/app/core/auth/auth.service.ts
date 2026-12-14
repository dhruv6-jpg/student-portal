import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, switchMap, tap } from 'rxjs';
import { publicRequest } from '../http/http-context.tokens';
import { ApiService } from '../services/api.service';
import {
  AuthUser,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  UserResponse,
} from './auth.models';
import { decodeToken } from './jwt';
import { TokenStorage } from './token-storage.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly storage = inject(TokenStorage);
  private readonly router = inject(Router);

  private readonly _token = signal<string | null>(null);
  private expiryTimer?: ReturnType<typeof setTimeout>;

  readonly token = this._token.asReadonly();
  readonly user = computed<AuthUser | null>(() => {
    const token = this._token();
    return token ? decodeToken(token) : null;
  });
  readonly isAuthenticated = computed(() => {
    const user = this.user();
    return !!user && user.expiresAt > Date.now();
  });

  constructor() {
    const stored = this.storage.get();
    if (stored) this.setToken(stored);
  }

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.api
      .post<LoginResponse>('auth/login', request, { context: publicRequest() })
      .pipe(tap((res) => this.setToken(res.accessToken)));
  }

  /** Registers, then signs the new user straight in. */
  register(request: RegisterRequest): Observable<LoginResponse> {
    return this.api
      .post<UserResponse>('auth/register', request, { context: publicRequest() })
      .pipe(switchMap(() => this.login(request)));
  }

  /** GET /auth/me – server-side view of the current user. */
  me(): Observable<{ id: string; email: string }> {
    return this.api.get('auth/me');
  }

  logout(options: { returnUrl?: string } = {}): void {
    this.clear();
    const queryParams = options.returnUrl ? { returnUrl: options.returnUrl } : undefined;
    this.router.navigate(['/auth/login'], { queryParams });
  }

  private setToken(token: string): void {
    const user = decodeToken(token);
    if (!user || user.expiresAt <= Date.now()) {
      this.clear();
      return;
    }
    this.storage.set(token);
    this._token.set(token);

    // Sign out automatically when the token expires.
    clearTimeout(this.expiryTimer);
    this.expiryTimer = setTimeout(
      () => this.logout({ returnUrl: this.router.url }),
      Math.min(user.expiresAt - Date.now(), 2 ** 31 - 1),
    );
  }

  private clear(): void {
    clearTimeout(this.expiryTimer);
    this.storage.clear();
    this._token.set(null);
  }
}
