import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ConfirmService } from '../../../core/services/confirm.service';

@Component({
  selector: 'app-confirm-dialog',
  host: { '(document:keydown.escape)': 'confirm.close(false)' },
  template: `
    @if (confirm.current(); as req) {
      <div class="backdrop" (click)="confirm.close(false)">
        <div
          class="card dialog"
          role="alertdialog"
          aria-modal="true"
          [attr.aria-label]="req.title"
          (click)="$event.stopPropagation()"
        >
          <h3>{{ req.title }}</h3>
          <p class="muted">{{ req.message }}</p>
          <div class="dialog__actions">
            <button type="button" class="btn" (click)="confirm.close(false)">Cancel</button>
            <button
              type="button"
              class="btn"
              [class.btn--danger]="req.danger"
              [class.btn--primary]="!req.danger"
              (click)="confirm.close(true)"
            >
              {{ req.confirmText ?? 'Confirm' }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: `
    .backdrop {
      position: fixed;
      inset: 0;
      z-index: 900;
      display: grid;
      place-items: center;
      background: rgba(15, 23, 42, 0.45);
    }
    .dialog {
      width: min(420px, 92vw);
      padding: 24px;
    }
    h3 {
      margin: 0 0 8px;
    }
    .dialog__actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      margin-top: 20px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmDialog {
  protected readonly confirm = inject(ConfirmService);
}
