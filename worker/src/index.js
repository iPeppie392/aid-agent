// Cloudflare Worker: de altijd-aan leeragent achter A.I.D, Agent.
// - bewaart de Anthropic API-sleutel als geheim (nooit in de browser)
// - houdt per lerende (pseudoniem) een geheugen bij in KV
// - toegang: met een toegangscode, of open vanaf de eigen website (met daglimieten)
import Anthropic from "@anthropic-ai/sdk";
import cfg from "../../agent/agent.json" with { type: "json" };
import { bouwVerzoek, leesAntwoord } from "../../agent/verzoek.js";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,DELETE,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
  "Access-Control-Expose-Headers": "X-Model, X-Stem",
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
  const r = await env.AI.run(model || aiModel(env), { messages, response_format: { type: "json_schema", json_schema: schema }, max_tokens: 1500, temperature: 0.3 });
  if (env.AI_DEBUG && r) console.log(JSON.stringify(r).slice(0, 800));
  return normaliseer(parseLos(aiTekst(r)), schema);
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
const chatSysteem = (naam) => `Je bent ${naam}, een behulpzame chatbot in de leeromgeving A.I.D, Agent. Je beantwoordt vragen over elk onderwerp. De gebruiker leert militaire communicatie (radioprocedure, prowords, het NAVO-spelalfabet); lees vakbegrippen als netleider, ROGER, WILCO of OVER in die betekenis, tenzij de vraag duidelijk over iets anders gaat. Antwoord in de taal van de gebruiker, helder en to the point, in korte alinea's; gebruik Markdown voor opsommingen, vetgedrukte kernwoorden en codeblokken waar dat helpt. Het gesprek is al geopend met de begroeting "Hello, from Russia with love."; herhaal die niet. Afbeeldingen maakt de app zelf met een beeldmodel: als iemand daarom vraagt, zeg dan kort dat het lukt met een bericht dat begint met "Maak een afbeelding van ..." of met de beeldknop naast het invoerveld.`;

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
  if (env.DEEPSEEK_API_KEY) {
    const ctrl = new AbortController(), to = setTimeout(() => ctrl.abort(), 22_000);
    try {
      const r = await fetch("https://api.deepseek.com/chat/completions", {
        method: "POST", signal: ctrl.signal,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.DEEPSEEK_API_KEY}` },
        body: JSON.stringify({ model: dsModel(env), messages, stream: true, max_tokens: 4000, temperature: 0.7 }),
      });
      if (r.ok && r.body) {
        const { readable, writable } = new TransformStream();
        pomp(r.body, writable);
        return new Response(readable, { headers: { ...kop, "X-Model": dsModel(env) } });
      }
    } catch {} finally { clearTimeout(to); }
  }
  if (!env.AI) return json({ fout: "Er is geen AI-model gekoppeld aan de server." }, 503);
  const r = await env.AI.run(aiModel(env), { messages, max_tokens: 2000, temperature: 0.7 });
  return new Response(String(aiTekst(r) || ""), { headers: { ...kop, "X-Model": aiModel(env) } });
}

/* ---------- Afbeeldingen: DeepSeek maakt er een goede Engelse prompt van, Flux (Workers AI) tekent ---------- */
const beeldModel = (env) => env.BEELD_MODEL || "@cf/black-forest-labs/flux-1-schnell";
const BEELD_SYS = "Zet het beeldverzoek om in één Engelse prompt voor een beeldgenerator: concreet onderwerp, stijl, compositie, kleur en licht, maximaal 70 woorden. Geef alleen de prompt, zonder aanhalingstekens of uitleg. Vraagt het verzoek om seksuele beelden van minderjarigen, expliciet seksueel materiaal, of een realistisch beeld dat een bestaand persoon schaadt of vernedert, antwoord dan uitsluitend: WEIGER";
async function beeldPrompt(env, vraag) {
  if (!env.DEEPSEEK_API_KEY) return vraag;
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
    return json({ fout: "Het beeldmodel is nu niet beschikbaar (mogelijk is het dagtegoed op).", detail: String(e && e.message).slice(0, 200) }, 502);
  }
}

/* ---------- Stem: natuurlijke stemmen ----------
   STEMMEN (var) = {"nl-kore":{"dienst":"gemini","stem":"Kore","naam":"Kore"},"nl-vrouw":{"dienst":"eleven","id":"…","naam":"Sarah"},…}
   Geheimen: GEMINI_API_KEY (Google AI Studio, gratis laag: 3 verzoeken per minuut per model) en ELEVENLABS_API_KEY.
   Terugval bij drukte of storing: Gemini Flash → Gemini Flash-Lite (eigen limiet) → ElevenLabs (STEM_TERUGVAL) → browserstem in de app.
   Eerder gemaakte audio staat 30 dagen in KV, zodat herhaalde zinnen geen verzoek kosten. */
const stemConfig = (env) => { try { return JSON.parse(env.STEMMEN || "{}"); } catch { return {}; } };
const dienstAan = (env, d) => (d === "gemini" ? !!env.GEMINI_API_KEY : d === "eleven" ? !!env.ELEVENLABS_API_KEY : false);
const bruikbaar = (env) => Object.fromEntries(Object.entries(stemConfig(env)).filter(([, v]) => dienstAan(env, v.dienst)));
const stemAan = (env) => Object.keys(bruikbaar(env)).length > 0;
async function sha(t) { return [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))].map((b) => b.toString(16).padStart(2, "0")).join(""); }
const audio = (buf, type, naam) => new Response(buf, { headers: { ...CORS, "Content-Type": type, "Cache-Control": "no-store", "X-Stem": naam || "" } });
function zoekData(o) {
  if (o && typeof o === "object") {
    if (typeof o.data === "string" && o.data.length > 1000) return o.data;
    for (const v of Object.values(o)) { const r = zoekData(v); if (r) return r; }
  }
  return null;
}
async function viaGemini(env, model, stem, tekst) {
  const ctrl = new AbortController(), to = setTimeout(() => ctrl.abort(), 25_000);
  try {
    const r = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
      method: "POST", signal: ctrl.signal,
      headers: { "x-goog-api-key": env.GEMINI_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ model, input: [{ type: "user_input", content: [{ type: "text", text: tekst }] }], response_format: { type: "audio" }, generation_config: { speech_config: [{ voice: stem }] } }),
    });
    if (!r.ok) throw Object.assign(new Error("gemini " + r.status), { status: r.status });
    const b64 = zoekData(await r.json());
    if (!b64) throw new Error("gemini: geen audio");
    return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)).buffer;
  } finally { clearTimeout(to); }
}
async function viaEleven(env, id, tekst, taal, tempo) {
  const ctrl = new AbortController(), to = setTimeout(() => ctrl.abort(), 15_000);
  try {
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${id}?output_format=mp3_44100_64`, {
      method: "POST", signal: ctrl.signal,
      headers: { "xi-api-key": env.ELEVENLABS_API_KEY, "Content-Type": "application/json", Accept: "audio/mpeg" },
      body: JSON.stringify({ text: tekst, model_id: env.ELEVEN_MODEL || "eleven_flash_v2_5", language_code: taal, voice_settings: { stability: 0.5, similarity_boost: 0.75, speed: tempo } }),
    });
    if (!r.ok) throw Object.assign(new Error("eleven " + r.status), { status: r.status });
    return await r.arrayBuffer();
  } finally { clearTimeout(to); }
}
async function stem(env, body) {
  const S = bruikbaar(env);
  if (!Object.keys(S).length) return json({ fout: "Er is nog geen serverstem ingesteld." }, 503);
  const keuze = S[body.stem] ? body.stem : Object.keys(S).find((k) => k.startsWith("nl")) || Object.keys(S)[0];
  const tekst = String(body.tekst || "").replace(/\s+/g, " ").trim().slice(0, 1200);
  if (!tekst) return json({ fout: "Geen tekst ontvangen." }, 400);
  const tempo = Math.round(Math.max(0.7, Math.min(1.2, +body.tempo || 1)) * 100) / 100, taal = keuze.slice(0, 2);
  // pogingen in volgorde: gekozen stem, dan terugval
  const pogingen = [];
  const voeg = (k) => { const v = S[k]; if (!v) return;
    if (v.dienst === "gemini") for (const m of [env.GEMINI_TTS_MODEL || "gemini-3.8-flash-tts", env.GEMINI_TTS_LITE || "gemini-3.8-flash-lite-tts"]) pogingen.push({ naam: v.naam, sleutel: ["g", m, v.stem, tekst].join("|"), type: "audio/wav", maak: () => viaGemini(env, m, v.stem, tekst) });
    else pogingen.push({ naam: v.naam, sleutel: ["e", v.id, tempo, tekst].join("|"), type: "audio/mpeg", maak: () => viaEleven(env, v.id, tekst, taal, tempo) }); };
  voeg(keuze);
  if (S[keuze].dienst === "gemini" && env.STEM_TERUGVAL && env.STEM_TERUGVAL !== keuze) voeg(env.STEM_TERUGVAL);
  let laatste = null;
  for (const p of pogingen) {
    const kv = "s:" + (await sha(p.sleutel));
    const bewaard = await env.GEHEUGEN.get(kv, { type: "arrayBuffer" });
    if (bewaard) return audio(bewaard, p.type, p.naam);
  }
  for (const p of pogingen) {
    try {
      const buf = await p.maak();
      await env.GEHEUGEN.put("s:" + (await sha(p.sleutel)), buf, { expirationTtl: 2_592_000 });
      return audio(buf, p.type, p.naam);
    } catch (e) { laatste = e; }
  }
  return json({ fout: laatste && laatste.status === 429 ? "De stemdienst is even druk." : "De stemdienst gaf geen geluid." }, laatste && laatste.status === 429 ? 429 : 502);
}

/* Welk model eerst: AI_PROVIDER = "deepseek" | "workers-ai" | "claude"; bij een fout volgt de terugval. */
function volgorde(env, gevraagd) {
  const p = gevraagd || env.AI_PROVIDER || (env.ANTHROPIC_API_KEY ? "claude" : env.DEEPSEEK_API_KEY ? "deepseek" : "workers-ai");
  return [p, "deepseek", "workers-ai"].filter((x, i, a) => a.indexOf(x) === i).filter((x) => (x === "deepseek" ? !!env.DEEPSEEK_API_KEY : x === "claude" ? !!env.ANTHROPIC_API_KEY : !!env.AI));
}
const modelNaam = (env, p) => (p === "deepseek" ? dsModel(env) : p === "claude" ? cfg.model : aiModel(env));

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

export async function handle(req, env, client) {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  const url = new URL(req.url);

  if (url.pathname === "/v1/status") { const v = volgorde(env); return json({ ok: true, model: v.length ? modelNaam(env, v[0]) : "geen", terugval: v.slice(1).map((p) => modelNaam(env, p)), versie: cfg.versie, stem: stemAan(env), stemmen: Object.entries(bruikbaar(env)).map(([id, v]) => ({ id, naam: v.naam, taal: id.slice(0, 2) })) }); }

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
    return chat(env, [{ role: "system", content: chatSysteem(naam) }, ...berichten]);
  }

  if (url.pathname === "/v1/stem" && req.method === "POST") {
    if (teVaak(body.leerling)) return json({ fout: "Te veel verzoeken; probeer het zo opnieuw." }, 429);
    return stem(env, body);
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
        const vraagP = team && ["deepseek", "workers-ai", "claude"].includes(body.aanbieder) ? body.aanbieder : undefined;
        const vraagM = team && typeof body.model === "string" ? body.model : undefined;
        const lijst = volgorde(env, vraagP);
        if (!lijst.length) return json({ fout: "Er is geen AI-model gekoppeld aan de server." }, 503);
        let laatste;
        for (const p of lijst) {
          try {
            const schema = cfg.taken[body.taak].schema;
            if (p === "claude") resultaat = leesAntwoord(await new Anthropic({ apiKey: env.ANTHROPIC_API_KEY }).beta.messages.create(verzoek));
            else if (p === "deepseek") resultaat = await viaDeepSeek(env, verzoek, schema, vraagM && !vraagM.startsWith("@cf/") ? vraagM : undefined);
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
      if (e instanceof Anthropic.RateLimitError) return json({ fout: "De AI-dienst is druk; probeer het zo opnieuw." }, 429);
      if (e instanceof Anthropic.AuthenticationError) return json({ fout: "De API-sleutel van de server is ongeldig." }, 502);
      if (e instanceof Anthropic.APIError) return json({ fout: "De AI-dienst gaf een fout." }, 502);
      return json({ fout: e.message === "weigering" ? "De agent heeft dit niet beoordeeld." : "Verwerking mislukt.", ...(String(body.code).startsWith("team-") ? { detail: String(e && e.message).slice(0, 300) } : {}) }, 502);
    }
  }
  return json({ fout: "Niet gevonden." }, 404);
}

export default { fetch: (req, env) => handle(req, env) };
