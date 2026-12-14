import { DecimalPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { EmptyState } from '../../shared/components/empty-state/empty-state';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { StatCard } from '../../shared/components/stat-card/stat-card';
import { initials } from '../../shared/utils/form-errors';
import { CourseService } from '../courses/data-access/course.service';
import { Course } from '../courses/models/course.model';
import { StudentService } from '../students/data-access/student.service';
import { StudentListItem } from '../students/models/student.model';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, DecimalPipe, PageHeader, StatCard, EmptyState],
  templateUrl: './dashboard.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class Dashboard implements OnInit {
  private readonly studentService = inject(StudentService);
  private readonly courseService = inject(CourseService);

  protected readonly initials = initials;
  protected readonly loading = signal(true);
  protected readonly students = signal<StudentListItem[]>([]);
  protected readonly courses = signal<Course[]>([]);

  protected readonly enrolledCount = computed(
    () => this.students().filter((s) => s.courses.length > 0).length,
  );
  protected readonly unenrolledCount = computed(
    () => this.students().length - this.enrolledCount(),
  );
  /** Total rows in the Enrollments join table (a student can take several courses). */
  protected readonly totalEnrollments = computed(() =>
    this.students().reduce((sum, s) => sum + s.courses.length, 0),
  );
  protected readonly averageAge = computed(() => {
    const list = this.students();
    return list.length ? list.reduce((sum, s) => sum + s.age, 0) / list.length : 0;
  });
  protected readonly enrollmentRate = computed(() =>
    this.students().length ? Math.round((this.enrolledCount() / this.students().length) * 100) : 0,
  );
  protected readonly coursesBySize = computed(() =>
    [...this.courses()].sort((a, b) => b.students.length - a.students.length).slice(0, 6),
  );
  protected readonly maxCourseSize = computed(() =>
    Math.max(1, ...this.courses().map((c) => c.students.length)),
  );
  protected readonly recentStudents = computed(() =>
    [...this.students()].sort((a, b) => b.id - a.id).slice(0, 5),
  );

  ngOnInit(): void {
    forkJoin({
      students: this.studentService.getAll(),
      courses: this.courseService.getAll(),
    }).subscribe({
      next: ({ students, courses }) => {
        this.students.set(students);
        this.courses.set(courses);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
