import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';
import { provideRouter } from '@angular/router';
import { authInterceptor } from '../interceptors/auth.interceptor';
import { ApiService } from '../services/api.service';
import { AuthService } from './auth.service';

@Component({ template: '' })
class Blank {}

function fakeJwt(claims: Record<string, unknown>): string {
  const b64 = (o: unknown) =>
    btoa(JSON.stringify(o)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
  return `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64(claims)}.signature`;
}

describe('AuthService + authInterceptor', () => {
  let auth: AuthService;
  let http: HttpTestingController;
  const validToken = fakeJwt({
    sub: '7',
    email: 'a@b.io',
    exp: Math.floor(Date.now() / 1000) + 3600,
  });

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'auth/login', component: Blank }]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    auth = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('stores the token and exposes the user after login', () => {
    auth.login({ email: 'a@b.io', password: 'secret123' }).subscribe();
    const req = http.expectOne('/api/auth/login');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({ accessToken: validToken });

    expect(auth.isAuthenticated()).toBe(true);
    expect(auth.user()?.email).toBe('a@b.io');
    expect(localStorage.getItem('student-portal.access-token')).toBe(validToken);
  });

  it('attaches the bearer token to API requests', () => {
    auth.login({ email: 'a@b.io', password: 'secret123' }).subscribe();
    http.expectOne('/api/auth/login').flush({ accessToken: validToken });

    TestBed.inject(ApiService).get('students').subscribe();
    const req = http.expectOne('/api/students');
    expect(req.request.headers.get('Authorization')).toBe(`Bearer ${validToken}`);
    req.flush([]);
  });

  it('signs out on 401 from a protected endpoint', () => {
    auth.login({ email: 'a@b.io', password: 'secret123' }).subscribe();
    http.expectOne('/api/auth/login').flush({ accessToken: validToken });

    TestBed.inject(ApiService)
      .get('students')
      .subscribe({ error: () => undefined });
    http.expectOne('/api/students').flush(null, { status: 401, statusText: 'Unauthorized' });

    expect(auth.isAuthenticated()).toBe(false);
    expect(localStorage.getItem('student-portal.access-token')).toBeNull();
  });

  it('ignores an expired stored token', () => {
    auth.login({ email: 'a@b.io', password: 'x' }).subscribe();
    http.expectOne('/api/auth/login').flush({ accessToken: fakeJwt({ sub: '1', exp: 1 }) });
    expect(auth.isAuthenticated()).toBe(false);
  });
});
