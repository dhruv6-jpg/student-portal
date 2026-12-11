import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ConfirmDialog } from '../../shared/components/confirm-dialog/confirm-dialog';
import { ToastContainer } from '../../shared/components/toast-container/toast-container';
import { Sidebar } from '../sidebar/sidebar';
import { Topbar } from '../topbar/topbar';

/** Application chrome: sidebar + topbar around the feature <router-outlet>. */
@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, Sidebar, Topbar, ToastContainer, ConfirmDialog],
  template: `
    <div class="shell" [class.shell--collapsed]="collapsed()">
      <app-sidebar [collapsed]="collapsed()" />
      <div class="shell__main">
        <app-topbar (toggleSidebar)="collapsed.set(!collapsed())" />
        <main class="shell__content">
          <router-outlet />
        </main>
      </div>
    </div>
    <app-toast-container />
    <app-confirm-dialog />
  `,
  styleUrl: './shell.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Shell {
  protected readonly collapsed = signal(false);
}
