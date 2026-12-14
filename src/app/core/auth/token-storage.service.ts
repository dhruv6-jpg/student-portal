import { Injectable } from '@angular/core';

const TOKEN_KEY = 'student-portal.access-token';

/** Persists the access token. Swap the implementation here (e.g. sessionStorage) without touching callers. */
@Injectable({ providedIn: 'root' })
export class TokenStorage {
  get(): string | null {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  }

  set(token: string): void {
    localStorage.setItem(TOKEN_KEY, token);
  }

  clear(): void {
    localStorage.removeItem(TOKEN_KEY);
  }
}
