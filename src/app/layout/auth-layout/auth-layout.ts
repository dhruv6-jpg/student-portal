import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { APP_CONFIG } from '../../core/config/app-config.token';
import { ToastContainer } from '../../shared/components/toast-container/toast-container';

/** Centered layout for unauthenticated pages (login, register). */
@Component({
  selector: 'app-auth-layout',
  imports: [RouterOutlet, ToastContainer],
  template: `
    <div class="auth">
      <div class="auth__panel">
        <div class="auth__brand">
          <span class="auth__logo">S</span>
          <span>{{ appName }}</span>
        </div>
        <div class="card auth__card">
          <router-outlet />
        </div>
      </div>
    </div>
    <app-toast-container />
  `,
  styleUrl: './auth-layout.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthLayout {
  protected readonly appName = inject(APP_CONFIG).appName;
}
