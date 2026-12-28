/**
 * Global Football Manager room integration tests.
 * The game is single-manager/single-seat; the old Tic-Tac-Toe template tests
 * were not applicable and incorrectly expected two players and a board.
 */
import { SELF } from "cloudflare:test";
import { describe, expect, it } from "vitest";

async function open(room = "main") {
  const res = await SELF.fetch(`https://game.test/ws/${room}`, {
    headers: { Upgrade: "websocket" },
  });
  expect(res.status).toBe(101);
  const ws = res.webSocket;
  if (!ws) throw new Error("no webSocket on the upgrade response");
  ws.accept();

  const frames: any[] = [];
  ws.addEventListener("message", (event: MessageEvent) => {
    const data = typeof event.data === "string" ? event.data : "";
    if (data === "__pong") return;
    try { frames.push(JSON.parse(data)); } catch { frames.push(data); }
  });

  const next = async (pred: (f: any) => boolean, label: string) => {
    for (let i = 0; i < 100; i++) {
      const hit = frames.find(pred);
      if (hit) return hit;
      await scheduler.wait(10);
    }
    throw new Error(`timed out waiting for ${label}; got ${JSON.stringify(frames)}`);
  };

  return {
    ws,
    frames,
    next,
    send: (msg: unknown) => ws.send(JSON.stringify(msg)),
    state: () => next((f) => f?.type === "state", "a state frame"),
    error: () => next((f) => f?.type === "error", "an error frame"),
  };
}

let seq = 0;
function uniq(label: string) {
  seq++;
  return `${label}-${seq}-${crypto.randomUUID().slice(0, 6)}`;
}

describe("routing", () => {
  it("rejects a non-upgrade request", async () => {
    const res = await SELF.fetch("https://game.test/ws");
    expect(res.status).toBe(426);
  });

  it("rejects unsafe room paths", async () => {
    const res = await SELF.fetch("https://game.test/ws/../../etc/passwd", {
      headers: { Upgrade: "websocket" },
    });
    expect(res.status).not.toBe(101);
  });

  it("404s unknown API paths", async () => {
    const res = await SELF.fetch("https://game.test/api/nope");
    expect(res.status).toBe(404);
  });
});

describe("career room", () => {
  it("starts a single-manager career and accepts a club choice", async () => {
    const client = await open(uniq("career"));
    client.send({ type: "join", playerId: "manager-1" });
    const initial = await client.state();

    expect(initial.status).toBe("playing");
    expect(initial.seats).toEqual(["manager-1"]);
    expect(initial.you).toBe("manager-1");
    expect(initial.meta.game).toBe("Global Football Manager");
    expect(initial.meta.maxPlayers).toBe(1);
    expect(initial.view.club).toBeNull();

    client.send({ type: "action", action: { type: "choose", club: "gs" } });
    const chosen = await client.next(
      (f) => f?.type === "state" && f.view?.club?.id === "gs",
      "Galatasaray career state",
    );
    expect(chosen.view.club.name).toBe("Galatasaray");
    expect(chosen.view.squad.length).toBeGreaterThanOrEqual(11);
    expect(chosen.view.lineup).toHaveLength(11);

    client.ws.close();
  });

  it("rejects an invalid club and permits valid tactical changes", async () => {
    const client = await open(uniq("actions"));
    client.send({ type: "join", playerId: "manager-2" });
    await client.state();

    client.send({ type: "action", action: { type: "choose", club: "not-a-club" } });
    expect((await client.error()).error).toBe("Kulüp seçimi geçersiz.");

    client.send({ type: "action", action: { type: "choose", club: "gs" } });
    await client.next((f) => f?.type === "state" && f.view?.club?.id === "gs", "club choice");
    client.frames.length = 0;

    client.send({ type: "action", action: { type: "tactic", value: "3-5-2" } });
    const tactical = await client.next(
      (f) => f?.type === "state" && f.view?.tactic === "3-5-2",
      "tactical update",
    );
    expect(tactical.view.tactic).toBe("3-5-2");

    client.ws.close();
  });

  it("does not allow a second connection to control the manager's career", async () => {
    const room = uniq("spectator");
    const manager = await open(room);
    manager.send({ type: "join", playerId: "manager-3" });
    await manager.state();

    const spectator = await open(room);
    spectator.send({ type: "join", playerId: "spectator-1" });
    const spectatorState = await spectator.state();
    expect(spectatorState.seats).toEqual(["manager-3"]);
    expect(spectatorState.you).toBe("spectator-1");

    spectator.send({ type: "action", action: { type: "choose", club: "gs" } });
    expect((await spectator.error()).error).toBe("spectators cannot act");

    manager.ws.close();
    spectator.ws.close();
  });

  it("preserves a career when its manager reconnects", async () => {
    const room = uniq("persist");
    const first = await open(room);
    first.send({ type: "join", playerId: "manager-4" });
    await first.state();
    first.send({ type: "action", action: { type: "choose", club: "gs" } });
    const before = await first.next((f) => f?.type === "state" && f.view?.club?.id === "gs", "saved career");
    const week = before.view.week;
    first.ws.close();

    const again = await open(room);
    again.send({ type: "join", playerId: "manager-4" });
    const restored = await again.state();
    expect(restored.status).toBe("playing");
    expect(restored.seats).toEqual(["manager-4"]);
    expect(restored.view.club.id).toBe("gs");
    expect(restored.view.week).toBe(week);

    again.ws.close();
  });

  it("keeps separate career rooms isolated", async () => {
    const a = await open(uniq("room-a"));
    const b = await open(uniq("room-b"));
    a.send({ type: "join", playerId: "manager-a" });
    b.send({ type: "join", playerId: "manager-b" });
    const [sa, sb] = await Promise.all([a.state(), b.state()]);
    expect(sa.seats).toEqual(["manager-a"]);
    expect(sb.seats).toEqual(["manager-b"]);
    a.ws.close();
    b.ws.close();
  });
});
