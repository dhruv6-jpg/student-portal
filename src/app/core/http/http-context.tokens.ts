import { HttpContext, HttpContextToken } from '@angular/common/http';

/** Set on a request to stop the error interceptor from showing a toast (caller shows the error inline). */
export const SKIP_ERROR_TOAST = new HttpContextToken<boolean>(() => false);

/** Set on a request that must not carry the bearer token / trigger logout on 401 (login, register). */
export const PUBLIC_ENDPOINT = new HttpContextToken<boolean>(() => false);

export const publicRequest = (): HttpContext =>
  new HttpContext().set(PUBLIC_ENDPOINT, true).set(SKIP_ERROR_TOAST, true);
