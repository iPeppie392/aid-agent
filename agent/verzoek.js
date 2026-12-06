// Bouwt het verzoek (berichten, schema) voor één taak van de leeragent.
// Wordt gebruikt door de Worker (server) en door de app (met eigen API-sleutel), zodat beide exact hetzelfde doen.
export function bouwVerzoek(cfg, taak, gegevens, geheugen) {
  const t = cfg.taken[taak];
  if (!t) throw new Error(`Onbekende taak: ${taak}`);
  return {
    model: cfg.model,
    max_tokens: 4000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: cfg.effort, format: { type: "json_schema", schema: t.schema } },
    system: cfg.systeem,
    messages: [{
      role: "user",
      content: `${t.instructie}\n\nGeheugen over deze lerende (jouw eigen notities):\n${geheugen || "(nog leeg)"}\n\nGegevens:\n${JSON.stringify(gegevens)}`,
    }],
  };
}

// Leest het antwoord van het model uit (testclient); gooit een fout bij een weigering of afgekapt antwoord.
export function leesAntwoord(response) {
  if (response.stop_reason === "refusal") throw new Error("weigering");
  if (response.stop_reason === "max_tokens") throw new Error("antwoord afgekapt");
  const tekst = response.content.filter((b) => b.type === "text").map((b) => b.text).join("");
  return JSON.parse(tekst);
}
