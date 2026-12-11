import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ApiError } from '../models/api-error.model';
import { NotificationService } from '../services/notification.service';

/**
 * Converts HttpErrorResponse (incl. ASP.NET Core ValidationProblemDetails) into ApiError,
 * shows a toast for non-validation failures and rethrows so callers can react.
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const notify = inject(NotificationService);

  return next(req).pipe(
    catchError((err: unknown) => {
      if (!(err instanceof HttpErrorResponse)) {
        return throwError(() => err);
      }
      const apiError = toApiError(err);
      // 400 with field errors is surfaced inline by forms; everything else gets a toast.
      if (!(apiError.status === 400 && Object.keys(apiError.fieldErrors).length)) {
        notify.error(apiError.detail ?? apiError.title);
      }
      return throwError(() => apiError);
    }),
  );
};

function toApiError(err: HttpErrorResponse): ApiError {
  const body = typeof err.error === 'object' && err.error !== null ? err.error : {};
  const fieldErrors: Record<string, string[]> = {};
  for (const [key, messages] of Object.entries<string[]>(body.errors ?? {})) {
    const field = key.replace(/^\$\./, '');
    fieldErrors[field.charAt(0).toLowerCase() + field.slice(1)] = messages;
  }

  let title: string = body.title ?? (typeof err.error === 'string' && err.error ? err.error : '');
  if (!title) {
    title =
      err.status === 0
        ? 'Cannot reach the API. Is the .NET server running on http://localhost:5123?'
        : err.status === 404
          ? 'The requested record was not found.'
          : `Request failed (${err.status} ${err.statusText}).`;
  }
  return { status: err.status, title, detail: body.detail, fieldErrors };
}
