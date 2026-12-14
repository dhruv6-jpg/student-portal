import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-toast-container',
  template: `
    <div class="toasts" aria-live="polite">
      @for (toast of notify.toasts(); track toast.id) {
        <div class="toast toast--{{ toast.kind }}" role="status">
          <span>{{ toast.message }}</span>
          <button type="button" aria-label="Dismiss" (click)="notify.dismiss(toast.id)">×</button>
        </div>
      }
    </div>
  `,
  styles: `
    .toasts {
      position: fixed;
      right: 20px;
      bottom: 20px;
      z-index: 1000;
      display: flex;
      flex-direction: column;
      gap: 8px;
      max-width: 380px;
    }
    .toast {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 12px 14px;
      border-radius: 10px;
      color: #fff;
      box-shadow: var(--shadow-lg);
      animation: in 0.2s ease-out;
    }
    .toast span {
      flex: 1;
    }
    .toast button {
      background: none;
      border: 0;
      color: inherit;
      font-size: 1.2rem;
      line-height: 1;
      cursor: pointer;
      opacity: 0.8;
    }
    .toast--success {
      background: #15803d;
    }
    .toast--error {
      background: #b91c1c;
    }
    .toast--info {
      background: #1e293b;
    }
    @keyframes in {
      from {
        opacity: 0;
        transform: translateY(8px);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToastContainer {
  protected readonly notify = inject(NotificationService);
}
