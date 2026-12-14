import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NotificationService } from '../../../../core/services/notification.service';
import { PageHeader } from '../../../../shared/components/page-header/page-header';
import { applyServerErrors } from '../../../../shared/utils/form-errors';
import { CourseService } from '../../data-access/course.service';
import { COURSE_RULES } from '../../models/course.model';

@Component({
  selector: 'app-course-form',
  imports: [ReactiveFormsModule, RouterLink, PageHeader],
  template: `
    <app-page-header title="New course" subtitle="Create a course students can enroll in.">
      <a class="btn" routerLink="/courses">Cancel</a>
    </app-page-header>

    <div class="card">
      <div class="card__body">
        <form class="form" [formGroup]="form" (ngSubmit)="submit()" novalidate>
          <div class="field">
            <label for="title">Course title *</label>
            <input id="title" formControlName="title" [maxlength]="rules.titleMax" />
            @if (form.controls.title.invalid && form.controls.title.touched) {
              <span class="field__error">
                @if (form.controls.title.errors?.['server']; as msg) {
                  {{ msg }}
                } @else {
                  Title must be {{ rules.titleMin }}–{{ rules.titleMax }} characters.
                }
              </span>
            }
          </div>
          <div class="form__actions">
            <button type="submit" class="btn btn--primary" [disabled]="saving()">
              {{ saving() ? 'Saving…' : 'Create course' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class CourseForm {
  private readonly service = inject(CourseService);
  private readonly notify = inject(NotificationService);
  private readonly router = inject(Router);

  protected readonly rules = COURSE_RULES;
  protected readonly saving = signal(false);
  protected readonly form = inject(NonNullableFormBuilder).group({
    title: [
      '',
      [
        Validators.required,
        Validators.minLength(COURSE_RULES.titleMin),
        Validators.maxLength(COURSE_RULES.titleMax),
      ],
    ],
  });

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.service.create({ title: this.form.getRawValue().title.trim() }).subscribe({
      next: (course) => {
        this.notify.success('Course created.');
        this.router.navigate(['/courses', course.id]);
      },
      error: (err) => {
        this.saving.set(false);
        applyServerErrors(this.form, err);
      },
    });
  }
}
