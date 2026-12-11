import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { APP_CONFIG } from '../../core/config/app-config.token';
import { NAV_ITEMS } from '../navigation';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <aside class="sidebar" [class.sidebar--collapsed]="collapsed()">
      <a class="sidebar__brand" routerLink="/dashboard">
        <span class="sidebar__logo">S</span>
        <span class="sidebar__text">{{ appName }}</span>
      </a>
      <nav class="sidebar__nav" aria-label="Main">
        @for (item of navItems; track item.route) {
          <a
            class="sidebar__link"
            [routerLink]="item.route"
            routerLinkActive="sidebar__link--active"
            [attr.title]="item.label"
          >
            <span class="sidebar__icon" aria-hidden="true">{{ item.icon }}</span>
            <span class="sidebar__text">{{ item.label }}</span>
          </a>
        }
      </nav>
    </aside>
  `,
  styleUrl: './sidebar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Sidebar {
  readonly collapsed = input(false);
  protected readonly navItems = NAV_ITEMS;
  protected readonly appName = inject(APP_CONFIG).appName;
}
