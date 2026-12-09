import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import type { OpenRoom } from '@lunchrad/shared';
import { nl } from '../i18n/nl';

/** How long the invitation stays before it closes by itself (as "no"). */
export const INVITE_SECONDS = 10;

/**
 * "Wil je meedoen met de kamer van Sanne?" A bottom sheet on the native
 * <dialog>. It counts down in the "Nee" button and closes by itself; the
 * count pauses while a finger or pointer is on the sheet, so it never closes
 * under someone who is still deciding. The room stays in the list on the home
 * screen either way, so closing by itself never takes anything away.
 */
@Component({
  selector: 'app-room-invite',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dialog
      #dialog
      class="invite"
      aria-labelledby="invite-title"
      aria-describedby="invite-detail"
      (cancel)="decline($event)"
    >
      <!-- Not on the dialog itself: its backdrop covers the whole screen. -->
      <div class="sheet" (pointerenter)="paused = true" (pointerleave)="paused = false">
        @if (room(); as r) {
          <h2 id="invite-title">{{ t.question(r.hostName) }}</h2>
          <p id="invite-detail" class="detail">
            @if (r.listName) {
              <span>{{ t.list(r.listName) }}</span>
            }
            <span>{{ t.people(r.participants) }}</span>
          </p>
          <div class="row">
            <button type="button" class="primary" [disabled]="busy()" (click)="accepted.emit(r)">
              {{ t.yes }}
            </button>
            <button
              type="button"
              class="secondary no"
              [disabled]="busy()"
              [attr.aria-label]="t.no"
              (click)="decline()"
            >
              {{ t.no }} <span class="count" aria-hidden="true">({{ left() }})</span>
            </button>
          </div>
          <p class="error" role="alert">{{ error() }}</p>
        }
      </div>
    </dialog>
  `,
  styles: `
    dialog {
      width: min(28rem, 100%);
      max-width: 100%;
      margin: auto auto 0;
      padding: 1.5rem 1rem max(1.5rem, env(safe-area-inset-bottom));
      border: 2px solid var(--ink);
      border-bottom: 0;
      border-radius: 1.25rem 1.25rem 0 0;
      background: var(--surface);
      color: var(--ink);
      box-shadow: 0 -6px 0 var(--ticket);
    }
    dialog::backdrop {
      background: rgb(18 48 41 / 0.55);
    }
    dialog[open] {
      animation: rise 180ms ease-out;
    }
    @keyframes rise {
      from {
        transform: translateY(1.5rem);
        opacity: 0;
      }
    }
    @media (min-width: 40rem) {
      dialog {
        margin: auto;
        border-bottom: 2px solid var(--ink);
        border-radius: 1.25rem;
        box-shadow: 0 6px 0 var(--ticket);
      }
    }
    h2 {
      margin: 0 0 var(--space-2);
      font-size: 1.35rem;
      line-height: 1.25;
      overflow-wrap: anywhere;
    }
    .detail {
      display: flex;
      flex-wrap: wrap;
      gap: 0 var(--space-3);
      margin: 0 0 var(--space-4);
      color: var(--muted);
    }
    .row {
      display: flex;
      gap: var(--space-2);
    }
    .row button {
      flex: 1;
    }
    .count {
      font-variant-numeric: tabular-nums;
    }
    .error:empty {
      display: none;
    }
  `,
})
export class RoomInvite {
  readonly room = input<OpenRoom | null>(null);
  /** While joining: the buttons wait. */
  readonly busy = input(false);
  readonly error = input('');
  readonly accepted = output<OpenRoom>();
  /** "Nee", Escape, or the countdown ran out. */
  readonly declined = output<OpenRoom>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  protected readonly t = nl.invite;
  protected readonly left = signal(INVITE_SECONDS);
  protected paused = false;
  private timer: ReturnType<typeof setInterval> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
  }

  /** Shows the sheet and starts the countdown. */
  open(): void {
    const dialog = this.dialog().nativeElement;
    this.left.set(INVITE_SECONDS);
    this.paused = false;
    if (!dialog.open) dialog.showModal();
    clearInterval(this.timer);
    this.timer = setInterval(() => {
      if (this.paused || this.busy()) return;
      const next = this.left() - 1;
      this.left.set(Math.max(0, next));
      if (next <= 0) this.decline();
    }, 1000);
  }

  close(): void {
    clearInterval(this.timer);
    const dialog = this.dialog().nativeElement;
    if (dialog.open) dialog.close();
  }

  protected decline(event?: Event): void {
    event?.preventDefault();
    const room = this.room();
    this.close();
    if (room) this.declined.emit(room);
  }
}
