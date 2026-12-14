import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { SKIP_ERROR_TOAST } from '../http/http-context.tokens';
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
      // Inline-handled errors: 400 with field errors (forms) or requests that opted out.
      const handledInline =
        req.context.get(SKIP_ERROR_TOAST) ||
        (apiError.status === 400 && Object.keys(apiError.fieldErrors).length > 0);
      if (!handledInline) {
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

  // Never show server internals (stack traces, exception text) to the user; log them for developers.
  if (err.status >= 500) {
    console.error(`[API ${err.status}] ${err.url}`, err.error);
    return {
      status: err.status,
      title: `Something went wrong on the server (${err.status}). Please try again later.`,
      fieldErrors,
    };
  }

  // Plain-text bodies are only trusted as a message when short (not a dumped exception).
  const textBody = typeof err.error === 'string' && err.error.length <= 200 ? err.error : '';
  const title: string = body.message ?? body.title ?? (textBody || defaultMessage(err.status));
  return { status: err.status, title, detail: body.detail, fieldErrors };
}

function defaultMessage(status: number): string {
  switch (status) {
    case 0:
      return 'Cannot reach the API. Is the .NET server running on http://localhost:5123?';
    case 401:
      return 'Your session has expired. Please sign in again.';
    case 403:
      return 'You do not have permission to do that.';
    case 404:
      return 'The requested record was not found.';
    case 409:
      return 'This conflicts with existing data.';
    default:
      return `Request failed (${status}).`;
  }
}
