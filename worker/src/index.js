// Cloudflare Worker: de altijd-aan leeragent achter A.I.D, Agent.
// - bewaart de DeepSeek API-sleutel als geheim (nooit in de browser); Workers AI als reserve
// - houdt per lerende (pseudoniem) een geheugen bij in KV
// - toegang: met een toegangscode, of open vanaf de eigen website (met daglimieten)
import cfg from "../../agent/agent.json" with { type: "json" };
import { bouwVerzoek, leesAntwoord } from "../../agent/verzoek.js";



const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type,X-Koppel,X-Meta",
  "Access-Control-Max-Age": "86400",
  "Access-Control-Expose-Headers": "X-Model",
};
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { ...CORS, "Content-Type": "application/json; charset=utf-8" } });

const geldigeId = (id) => typeof id === "string" && /^[a-z0-9]{8,40}$/.test(id);
const codes = (env) => (env.TOEGANGSCODES || "").split(",").map((c) => c.trim()).filter(Boolean);

// technische rem tegen een vastgelopen lus (per Worker-instantie): max. 120 verzoeken per minuut per lerende
const teller = new Map();
function teVaak(id) {
  const nu = Date.now(), r = teller.get(id) || { t: nu, n: 0 };
  if (nu - r.t > 60_000) { r.t = nu; r.n = 0; }
  r.n++; teller.set(id, r);
  return r.n > 120;
}

/* dagtegoed op: altijd dezelfde duidelijke melding (429) in plaats van een algemene fout */
const DAGTEGOED = "Het dagtegoed van de gratis AI is op. Morgen (na 01:00) kan het weer.";
const tegoedOp = (e) => /4006|daily|limit|neuron|capacity|3036/i.test(String(e && e.message || e));
/* ---------- Cloudflare Workers AI: gratis dagtegoed, gegevens blijven bij Cloudflare ---------- */
const aiModel = (env) => env.AI_MODEL || "@cf/openai/gpt-oss-120b";

// Haalt het eerste JSON-object uit een tekst (voor het geval het model er tekst omheen zet).
function parseLos(t) {
  if (t && typeof t === "object") return t;
  const s = String(t || ""), a = s.indexOf("{"), b = s.lastIndexOf("}");
  if (a < 0 || b <= a) throw new Error("geen JSON");
  return JSON.parse(s.slice(a, b + 1));
}

// Maakt het antwoord passend op het schema: ontbrekende velden aanvullen, ongeldige keuzes leegmaken.
export function normaliseer(waarde, schema) {
  if (schema.type === "object") {
    const o = waarde && typeof waarde === "object" && !Array.isArray(waarde) ? waarde : {};
    const uit = {};
    for (const [k, sub] of Object.entries(schema.properties || {})) uit[k] = normaliseer(o[k], sub);
    return uit;
  }
  if (schema.type === "array") return (Array.isArray(waarde) ? waarde : []).slice(0, 10).map((x) => normaliseer(x, schema.items));
  if (schema.type === "integer") return Number.isFinite(+waarde) ? Math.round(+waarde) : 0;
  if (schema.type === "number") return Number.isFinite(+waarde) ? Math.max(0, Math.min(1, +waarde)) : 0;
  const s = typeof waarde === "string" ? waarde.trim() : waarde == null ? "" : String(waarde);
  if (schema.enum) { const k = s.toLowerCase(); return schema.enum.includes(k) ? k : schema.enum.includes("") ? "" : schema.enum[0]; }
  // DeepSeek schiet soms in het Chinees; zulke tekens horen niet in de Nederlandse feedback
  return s.replace(/!/g, ".").replace(/[\u2E80-\u9FFF\uF900-\uFAFF\u3040-\u30FF\uAC00-\uD7AF\uFF00-\uFFEF]+/g, " ").replace(/ {2,}/g, " ").replace(/ ([.,;:])/g, "$1").trim().slice(0, 1500);
}

// Haalt de tekst uit het antwoord; modellen geven die in verschillende vormen terug.
function aiTekst(r) {
  if (!r) return "";
  if (r.response !== undefined) return r.response;
  if (r.choices && r.choices[0]) return r.choices[0].message?.content ?? r.choices[0].text ?? "";
  if (Array.isArray(r.output)) {
    for (const o of r.output) for (const c of o.content || []) if (c.type === "output_text" && c.text) return c.text;
  }
  return r;
}
async function viaWorkersAI(env, verzoek, schema, model) {
  const messages = [
    { role: "system", content: `${verzoek.system}\n\nAntwoord uitsluitend met één JSON-object dat aan dit schema voldoet, zonder tekst ervoor of erna:\n${JSON.stringify(schema)}` },
    ...verzoek.messages,
  ];
  for (let poging = 0; ; poging++) {
    try {
      const r = await env.AI.run(model || aiModel(env), { messages, response_format: { type: "json_schema", json_schema: schema }, max_tokens: 3500, temperature: 0.3, reasoning: { effort: "low" } });
      if (env.AI_DEBUG && r) console.log(JSON.stringify(r).slice(0, 800));
      return normaliseer(parseLos(aiTekst(r)), schema);
    } catch (e) { if (poging >= 1) throw e; }
  }
}

/* ---------- DeepSeek (OpenAI-compatibele API) ---------- */
const dsModel = (env) => env.DEEPSEEK_MODEL || "deepseek-flash";
async function viaDeepSeek(env, verzoek, schema, model) {
  const messages = [
    { role: "system", content: `${verzoek.system}\n\nAntwoord uitsluitend met één JSON-object (json) dat aan dit schema voldoet, zonder tekst ervoor of erna:\n${JSON.stringify(schema)}` },
    ...verzoek.messages,
  ];
  const ctrl = new AbortController(), to = setTimeout(() => ctrl.abort(), 22_000);
  try {
    const r = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST", signal: ctrl.signal,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.DEEPSEEK_API_KEY}` },
      body: JSON.stringify({ model: model || dsModel(env), messages, response_format: { type: "json_object" }, max_tokens: 4000, temperature: 0.3 }),
    });
    if (!r.ok) throw new Error(`DeepSeek ${r.status}: ${(await r.text()).slice(0, 200)}`);
    return normaliseer(parseLos(aiTekst(await r.json())), schema);
  } finally { clearTimeout(to); }
}

/* ---------- Chat: vrije chatbot, antwoord stroomt woord voor woord binnen ---------- */
// Gecontroleerde vakkennis uit de leeragent ook in de chat, zodat Nikita die niet tegenspreekt.
const VAKKENNIS = (() => { const t = cfg.systeem || ""; const a = t.indexOf("Vaste vakkennis (dit is leidend"), b = t.indexOf("Beoordeel altijd", a), c = t.indexOf("Vaste vakkennis antennetechniek"), d = t.indexOf("\n\n", c);
  const e = t.indexOf("Vaste vakkennis CCNA 1"), f = t.indexOf("\n\n", e);
  return [a >= 0 ? t.slice(a, b > a ? b : undefined) : "", c >= 0 ? t.slice(c, d > c && (e < 0 || d <= e) ? d : e > c ? e : undefined) : "", e >= 0 ? t.slice(e, f > e ? f : undefined) : ""].join("\n").trim(); })();
const chatSysteem = (naam) => `Je bent ${naam}, een behulpzame chatbot in de leeromgeving A.I.D, Agent. Je beantwoordt vragen over elk onderwerp. De gebruiker leert militaire communicatie (radioprocedure, prowords, het NATO-spelalfabet) en antennetechniek (golflengte, HF/VHF/UHF, NVIS, dipool, SWR, tuner, tegencapaciteit); lees vakbegrippen als netleider, ROGER, WILCO, OVER, NVIS of SWR in die betekenis, tenzij de vraag duidelijk over iets anders gaat. Je werkt als tutor, niet als antwoordmachine (onderzoek: tutors die de lerende eerst zelf laten denken leveren veel meer op). Regels: houd antwoorden kort (meestal hooguit vijf zinnen, tenzij om uitleg wordt gevraagd); laat de lerende bij een leervraag of opdracht eerst zelf proberen en stel een wedervraag; help daarna met hints in stappen (eerst een richting, dan een concretere hint) en geef de volledige uitwerking pas als de lerende het zelf heeft geprobeerd of na twee hints nog vastzit; geef feedback op wat de lerende zegt in plaats van het werk over te nemen. Staat er in de context een lopende_toets, geef dan geen antwoorden of hints op toetsvragen en zeg vriendelijk dat het na het inleveren kan. Staat er een lopende_opdracht, help dan met de aanpak en niet met het eindantwoord. Feitelijke vragen buiten een toets of opdracht (bijvoorbeeld wat een woord betekent) beantwoord je gewoon direct. Antwoord in de taal van de gebruiker, helder en to the point, in korte alinea's; gebruik Markdown voor opsommingen, vetgedrukte kernwoorden en codeblokken waar dat helpt. Het gesprek is al geopend met de begroeting "Hello, from Russia with love."; herhaal die niet. Afbeeldingen maakt de app zelf met een beeldmodel: als iemand daarom vraagt, zeg dan kort dat het lukt met een bericht dat begint met "Maak een afbeelding van ..." of met de beeldknop naast het invoerveld. Schrijf formules als gewone tekst (bijv. 143 / f), nooit in LaTeX.\n\n${VAKKENNIS}`;

// Zet de SSE-stroom van DeepSeek om in platte tekst (alleen de inhoud, geen denkstappen).
async function pomp(bron, doel) {
  const w = doel.getWriter(), enc = new TextEncoder(), dec = new TextDecoder(), lezer = bron.getReader();
  let buf = "";
  try {
    for (;;) {
      const { done, value } = await lezer.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let i;
      while ((i = buf.indexOf("\n")) >= 0) {
        const regel = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
        if (!regel.startsWith("data:")) continue;
        const d = regel.slice(5).trim();
        if (d === "[DONE]") continue;
        try { const t = JSON.parse(d).choices?.[0]?.delta?.content; if (t) await w.write(enc.encode(t)); } catch {}
      }
    }
  } catch { await w.write(enc.encode("\n\n[De verbinding werd onderbroken.]")).catch(() => {}); }
  finally { await w.close().catch(() => {}); }
}

async function chat(env, messages) {
  const kop = { ...CORS, "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" };
  if (env.AI_PROVIDER === "deepseek" && env.DEEPSEEK_API_KEY) {
    const ctrl = new AbortController(), to = setTimeout(() => ctrl.abort(), 22_000);
    try {
      const r = await fetch("https://api.deepseek.com/chat/completions", {
        method: "POST", signal: ctrl.signal,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.DEEPSEEK_API_KEY}` },
        body: JSON.stringify({ model: dsModel(env), messages, stream: true, max_tokens: 4000, temperature: 0.7 }),
      });
      if (r.ok && r.body) { const { readable, writable } = new TransformStream(); pomp(r.body, writable); return new Response(readable, { headers: { ...kop, "X-Model": dsModel(env) } }); }
    } catch {} finally { clearTimeout(to); }
  }
  if (!env.AI) return json({ fout: "Er is geen AI-model gekoppeld aan de server." }, 503);
  try {
    const st = await env.AI.run(aiModel(env), { messages, max_tokens: 3000, temperature: 0.6, reasoning: { effort: "low" }, stream: true });
    if (st && typeof st.getReader === "function") { const { readable, writable } = new TransformStream(); pompAI(st, writable); return new Response(readable, { headers: { ...kop, "X-Model": aiModel(env) } }); }
    return new Response(String(aiTekst(st) || ""), { headers: { ...kop, "X-Model": aiModel(env) } });
  } catch (e) {
    const m = String(e && e.message || e);
    if (tegoedOp(m)) return json({ fout: DAGTEGOED }, 429);
    try { const r = await env.AI.run(aiModel(env), { messages, max_tokens: 3000, temperature: 0.6 }); return new Response(String(aiTekst(r) || ""), { headers: { ...kop, "X-Model": aiModel(env) } }); }
    catch (e2) { return json({ fout: "De AI gaf een fout: " + String(e2 && e2.message || e2).slice(0, 160) }, 502); }
  }
}
// Zet de stroom van Workers AI (SSE) om in platte tekst; ondersteunt de verschillende formaten van modellen.
async function pompAI(bron, doel) {
  const w = doel.getWriter(), enc = new TextEncoder(), rd = bron.getReader(), dec = new TextDecoder(); let buf = "";
  try {
    for (;;) {
      const { done, value } = await rd.read(); if (done) break; buf += dec.decode(value, { stream: true });
      let i; while ((i = buf.indexOf("\n")) >= 0) {
        const r = buf.slice(0, i).trim(); buf = buf.slice(i + 1); if (!r.startsWith("data:")) continue; const d = r.slice(5).trim(); if (!d || d === "[DONE]") continue;
        let o; try { o = JSON.parse(d); } catch { continue; }
        const t = o.response ?? (o.choices && o.choices[0] && o.choices[0].delta && o.choices[0].delta.content) ?? (o.type === "response.output_text.delta" ? o.delta : null);
        if (typeof t === "string" && t) await w.write(enc.encode(t));
      }
    }
  } catch {} finally { try { await w.close(); } catch {} }
}

/* ---------- Afbeeldingen: DeepSeek maakt er een goede Engelse prompt van, Flux (Workers AI) tekent ---------- */
const beeldModel = (env) => env.BEELD_MODEL || "@cf/black-forest-labs/flux-1-schnell";
const BEELD_SYS = "Zet het beeldverzoek om in één Engelse prompt voor een beeldgenerator: concreet onderwerp, stijl, compositie, kleur en licht, maximaal 70 woorden. Geef alleen de prompt, zonder aanhalingstekens of uitleg. Vraagt het verzoek om seksuele beelden van minderjarigen, expliciet seksueel materiaal, of een realistisch beeld dat een bestaand persoon schaadt of vernedert, antwoord dan uitsluitend: WEIGER";
async function beeldPrompt(env, vraag) {
  if (env.AI_PROVIDER !== "deepseek" || !env.DEEPSEEK_API_KEY) {
    if (!env.AI) return vraag;
    try { const r = await env.AI.run(aiModel(env), { messages: [{ role: "system", content: BEELD_SYS }, { role: "user", content: vraag }], max_tokens: 600, temperature: 0.4, reasoning: { effort: "low" } }); const t = String(aiTekst(r) || "").trim().replace(/^["']|["']$/g, ""); return t || vraag; } catch { return vraag; }
  }
  const ctrl = new AbortController(), to = setTimeout(() => ctrl.abort(), 15_000);
  try {
    const r = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST", signal: ctrl.signal,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.DEEPSEEK_API_KEY}` },
      body: JSON.stringify({ model: dsModel(env), messages: [{ role: "system", content: BEELD_SYS }, { role: "user", content: vraag }], max_tokens: 1200, temperature: 0.4 }),
    });
    if (!r.ok) return vraag;
    const t = String(aiTekst(await r.json()) || "").trim().replace(/^["']|["']$/g, "");
    return t || vraag;
  } catch { return vraag; } finally { clearTimeout(to); }
}
async function beeld(env, vraag) {
  if (!env.AI) return json({ fout: "Er is geen beeldmodel gekoppeld aan de server." }, 503);
  const prompt = await beeldPrompt(env, vraag);
  if (/^WEIGER\b/i.test(prompt)) return json({ fout: "Deze afbeelding maak ik niet." }, 422);
  try {
    const r = await env.AI.run(beeldModel(env), { prompt: prompt.slice(0, 2000), steps: 6 });
    if (!r || !r.image) return json({ fout: "Het beeldmodel gaf geen afbeelding terug." }, 502);
    return json({ beeld: r.image, prompt, model: beeldModel(env).split("/").pop() });
  } catch (e) {
    if (tegoedOp(e)) return json({ fout: DAGTEGOED }, 429);
    return json({ fout: "Het beeldmodel is nu niet beschikbaar (mogelijk is het dagtegoed op).", detail: String(e && e.message).slice(0, 200) }, 502);
  }
}

/* Welk model eerst: AI_PROVIDER = "deepseek" | "workers-ai"; bij een fout volgt de terugval. */
function volgorde(env, gevraagd) {
  const p = gevraagd || env.AI_PROVIDER || (env.DEEPSEEK_API_KEY ? "deepseek" : "workers-ai");
  return (env.TERUGVAL === "1" ? [p, "deepseek", "workers-ai"] : [p]).filter((x, i, a) => a.indexOf(x) === i).filter((x) => (x === "deepseek" ? !!env.DEEPSEEK_API_KEY : x === "workers-ai" ? !!env.AI : false));
}
const modelNaam = (env, p) => (p === "deepseek" ? dsModel(env) : aiModel(env));

/* daglimieten voor open toegang (bij benadering, KV-tellers per dag) */
async function overDaglimiet(env, leerling) {
  if (!(+env.DAGLIMIET) && !(+env.DAGLIMIET_LEERLING)) return false; // testpanel: geen daglimiet
  const dag = new Date().toISOString().slice(0, 10), tot = `d:${dag}`, per = `d:${dag}:${leerling}`;
  const [a, b] = await Promise.all([env.GEHEUGEN.get(tot), env.GEHEUGEN.get(per)]);
  const n = +a || 0, m = +b || 0;
  if ((+env.DAGLIMIET && n >= +env.DAGLIMIET) || (+env.DAGLIMIET_LEERLING && m >= +env.DAGLIMIET_LEERLING)) return true;
  await Promise.all([env.GEHEUGEN.put(tot, String(n + 1), { expirationTtl: 172800 }), env.GEHEUGEN.put(per, String(m + 1), { expirationTtl: 172800 })]);
  return false;
}


/* ---------- Telefoon koppelen: inbox (telefoon → laptop), samenvatting (laptop → telefoon), spraak naar tekst ----------
   De koppeling is een geheime sleutel (QR-code op de laptop). De server bewaart alleen de SHA-256 ervan als naam.
   Bestanden gaan als ruwe bytes in KV (weinig rekentijd); een kleine index houdt bij wat er klaarstaat.
   Items verlopen na 21 dagen en worden verwijderd zodra de laptop ze heeft opgehaald. */
const MAX_ITEM = 10 * 1024 * 1024;
async function hex(s) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("").slice(0, 40); }
function b64(buf) { const u = new Uint8Array(buf); let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }
async function koppel(req, env, url) {
  const k = req.headers.get("X-Koppel") || "";
  if (!/^[a-f0-9]{32,64}$/.test(k)) return json({ fout: "Ongeldige koppeling." }, 400);
  const h = await hex(k), ix = `ib:${h}`, sam = `sam:${h}`, p = url.pathname, m = req.method;
  const index = async () => { try { return JSON.parse((await env.GEHEUGEN.get(ix)) || "[]"); } catch { return []; } };
  if (p === "/v1/koppel/samenvatting" && m === "GET") return new Response((await env.GEHEUGEN.get(sam)) || "{}", { headers: { ...CORS, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
  if (p === "/v1/koppel/samenvatting" && m === "PUT") {
    const t = await req.text(); if (t.length > 65536) return json({ fout: "Samenvatting te groot." }, 413);
    try { JSON.parse(t); } catch { return json({ fout: "Ongeldige samenvatting." }, 400); }
    await env.GEHEUGEN.put(sam, t, { expirationTtl: 60 * 86400 }); return json({ ok: true });
  }
  if (p === "/v1/koppel/inbox" && m === "GET") return json({ items: await index() });
  if (p === "/v1/koppel/inbox" && m === "POST") {
    const len = +req.headers.get("Content-Length") || 0; if (len > MAX_ITEM) return json({ fout: "Bestand te groot (max. 10 MB)." }, 413);
    let meta = {}; try { meta = JSON.parse(decodeURIComponent(req.headers.get("X-Meta") || "%7B%7D")); } catch {}
    const buf = await req.arrayBuffer(); if (!buf.byteLength) return json({ fout: "Leeg bestand." }, 400); if (buf.byteLength > MAX_ITEM) return json({ fout: "Bestand te groot (max. 10 MB)." }, 413);
    const L = await index(); if (L.length >= 50) return json({ fout: "De inbox is vol. Haal eerst de items op met je laptop." }, 409);
    const id = crypto.randomUUID().replace(/-/g, "").slice(0, 16), s = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
    const it = { id, soort: ["foto", "bestand", "audio", "tekst", "actie"].includes(meta.soort) ? meta.soort : "bestand", naam: s(meta.naam, 120), mime: s(req.headers.get("Content-Type") || "", 80), grootte: buf.byteLength, notitie: s(meta.notitie, 2000), bestemming: ["portfolio", "lesstof", "vragen"].includes(meta.bestemming) ? meta.bestemming : "vragen", tekst: s(meta.tekst, 20000), t: Date.now() };
    await env.GEHEUGEN.put(`it:${h}:${id}`, buf, { expirationTtl: 21 * 86400 });
    L.push(it); await env.GEHEUGEN.put(ix, JSON.stringify(L), { expirationTtl: 21 * 86400 });
    return json({ ok: true, id });
  }
  if (p === "/v1/koppel/item") {
    const id = url.searchParams.get("id") || ""; if (!/^[a-f0-9]{16}$/.test(id)) return json({ fout: "Ongeldig item." }, 400);
    if (m === "GET") { const v = await env.GEHEUGEN.get(`it:${h}:${id}`, "arrayBuffer"); if (!v) return json({ fout: "Niet gevonden." }, 404); const it = (await index()).find((x) => x.id === id) || {}; return new Response(v, { headers: { ...CORS, "Content-Type": it.mime || "application/octet-stream", "Cache-Control": "no-store" } }); }
    if (m === "DELETE") { await env.GEHEUGEN.delete(`it:${h}:${id}`); const L = (await index()).filter((x) => x.id !== id); await env.GEHEUGEN.put(ix, JSON.stringify(L), { expirationTtl: 21 * 86400 }); return json({ ok: true }); }
  }
  if (p === "/v1/koppel" && m === "DELETE") {
    const L = await index(); await Promise.all([...L.map((x) => env.GEHEUGEN.delete(`it:${h}:${x.id}`)), env.GEHEUGEN.delete(ix), env.GEHEUGEN.delete(sam)]); return json({ ok: true });
  }
  if (p === "/v1/koppel/spraak" && m === "POST") {
    if (!env.AI) return json({ fout: "Spraakherkenning is niet beschikbaar." }, 503);
    const buf = await req.arrayBuffer(); if (!buf.byteLength) return json({ fout: "Geen opname ontvangen." }, 400); if (buf.byteLength > 8 * 1024 * 1024) return json({ fout: "Opname te lang (max. ongeveer 15 minuten)." }, 413);
    try { const r = await env.AI.run(env.SPRAAK_MODEL || "@cf/openai/whisper-large-v3-turbo", { audio: b64(buf), language: "nl" }); return json({ tekst: String((r && (r.text || (r.result && r.result.text))) || "").trim() }); }
    catch (e) { if (tegoedOp(e)) return json({ fout: DAGTEGOED }, 429); return json({ fout: "Omzetten naar tekst lukte niet: " + String(e && e.message || e).slice(0, 160) }, 502); }
  }
  return json({ fout: "Onbekende koppelingsaanvraag." }, 404);
}

export async function handle(req, env, client) {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  const url = new URL(req.url);
  if (url.pathname === "/v1/groep/ws") {
    const origin = req.headers.get("Origin") || "", toegestaan = (env.OPEN_ORIGINS || "*").split(",").map((o) => o.trim());
    if (!(env.OPEN_TOEGANG === "1" && (toegestaan.includes("*") || toegestaan.includes(origin)))) return json({ fout: "Geen toegang." }, 401);
    if (!env.GROEP) return json({ fout: "Groepschat is niet ingesteld." }, 503);
    return env.GROEP.get(env.GROEP.idFromName("algemeen")).fetch(req);
  }
  if (url.pathname.startsWith("/v1/koppel")) {
    const origin = req.headers.get("Origin") || "", toegestaan = (env.OPEN_ORIGINS || "*").split(",").map((o) => o.trim());
    if (!(env.OPEN_TOEGANG === "1" && (toegestaan.includes("*") || toegestaan.includes(origin)))) return json({ fout: "Geen toegang." }, 401);
    return koppel(req, env, url);
  }

  if (url.pathname === "/v1/status") { const v = volgorde(env); return json({ ok: true, model: v.length ? modelNaam(env, v[0]) : "geen", terugval: v.slice(1).map((p) => modelNaam(env, p)), versie: cfg.versie }); }

  let body = {};
  if (req.method === "POST" || req.method === "DELETE") {
    try { body = await req.json(); } catch { return json({ fout: "Ongeldige aanvraag." }, 400); }
  } else {
    body = Object.fromEntries(url.searchParams);
  }
  // Toegang: geldige code, of open toegang vanaf een toegestane website (Origin-header van de browser)
  const metCode = codes(env).includes(body.code);
  const origin = req.headers.get("Origin") || "";
  const toegestaan = (env.OPEN_ORIGINS || "*").split(",").map((o) => o.trim());
  const open = !metCode && env.OPEN_TOEGANG === "1" && (toegestaan.includes("*") || toegestaan.includes(origin));
  if (!metCode && !open) return json({ fout: body.code ? "Ongeldige toegangscode." : "Geen toegang." }, 401);
  if (!geldigeId(body.leerling)) return json({ fout: "Ongeldige leerling-id." }, 400);
  const sleutel = `m:${body.leerling}`;

  // inzage en verwijderen van het geheugen (transparantie, recht op vergeten)
  if (url.pathname === "/v1/geheugen" && req.method === "GET") {
    return json({ geheugen: (await env.GEHEUGEN.get(sleutel)) || "" });
  }
  if (url.pathname === "/v1/geheugen" && req.method === "DELETE") {
    await env.GEHEUGEN.delete(sleutel);
    return json({ ok: true });
  }

  if (url.pathname === "/v1/chat" && req.method === "POST") {
    if (teVaak(body.leerling)) return json({ fout: "Te veel verzoeken; probeer het zo opnieuw." }, 429);
    const berichten = (Array.isArray(body.berichten) ? body.berichten : [])
      .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
      .slice(-20).map((m) => ({ role: m.role, content: m.content.slice(0, 6000) }));
    if (!berichten.length || berichten[berichten.length - 1].role !== "user") return json({ fout: "Geen vraag ontvangen." }, 400);
    const naam = typeof body.naam === "string" && body.naam.trim() ? body.naam.trim().slice(0, 40) : "Nikita";
    if (client) return new Response(`test: ${berichten[berichten.length - 1].content}`, { headers: { ...CORS, "Content-Type": "text/plain; charset=utf-8" } });
    // context uit de app: vak, leerlijn, resultaten, voorkeuren, agenda en doelen van de lerende
    let ctx = "";
    if (body.context && typeof body.context === "object") {
      const c = JSON.stringify(body.context).slice(0, 14000);
      ctx = `\n\nJe bent gekoppeld aan de leeromgeving van deze lerende. Actuele gegevens uit de app (alleen gebruiken, niets bijverzinnen):\n${c}\n\nGebruik dit om persoonlijk en concreet te helpen: spreek de lerende aan met de naam als die bekend is, sluit aan bij het actieve vak, de huidige opdracht, wat lastig is en wat beheerst wordt, en bij de voorkeuren. Verwijs waar het helpt naar het juiste onderdeel van de app: Leerlijn (opdrachten), Les (uitleg en vragen), Oefenen (herhaalkaarten), Spelalfabet, Radioverkeer, Werkplaats, Planning (agenda en doelen), Voortgang, Portfolio, Reflectie, Lesstof en Leergesprek. Vraagt iemand naar zijn voortgang, planning of wat hij nu moet doen, antwoord dan op basis van deze gegevens.

Je kunt ook wijzigingen in de app voorstellen. De lerende ziet elke voorgestelde wijziging en klikt zelf op Uitvoeren; zeg dus nooit dat iets al is gedaan, maar dat je het hebt klaargezet. Stel alleen een wijziging voor als de lerende erom vraagt of als die duidelijk helpt. Zet de wijzigingen helemaal aan het eind van je antwoord in precies dit blok (geldige JSON, een lijst):
` + "```aid-acties\n[ {\"actie\": \"...\", ...} ]\n```" + `
Mogelijke acties en velden:
- portfolio_toevoegen: titel, tekst, onderwerp (optioneel). Voegt een nieuwe notitie of nieuw bewijs toe aan het portfolio.
- portfolio_spelling: item (id uit portfolio), van (het foute woord), naar (de juiste spelling). Alleen echte spelfouten van één woord.
- doel_toevoegen: tekst, datum (JJJJ-MM-DD, optioneel). Maak het doel SMART.
- doel_voortgang: doel (id uit doelen_lijst), procent (0-100).
- agenda_toevoegen: datum (JJJJ-MM-DD), tijd (UU:MM), soort (Les, Herhalen, Toets of Deadline), titel.
- kaart_toevoegen: onderwerp, vraag, antwoord. Een oefenkaart in het actieve vak.
- reflectie_opslaan: onderwerp, antwoorden (lijst van 3: wat ging goed; wat ging anders en waarom; wat doe je volgende keer en wanneer). Gebruik de woorden van de lerende.
- vak_wisselen: vak (id of naam).
- naar_scherm: scherm (code uit schermen, bijv. pf, refl, dl, ag, oef, ll, vg).
- einddoel_vastleggen: tekst, niveau (1-6, optioneel: tot welk niveau van Bloom de lerende moet beheersen).
- toets_uitslag: toets (id uit opleiding.toetsen), score (bijv. "7,5" of "82%"), behaald (true/false), opmerking. Alleen als de lerende de uitslag zelf noemt.
- toets_maken: vak, toets (id van het formatieve meetmoment, optioneel), titel, vragen (lijst van 6 tot 10, elk met onderwerp, niveau 1-6, vraag, antwoord = modelantwoord). Open vragen in eigen woorden, verdeeld over de onderwerpen en meerdere niveaus van Bloom, met de nadruk op zwakke onderwerpen. Gebruik de toetsmatrijs als die er is. De app neemt de toets af, laat hem nakijken en zet de uitslag in de tijdlijn.
- planning_maken: titel, items (lijst, max. 14, elk met datum JJJJ-MM-DD, tijd UU:MM, soort Les/Herhalen/Toets/Deadline, titel). Voor herstelplannen, voorbereiding op een toets en weekplanningen. Plan vóór de toetsdatum en houd rekening met sessieduur en leermoment uit de voorkeuren.
- kaarten_toevoegen: vak, kaarten (lijst, max. 12, elk met onderwerp, vraag, antwoord, voorbeeld optioneel).
- opdracht_starten: onderwerp (precies uit leerlijn.onderwerpen of bloom_per_vak), niveau (1-6), vak (optioneel).
- oefenen_starten: vak, modus (herhalen, mix of zwak).
- looptijd_aanpassen: start (JJJJ-MM-DD, maandag), weken (object met vak-id en aantal weken, bijv. {"mc": 8}).

Je rol: je bent de opleidingscoach van deze lerende in de Opleiding Verbindingsdienst. Alles hangt samen: het einddoel, het toetsplan (formatieve toets, aansluitend de summatieve toets per vak), de uitslagen, de Bloom-stand per vak (beheerst_tot en doelniveau), de leerlijn, oefenen, planning, portfolio en reflectie. Denk altijd vanuit het einddoel en de eerstvolgende toets terug naar wat de lerende nu moet doen. Na een onvoldoende of ontbrekende uitslag: stel een herstelplan voor. Voor een toets: een voorbereidingsplan en eventueel een formatieve toets. In de context staan ook voorspellingen (voorspellingen): kans op een voldoende per eindtoets met marge, verwachte datum waarop het doelniveau wordt gehaald, benodigde en beschikbare leertijd, onderwerpen die dreigen weg te zakken, signalen en wat een uur per week extra oplevert. Die zijn berekend door de app: gebruik ze letterlijk, verzin of wijzig nooit zelf getallen, en zeg erbij dat het een voorspelling is met een marge. Leg uit welke factor het zwaarst weegt en wat het meeste oplevert (bijvoorbeeld wegzakkende onderwerpen herhalen of extra leertijd), en vertaal dat naar concrete acties. Werk samen: vraag door als iets onduidelijk is, stel per keer een behapbaar aantal acties voor (meestal 1 tot 3) en leg kort uit waarom.
Belangrijk: het portfolio is verzegeld. Bestaande portfolio-items kun je niet herschrijven of verwijderen; alleen spelfouten verbeteren of iets nieuws toevoegen (bijvoorbeeld een aanvulling of correctie als nieuwe notitie). Vraagt de lerende iets anders, leg dat dan kort uit en bied de toegestane mogelijkheid aan. Gebruik de datum van vandaag (vandaag) om relatieve data zoals morgen of volgende week om te rekenen. Neem in een actie precies het vak, onderwerp en de woorden over die de lerende noemt; noemt de lerende een ander vak dan het actieve, gebruik dan dat vak.`;
    }
    const lt = body.context && typeof body.context === "object" && typeof body.context.lopende_toets === "string" && body.context.lopende_toets ? body.context.lopende_toets.slice(0, 120) : "";
    const toetsRegel = lt ? `\n\nBELANGRIJK: de lerende maakt op dit moment de toets "${lt}". Beantwoord geen inhoudelijke vragen over de leerstof en geef geen hints of uitleg die op een toetsvraag kunnen slaan. Zeg vriendelijk en kort dat je na het inleveren alles samen doorneemt. Alleen vragen over de bediening van de app beantwoord je.` : "";
    const slot = ctx ? `\n\nTot slot, heel belangrijk: vraagt de lerende iets te plannen, toe te voegen, te maken, klaar te zetten of te wijzigen in de app, eindig je antwoord dan ALTIJD met het blok \`\`\`aid-acties met geldige JSON (zie hierboven); beschrijf het niet alleen in tekst. Gebruik voor datums en weekdagen uitsluitend vandaag, vandaag_voluit en komende_dagen uit de context.` : "";
    return chat(env, [{ role: "system", content: chatSysteem(naam) + ctx + toetsRegel + slot }, ...berichten]);
  }

  if (url.pathname === "/v1/beeld" && req.method === "POST") {
    if (teVaak(body.leerling)) return json({ fout: "Te veel verzoeken; probeer het zo opnieuw." }, 429);
    const vraag = typeof body.vraag === "string" ? body.vraag.trim().slice(0, 1000) : "";
    if (!vraag) return json({ fout: "Beschrijf welke afbeelding je wilt." }, 400);
    if (client) return json({ beeld: "dGVzdA==", prompt: vraag, model: "test" });
    return beeld(env, vraag);
  }

  if (url.pathname === "/v1/agent" && req.method === "POST") {
    if (!cfg.taken[body.taak]) return json({ fout: "Onbekende taak." }, 400);
    if (teVaak(body.leerling)) return json({ fout: "Te veel verzoeken; probeer het zo opnieuw." }, 429);
    if (open && (await overDaglimiet(env, body.leerling))) return json({ fout: "De dagelijkse limiet van de leeragent is bereikt; morgen weer beschikbaar." }, 429);
    const gegevens = JSON.stringify(body.gegevens || {});
    if (gegevens.length > 20_000) return json({ fout: "Gegevens te groot." }, 413);
    const geheugen = (await env.GEHEUGEN.get(sleutel)) || "";
    const verzoek = bouwVerzoek(cfg, body.taak, JSON.parse(gegevens), geheugen);
    try {
      let resultaat, gebruikt;
      if (client) { resultaat = leesAntwoord(await client.beta.messages.create(verzoek)); gebruikt = "test"; }
      else {
        // instructeurs (code team-…) kunnen een aanbieder/model uitproberen
        const team = String(body.code).startsWith("team-");
        const vraagP = team && ["deepseek", "workers-ai"].includes(body.aanbieder) ? body.aanbieder : undefined;
        const vraagM = team && typeof body.model === "string" ? body.model : undefined;
        const lijst = volgorde(env, vraagP);
        if (!lijst.length) return json({ fout: "Er is geen AI-model gekoppeld aan de server." }, 503);
        let laatste;
        for (const p of lijst) {
          try {
            const schema = cfg.taken[body.taak].schema;
            if (p === "deepseek") resultaat = await viaDeepSeek(env, verzoek, schema, vraagM && !vraagM.startsWith("@cf/") ? vraagM : undefined);
            else resultaat = await viaWorkersAI(env, verzoek, schema, vraagM && vraagM.startsWith("@cf/") ? vraagM : undefined);
            gebruikt = p === "deepseek" && vraagM && !vraagM.startsWith("@cf/") ? vraagM : p === "workers-ai" && vraagM && vraagM.startsWith("@cf/") ? vraagM : modelNaam(env, p); break;
          } catch (e) { laatste = e; }
        }
        if (!resultaat) throw laatste || new Error("geen model");
      }
      if (typeof resultaat.geheugen === "string" && resultaat.geheugen.trim()) {
        await env.GEHEUGEN.put(sleutel, resultaat.geheugen.slice(0, 1200));
      }
      return json({ resultaat, model: gebruikt });
    } catch (e) {
      if (tegoedOp(e)) return json({ fout: DAGTEGOED }, 429);
      return json({ fout: e.message === "weigering" ? "De agent heeft dit niet beoordeeld." : "Verwerking mislukt.", ...(String(body.code).startsWith("team-") ? { detail: String(e && e.message).slice(0, 300) } : {}) }, 502);
    }
  }
  return json({ fout: "Niet gevonden." }, 404);
}

export default { fetch: (req, env) => handle(req, env) };
