/**
 * The state subscription against the real `home-assistant-js-websocket` (which
 * resubscribes and rejects on its own) over a fake socket.
 */

import { Connection } from "home-assistant-js-websocket";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { subscribeState } from "../../src/api";
import type { HomeAssistant } from "../../src/hass";

interface Message {
  id: number;
  type: string;
  subscription?: number;
}

class Socket {
  readonly OPEN = 1;
  readyState = 1;
  readonly haVersion = "2026.12.0";
  private readonly listeners: Record<string, ((event: unknown) => void)[]> = {};

  constructor(private readonly server: Server) {}

  addEventListener(type: string, listener: (event: unknown) => void): void {
    (this.listeners[type] ??= []).push(listener);
  }

  removeEventListener(type: string, listener: (event: unknown) => void): void {
    this.listeners[type] = (this.listeners[type] ?? []).filter((l) => l !== listener);
  }

  send(data: string): void {
    this.server.receive(this, JSON.parse(data) as Message);
  }

  close(): void {
    this.readyState = 3;
    for (const listener of this.listeners.close ?? []) listener({});
  }

  reply(message: unknown): void {
    queueMicrotask(() => {
      for (const listener of this.listeners.message ?? [])
        listener({ data: JSON.stringify(message) });
    });
  }
}

/** Home Assistant as far as the subscription goes. */
class Server {
  loaded = true;
  socket!: Socket;
  /** subscriptions of the open socket */
  readonly live = new Set<number>();
  readonly received: Message[] = [];

  connect(): Socket {
    this.live.clear();
    this.socket = new Socket(this);
    return this.socket;
  }

  receive(socket: Socket, message: Message): void {
    this.received.push(message);
    const { id } = message;
    const ok = { id, type: "result", success: true, result: null };
    if (message.type === "heizplan/subscribe") {
      if (!this.loaded) {
        const error = { code: "unknown_command", message: "Unknown command." };
        socket.reply({ id, type: "result", success: false, error });
        return;
      }
      this.live.add(id);
      socket.reply(ok);
      socket.reply({ id, type: "event", event: { kinds: ["rooms"], state: { version: "x" } } });
    } else if (message.type === "unsubscribe_events") {
      this.live.delete(message.subscription ?? 0);
      socket.reply(ok);
    }
  }

  get subscribes(): number {
    return this.received.filter((m) => m.type === "heizplan/subscribe").length;
  }

  stop(): void {
    for (const id of this.live) this.socket.reply({ id, type: "event", event: { stopped: true } });
    this.live.clear();
  }
}

describe("subscribeState with home-assistant-js-websocket", () => {
  let server: Server;
  let connection: Connection;
  let updates: number;
  let errors: string[];
  let close: () => void;

  const settle = (ms = 0): Promise<unknown> => vi.advanceTimersByTimeAsync(ms);

  beforeEach(async () => {
    vi.useFakeTimers();
    server = new Server();
    connection = new Connection(server.connect() as never, {
      setupRetry: 0,
      createSocket: () => Promise.resolve(server.connect() as never),
    });
    updates = 0;
    errors = [];
    close = subscribeState({ connection } as unknown as HomeAssistant, {
      update: () => {
        updates += 1;
      },
      error: (message) => errors.push(message),
    });
    await settle();
  });

  afterEach(() => {
    close();
    connection.close();
    vi.useRealTimers();
  });

  const restart = async (): Promise<void> => {
    server.loaded = false;
    server.socket.close();
    await settle(10);
  };

  it("recovers when Heizplan is loaded only after Home Assistant is back", async () => {
    expect(updates).toBe(1);
    await restart();
    expect(errors).toContain("Keine Verbindung zu Home Assistant");
    expect(errors).toContain("Unknown command.");
    server.loaded = true;
    await settle(60_000);
    expect(updates).toBe(2);
    expect(server.live.size).toBe(1);
    await settle(600_000);
    expect(server.live.size).toBe(1);
  });

  it("keeps one subscription over reloads of Heizplan and reconnects", async () => {
    server.stop();
    await settle(2000);
    server.stop();
    await settle(2000);
    expect(server.live.size).toBe(1);
    server.socket.close();
    await settle(60_000);
    expect(server.live.size).toBe(1);
    expect(updates).toBe(4);
  });

  it("starts once when the connection is back while a retry is waiting", async () => {
    server.stop();
    await settle(); // retry pending
    server.socket.close();
    const before = server.subscribes;
    await settle(60_000);
    expect(server.subscribes).toBe(before + 1);
    expect(server.live.size).toBe(1);
  });

  it("removes its listeners and subscription when closed", async () => {
    close();
    await settle();
    expect(server.live.size).toBe(0);
    const before = server.subscribes;
    server.socket.close();
    await settle(60_000);
    expect(server.subscribes).toBe(before);
  });
});
