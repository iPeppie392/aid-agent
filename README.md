# A.I.D, Agent

Een digitale theorie-instructeur voor **militaire communicatie** en **antennetechniek**, gemaakt voor volwassenenonderwijs. De lerende geeft de instructeur een eigen naam (standaard *Nikita*).

**Online gebruiken:** https://ipeppie392.github.io/aid-agent/

## Wat zit erin

| Onderdeel | Wat het doet |
|---|---|
| Vakken | Startscherm met alle vakken: *Militaire communicatie* en *Antennetechniek* (19 onderwerpen elk), plus eigen vakken. Per vak kies je leerlijn, les, oefenen, werkplaats, reflecteren of lesstof toevoegen |
| Chat | Los venster dat boven alles blijft (verplaatsen, groter maken, sluiten), met maximaal 5 bewaarde gesprekken. De chatbot (DeepSeek) is gekoppeld aan de app: hij kent het vak, de leerlijn, resultaten, voorkeuren, agenda en doelen van de lerende. Maakt ook afbeeldingen |
| Werkplaats | Bureaublad met vensters voor lezen, schrijven, luisteren, video en meerkeuze |
| Leren › Leerlijn | Opdrachten langs zes denkniveaus (onthouden → creëren), met peiling, aanpak en nabespreking (AAR) |
| Leren › Les / Oefenen | Uitleg en ophaaloefeningen; herhalen gepland met FSRS |
| Leren › Spelalfabet | NATO-spelalfabet en cijferuitspraak in het Engels en voor Nederlandstalige netten: naslag, flitsen en spellen |
| Leren › Radioverkeer | Scenario's met een netleider: radio check, WILCO, SAY AGAIN, grid, Zulu-tijd |
| Startpositie | MBTI-test of eigen MBTI-uitslag → startstijl (kunstenaar, ontwerper, ambachtsman); daarna stuurt de app bij op resultaten |
| Voortgang | Reeks, minuten, ophaalscore, beheersing en de rode draad per denkniveau |
| Portfolio | Automatisch gevuld en verzegeld met een SHA-256-hashketen; alleen spelfouten zijn te verbeteren, door de lerende zelf |
| Reflectie | Reflecteren in drie vragen (naar de after action review), met feedback van de AI-assistent of de ingebouwde coach; jouw eigen tekst gaat naar het portfolio |
| Instructeur | Overzicht per profiel, controle van portfolio's en back-ups, export naar CSV, optionele pincode |

## Nikita als opleidingscoach

De chatbot is gekoppeld aan de hele opleiding en werkt samen met de lerende naar het **einddoel**:

- **Einddoel** van de Opleiding Verbindingsdienst, met het Bloom-niveau dat per vak beheerst moet zijn (Voortgang, coachpaneel).
- **Coachplan** op Voortgang: waar je staat, wat nu het belangrijkst is en je volgende drie stappen, met acties om direct uit te voeren.
- **Context**: Nikita ziet einddoel, toetsplan en uitslagen, Bloom-stand per vak, leerlijn, recente opdrachten en reflecties, doelen, agenda en portfolio.
- **Acties** (altijd eerst door de lerende bevestigd): einddoel vastleggen, toetsuitslag invoeren, formatieve toets maken, planning/herstelplan maken, oefenkaarten toevoegen, opdracht of oefenen starten, looptijd aanpassen, plus de eerdere portfolio-, doel-, agenda-, reflectie- en navigatieacties.
- **AI-formatieve toets**: Nikita stelt vragen op over meerdere Bloom-niveaus; de app neemt de toets af, laat hem nakijken, zet de uitslag in de tijdlijn, werkt de Bloom-stand bij en legt het resultaat vast in het portfolio.
- **Nikita-knoppen** op elk scherm (Voortgang, meetmomenten, Bloom per vak, Leerlijn, Planning, Portfolio, Reflectie, Lesstof) openen de chat met een passende vraag.

## Voorspellen (Vooruitblik)

De app voorspelt met eigen rekenmodellen (controleerbaar, ook zonder internet); Nikita krijgt de uitkomsten mee om uit te leggen en er een plan van te maken, zonder zelf getallen te verzinnen.

- **Kans op een voldoende** per summatieve toets, met marge en de factoren erachter (dekking op de toetsdag, onthouden op de toetsdag, formatieve uitslag). Zichtbaar op de tijdlijn en in het detailpaneel.
- **Aankomst op het doelniveau** per vak: grafiek met werkelijke lijn, verwachte lijn en onzekerheidswaaier, doelniveau en eindtoets.
- **Vergeetcurve** (FSRS per kaart): welke onderwerpen op de toetsdag dreigen weg te zakken, met knop om ze in te plannen.
- **Leertijd**: nodig tegenover beschikbaar tot de eindtoets.
- **Signalen**: niet geleerd, dalend tempo, overschatting, te laat op doelniveau, tekort aan leertijd.
- **Wat-als-schuif**: minuten per week; kans en aankomstdatum bewegen mee.
- **Controle achteraf**: de laatste voorspelling vóór een toets wordt bewaard en na de uitslag vergeleken; het model stelt zich geleidelijk bij.

## Telefoon: Zakmodus en koppelen met QR

Op een telefoon (aanraakscherm, kleinste schermzijde ≤ 520 px, staand en liggend) opent de app in de **Zakmodus**: een hulpmiddel, geen werkplek. Laptop, pc en tablet krijgen altijd de volledige app. Via het menu kan de volledige app op de telefoon nog wel worden geopend.

- **Overzicht** (alleen lezen): week en voortgang, volgend meetmoment met kans, stand per vak, wat wegzakt, agenda, signalen en het coachplan.
- **Vastleggen**: foto (camera) of bestand, met titel, toelichting en bestemming (portfolio, lesstof of later kiezen). Foto's worden verkleind.
- **Opnemen**: opname wordt op de server omgezet naar tekst (Workers AI, Whisper) en kan worden aangepast.
- **Nikita**: ingedrukt houden en praten (spraak naar tekst via de server) of typen; klaargezette acties gaan naar de laptop om daar te bevestigen.
- **Koppelen**: Instellingen › Telefoon koppelen toont een QR-code met een geheime sleutel. De server bewaart alleen de SHA-256 ervan als naam.
- **Server** (`/v1/koppel/*`): inbox (telefoon → laptop, ruwe bytes in KV, max. 10 MB per item, verloopt na 21 dagen en wordt verwijderd na verwerken), samenvatting (laptop → telefoon, max. elke 3 minuten bij wijzigingen), spraak naar tekst. Ontkoppelen verwijdert alles op de server.
- **Zonder verbinding** blijft wat je vastlegt op de telefoon staan en wordt het later verstuurd.

## Producten (map met alles wat je hebt gemaakt en geleerd)

Tab **Producten** (onder Plannen en bewijs). Kies in Chrome of Edge één keer een map; de app maakt daarin **A.I.D, Agent – Producten** en houdt die automatisch bij (binnen ongeveer 10 seconden na elke wijziging, alleen gewijzigde bestanden; verplaatste bestanden worden opgeruimd). Indeling volgens de opleiding: `00 Opleiding` (overzicht, einddoel, planning, coachplan), per module `01 <vak> · week 1–8 (datums)` met daarin `Week 01 · 16 nov – 22 nov 2026` enz. en de producten op datum, plus oefenkaarten en toetsplan per module, en `99 Back-up`. Inhoud:
Overzicht (einddoel, stand per vak, uitslagen, voorspellingen), Portfolio (Markdown plus de bewijsstukken zelf), Reflecties, Toetsen (uitslagen en AI-toetsen met antwoorden en feedback), Lesstof, Oefenkaarten (CSV per vak), Leerdoelen en planning, Coachplan, Chats en een volledige back-up (`Back-up/aid-backup-laatste.json`). Andere browsers: **Download als ZIP**.

## Openingspagina

Bij het openen verschijnt minimaal 1,5 seconde een openingspagina met de echte laadstappen: profiel en voortgang, lesstof en oefenkaarten, verbinding met Nikita (AI, met het gebruikte model) en voorspellingen. Is de AI niet bereikbaar, dan staat dat erbij en start de app gewoon.

## Alleen tekst

De software spreekt nooit: geen voorleesstem, geen audio-uitvoer. Nikita antwoordt altijd in tekst. De lerende mag wel spreken; dat wordt omgezet naar tekst.

## Agenda

Planning › Agenda is een volwaardige agenda (opdrachten staan hier ook, met een knop Start opdracht): **week** (tijdraster 07:00–23:00 met huidige-tijdlijn), **4 weken** en **maand**, met ISO-weeknummers en opleidingsweken. Klik op een leeg vak voor een nieuwe afspraak (titel, datum, begintijd, duur, soort, notitie); sleep afspraken naar een andere dag of tijd (per kwartier). Toetsmomenten uit het toetsplan en het examen staan er automatisch in. **Post-its** (vijf kleuren) plak je op een dag of hang je op het **prikbord**; slepen kan tussen dagen en prikbord. Zijpaneel: minikalender, vandaag en binnenkort, prikbord en legenda. Werkt met muis en aanraken.

## Groepschat

Tab **Groepschat** (onder Leren; op de telefoon de knop **Groep**): iedereen die de app gebruikt, chat realtime met elkaar. Alleen tekst. Je kiest zelf een naam; je ziet wie er online is en wie er typt; een rode teller toont ongelezen berichten. Eigen berichten kun je verwijderen. Berichten blijven 30 dagen bewaard (de laatste 300 zichtbaar), hooguit één bericht per seconde per persoon. Server: Cloudflare Durable Object `Groepschat` (SQLite, WebSocket met hibernation; beschikbaar op het gratis abonnement), route `/v1/groep/ws`, code in `worker/src/groep.js`.

## CCNA 1: Introduction to Networks
Het vak CCNA 1 volgt de opbouw van de Cisco Networking Academy-cursus (CCNA v7). Het staat in `ccna.js` en is een gewoon vak: geen eigen menuknop, maar via Vakken (knoppen bij het vak en tabbladen onder Vakken), met drie onderdelen. Zoals elk vak is het te hernoemen en te verwijderen ("Vak verwijderen": kaarten, lesstof en toetsen gaan mee, uitslagen naar het archief). Het laatst verwijderde vak is terug te zetten; CCNA 1 is daarnaast via Nieuw vak opnieuw toe te voegen.

**CCNA 1 (overzicht)**
- de 17 modules, elk met een leerdoel en de bijbehorende onderwerpen, gekleurd naar je niveau van Bloom;
- de Packet Tracer-activiteiten en labs van elke module, om af te vinken;
- per module de quiz en het checkpoint-examen, met een knop om je uitslag in te voeren;
- knoppen voor een les en een oefenquiz met Nikita, en voor het voorbereiden op een checkpoint.

**Subnettrainer**
- telkens nieuwe vragen over binair, hexadecimaal, masker en prefix, netwerk- en broadcastadres, subnetten verdelen en het inkorten van IPv6-adressen;
- na het controleren zie je de uitwerking.

**IOS-trainer**
- een gesimuleerde console met zeven oefeningen: navigeren, de basisconfiguratie van een switch, SVI en gateway, router-interfaces met IPv4 en IPv6, SSH, extra beveiliging en controleren;
- afkortingen zoals in echte IOS mogen.

**Toetsmomenten** (in de toetsmatrijs, volledig aan te passen)
- 17 modulequizzen (formatief);
- zes checkpoint-examens over de modules 1–3, 4–7, 8–10, 11–13, 14–15 en 16–17 (samen 30%);
- het oefen-eindexamen en de oefen-PTSA (formatief);
- het eindexamen (40%) en de PTSA (30%).

De toetsmomenten zijn verdeeld over 12 weken. De officiële quizzen, examens en Packet Tracer-bestanden staan in je NetAcad-cursus.

## Toetsmatrijs
Voortgang › klik op "Toetsmatrijs" in de kop (of ⋯ › Toetsmatrijs beheren). De app plaatst één keer een moderne matrijs als concept, opgebouwd volgens de Cito-werkwijze in 5 stappen, de herziene taxonomie van Bloom en programmatisch toetsen. Per vak zijn er drie toetsen: een formatieve kennistoets met feedback (laag belang), een summatieve kennistoets (40%) en een praktijktoets met rubric (60%). Elke rij heeft een leerdoel en het aantal vragen per denkniveau.

Alles is altijd te wijzigen:
- naam, versie, status (concept of vastgesteld), verantwoording en beslisregel;
- per toets alle gegevens en de rijen van de matrijs;
- toetsen toevoegen en verwijderen;
- de hele matrijs verwijderen, of vervangen door de moderne matrijs of door een JSON-bestand.

Hoe een wijziging verloopt:
- Elke wijziging wordt eerst gecontroleerd; bij een fout verandert er niets.
- Uitslagen van toetsen die vervallen gaan naar het archief.
- Vervallen toetsen verdwijnen uit de agenda.
- De laatste wijziging kun je ongedaan maken.

Met Exporteren krijg je een bestand dat je weer kunt importeren. Een verwijderde matrijs komt niet vanzelf terug.

## Opbouw en tests

- `index.html` (pagina), `app.css` (opmaak), `app.js` (app), `sw.js` (service worker: offline, delen naar de app), `manifest.webmanifest` (installeren, snelkoppelingen, delen).
- Offline: de app wordt op het apparaat bewaard; pagina en code worden altijd eerst vers opgehaald. Installeer de app (Chrome › Toevoegen aan startscherm) voor het beste resultaat; de app vraagt blijvende opslag aan.
- Delen naar de app (Android): deel een foto of bestand met **A.I.D, Agent**; in de Zakmodus staat het klaar onder Vastleggen.
- AI: DeepSeek (`AI_PROVIDER = "deepseek"`), met Cloudflare Workers AI (`@cf/openai/gpt-oss-120b`) als terugval (`TERUGVAL = "1"`). Alleen Workers AI kan met `AI_PROVIDER = "workers-ai"`, maar het gratis dagtegoed is snel op.
- Nikita werkt als tutor: kort, eerst zelf laten proberen, hints in stappen, geen antwoorden tijdens een lopende toets; vaste vakkennis uit `agent/agent.json`.
- Evaluatie voor het testpanel: na 5 leerdagen (en elke 14 dagen) een korte vragenlijst op Voortgang, ook via Instellingen; resultaten en gebruik per onderdeel in de back-up en in Producten (`00 Opleiding/Evaluatie en gebruik.md`).
- Tests: `.github/workflows/tests.yml` draait bij elke push een rooktest (laptop, tablet, telefoon) en de servertests.

## Privacy en opslag

- Er is **geen account**. Voortgang, portfolio en lesstof blijven in de browser van de gebruiker (localStorage en IndexedDB). Alleen leergegevens voor de leeragent en chatvragen gaan naar de [leeragent-server](worker/README.md), onder een willekeurige code.
- Maak regelmatig een back-up via *Planning › Doelen en instellingen › Gegevens*. Wie browsergegevens wist, verliest anders alles.
- Spraak-naar-tekst wordt bij voorkeur op het apparaat zelf verwerkt. Kan dat niet, dan vraagt de app eerst toestemming, omdat de browser de stem dan naar de server van Google of Apple stuurt.
- Spreek of typ nooit vertrouwelijke of gerubriceerde informatie in.

## Leeragent

Achter de app werkt een leeragent: een AI-model (standaard DeepSeek, met gpt-oss-120b via Cloudflare Workers AI als terugval). Na elke leerstap beoordeelt de agent wat er gebeurde: een open antwoord, een opdracht met nabespreking, een radio-oefening, spelalfabet, een toets-uit of een reflectie. Daarna past de agent het leren aan op de lerende: aanpak, denkniveau, mate van steun en de volgende stap. Per lerende houdt hij bij wat werkt. Met de knop *Leeragent* rechtsboven zie je wat de agent besloot en wat hij bijhoudt.

De agent draait op de altijd-aan [leeragent-server](worker/README.md) op Cloudflare en is actief zodra de app opent, zonder code. Zonder verbinding sturen de ingebouwde regels bij.

Verstuurd worden alleen leergegevens (antwoorden, scores, onderwerpen) onder een willekeurige code, zonder namen. Typ nooit vertrouwelijke of gerubriceerde informatie.

## Starten

Open https://ipeppie392.github.io/aid-agent/ in een browser (Chrome, Edge, Safari of Firefox). Er hoeft niets gedownload, geïnstalleerd of lokaal gestart te worden. Bij het eerste bezoek start een rondleiding langs alle onderdelen; die is op elk moment af te sluiten en opnieuw te openen met de knop *Rondleiding* rechtsboven (op de telefoon onder *Meer*). Op de telefoon staan onderin vier vaste knoppen (Vakken, Leren, Chat, Planning) en *Meer* voor de overige onderdelen. Op macOS opent `start-aid.applescript` dezelfde link met één klik.

## Bronnen

- NATO-spelalfabet en Engelse cijferuitspraak: ICAO/NAVO International Radiotelephony Spelling Alphabet.
- Antennetechniek: vuistregels uit de radiotechniek (golflengte 300/f, dipool 143/f, radiohorizon 4,1 × (√h1 + √h2) km) en Amerikaanse legerhandboeken (FM 24-18, TM 11-5985). Het voorschrift van de eigen set gaat altijd voor.
- Nederlandse cijferuitspraak (*zeuven* voor 7, om verwarring met 9 te voorkomen) en de procedurewoorden *ik spel* en *cijfers*. Volg altijd de voorschriften van je eigen eenheid.

## Meegeleverde onderdelen

Voor gebruik zonder internet staan in `vendor/`:

- [pdf.js](https://github.com/mozilla/pdf.js) 3.11.174 (Apache-2.0)
- [mammoth.js](https://github.com/mwilliamson/mammoth.js) 1.6.0 (BSD-2-Clause)
- [Inter](https://github.com/rsms/inter) (SIL Open Font License), via Fontsource
