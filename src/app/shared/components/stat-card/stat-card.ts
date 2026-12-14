import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-stat-card',
  template: `
    <div class="card stat">
      <span class="stat__label">{{ label() }}</span>
      <span class="stat__value">{{ value() }}</span>
      @if (hint()) {
        <span class="stat__hint muted">{{ hint() }}</span>
      }
    </div>
  `,
  styles: `
    .stat {
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding: 20px;
    }
    .stat__label {
      font-size: 0.8rem;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--text-muted);
      font-weight: 600;
    }
    .stat__value {
      font-size: 2rem;
      font-weight: 700;
      line-height: 1.1;
      font-variant-numeric: tabular-nums;
    }
    .stat__hint {
      font-size: 0.85rem;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatCard {
  readonly label = input.required<string>();
  readonly value = input.required<string | number>();
  readonly hint = input<string>();
}
