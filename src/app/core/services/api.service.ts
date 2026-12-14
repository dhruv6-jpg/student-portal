import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { APP_CONFIG } from '../config/app-config.token';

type QueryParams = Record<string, string | number | boolean>;

export interface RequestOptions {
  context?: HttpContext;
}

/**
 * Thin wrapper over HttpClient that prefixes every call with the configured API base URL.
 * Feature data-access services depend on this instead of HttpClient directly.
 */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(APP_CONFIG).apiBaseUrl.replace(/\/$/, '');

  get<T>(path: string, params?: QueryParams, options: RequestOptions = {}): Observable<T> {
    return this.http.get<T>(this.url(path), {
      params: params ? new HttpParams({ fromObject: params }) : undefined,
      context: options.context,
    });
  }

  post<T>(path: string, body: unknown = null, options: RequestOptions = {}): Observable<T> {
    return this.http.post<T>(this.url(path), body, { context: options.context });
  }

  put<T>(path: string, body: unknown, options: RequestOptions = {}): Observable<T> {
    return this.http.put<T>(this.url(path), body, { context: options.context });
  }

  delete<T = void>(path: string, options: RequestOptions = {}): Observable<T> {
    return this.http.delete<T>(this.url(path), { context: options.context });
  }

  /** True when the URL targets this API (used to decide whether to attach the bearer token). */
  isApiUrl(url: string): boolean {
    return url === this.baseUrl || url.startsWith(this.baseUrl + '/');
  }

  private url(path: string): string {
    return `${this.baseUrl}/${path.replace(/^\//, '')}`;
  }
}
