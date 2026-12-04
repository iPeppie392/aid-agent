# A.I.D, Agent

Een digitale theorie-instructeur voor **militaire communicatie**, gemaakt voor volwassenenonderwijs. De lerende geeft de instructeur een eigen naam (standaard *Nikita*).

**Online gebruiken:** https://ipeppie392.github.io/aid-agent/

## Wat zit erin

| Onderdeel | Wat het doet |
|---|---|
| Vakken | Startscherm met alle vakken; per vak kies je leerlijn, les, oefenen, werkplaats, reflecteren of lesstof toevoegen |
| Werkplaats | Bureaublad met vensters voor lezen, schrijven, luisteren, video en meerkeuze |
| Leren › Leerlijn | Opdrachten langs zes denkniveaus (onthouden → creëren), met peiling, aanpak en nabespreking (AAR) |
| Leren › Les / Oefenen | Uitleg en ophaaloefeningen; herhalen gepland met FSRS |
| Leren › Spelalfabet | NAVO-spelalfabet en cijferuitspraak in het Engels en voor Nederlandstalige netten: naslag, flitsen, spellen, luisteren |
| Leren › Radioverkeer | Scenario's met een netleider: radio check, WILCO, SAY AGAIN, grid, Zulu-tijd |
| Startpositie | MBTI-test of eigen MBTI-uitslag → startstijl (kunstenaar, ontwerper, ambachtsman); daarna stuurt de app bij op resultaten |
| Portfolio | Automatisch gevuld en verzegeld met een SHA-256-hashketen; alleen spelfouten zijn te verbeteren, door de lerende zelf |
| Voortgang › Reflectie | Reflecteren in drie vragen (naar de after action review), met feedback van de AI-assistent of de ingebouwde coach; jouw eigen tekst gaat naar het portfolio |
| Instructeur | Overzicht per profiel, controle van portfolio's en back-ups, export naar CSV, optionele pincode |

## Privacy en opslag

- Er is **geen server en geen account**. Alle gegevens blijven in de browser van de gebruiker (localStorage en IndexedDB).
- Maak regelmatig een back-up via *Planning › Doelen en instellingen › Gegevens*. Wie browsergegevens wist, verliest anders alles.
- Spraak-naar-tekst wordt bij voorkeur op het apparaat zelf verwerkt. Kan dat niet, dan vraagt de app eerst toestemming, omdat de browser de stem dan naar de server van Google of Apple stuurt.
- Spreek of typ nooit vertrouwelijke of gerubriceerde informatie in.

## Leeragent

Achter de app werkt een leeragent: een AI-model (standaard gpt-oss-120b via Cloudflare Workers AI, optioneel Claude). Na elke leerstap beoordeelt de agent wat er gebeurde: een open antwoord, een opdracht met nabespreking, een radio-oefening, spelalfabet, een toets-uit of een reflectie. Daarna past de agent het leren aan op de lerende: aanpak, denkniveau, mate van steun en de volgende stap. Per lerende houdt hij bij wat werkt. Met de knop *Leeragent* rechtsboven zie je wat de agent besloot en wat hij bijhoudt.

De agent werkt op drie manieren, van voorkeur naar terugval:

1. **Server** (standaard): de altijd-aan [leeragent-server](worker/README.md) op Cloudflare, gratis binnen het dagtegoed. Het geheugen staat daar veilig. De lerende opent alleen een uitnodigingslink met toegangscode.
2. **Eigen API-sleutel** in de browser, voor testen.
3. **Lokaal**: zonder verbinding sturen de ingebouwde regels bij.

Verstuurd worden alleen leergegevens (antwoorden, scores, onderwerpen) onder een willekeurige code, zonder namen. Typ nooit vertrouwelijke of gerubriceerde informatie.

## Starten

Open https://ipeppie392.github.io/aid-agent/ in een browser (Chrome, Edge, Safari of Firefox). Er hoeft niets gedownload, geïnstalleerd of lokaal gestart te worden. Bij het eerste bezoek start een rondleiding langs alle onderdelen; die is op elk moment af te sluiten en opnieuw te openen met de knop *Rondleiding* rechtsboven. Op macOS opent `start-aid.applescript` dezelfde link met één klik.

## Bronnen

- Spelalfabet en Engelse cijferuitspraak: ICAO/NAVO International Radiotelephony Spelling Alphabet.
- Nederlandse cijferuitspraak en de procedurewoorden *ik spel* en *cijfers*: Handboek C2000 (hulpdiensten). Volg altijd de voorschriften van je eigen eenheid.

## Meegeleverde onderdelen

Voor gebruik zonder internet staan in `vendor/`:

- [pdf.js](https://github.com/mozilla/pdf.js) 3.11.174 (Apache-2.0)
- [mammoth.js](https://github.com/mwilliamson/mammoth.js) 1.6.0 (BSD-2-Clause)
- [Inter](https://github.com/rsms/inter) (SIL Open Font License), via Fontsource
