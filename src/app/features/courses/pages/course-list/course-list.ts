import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';
import { PageHeader } from '../../../../shared/components/page-header/page-header';
import { CourseService } from '../../data-access/course.service';
import { Course } from '../../models/course.model';

@Component({
  selector: 'app-course-list',
  imports: [RouterLink, PageHeader, EmptyState],
  templateUrl: './course-list.html',
  styleUrl: './course-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class CourseList implements OnInit {
  private readonly service = inject(CourseService);

  protected readonly loading = signal(true);
  protected readonly items = signal<Course[]>([]);
  protected readonly query = signal('');
  protected readonly maxStudents = computed(() =>
    Math.max(1, ...this.items().map((c) => c.students.length)),
  );
  protected readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    return q ? this.items().filter((c) => c.title.toLowerCase().includes(q)) : this.items();
  });

  ngOnInit(): void {
    this.service.getAll().subscribe({
      next: (courses) => {
        this.items.set(courses);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
