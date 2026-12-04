// Test van de leeragent: roept de Worker-logica aan met een nep-KV en een echte API-sleutel uit de omgeving.
// Kost een paar cent per run.  Gebruik: ANTHROPIC_API_KEY=... npm test
import { handle } from "../src/index.js";

const kv = new Map();
const env = {
  ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY,
  TOEGANGSCODES: "test-123",
  GEHEUGEN: { get: async (k) => kv.get(k) ?? null, put: async (k, v) => kv.set(k, v), delete: async (k) => kv.delete(k) },
};
// MOCK=1: nagebootst Claude-antwoord, om de werking zonder API-sleutel te testen
const nep = process.env.MOCK ? { beta: { messages: { create: async (p) => {
  const taak = p.output_config.format.schema.required.includes("oordeel") ? "antwoord" : "stap";
  const r = taak === "antwoord"
    ? { oordeel: "deels", score: 0.5, ontbreekt: ["roger zit erin"], feedback: "Uitvoeren klopt; noem ook dat ROGER er al in zit.", geheugen: "Kent betekenis WILCO deels." }
    : { beoordeling: "Oproepvolgorde nog onzeker.", feedback: "Noem eerst de ontvanger, dan je eigen roepnaam.", aanpassing: { stijl: "ambachtsman", denkniveau: "onthouden", steun: "meer", reden: "Peiling fout en opdracht lastig." }, volgende: { actie: "leerlijn", onderwerp: "Oproepvolgorde", reden: "Eerst de volgorde automatiseren." }, geheugen: "Haalt volgorde roepnamen om; concreet werkt beter." };
  return { stop_reason: "end_turn", content: [{ type: "text", text: JSON.stringify(r) }] };
} } } } : undefined;
const call = async (path, body, method = "POST") => {
  const res = await handle(new Request("https://agent.test" + path, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }), env, nep);
  return { status: res.status, data: await res.json() };
};
const leerling = "testleerling01";
let fouten = 0;
const check = (naam, ok, extra = "") => { console.log(`${ok ? "OK  " : "FOUT"} ${naam}${extra ? " · " + extra : ""}`); if (!ok) fouten++; };

check("status", (await handle(new Request("https://agent.test/v1/status"), env)).status === 200);
check("verkeerde code geweigerd", (await call("/v1/agent", { code: "fout", leerling, taak: "stap", gegevens: {} })).status === 401);

let t = Date.now();
const a = await call("/v1/agent", { code: "test-123", leerling, taak: "antwoord", gegevens: {
  vraag: "Wat betekent WILCO, en waarom zeg je nooit “roger, wilco”?",
  modelantwoord: "WILCO betekent: ontvangen, begrepen en ik zal het uitvoeren. ROGER zit daar al in, dus “roger, wilco” is dubbelop.",
  antwoord: "Dat je de opdracht gaat uitvoeren.",
} });
check("antwoord beoordeeld", a.status === 200 && ["fout", "deels", "goed"].includes(a.data.resultaat?.oordeel), `${a.data.resultaat?.oordeel} in ${Date.now() - t} ms · ${a.data.resultaat?.feedback}`);

t = Date.now();
const s = await call("/v1/agent", { code: "test-123", leerling, taak: "stap", gegevens: {
  soort: "opdracht", onderwerp: "Oproepvolgorde", aanpak: "kunstenaar", denkniveau: "begrijpen", peiling: "fout", beoordeling: "Lastig",
  nabespreking: ["Ik noemde mijn eigen roepnaam eerst", "Eerst de ontvanger noemen"], recent: { succes: 0.45, laatste: ["fout", "deels", "fout"] },
} });
const r = s.data.resultaat;
check("stap beoordeeld en aangepast", s.status === 200 && r && typeof r.aanpassing === "object", `${Date.now() - t} ms · stijl=${r?.aanpassing?.stijl} niveau=${r?.aanpassing?.denkniveau} steun=${r?.aanpassing?.steun} · volgende=${r?.volgende?.actie}:${r?.volgende?.onderwerp}`);
check("feedback zonder uitroepteken", r && !/!/.test(r.feedback), r?.feedback);
check("geheugen bewaard", (kv.get("m:" + leerling) || "").length > 0, (kv.get("m:" + leerling) || "").slice(0, 160));

const g = await call("/v1/geheugen", { code: "test-123", leerling }, "DELETE");
check("geheugen verwijderd", g.status === 200 && !kv.has("m:" + leerling));
const chatReq = (b) => handle(new Request("https://agent.test/v1/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) }), env, nep);
const c1 = await chatReq({ code: "test-123", leerling, berichten: [{ role: "assistant", content: "Hello" }, { role: "user", content: "Hoi" }] });
check("chat geeft tekst terug", c1.status === 200 && (await c1.text()).includes("Hoi"));
check("chat zonder vraag geweigerd", (await chatReq({ code: "test-123", leerling, berichten: [] })).status === 400);
const bReq = (b) => handle(new Request("https://agent.test/v1/beeld", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) }), env, nep);
const b1 = await bReq({ code: "test-123", leerling, vraag: "een zonsondergang boven zee" });
check("afbeelding aangevraagd", b1.status === 200 && (await b1.json()).beeld === "dGVzdA==");
check("afbeelding zonder beschrijving geweigerd", (await bReq({ code: "test-123", leerling, vraag: " " })).status === 400);
const sReq = (b) => handle(new Request("https://agent.test/v1/stem", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) }), env, nep);
check("stem zonder sleutel: nette melding", (await sReq({ code: "test-123", leerling, tekst: "Hallo" })).status === 503);
check("status meldt of er een serverstem is", (await (await handle(new Request("https://agent.test/v1/status"), env)).json()).stem === false);
// Stemdiensten nagebootst: Gemini (Kore) eerst, bij drukte Flash-Lite, dan ElevenLabs; herhaling uit de opslag
const echteFetch = globalThis.fetch; let gem = 0, el = 0, gemStatus = 200, laatsteEl = null;
const wav = btoa("RIFF" + "x".repeat(2000));
globalThis.fetch = async (u, o) => {
  if (String(u).includes("generativelanguage")) { gem++; return gemStatus === 200 ? new Response(JSON.stringify({ steps: [{ content: [{ data: wav }] }] }), { status: 200 }) : new Response("{}", { status: gemStatus }); }
  if (String(u).includes("api.elevenlabs.io")) { el++; laatsteEl = JSON.parse(o.body); return new Response(new Uint8Array([1, 2, 3]), { status: 200 }); }
  return echteFetch(u, o); };
const envS = { ...env, GEMINI_API_KEY: "g", ELEVENLABS_API_KEY: "x", STEM_TERUGVAL: "nl-vrouw", STEMMEN: JSON.stringify({ "nl-kore": { dienst: "gemini", stem: "Kore", naam: "Kore" }, "nl-vrouw": { dienst: "eleven", id: "abc", naam: "Sarah" }, en: { dienst: "eleven", id: "def", naam: "Daniel" } }) };
const st = (b) => handle(new Request("https://agent.test/v1/stem", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) }), envS, nep);
let s1 = await st({ code: "test-123", leerling, tekst: "Goedemiddag." });
check("stem: standaard Kore via Gemini (wav)", s1.status === 200 && s1.headers.get("content-type") === "audio/wav" && s1.headers.get("x-stem") === "Kore" && gem === 1);
s1 = await st({ code: "test-123", leerling, tekst: "Goedemiddag." });
check("stem: herhaalde zin uit opslag", s1.status === 200 && gem === 1);
gemStatus = 429;
s1 = await st({ code: "test-123", leerling, tekst: "Nieuwe zin bij drukte." });
check("stem: Gemini druk → Flash-Lite → ElevenLabs Sarah", s1.status === 200 && gem === 3 && el === 1 && s1.headers.get("x-stem") === "Sarah", `gemini ${gem}, eleven ${el}`);
await st({ code: "test-123", leerling, tekst: "Roger, out.", stem: "en" });
check("stem: Engels via Daniel", laatsteEl.language_code === "en" && el === 2);
const stat = await (await handle(new Request("https://agent.test/v1/status"), envS)).json();
check("status: Kore als eerste stem", stat.stem === true && stat.stemmen[0].naam === "Kore", JSON.stringify(stat.stemmen));
globalThis.fetch = echteFetch;
process.exit(fouten ? 1 : 0);
