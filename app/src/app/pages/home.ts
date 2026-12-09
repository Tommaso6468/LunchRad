import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  normalizeName,
  normalizeRoomCode,
  type OpenRoom,
  type PresetSummary,
} from '@lunchrad/shared';
import { Api, ApiFailure } from '../core/api';
import { DeviceStore } from '../core/storage';
import { Turnstile } from '../core/turnstile';
import { nl } from '../i18n/nl';
import { bindInput, errorText } from '../ui/forms';
import { RoomInvite } from '../ui/room-invite';
import { ThemeToggle } from '../ui/theme-toggle';
import { TeamKeyForm } from './team-key-form';

/** How often the home screen looks for new rooms while it is open and visible. */
const OPEN_ROOMS_POLL_MS = 30_000;

@Component({
  selector: 'app-home',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TeamKeyForm, RouterLink, ThemeToggle, RoomInvite],
  template: `
    <header class="masthead">
      <h1 class="wordmark">{{ t.appName }}</h1>
      <p class="tagline">{{ t.tagline }}</p>
    </header>

    @if (!hasTeam()) {
      <app-team-key-form (done)="onTeamReady()" />
    } @else {
      @if (openRooms().length > 0) {
        <section class="panel" aria-labelledby="open-title">
          <h2 id="open-title">{{ t.openRooms.title }}</h2>
          <p class="muted">{{ t.openRooms.intro }}</p>
          <ul class="open-rooms">
            @for (r of openRooms(); track r.code) {
              <li>
                <div>
                  <span class="open-host">{{ t.openRooms.host(r.hostName) }}</span>
                  <span class="hint">
                    {{
                      t.openRooms.detail(
                        r.listName,
                        r.participants,
                        minutesAgo(r),
                        t.openRooms.phase[r.phase] ?? null
                      )
                    }}
                  </span>
                </div>
                @if (isMember(r.code)) {
                  <a
                    class="button secondary open-action"
                    [routerLink]="['/r', r.code]"
                    [attr.aria-label]="t.openRooms.backLabel(r.hostName)"
                    >{{ t.openRooms.back }}</a
                  >
                } @else {
                  <button
                    type="button"
                    class="primary open-action"
                    [disabled]="busy()"
                    [attr.aria-label]="t.openRooms.joinLabel(r.hostName)"
                    (click)="joinOpen(r)"
                  >
                    {{ t.openRooms.join }}
                  </button>
                }
              </li>
            }
          </ul>
          <p class="error" role="alert">{{ openError() }}</p>
        </section>
      }

      <section class="panel" aria-labelledby="join-title">
        <h2 id="join-title">{{ t.join.title }}</h2>
        <p class="muted">{{ t.join.intro }}</p>
        <form (submit)="join($event)" novalidate>
          <label for="join-code">{{ t.join.codeLabel }}</label>
          <input
            id="join-code"
            class="code-input"
            inputmode="text"
            autocapitalize="characters"
            autocomplete="off"
            spellcheck="false"
            maxlength="9"
            [value]="code()"
            (input)="bind(code, $event)"
            aria-describedby="join-code-hint"
          />
          <p id="join-code-hint" class="hint">{{ t.join.codeHint }}</p>
          <label for="join-name">{{ t.nameLabel }}</label>
          <input
            id="join-name"
            autocomplete="nickname"
            maxlength="20"
            [value]="name()"
            (input)="bind(name, $event)"
          />
          <p class="error" role="alert">{{ joinError() }}</p>
          <div class="join-actions">
            <button type="submit" class="primary" [disabled]="busy()">{{ t.join.submit }}</button>
            <!-- Big screen: joins with the code only; the name is not used. -->
            <button
              type="button"
              class="screen-button"
              [disabled]="busy()"
              [attr.aria-label]="t.display.joinAsScreenLabel"
              [title]="t.display.joinAsScreenLabel"
              (click)="joinAsScreen()"
            >
              <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
                <rect
                  x="2.5"
                  y="4"
                  width="19"
                  height="12.5"
                  rx="2"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                />
                <path
                  d="M9 20.5h6M12 16.5v4"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                />
              </svg>
            </button>
          </div>
        </form>
      </section>

      <section class="panel" aria-labelledby="create-title">
        <h2 id="create-title">{{ t.create.title }}</h2>
        <p class="muted">{{ t.create.intro }}</p>
        <form (submit)="create($event)" novalidate>
          <label for="create-name">{{ t.nameLabel }}</label>
          <input
            id="create-name"
            autocomplete="nickname"
            maxlength="20"
            [value]="name()"
            (input)="bind(name, $event)"
            aria-describedby="create-name-hint"
          />
          <p id="create-name-hint" class="hint">{{ t.nameHint }}</p>
          @if (presets().length > 1) {
            <label for="create-preset">{{ t.create.presetLabel }}</label>
            <select
              id="create-preset"
              [value]="presetId()"
              (change)="bind(presetId, $event)"
              aria-describedby="create-preset-hint"
            >
              @for (p of presets(); track p.id) {
                <option [value]="p.id" [selected]="p.id === presetId()">
                  {{ t.create.presetOption(p.name, p.count) }}
                </option>
              }
            </select>
            <p id="create-preset-hint" class="hint">{{ t.create.presetHint }}</p>
          }
          <div class="bot-check" #botCheck></div>
          @if (botCheckState() === 'loading') {
            <p class="hint">{{ t.create.botCheckLoading }}</p>
          }
          <p class="error" role="alert">{{ createError() }}</p>
          <button type="submit" class="secondary" [disabled]="busy()">{{ t.create.submit }}</button>
        </form>
      </section>

      <a routerLink="/statistieken" class="button secondary stats-link">{{ t.stats.link }}</a>
    }

    <app-room-invite
      [room]="invite()"
      [busy]="busy()"
      [error]="inviteError()"
      (accepted)="acceptInvite($event)"
      (declined)="declineInvite($event)"
    />

    <footer class="home-foot">
      <!-- A real page load, not an in-app route: Cloudflare Access must see it to ask for the login. -->
      <a href="/admin" class="admin-link">{{ t.admin.entry }}</a>
      <app-theme-toggle />
    </footer>
  `,
})
export class Home {
  private readonly api = inject(Api);
  private readonly store = inject(DeviceStore);
  private readonly router = inject(Router);
  private readonly turnstile = inject(Turnstile);
  private readonly botCheck = viewChild<ElementRef<HTMLElement>>('botCheck');
  private readonly inviteSheet = viewChild.required(RoomInvite);

  protected readonly t = nl;
  protected readonly bind = bindInput;
  protected readonly hasTeam = signal(this.store.teamToken() !== null);
  protected readonly name = signal(this.store.lastName());
  protected readonly code = signal('');
  protected readonly busy = signal(false);
  protected readonly joinError = signal('');
  protected readonly createError = signal('');
  protected readonly botCheckState = signal<'loading' | 'ready' | 'failed'>('loading');
  protected readonly presets = signal<PresetSummary[]>([]);
  protected readonly presetId = signal('');
  protected readonly openRooms = signal<OpenRoom[]>([]);
  protected readonly invite = signal<OpenRoom | null>(null);
  protected readonly inviteError = signal('');
  protected readonly openError = signal('');
  private pollTimer: ReturnType<typeof setInterval> | undefined;

  private turnstileToken: string | null = null;
  private widgetId: string | null = null;
  private renderedInto: HTMLElement | null = null;
  private turnstileApi: Awaited<ReturnType<Turnstile['load']>> | null = null;

  constructor() {
    const onVisible = () => {
      if (document.visibilityState === 'visible') void this.loadOpenRooms();
    };
    afterNextRender(() => {
      void this.renderBotCheck();
      void this.loadPresets();
      void this.loadOpenRooms();
      document.addEventListener('visibilitychange', onVisible);
      // Also catches rooms made while this screen is already open.
      this.pollTimer = setInterval(() => {
        if (document.visibilityState === 'visible') void this.loadOpenRooms();
      }, OPEN_ROOMS_POLL_MS);
    });
    inject(DestroyRef).onDestroy(() => {
      if (this.widgetId) this.turnstileApi?.remove(this.widgetId);
      clearInterval(this.pollTimer);
      document.removeEventListener('visibilitychange', onVisible);
    });
  }

  protected onTeamReady(): void {
    this.hasTeam.set(true);
    setTimeout(() => void this.renderBotCheck());
    void this.loadPresets();
    void this.loadOpenRooms();
  }

  protected isMember(code: string): boolean {
    return this.store.room(code) !== null;
  }

  protected minutesAgo(room: OpenRoom): number {
    return Math.max(0, Math.floor((Date.now() - room.createdAt) / 60_000));
  }

  /** Optional: when it fails or an admin switched it off, the home screen is as before. */
  private async loadOpenRooms(): Promise<void> {
    if (!this.store.teamToken()) return;
    try {
      const { enabled, rooms } = await this.api.openRooms();
      this.openRooms.set(enabled ? rooms : []);
    } catch {
      return;
    }
    this.maybeInvite();
  }

  /** The newest room still choosing, that this device is not in and has not said no to. */
  private maybeInvite(): void {
    if (this.invite() || this.busy()) return;
    // Never pop up over someone typing a name or a code.
    if (document.activeElement instanceof HTMLInputElement) return;
    const room = this.openRooms().find(
      (r) =>
        r.phase === 'lobby' &&
        !this.isMember(r.code) &&
        !this.store.inviteDeclined(r.code, r.createdAt),
    );
    if (!room) return;
    this.inviteError.set('');
    this.invite.set(room);
    setTimeout(() => this.inviteSheet().open());
  }

  protected acceptInvite(room: OpenRoom): void {
    void this.joinOpen(room, this.inviteError, () => {
      this.inviteSheet().close();
      this.invite.set(null);
    });
  }

  protected declineInvite(room: OpenRoom): void {
    this.store.declineInvite(room.code, room.createdAt);
    this.invite.set(null);
  }

  /**
   * One tap with the name this device used before. Without one, or when that
   * name is taken in the room, the room's own page asks for a name.
   */
  protected async joinOpen(
    room: OpenRoom,
    error = this.openError,
    done: () => void = () => undefined,
  ): Promise<void> {
    error.set('');
    const name = normalizeName(this.store.lastName());
    if (!name) {
      done();
      void this.router.navigate(['/r', room.code]);
      return;
    }
    await this.run(error, async () => {
      try {
        const creds = await this.api.joinRoom(room.code, name);
        done();
        this.enter(creds, name);
      } catch (failure) {
        if (
          failure instanceof ApiFailure &&
          (failure.code === 'name_taken' || failure.code === 'invalid_name')
        ) {
          done();
          void this.router.navigate(['/r', room.code]);
          return;
        }
        if (failure instanceof ApiFailure && failure.code === 'room_not_found') {
          void this.loadOpenRooms();
        }
        throw failure;
      }
    });
  }

  protected async join(event: Event): Promise<void> {
    event.preventDefault();
    this.joinError.set('');
    const code = normalizeRoomCode(this.code());
    if (!code) {
      this.joinError.set(nl.join.invalidCode);
      return;
    }
    const name = normalizeName(this.name());
    if (!name) {
      this.joinError.set(nl.errors.invalid_name);
      return;
    }
    await this.run(this.joinError, async () => {
      const creds = await this.api.joinRoom(code, name);
      this.enter(creds, name);
    });
  }

  protected async create(event: Event): Promise<void> {
    event.preventDefault();
    this.createError.set('');
    const name = normalizeName(this.name());
    if (!name) {
      this.createError.set(nl.errors.invalid_name);
      return;
    }
    if (this.botCheckState() === 'failed') {
      this.createError.set(nl.create.botCheckFailed);
      return;
    }
    if (!this.turnstileToken) {
      this.createError.set(nl.create.botCheckWaiting);
      return;
    }
    const token = this.turnstileToken;
    // Turnstile tokens are single-use: get a fresh one for any retry.
    this.turnstileToken = null;
    if (this.widgetId) this.turnstileApi?.reset(this.widgetId);
    await this.run(this.createError, async () => {
      const creds = await this.api.createRoom(name, token, this.presetId() || null);
      this.enter(creds, name);
    });
  }

  /** Optional: without the list the room simply starts with the default preset. */
  private async loadPresets(): Promise<void> {
    if (!this.store.teamToken()) return;
    try {
      const presets = await this.api.presets();
      this.presets.set(presets);
      this.presetId.set(presets.find((p) => p.isDefault)?.id ?? presets[0]?.id ?? '');
    } catch {
      this.presets.set([]);
    }
  }

  /** Join as a big screen: only the code counts; whatever is in the name field is ignored. */
  protected async joinAsScreen(): Promise<void> {
    this.joinError.set('');
    const code = normalizeRoomCode(this.code());
    if (!code) {
      this.joinError.set(nl.join.invalidCode);
      return;
    }
    await this.run(this.joinError, async () => {
      const creds = await this.api.joinDisplay(code);
      this.store.saveDisplayToken(creds.code, creds.token);
      void this.router.navigate(['/scherm', creds.code]);
    });
  }

  private enter(creds: { code: string; participantId: string; token: string }, name: string): void {
    this.store.saveName(name);
    this.store.saveRoom(creds);
    void this.router.navigate(['/r', creds.code]);
  }

  private async run(error: ReturnType<typeof signal<string>>, action: () => Promise<void>) {
    if (this.busy()) return;
    this.busy.set(true);
    try {
      await action();
    } catch (failure) {
      if (failure instanceof ApiFailure && failure.code === 'unauthorized') {
        this.hasTeam.set(false);
      }
      error.set(errorText(failure));
    } finally {
      this.busy.set(false);
    }
  }

  private async renderBotCheck(): Promise<void> {
    const container = this.botCheck()?.nativeElement;
    if (!container || container === this.renderedInto) return;
    this.renderedInto = container;
    this.botCheckState.set('loading');
    try {
      const [{ turnstileSiteKey }, turnstile] = await Promise.all([
        this.api.config(),
        this.turnstile.load(),
      ]);
      this.turnstileApi = turnstile;
      this.widgetId = turnstile.render(container, {
        sitekey: turnstileSiteKey,
        action: 'create-room',
        language: 'nl',
        theme: 'auto',
        callback: (token) => {
          this.turnstileToken = token;
          this.botCheckState.set('ready');
        },
        'expired-callback': () => {
          this.turnstileToken = null;
        },
        'error-callback': () => {
          this.turnstileToken = null;
          this.botCheckState.set('failed');
        },
      });
    } catch (error) {
      this.botCheckState.set('failed');
      if (error instanceof ApiFailure && error.code === 'not_configured') {
        this.createError.set(nl.errors.not_configured);
      }
    }
  }
}
