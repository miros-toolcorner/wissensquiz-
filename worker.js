import { DurableObject } from "cloudflare:workers";
import { FRAGEN } from "./fragen.js";
import qrcode from "./qrcode.js";
import GEMEINSAM from "./gemeinsam.html";
import TEAM from "./team.html";
import HOST from "./host.html";
import VORSCHAU from "./vorschau.html";

const seite = (h) => new Response(h.replace("<!--GEMEINSAM-->", () => GEMEINSAM), {
  headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-cache", "x-content-type-options": "nosniff" }
});

export default {
  async fetch(req, env) {
    const u = new URL(req.url), p = u.pathname.replace(/\/+$/, "") || "/";
    if (p === "/ws") {
      if (req.headers.get("upgrade") !== "websocket") return new Response("WebSocket erwartet", { status: 426 });
      return env.RAUM.get(env.RAUM.idFromName("quiz")).fetch(req);
    }
    if (p === "/qr.svg") {
      const q = qrcode(0, "M"); q.addData(u.origin + "/"); q.make();
      return new Response(q.createSvgTag({ cellSize: 8, margin: 16, scalable: true }), { headers: { "content-type": "image/svg+xml" } });
    }
    if (p === "/") return seite(TEAM);
    if (p === "/host") return seite(HOST);
    if (p === "/vorschau") return seite(VORSCHAU);
    return new Response("Seite nicht gefunden", { status: 404 });
  }
};

const mischen = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const hash = async (s) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, "0")).join("");
const leer = () => ({ phase: "lobby", i: 0, n: 50, sec: 30, ends: 0, opts: [], ans: {}, done: [], teams: {} });
const ANZAHL = [10, 20, 30, 40, 50], ZEIT = [0, 15, 20, 30, 45, 60];

export class Raum extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.fehl = 0; this.sperre = 0;
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
    ctx.blockConcurrencyWhile(async () => { this.g = (await ctx.storage.get("g")) || leer(); });
  }
  async fetch() {
    const [c, s] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(s); s.serializeAttachment({});
    return new Response(null, { status: 101, webSocket: c });
  }
  att(ws) { return ws.deserializeAttachment() || {}; }
  send(ws, d) { try { ws.send(JSON.stringify(d)); } catch {} }
  online(ohne) { return new Set(this.ctx.getWebSockets().filter(w => w !== ohne && w.readyState === 1).map(w => this.att(w)).filter(a => a.rolle === "team").map(a => a.id)); }
  async sichern() { await this.ctx.storage.put("g", this.g); this.alle(); }

  frage(i) { const f = FRAGEN[i], o = this.g.opts[i]; return { kat: f.kat, text: f.text, a: o.map(x => f.a[x]), richtig: o.indexOf(0), info: f.info }; }
  punkte(id) {
    const g = this.g;
    return (g.teams[id].adj || 0) + g.done.filter(i => g.ans[i]?.[id] !== undefined && g.ans[i][id] === g.opts[i].indexOf(0)).length;
  }
  sicht(a, on) {
    const g = this.g, akt = ["frage", "zu", "loesung"].includes(g.phase), wahl = g.ans[g.i] || {}, host = a.rolle === "host", offen = g.phase === "loesung";
    const v = { t: "stand", rolle: a.rolle, phase: g.phase, i: g.i, n: g.n, sec: g.sec, ends: g.ends, now: Date.now(),
      teams: Object.entries(g.teams).map(([id, t]) => ({ id, name: t.name, c: t.c, p: this.punkte(id), on: on.has(id), hat: akt && wahl[id] !== undefined, ...(host || offen ? { w: wahl[id] ?? null } : {}) })) };
    if (akt) { const f = this.frage(g.i); v.f = { kat: f.kat, text: f.text, a: f.a, ...(host || offen ? { richtig: f.richtig, info: f.info } : {}) }; }
    if (host) {
      const k = g.phase === "lobby" ? 0 : g.i + 1; v.max = FRAGEN.length;
      if (k < g.n && g.phase !== "ende") v.next = { kat: FRAGEN[k].kat, text: FRAGEN[k].text, a: FRAGEN[k].a[0] };
    }
    if (a.rolle === "team") { v.ich = a.id; if (akt) v.meine = wahl[a.id] ?? null; }
    return v;
  }
  alle(ohne) {
    const on = this.online(ohne);
    for (const ws of this.ctx.getWebSockets()) { const a = this.att(ws); if (ws !== ohne && a.rolle) this.send(ws, this.sicht(a, on)); }
  }

  async webSocketMessage(ws, roh) {
    if (typeof roh !== "string" || roh.length > 2000) return;
    let m; try { m = JSON.parse(roh); } catch { return; }
    if (!m || typeof m !== "object") return;
    const g = this.g, a = this.att(ws);
    if (m.t === "vorschau") { ws.serializeAttachment({ rolle: "vorschau" }); return this.send(ws, this.sicht({ rolle: "vorschau" }, this.online())); }
    if (m.t === "host") return this.login(ws, m);
    if (m.t === "team") return this.beitritt(ws, m);
    if (m.t === "antwort" && a.rolle === "team") {
      if (g.phase !== "frage" || m.i !== g.i || !g.teams[a.id] || ![0, 1, 2, 3].includes(m.w)) return;
      if (g.ends && Date.now() > g.ends + 700) return;
      (g.ans[g.i] ||= {})[a.id] = m.w; return this.sichern();
    }
    if (a.rolle === "host") return this.regie(m);
  }
  async login(ws, m) {
    const pw = this.env.HOST_PASSWORD;
    if (!pw) return this.send(ws, { t: "nein", text: "In Cloudflare fehlt noch das Secret HOST_PASSWORD." });
    const soll = await hash("wissensquiz:" + pw), jetzt = Date.now();
    if (m.key === undefined && jetzt < this.sperre) return this.send(ws, { t: "nein", text: "Zu viele Versuche. Bitte eine Minute warten." });
    const ist = m.key !== undefined ? String(m.key) : await hash("wissensquiz:" + String(m.pw ?? ""));
    if (ist !== soll) {
      if (m.key !== undefined) return this.send(ws, { t: "nein", text: "" });
      if (++this.fehl >= 8) { this.fehl = 0; this.sperre = jetzt + 60000; }
      return this.send(ws, { t: "nein", text: "Das Passwort stimmt nicht." });
    }
    this.fehl = 0; ws.serializeAttachment({ rolle: "host" });
    this.send(ws, { t: "ok", key: soll }); this.send(ws, this.sicht({ rolle: "host" }, this.online()));
  }
  async beitritt(ws, m) {
    const g = this.g;
    if (m.id) {
      const t = g.teams[m.id];
      if (!t || t.key !== m.key) return this.send(ws, { t: "weg" });
      ws.serializeAttachment({ rolle: "team", id: m.id }); return this.alle();
    }
    const name = String(m.name || "").replace(/\s+/g, " ").trim().slice(0, 24);
    if (!name) return this.send(ws, { t: "nein", text: "Bitte einen Teamnamen eingeben." });
    const da = Object.entries(g.teams).find(([, t]) => t.name.toLowerCase() === name.toLowerCase());
    let id;
    if (da) {
      // Gleicher Name und das alte Gerät ist weg: Das Team spielt auf dem neuen Gerät weiter.
      if (this.online().has(da[0])) return this.send(ws, { t: "nein", text: "Diesen Namen gibt es schon. Bitte wählt einen anderen." });
      id = da[0]; da[1].key = crypto.randomUUID();
    } else {
      if (Object.keys(g.teams).length >= 40) return this.send(ws, { t: "nein", text: "Es sind schon 40 Teams dabei." });
      id = crypto.randomUUID().slice(0, 8);
      const benutzt = Object.values(g.teams).map(t => t.c), zahl = [0, 1, 2, 3, 4, 5, 6, 7].map(c => benutzt.filter(b => b === c).length);
      g.teams[id] = { name, key: crypto.randomUUID(), c: zahl.indexOf(Math.min(...zahl)), adj: 0 };
    }
    ws.serializeAttachment({ rolle: "team", id });
    this.send(ws, { t: "ok", id, key: g.teams[id].key }); return this.sichern();
  }
  async oeffnen(i) {
    const g = this.g; g.i = i;
    if (g.done.includes(i)) { g.phase = "loesung"; g.ends = 0; return this.ctx.storage.deleteAlarm(); }
    g.phase = "frage"; g.ends = g.sec ? Date.now() + g.sec * 1000 : 0;
    if (g.ends) await this.ctx.storage.setAlarm(g.ends); else await this.ctx.storage.deleteAlarm();
  }
  async zu() { this.g.phase = "zu"; this.g.ends = 0; await this.ctx.storage.deleteAlarm(); }
  async alarm() {
    const g = this.g; if (g.phase !== "frage" || !g.ends) return;
    if (Date.now() < g.ends - 50) return this.ctx.storage.setAlarm(g.ends);
    await this.zu(); await this.sichern();
  }
  async regie(m) {
    const g = this.g;
    // Schutz vor Doppelklick: Der Befehl gilt nur für den Stand, den der Host gesehen hat.
    if (m.phase !== undefined && (m.phase !== g.phase || m.i !== g.i)) return;
    const t = g.teams[m.id];
    switch (m.t) {
      case "start":
        if (g.phase !== "lobby") return;
        g.n = Math.min(ANZAHL.includes(m.n) ? m.n : 50, FRAGEN.length); g.sec = ZEIT.includes(m.sec) ? m.sec : 30;
        g.opts = FRAGEN.map(() => mischen([0, 1, 2, 3])); g.ans = {}; g.done = [];
        for (const x of Object.values(g.teams)) x.adj = 0;
        await this.oeffnen(0); break;
      case "zu": if (g.phase !== "frage") return; await this.zu(); break;
      case "nochmal": if (g.phase !== "zu") return; await this.oeffnen(g.i); break;
      case "plus": if (g.phase !== "frage" || !g.ends) return; g.ends += 10000; await this.ctx.storage.setAlarm(g.ends); break;
      case "loesen": if (!["frage", "zu"].includes(g.phase)) return; await this.zu(); g.phase = "loesung"; if (!g.done.includes(g.i)) g.done.push(g.i); break;
      case "rang": if (g.phase !== "loesung") return; g.phase = "rang"; break;
      case "weiter": if (!["loesung", "rang"].includes(g.phase)) return; if (g.i + 1 >= g.n) g.phase = "ende"; else await this.oeffnen(g.i + 1); break;
      case "zurueck":
        if (["rang", "ende"].includes(g.phase)) g.phase = "loesung";
        else if (g.phase !== "lobby" && g.i > 0) await this.oeffnen(g.i - 1); else return; break;
      case "ende": if (g.phase === "lobby") return; await this.zu(); g.phase = "ende"; break;
      case "zeit": if (!ZEIT.includes(m.sec)) return; g.sec = m.sec; break;
      case "punkt": if (!t || ![1, -1].includes(m.d)) return; t.adj = (t.adj || 0) + m.d; break;
      case "kick":
        if (!t) return; delete g.teams[m.id]; for (const k in g.ans) delete g.ans[k][m.id];
        for (const w of this.ctx.getWebSockets()) if (this.att(w).id === m.id) { w.serializeAttachment({}); this.send(w, { t: "weg" }); } break;
      case "neu": await this.zu(); Object.assign(g, leer(), { teams: m.teams ? g.teams : {}, n: g.n, sec: g.sec });
        for (const x of Object.values(g.teams)) x.adj = 0;
        if (!m.teams) for (const w of this.ctx.getWebSockets()) if (this.att(w).rolle === "team") { w.serializeAttachment({}); this.send(w, { t: "weg" }); } break;
      default: return;
    }
    await this.sichern();
  }
  async webSocketClose(ws) { this.alle(ws); }
  async webSocketError(ws) { this.alle(ws); }
}
