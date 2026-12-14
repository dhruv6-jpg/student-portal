import { ChangeDetectionStrategy, Component, inject, input, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ConfirmService } from '../../../../core/services/confirm.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';
import { PageHeader } from '../../../../shared/components/page-header/page-header';
import { initials } from '../../../../shared/utils/form-errors';
import { CourseService } from '../../../courses/data-access/course.service';
import { Course } from '../../../courses/models/course.model';
import { StudentService } from '../../data-access/student.service';
import { Student } from '../../models/student.model';

@Component({
  selector: 'app-student-detail',
  imports: [RouterLink, FormsModule, PageHeader, EmptyState],
  templateUrl: './student-detail.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class StudentDetail implements OnInit {
  readonly id = input.required<string>();

  private readonly students = inject(StudentService);
  private readonly courses = inject(CourseService);
  private readonly confirm = inject(ConfirmService);
  private readonly notify = inject(NotificationService);
  private readonly router = inject(Router);

  protected readonly initials = initials;
  protected readonly student = signal<Student | null>(null);
  protected readonly courseList = signal<Course[]>([]);
  protected readonly notFound = signal(false);
  protected readonly selectedCourseId = signal<number | null>(null);
  protected readonly enrolling = signal(false);

  ngOnInit(): void {
    this.load();
  }

  protected enrolledCourse(): Course | undefined {
    const s = this.student();
    return s?.courseId != null ? this.courseList().find((c) => c.id === s.courseId) : undefined;
  }

  protected enroll(): void {
    const courseId = this.selectedCourseId();
    const s = this.student();
    if (courseId == null || !s) return;
    this.enrolling.set(true);
    this.courses.enrollStudent(courseId, s.id).subscribe({
      next: () => {
        this.notify.success('Student enrolled.');
        this.selectedCourseId.set(null);
        this.enrolling.set(false);
        this.load();
      },
      error: () => this.enrolling.set(false),
    });
  }

  protected async remove(): Promise<void> {
    const s = this.student();
    if (!s) return;
    const ok = await this.confirm.ask({
      title: 'Delete student',
      message: `Delete "${s.name}"? This cannot be undone.`,
      confirmText: 'Delete',
      danger: true,
    });
    if (!ok) return;
    this.students.delete(s.id).subscribe(() => {
      this.notify.success(`Deleted ${s.name}.`);
      this.router.navigate(['/students']);
    });
  }

  private load(): void {
    forkJoin({
      student: this.students.getById(+this.id()),
      courses: this.courses.getAll(),
    }).subscribe({
      next: ({ student, courses }) => {
        this.student.set(student);
        this.courseList.set(courses);
      },
      error: () => this.notFound.set(true),
    });
  }
}
