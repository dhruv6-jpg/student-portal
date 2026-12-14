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
import { NotificationService } from '../../../../core/services/notification.service';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';
import { PageHeader } from '../../../../shared/components/page-header/page-header';
import { initials } from '../../../../shared/utils/form-errors';
import { StudentService } from '../../../students/data-access/student.service';
import { StudentListItem } from '../../../students/models/student.model';
import { CourseService } from '../../data-access/course.service';
import { Course } from '../../models/course.model';

@Component({
  selector: 'app-course-detail',
  imports: [RouterLink, FormsModule, PageHeader, EmptyState],
  templateUrl: './course-detail.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class CourseDetail implements OnInit {
  readonly id = input.required<string>();

  private readonly courses = inject(CourseService);
  private readonly students = inject(StudentService);
  private readonly notify = inject(NotificationService);

  protected readonly initials = initials;
  protected readonly course = signal<Course | null>(null);
  protected readonly allStudents = signal<StudentListItem[]>([]);
  protected readonly notFound = signal(false);
  protected readonly selectedStudentId = signal<number | null>(null);
  protected readonly enrolling = signal(false);

  /** Students not yet in this course (a student can belong to one course at a time). */
  protected readonly candidates = computed(() => {
    const enrolled = new Set(this.course()?.students.map((s) => s.id));
    return this.allStudents().filter((s) => !enrolled.has(s.id));
  });

  ngOnInit(): void {
    this.load();
  }

  protected enroll(): void {
    const studentId = this.selectedStudentId();
    const c = this.course();
    if (studentId == null || !c) return;
    this.enrolling.set(true);
    this.courses.enrollStudent(c.id, studentId).subscribe({
      next: () => {
        this.notify.success('Student enrolled.');
        this.selectedStudentId.set(null);
        this.enrolling.set(false);
        this.load();
      },
      error: () => this.enrolling.set(false),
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
      },
      error: () => this.notFound.set(true),
    });
  }
}
