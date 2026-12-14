import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { ConfirmService } from '../../../../core/services/confirm.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';
import { PageHeader } from '../../../../shared/components/page-header/page-header';
import { initials } from '../../../../shared/utils/form-errors';
import { StudentService } from '../../data-access/student.service';
import { StudentListItem } from '../../models/student.model';

@Component({
  selector: 'app-student-list',
  imports: [RouterLink, PageHeader, EmptyState],
  templateUrl: './student-list.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class StudentList implements OnInit {
  private readonly students = inject(StudentService);
  private readonly confirm = inject(ConfirmService);
  private readonly notify = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly initials = initials;
  protected readonly loading = signal(true);
  protected readonly items = signal<StudentListItem[]>([]);
  protected readonly query = signal('');

  protected readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) return this.items();
    return this.items().filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.email ?? '').toLowerCase().includes(q) ||
        s.courses.some((c) => c.title.toLowerCase().includes(q)) ||
        String(s.id) === q,
    );
  });

  protected courseTitles(s: StudentListItem): string {
    return s.courses.map((c) => c.title).join(', ');
  }

  ngOnInit(): void {
    this.load();
  }

  protected async remove(student: StudentListItem): Promise<void> {
    const ok = await this.confirm.ask({
      title: 'Delete student',
      message: `Delete "${student.name}"? This cannot be undone.`,
      confirmText: 'Delete',
      danger: true,
    });
    if (!ok) return;
    this.students.delete(student.id).subscribe(() => {
      this.items.update((list) => list.filter((s) => s.id !== student.id));
      this.notify.success(`Deleted ${student.name}.`);
    });
  }

  private load(): void {
    this.loading.set(true);
    this.students
      .getAll()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (students) => {
          this.items.set(students);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
  }
}
