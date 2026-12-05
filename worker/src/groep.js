/* ---------- Groepschat: iedereen met de link chat met elkaar (Durable Object, WebSocket met hibernation) ----------
   Eén chatruimte. Berichten (max. 1000 tekens) worden 30 dagen bewaard, de laatste 300 blijven zichtbaar.
   Per verbinding hooguit één bericht per seconde. Wie online is wordt aan iedereen doorgegeven. */
import { DurableObject } from "cloudflare:workers";
export class Groepschat extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('{"t":"ping"}', '{"t":"pong"}')); }
  async fetch(req) {
    const url = new URL(req.url);
    if (req.headers.get("Upgrade") !== "websocket") return new Response("Verwacht een WebSocket.", { status: 426 });
    const naam = (url.searchParams.get("naam") || "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 30) || "Lerende";
    const id = (url.searchParams.get("id") || "").replace(/[^a-z0-9]/gi, "").slice(0, 24) || crypto.randomUUID().slice(0, 8);
    const [klant, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ naam, id, laatst: 0 });
    const lijst = await this.ctx.storage.list({ prefix: "m:", reverse: true, limit: 150 });
    server.send(JSON.stringify({ t: "geschiedenis", berichten: [...lijst.values()].reverse() }));
    this.aanwezig();
    return new Response(null, { status: 101, webSocket: klant });
  }
  aanwezig(uit) { const wie = this.ctx.getWebSockets().filter((w) => w !== uit && w.readyState === 1).map((w) => { try { return w.deserializeAttachment(); } catch { return null; } }).filter(Boolean);
    const uniek = [...new Map(wie.map((a) => [a.id, a.naam])).entries()].map(([id, naam]) => ({ id, naam }));
    this.zend({ t: "online", wie: uniek.slice(0, 60), aantal: uniek.length }); }
  zend(o) { const s = JSON.stringify(o); for (const w of this.ctx.getWebSockets()) { try { w.send(s); } catch {} } }
  async webSocketMessage(ws, data) {
    let m; try { m = JSON.parse(typeof data === "string" ? data : new TextDecoder().decode(data)); } catch { return; }
    const a = ws.deserializeAttachment() || {};
    if (m.t === "naam") { a.naam = String(m.naam || "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 30) || a.naam; ws.serializeAttachment(a); this.aanwezig(); return; }
    if (m.t === "typen") { this.zend({ t: "typen", id: a.id, naam: a.naam }); return; }
    if (m.t === "verwijder") { const id = String(m.id || "").replace(/[^a-f0-9]/g, "").slice(0, 12); if (!id) return;
      const alle = await this.ctx.storage.list({ prefix: "m:" }); for (const [k, v] of alle) if (v.id === id && v.van === a.id) { await this.ctx.storage.delete(k); this.zend({ t: "weg", id }); } return; }
    if (m.t !== "bericht") return;
    const tekst = String(m.tekst || "").replace(/[\u0000-\u0008\u000b-\u001f]/g, "").trim().slice(0, 1000);
    if (!tekst) return;
    const nu = Date.now(); if (nu - (a.laatst || 0) < 1000) { ws.send(JSON.stringify({ t: "fout", tekst: "Even rustig: één bericht per seconde." })); return; }
    a.laatst = nu; ws.serializeAttachment(a);
    const b = { id: crypto.randomUUID().replace(/-/g, "").slice(0, 12), van: a.id, naam: a.naam, tekst, ts: nu, ref: typeof m.ref === "string" ? m.ref.slice(0, 40) : "" };
    await this.ctx.storage.put(`m:${String(nu).padStart(15, "0")}:${b.id}`, b);
    this.zend({ t: "bericht", bericht: b });
    if (Math.random() < 0.05) await this.opruimen();
  }
  async webSocketClose(ws) { try { ws.close(); } catch {} this.aanwezig(ws); }
  async webSocketError(ws) { this.aanwezig(ws); }
  async opruimen() { const grens = Date.now() - 30 * 86400000; const alle = await this.ctx.storage.list({ prefix: "m:" }); const sleutels = [...alle.keys()];
    const weg = sleutels.filter((k, i) => +k.split(":")[1] < grens || i < sleutels.length - 300); for (let i = 0; i < weg.length; i += 128) await this.ctx.storage.delete(weg.slice(i, i + 128)); }
}
