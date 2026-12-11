/** Normalised error shape produced by the error interceptor from ASP.NET Core ProblemDetails. */
export interface ApiError {
  status: number;
  title: string;
  detail?: string;
  /** Field-level validation errors keyed by property name (camelCase). */
  fieldErrors: Record<string, string[]>;
}
