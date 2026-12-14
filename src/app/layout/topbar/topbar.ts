import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { LoadingService } from '../../core/services/loading.service';

@Component({
  selector: 'app-topbar',
  template: `
    <header class="topbar">
      <button
        type="button"
        class="topbar__toggle"
        aria-label="Toggle sidebar"
        (click)="toggleSidebar.emit()"
      >
        ☰
      </button>
      <span class="topbar__title">{{ pageTitle() }}</span>
      @if (auth.user(); as user) {
        <div class="topbar__user">
          <span class="avatar" aria-hidden="true">{{ user.email.charAt(0).toUpperCase() }}</span>
          <span class="topbar__email">{{ user.email }}</span>
          <button type="button" class="btn btn--sm" (click)="signOut()">Sign out</button>
        </div>
      }
      @if (loading.isLoading()) {
        <div class="topbar__progress" role="progressbar" aria-label="Loading"></div>
      }
    </header>
  `,
  styleUrl: './topbar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Topbar {
  readonly toggleSidebar = output<void>();
  protected readonly loading = inject(LoadingService);
  protected readonly auth = inject(AuthService);
  private readonly confirm = inject(ConfirmService);

  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  /** Reads the `breadcrumb` route data of the deepest activated route. */
  protected readonly pageTitle = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map(() => {
        let r = this.route.snapshot;
        let title = '';
        while (r) {
          title = (r.data['breadcrumb'] as string | undefined) ?? title;
          r = r.firstChild!;
        }
        return title;
      }),
    ),
    { initialValue: '' },
  );

  protected async signOut(): Promise<void> {
    const ok = await this.confirm.ask({
      title: 'Sign out',
      message: 'Are you sure you want to sign out?',
      confirmText: 'Sign out',
    });
    if (ok) this.auth.logout();
  }
}
