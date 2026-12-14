import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  OnInit,
  signal,
} from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NotificationService } from '../../../../core/services/notification.service';
import { PageHeader } from '../../../../shared/components/page-header/page-header';
import { applyServerErrors } from '../../../../shared/utils/form-errors';
import { StudentService } from '../../data-access/student.service';
import { STUDENT_RULES, StudentPayload } from '../../models/student.model';

/** Handles both /students/new and /students/:id/edit. */
@Component({
  selector: 'app-student-form',
  imports: [ReactiveFormsModule, RouterLink, PageHeader],
  templateUrl: './student-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class StudentForm implements OnInit {
  /** Bound from the `:id` route param (withComponentInputBinding). Undefined on the "new" route. */
  readonly id = input<string>();

  private readonly service = inject(StudentService);
  private readonly notify = inject(NotificationService);
  private readonly router = inject(Router);

  protected readonly rules = STUDENT_RULES;
  protected readonly isEdit = computed(() => !!this.id());
  protected readonly saving = signal(false);

  protected readonly form = inject(NonNullableFormBuilder).group({
    name: [
      '',
      [
        Validators.required,
        Validators.minLength(STUDENT_RULES.nameMin),
        Validators.maxLength(STUDENT_RULES.nameMax),
      ],
    ],
    age: [
      null as number | null,
      [
        Validators.required,
        Validators.min(STUDENT_RULES.ageMin),
        Validators.max(STUDENT_RULES.ageMax),
      ],
    ],
    email: ['', [Validators.email]],
  });

  ngOnInit(): void {
    const id = this.id();
    if (id) {
      this.service
        .getById(+id)
        .subscribe((s) => this.form.patchValue({ name: s.name, age: s.age, email: s.email ?? '' }));
    }
  }

  protected hasError(control: 'name' | 'age' | 'email'): boolean {
    const c = this.form.controls[control];
    return c.invalid && c.touched;
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const raw = this.form.getRawValue();
    const payload: StudentPayload = {
      name: raw.name.trim(),
      age: raw.age,
      email: raw.email.trim() || null,
    };
    const id = this.id();
    const request$ = id ? this.service.update(+id, payload) : this.service.create(payload);

    this.saving.set(true);
    request$.subscribe({
      next: (student) => {
        this.notify.success(id ? 'Student updated.' : 'Student created.');
        this.router.navigate(['/students', student?.id ?? id ?? '']);
      },
      error: (err) => {
        this.saving.set(false);
        if (applyServerErrors(this.form, err))
          this.notify.error('Please fix the highlighted fields.');
      },
    });
  }
}
