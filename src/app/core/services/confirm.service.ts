import { Injectable, signal } from '@angular/core';

export interface ConfirmRequest {
  title: string;
  message: string;
  confirmText?: string;
  danger?: boolean;
}

interface PendingConfirm extends ConfirmRequest {
  resolve: (ok: boolean) => void;
}

/** Promise-based confirmation dialog, rendered once by the shell via <app-confirm-dialog>. */
@Injectable({ providedIn: 'root' })
export class ConfirmService {
  private readonly _current = signal<PendingConfirm | null>(null);
  readonly current = this._current.asReadonly();

  ask(request: ConfirmRequest): Promise<boolean> {
    this._current()?.resolve(false);
    return new Promise((resolve) => this._current.set({ ...request, resolve }));
  }

  close(ok: boolean): void {
    this._current()?.resolve(ok);
    this._current.set(null);
  }
}
