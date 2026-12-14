import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { PUBLIC_ENDPOINT } from '../http/http-context.tokens';
import { ApiService } from '../services/api.service';

/**
 * Attaches `Authorization: Bearer <token>` to API requests and signs the user out
 * when the API rejects the token (401).
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const api = inject(ApiService);
  const router = inject(Router);

  const isPublic = req.context.get(PUBLIC_ENDPOINT);
  const token = auth.token();
  if (!isPublic && token && api.isApiUrl(req.url)) {
    req = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
  }

  return next(req).pipe(
    catchError((err: { status?: number }) => {
      if (err?.status === 401 && !isPublic) {
        auth.logout({ returnUrl: router.url });
      }
      return throwError(() => err);
    }),
  );
};
