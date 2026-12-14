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
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ConfirmService } from '../../../../core/services/confirm.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';
import { PageHeader } from '../../../../shared/components/page-header/page-header';
import { initials } from '../../../../shared/utils/form-errors';
import { StudentService } from '../../../students/data-access/student.service';
import { EnrolledCourse, StudentListItem } from '../../../students/models/student.model';
import { CourseService } from '../../data-access/course.service';
import { Course, CourseStudent } from '../../models/course.model';

interface EnrolledStudentRow extends CourseStudent {
  enrollment: EnrolledCourse | undefined;
}

@Component({
  selector: 'app-course-detail',
  imports: [RouterLink, FormsModule, DatePipe, DecimalPipe, PageHeader, EmptyState],
  templateUrl: './course-detail.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class CourseDetail implements OnInit {
  readonly id = input.required<string>();

  private readonly courses = inject(CourseService);
  private readonly students = inject(StudentService);
  private readonly confirm = inject(ConfirmService);
  private readonly notify = inject(NotificationService);

  protected readonly initials = initials;
  protected readonly course = signal<Course | null>(null);
  protected readonly allStudents = signal<StudentListItem[]>([]);
  protected readonly notFound = signal(false);
  protected readonly selectedStudentId = signal<number | null>(null);
  protected readonly busy = signal(false);

  /** Students not yet enrolled in this course. */
  protected readonly candidates = computed(() => {
    const enrolled = new Set(this.course()?.students.map((s) => s.id));
    return this.allStudents().filter((s) => !enrolled.has(s.id));
  });

  /** Course roster joined with each student's enrollment row (enrolled date, grade). */
  protected readonly rows = computed<EnrolledStudentRow[]>(() => {
    const c = this.course();
    if (!c) return [];
    const byId = new Map(this.allStudents().map((s) => [s.id, s]));
    return c.students.map((s) => ({
      ...s,
      enrollment: byId.get(s.id)?.courses.find((e) => e.courseId === c.id),
    }));
  });

  ngOnInit(): void {
    this.load();
  }

  protected enroll(): void {
    const studentId = this.selectedStudentId();
    const c = this.course();
    if (studentId == null || !c) return;
    this.busy.set(true);
    this.courses.enrollStudent(c.id, studentId).subscribe({
      next: () => {
        this.notify.success('Student enrolled.');
        this.selectedStudentId.set(null);
        this.load();
      },
      error: () => this.busy.set(false),
    });
  }

  protected async unenroll(student: CourseStudent): Promise<void> {
    const c = this.course();
    if (!c) return;
    const ok = await this.confirm.ask({
      title: 'Remove from course',
      message: `Remove ${student.name} from "${c.title}"? Their grade for this course will be lost.`,
      confirmText: 'Remove',
      danger: true,
    });
    if (!ok) return;
    this.busy.set(true);
    this.courses.unenrollStudent(c.id, student.id).subscribe({
      next: () => {
        this.notify.success(`${student.name} removed from ${c.title}.`);
        this.load();
      },
      error: () => this.busy.set(false),
    });
  }

  private load(): void {
    forkJoin({
      course: this.courses.getById(+this.id()),
      students: this.students.getAll(),
    }).subscribe({
      next: ({ course, students }) => {
        this.course.set(course);
        this.allStudents.set(students);
        this.busy.set(false);
      },
      error: () => {
        this.busy.set(false);
        this.notFound.set(true);
      },
    });
  }
}
