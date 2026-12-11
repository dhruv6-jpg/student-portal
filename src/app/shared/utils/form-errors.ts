import { FormGroup } from '@angular/forms';
import { ApiError } from '../../core/models/api-error.model';

/** Copies server-side validation messages onto matching form controls. Returns true if any were applied. */
export function applyServerErrors(form: FormGroup, error: unknown): boolean {
  const apiError = error as Partial<ApiError>;
  let applied = false;
  for (const [field, messages] of Object.entries(apiError.fieldErrors ?? {})) {
    const control = form.get(field);
    if (control) {
      control.setErrors({ server: messages.join(' ') });
      control.markAsTouched();
      applied = true;
    }
  }
  return applied;
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('');
}
