import { TestBed } from '@angular/core/testing';
import type { OpenRoom } from '@lunchrad/shared';
import { RoomInvite } from './room-invite';

const room: OpenRoom = {
  code: 'K7Q4M2',
  hostName: 'Sanne',
  listName: 'Kantoor',
  participants: 2,
  phase: 'lobby',
  createdAt: 1,
};

async function render() {
  const fixture = TestBed.createComponent(RoomInvite);
  fixture.componentRef.setInput('room', room);
  await fixture.whenStable();
  const declined: OpenRoom[] = [];
  const accepted: OpenRoom[] = [];
  fixture.componentInstance.declined.subscribe((r) => declined.push(r));
  fixture.componentInstance.accepted.subscribe((r) => accepted.push(r));
  const el = fixture.nativeElement as HTMLElement;
  const dialog = el.querySelector('dialog') as HTMLDialogElement;
  return { fixture, el, dialog, declined, accepted };
}

// jsdom has no modal dialogs: just the open flag.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.open = false;
  };
});

describe('RoomInvite', () => {
  afterEach(() => vi.useRealTimers());

  it('asks with the host and list, and counts down in the Nee button', async () => {
    const { fixture, el, dialog, declined } = await render();
    vi.useFakeTimers();
    fixture.componentInstance.open();
    fixture.detectChanges();
    expect(dialog.open).toBe(true);
    expect(el.querySelector('h2')?.textContent?.trim()).toBe(
      'Wil je meedoen met de kamer van Sanne?',
    );
    expect(el.textContent).toContain('Lijst: Kantoor');
    const no = el.querySelector('button.no') as HTMLButtonElement;
    expect(no.textContent?.replace(/\s+/g, ' ').trim()).toBe('Nee (10)');

    vi.advanceTimersByTime(3000);
    fixture.detectChanges();
    expect(no.textContent?.replace(/\s+/g, ' ').trim()).toBe('Nee (7)');

    vi.advanceTimersByTime(7000);
    expect(dialog.open).toBe(false);
    expect(declined).toEqual([room]);
  });

  it('pauses while the pointer is on it', async () => {
    const { fixture, el, dialog, declined } = await render();
    vi.useFakeTimers();
    fixture.componentInstance.open();
    const sheet = el.querySelector('.sheet') as HTMLElement;
    // On the backdrop (the dialog itself) the count goes on.
    dialog.dispatchEvent(new PointerEvent('pointerenter'));
    vi.advanceTimersByTime(2000);
    sheet.dispatchEvent(new PointerEvent('pointerenter'));
    vi.advanceTimersByTime(30_000);
    expect(dialog.open).toBe(true);
    sheet.dispatchEvent(new PointerEvent('pointerleave'));
    vi.advanceTimersByTime(8000);
    expect(dialog.open).toBe(false);
    expect(declined).toHaveLength(1);
  });

  it('emits yes without closing by itself', async () => {
    const { fixture, el, accepted, declined } = await render();
    fixture.componentInstance.open();
    (el.querySelector('button.primary') as HTMLButtonElement).click();
    expect(accepted).toEqual([room]);
    expect(declined).toEqual([]);
  });
});
