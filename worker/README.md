# Leeragent-server (Cloudflare Worker)

De altijd-aan leeragent achter A.I.D, Agent. Na elke leerstap stuurt de app een gebeurtenis naar deze Worker. Het AI-model beoordeelt die en geeft een besluit terug: feedback, aanpassing van aanpak, denkniveau en steun, en de volgende stap. De app voert dat direct uit.

**AI-model:** eerste keus is **DeepSeek** (`deepseek-flash`, geheim `DEEPSEEK_API_KEY`). Lukt dat niet, dan valt de agent automatisch terug op **Cloudflare Workers AI** (`@cf/openai/gpt-oss-120b`, gratis dagtegoed). Instelbaar in `wrangler.toml` met `AI_PROVIDER`, `DEEPSEEK_MODEL` en `AI_MODEL`. Met een geheim `ANTHROPIC_API_KEY` en `AI_PROVIDER = "claude"` gebruikt de agent Claude.

Let op: met DeepSeek gaan de leergegevens (antwoorden, scores, onderwerpen, zonder namen) naar de servers van DeepSeek in China.

- Per lerende houdt de agent een **geheugen** bij in Cloudflare KV, onder een willekeurige code zonder naam.
- Alleen wie een **toegangscode** heeft, kan de agent gebruiken. Die codes stel je zelf in.
- Instructies, beoordelingscriteria en antwoordschema's staan in [`../agent/agent.json`](../agent/agent.json). De app (met eigen sleutel) en de Worker gebruiken exact hetzelfde verzoek ([`../agent/verzoek.js`](../agent/verzoek.js)).

## Eenmalig opzetten

Nodig: een Cloudflare-account (gratis). Een Anthropic API-sleutel is optioneel.

```bash
cd worker
npm install
npx wrangler login
npx wrangler kv namespace create GEHEUGEN     # zet het getoonde id in wrangler.toml
npx wrangler secret put TOEGANGSCODES          # bijv. groep1-x7k2,feedback-m3q9
# optioneel, voor Claude in plaats van Workers AI:
# npx wrangler secret put ANTHROPIC_API_KEY
npx wrangler deploy
```

Je krijgt een adres zoals `https://aid-agent.<account>.workers.dev`. Vul dat adres samen met een toegangscode in bij *Planning › Doelen en instellingen › Leeragent*.

## Endpoints

| Methode | Pad | Doel |
|---|---|---|
| GET | `/v1/status` | Controle: draait de agent, welk model |
| POST | `/v1/agent` | `{code, leerling, taak, gegevens}` → besluit van de agent (`taak`: antwoord, stap of reflectie) |
| POST | `/v1/chat` | `{leerling, naam, context, berichten}` → antwoord van de chatbot, woord voor woord (stream). `context` = gegevens van de lerende uit de app |
| POST | `/v1/beeld` | `{leerling, vraag}` → afbeelding (Flux via Workers AI; DeepSeek schrijft de prompt) |
| GET | `/v1/geheugen?code=…&leerling=…` | Inzage in wat de agent over een lerende bijhoudt |
| DELETE | `/v1/geheugen` | Geheugen van een lerende wissen |

## Testen

```bash
MOCK=1 npm test                 # zonder API-sleutel, met nagebootst antwoord
ANTHROPIC_API_KEY=… npm test    # echte aanroepen naar Claude (kost een paar cent)
```

## Kosten

Met DeepSeek (`deepseek-flash`): een beoordeling gebruikt ongeveer 1.000 invoer- en 1.300 uitvoertokens, een fractie van een cent per beoordeling. Het saldo zie je op platform.deepseek.com.

Met Workers AI (terugval): gratis binnen het dagtegoed van 10.000 *neurons*. Elke beoordeling is één aanroep; dat is genoeg voor ruwweg honderd beoordelingen per dag. Daarboven stoppen verzoeken tot de volgende dag (00:00 UTC) en neemt de app de ingebouwde regels over, tenzij je het betaalde Workers-abonnement neemt.

Met Claude (optioneel): ongeveer 1 à 2 cent per beoordeling met Claude Opus 5.5.

## Instructeurs: model uitproberen

Met een code die begint met `team-` kun je per verzoek een aanbieder (`"aanbieder": "deepseek" | "workers-ai" | "claude"`) en een model (`"model": "deepseek-v4-pro"` of `"@cf/..."`) meegeven om de kwaliteit te vergelijken. Het antwoord vermeldt welk model is gebruikt.
