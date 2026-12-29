import { mkdir, readFile, rename, writeFile, stat } from "node:fs/promises";
import { extname, join, relative, resolve } from "node:path";
import * as logic from "./src/logic.js";
import { parseClientMessage } from "./src/protocol.ts";

const PORT = Number(process.env.PORT || 3000);
const APP_DIR = process.cwd();
const SQUAD_DATA = JSON.parse(await readFile(join(APP_DIR, "data", "squads.json"), "utf8"));
const IMPORTED_SQUADS = Array.isArray(SQUAD_DATA.clubs) ? SQUAD_DATA.clubs : [];
const CLIENT_DIR = resolve(APP_DIR, "dist/client");
const DATA_DIR = resolve(process.env.DATA_DIR || join(APP_DIR, ".data"));
const ROOMS_DIR = join(DATA_DIR, "rooms");
const META = resolveMeta(logic.meta);
const roomCache = new Map();
const roomLocks = new Map();
const socketsByRoom = new Map();

function resolveMeta(raw) {
  const meta = raw && typeof raw === "object" ? raw : {};
  const players = Array.isArray(meta.players) ? meta.players : [];
  const seats = (value, fallback) => Number.isInteger(value) && value >= 1 ? value : fallback;
  const minPlayers = seats(meta.minPlayers, seats(players[0], 1));
  const maxPlayers = seats(meta.maxPlayers, seats(players[1], minPlayers));
  const named = [meta.game, meta.name, meta.title].find(value => typeof value === "string" && value.trim());
  return { game: named || "Game", minPlayers, maxPlayers: Math.max(minPlayers, maxPlayers) };
}
function safeRoomName(value) { return /^[a-zA-Z0-9_-]{1,64}$/.test(value) ? value : null; }
function freshGame() { return { status: "waiting", seats: [], state: null, result: null }; }

async function loadRoom(name) {
  if (roomCache.has(name)) return roomCache.get(name);
  const file = join(ROOMS_DIR, `${name}.json`);
  let saved;
  try { saved = JSON.parse(await readFile(file, "utf8")); } catch { saved = null; }
  const room = {
    game: saved?.game && Array.isArray(saved.game.seats) ? saved.game : freshGame(),
    conns: {},
  };
  roomCache.set(name, room);
  return room;
}
async function saveRoom(name, room) {
  await mkdir(ROOMS_DIR, { recursive: true });
  const file = join(ROOMS_DIR, `${name}.json`);
  const temp = `${file}.${process.pid}.tmp`;
  await writeFile(temp, JSON.stringify(room), "utf8");
  await rename(temp, file);
}
async function withRoomLock(name, task) {
  const previous = roomLocks.get(name) || Promise.resolve();
  let release;
  const current = new Promise(resolveLock => { release = resolveLock; });
  roomLocks.set(name, current);
  await previous;
  try { return await task(); }
  finally { release(); if (roomLocks.get(name) === current) roomLocks.delete(name); }
}
function socketMap(name) {
  let map = socketsByRoom.get(name);
  if (!map) { map = new Map(); socketsByRoom.set(name, map); }
  return map;
}
function send(ws, data) { if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(data)); }
function stateMessage(game, playerId, connected) {
  return { type: "state", status: game.status, seats: game.seats, you: playerId, connected,
    view: game.state ? logic.viewFor(game.state, playerId, IMPORTED_SQUADS) : null, result: game.result, meta: META };
}
function broadcast(name, game, conns) {
  const sockets = socketMap(name), connected = Object.keys(conns).length;
  for (const [connId, playerId] of Object.entries(conns)) {
    const ws = sockets.get(connId);
    if (ws) send(ws, stateMessage(game, playerId, connected));
  }
}
async function handleMessage(ws, raw) {
  const { roomName, connId } = ws.data;
  await withRoomLock(roomName, async () => {
    const parsed = parseClientMessage(typeof raw === "string" ? raw : new ArrayBuffer(0));
    if (!parsed.ok) { send(ws, { type: "error", error: parsed.error }); return; }
    const room = await loadRoom(roomName), { game, conns } = room, liveSockets = socketMap(roomName);
    for (const id of Object.keys(conns)) if (!liveSockets.has(id)) delete conns[id];
    const msg = parsed.msg;
    if (msg.type === "join") {
      conns[connId] = msg.playerId;
      if (!game.seats.includes(msg.playerId) && game.seats.length < META.maxPlayers) game.seats.push(msg.playerId);
      if (game.status === "waiting" && game.seats.length >= META.minPlayers) {
        game.state = logic.setup(game.seats, IMPORTED_SQUADS); game.status = "playing";
      }
      await saveRoom(roomName, room); broadcast(roomName, game, conns); return;
    }
    const playerId = conns[connId];
    if (!playerId) { send(ws, { type: "error", error: "join first" }); return; }
    if (msg.type === "action") {
      if (game.status !== "playing") { send(ws, { type: "error", error: "game is not in progress" }); return; }
      if (!game.seats.includes(playerId)) { send(ws, { type: "error", error: "spectators cannot act" }); return; }
      const verdict = logic.validateAction(game.state, playerId, msg.action, IMPORTED_SQUADS);
      if (!verdict.ok) { send(ws, { type: "error", error: verdict.error || "invalid action" }); return; }
      game.state = logic.applyAction(game.state, playerId, msg.action, IMPORTED_SQUADS);
      const end = logic.isGameOver(game.state);
      if (end.over) { game.status = "over"; game.result = end; }
      await saveRoom(roomName, room); broadcast(roomName, game, conns); return;
    }
    if (!game.seats.includes(playerId)) { send(ws, { type: "error", error: "spectators cannot reset" }); return; }
    const enough = game.seats.length >= META.minPlayers;
    game.state = enough ? logic.setup(game.seats, IMPORTED_SQUADS) : null;
    game.status = enough ? "playing" : "waiting"; game.result = null;
    await saveRoom(roomName, room); broadcast(roomName, game, conns);
  });
}

const MIME = { ".html":"text/html; charset=utf-8", ".js":"text/javascript; charset=utf-8",
  ".css":"text/css; charset=utf-8", ".json":"application/json; charset=utf-8", ".svg":"image/svg+xml",
  ".png":"image/png", ".jpg":"image/jpeg", ".jpeg":"image/jpeg", ".webp":"image/webp",
  ".ico":"image/x-icon", ".woff2":"font/woff2", ".mp3":"audio/mpeg", ".mp4":"video/mp4" };
async function serveStatic(request) {
  const url = new URL(request.url);
  if (url.pathname === "/healthz") return Response.json({ ok: true, game: META.game });
  let pathname;
  try { pathname = decodeURIComponent(url.pathname); } catch { return new Response("Bad request", { status: 400 }); }
  const filePath = resolve(CLIENT_DIR, `.${pathname}`), rel = relative(CLIENT_DIR, filePath);
  if (rel.startsWith("..") || rel.includes(`..${process.platform === "win32" ? "\\" : "/"}`)) return new Response("Forbidden", { status: 403 });
  let target = filePath, file = Bun.file(target), info = await stat(target).catch(() => null);
  if (info?.isDirectory()) { target = join(target, "index.html"); file = Bun.file(target); }
  if (!(await file.exists())) {
    if (request.headers.get("accept")?.includes("text/html")) { target = join(CLIENT_DIR, "index.html"); file = Bun.file(target); }
    else return new Response("Not found", { status: 404 });
  }
  return new Response(file, { headers: { "Content-Type": MIME[extname(target).toLowerCase()] || "application/octet-stream",
    "Cache-Control": "no-cache", "X-Content-Type-Options": "nosniff" } });
}
await mkdir(ROOMS_DIR, { recursive: true });
const server = Bun.serve({
  hostname: "0.0.0.0", port: PORT, maxRequestBodySize: 1024 * 1024,
  fetch(request, bunServer) {
    const url = new URL(request.url);
    if (request.headers.get("upgrade")?.toLowerCase() === "websocket") {
      const match = url.pathname.match(/^\/ws\/([^/]+)$/);
      if (!match) return new Response("Not found", { status: 404 });
      let decoded;
      try { decoded = decodeURIComponent(match[1]); } catch { return new Response("Bad room", { status: 400 }); }
      const roomName = safeRoomName(decoded);
      if (!roomName) return new Response("Invalid room name", { status: 400 });
      const upgraded = bunServer.upgrade(request, { data: { roomName, connId: crypto.randomUUID().slice(0, 8) } });
      return upgraded ? undefined : new Response("WebSocket upgrade failed", { status: 400 });
    }
    return serveStatic(request);
  },
  websocket: {
    maxPayloadLength: 16 * 1024,
    open(ws) { socketMap(ws.data.roomName).set(ws.data.connId, ws); },
    message(ws, message) { handleMessage(ws, message).catch(error => {
      console.error("game message failed:", error?.stack || String(error)); send(ws, { type: "error", error: "server error" });
    }); },
    close(ws) {
      const { roomName, connId } = ws.data; socketMap(roomName).delete(connId);
      withRoomLock(roomName, async () => {
        const room = await loadRoom(roomName);
        if (room.conns[connId] === undefined) return;
        delete room.conns[connId]; await saveRoom(roomName, room); broadcast(roomName, room.game, room.conns);
      }).catch(error => console.error("game close failed:", error?.stack || String(error)));
    },
  },
});
console.log(`Global Football Manager listening on ${server.hostname}:${server.port}`);
