import { DatePipe, DecimalPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  OnInit,
  signal,
} from '@angular/core';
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
import { EnrolledCourse, Student } from '../../models/student.model';

@Component({
  selector: 'app-student-detail',
  imports: [RouterLink, FormsModule, DatePipe, DecimalPipe, PageHeader, EmptyState],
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
  protected readonly enrollments = signal<EnrolledCourse[]>([]);
  protected readonly courseList = signal<Course[]>([]);
  protected readonly notFound = signal(false);
  protected readonly selectedCourseId = signal<number | null>(null);
  protected readonly busy = signal(false);

  /** Courses the student is not enrolled in yet. */
  protected readonly availableCourses = computed(() => {
    const enrolled = new Set(this.enrollments().map((e) => e.courseId));
    return this.courseList().filter((c) => !enrolled.has(c.id));
  });

  protected readonly averageGrade = computed(() => {
    const grades = this.enrollments()
      .map((e) => e.grade)
      .filter((g): g is number => g != null);
    return grades.length ? grades.reduce((a, b) => a + b, 0) / grades.length : null;
  });

  ngOnInit(): void {
    this.load();
  }

  protected enroll(): void {
    const courseId = this.selectedCourseId();
    const s = this.student();
    if (courseId == null || !s) return;
    this.busy.set(true);
    this.courses.enrollStudent(courseId, s.id).subscribe({
      next: () => {
        this.notify.success('Student enrolled.');
        this.selectedCourseId.set(null);
        this.load();
      },
      error: () => this.busy.set(false),
    });
  }

  protected async unenroll(enrollment: EnrolledCourse): Promise<void> {
    const s = this.student();
    if (!s) return;
    const ok = await this.confirm.ask({
      title: 'Remove from course',
      message: `Remove ${s.name} from "${enrollment.title}"? Their grade for this course will be lost.`,
      confirmText: 'Remove',
      danger: true,
    });
    if (!ok) return;
    this.busy.set(true);
    this.courses.unenrollStudent(enrollment.courseId, s.id).subscribe({
      next: () => {
        this.notify.success(`Removed from ${enrollment.title}.`);
        this.load();
      },
      error: () => this.busy.set(false),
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
    const id = +this.id();
    forkJoin({
      student: this.students.getById(id),
      enrollments: this.students.getEnrollments(id),
      courses: this.courses.getAll(),
    }).subscribe({
      next: ({ student, enrollments, courses }) => {
        this.student.set(student);
        this.enrollments.set(enrollments);
        this.courseList.set(courses);
        this.busy.set(false);
      },
      error: () => {
        this.busy.set(false);
        this.notFound.set(true);
      },
    });
  }
}
