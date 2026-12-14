import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EmptyState } from '../../shared/components/empty-state/empty-state';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink, EmptyState],
  template: `
    <app-empty-state
      icon="404"
      title="Page not found"
      message="The page you are looking for does not exist."
    >
      <a class="btn btn--primary" routerLink="/dashboard">Back to dashboard</a>
    </app-empty-state>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class NotFound {}
