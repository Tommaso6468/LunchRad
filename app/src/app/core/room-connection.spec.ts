import type { RoomState } from '@lunchrad/shared';
import { RoomConnection } from './room-connection';

/** A socket the test drives by hand. */
class FakeSocket extends EventTarget {
  static last: FakeSocket | null = null;
  static readonly OPEN = 1;
  readyState = 0;
  sent: string[] = [];
  constructor() {
    super();
    FakeSocket.last = this;
  }
  send(data: string): void {
    this.sent.push(data);
  }
  close(): void {
    this.readyState = 3;
  }
  receive(message: unknown): void {
    this.dispatchEvent(new MessageEvent('message', { data: JSON.stringify(message) }));
  }
  drop(code = 1006): void {
    this.readyState = 3;
    this.dispatchEvent(Object.assign(new Event('close'), { code }));
  }
}

function state(expiresAt: number): RoomState {
  return {
    phase: 'lobby',
    hostId: 'a'.repeat(16),
    participants: [],
    restaurants: [],
    spin: null,
    vote: null,
    result: null,
    expiresAt,
    closesInMs: null,
  } as unknown as RoomState;
}

describe('RoomConnection', () => {
  const real = globalThis.WebSocket;
  beforeEach(() => {
    vi.useFakeTimers();
    (globalThis as { WebSocket: unknown }).WebSocket = FakeSocket;
  });
  afterEach(() => {
    vi.useRealTimers();
    globalThis.WebSocket = real;
  });

  function connect(expiresAt: number) {
    const conn = new RoomConnection(
      { code: 'K7Q4M2', token: 't', participantId: 'a'.repeat(16) } as never,
      () => 'team',
      () => undefined,
    );
    const socket = FakeSocket.last as FakeSocket;
    socket.readyState = 1;
    // The last snapshot from the server (the full schema is tested elsewhere).
    conn.state.set(state(expiresAt));
    conn.status.set('open');
    return { conn, socket };
  }

  it('retries a dropped connection while the room still has time', () => {
    const { conn, socket } = connect(Date.now() + 10 * 60_000);
    socket.drop();
    expect(conn.status()).toBe('reconnecting');
    expect(conn.finished()).toBeNull();
    conn.dispose();
  });

  it('calls the room over when it dropped after its time ran out (phone slept through it)', () => {
    const { conn, socket } = connect(Date.now() + 60_000);
    vi.setSystemTime(Date.now() + 5 * 60_000);
    socket.drop();
    expect(conn.status()).toBe('finished');
    expect(conn.finished()).toBe('expired');
  });

  it('stops when the server says the room is gone', () => {
    const { conn, socket } = connect(Date.now() + 10 * 60_000);
    socket.drop(4001);
    expect(conn.finished()).toBe('gone');
  });
});
