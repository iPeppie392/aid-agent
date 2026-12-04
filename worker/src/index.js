// Cloudflare Worker: de altijd-aan leeragent achter A.I.D, Agent.
// - bewaart de Anthropic API-sleutel als geheim (nooit in de browser)
// - houdt per lerende (pseudoniem) een geheugen bij in KV
// - laat alleen verzoeken met een geldige toegangscode toe
import Anthropic from "@anthropic-ai/sdk";
import cfg from "../../agent/agent.json" with { type: "json" };
import { bouwVerzoek, leesAntwoord } from "../../agent/verzoek.js";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,DELETE,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
};
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { ...CORS, "Content-Type": "application/json; charset=utf-8" } });

const geldigeId = (id) => typeof id === "string" && /^[a-z0-9]{8,40}$/.test(id);
const codes = (env) => (env.TOEGANGSCODES || "").split(",").map((c) => c.trim()).filter(Boolean);

// eenvoudige rem per lerende (per Worker-instantie): max. 30 verzoeken per minuut
const teller = new Map();
function teVaak(id) {
  const nu = Date.now(), r = teller.get(id) || { t: nu, n: 0 };
  if (nu - r.t > 60_000) { r.t = nu; r.n = 0; }
  r.n++; teller.set(id, r);
  return r.n > 30;
}

export async function handle(req, env, client) {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  const url = new URL(req.url);

  if (url.pathname === "/v1/status") return json({ ok: true, model: cfg.model, versie: cfg.versie });

  let body = {};
  if (req.method === "POST" || req.method === "DELETE") {
    try { body = await req.json(); } catch { return json({ fout: "Ongeldige aanvraag." }, 400); }
  } else {
    body = Object.fromEntries(url.searchParams);
  }
  if (!codes(env).includes(body.code)) return json({ fout: "Ongeldige toegangscode." }, 401);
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

  if (url.pathname === "/v1/agent" && req.method === "POST") {
    if (!cfg.taken[body.taak]) return json({ fout: "Onbekende taak." }, 400);
    if (!client && !env.ANTHROPIC_API_KEY) return json({ fout: "De server heeft nog geen API-sleutel." }, 503);
    if (teVaak(body.leerling)) return json({ fout: "Te veel verzoeken; probeer het zo opnieuw." }, 429);
    const gegevens = JSON.stringify(body.gegevens || {});
    if (gegevens.length > 20_000) return json({ fout: "Gegevens te groot." }, 413);
    const geheugen = (await env.GEHEUGEN.get(sleutel)) || "";
    try {
      const anthropic = client || new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
      const resultaat = leesAntwoord(await anthropic.beta.messages.create(bouwVerzoek(cfg, body.taak, JSON.parse(gegevens), geheugen)));
      if (typeof resultaat.geheugen === "string" && resultaat.geheugen.trim()) {
        await env.GEHEUGEN.put(sleutel, resultaat.geheugen.slice(0, 1200));
      }
      return json({ resultaat });
    } catch (e) {
      if (e instanceof Anthropic.RateLimitError) return json({ fout: "De AI-dienst is druk; probeer het zo opnieuw." }, 429);
      if (e instanceof Anthropic.AuthenticationError) return json({ fout: "De API-sleutel van de server is ongeldig." }, 502);
      if (e instanceof Anthropic.APIError) return json({ fout: "De AI-dienst gaf een fout." }, 502);
      return json({ fout: e.message === "weigering" ? "De agent heeft dit niet beoordeeld." : "Verwerking mislukt." }, 502);
    }
  }
  return json({ fout: "Niet gevonden." }, 404);
}

export default { fetch: (req, env) => handle(req, env) };
