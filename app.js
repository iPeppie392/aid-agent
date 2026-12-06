/* A.I.D, Agent — app (uit index.html gehaald) */
/* ---------- helpers ---------- */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const DAY=864e5, now=()=>Date.now();
const z=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate());
const parse=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const DAGEN=['zo','ma','di','wo','do','vr','za'];
const MAAND=['jan','feb','mrt','apr','mei','jun','jul','aug','sep','okt','nov','dec'];
const INT={1:1,2:2,3:4,4:8,5:16};
/* FSRS-4.5: plant herhalingen op het moment dat de kans op onthouden naar 90% zakt.
   Standaardgewichten van het open-source FSRS-project; bak 1-5 blijft als weergave van de stabiliteit. */
const FW=[0.4872,1.4003,3.7145,13.8206,5.1618,1.2298,0.8975,0.031,1.6474,0.1367,1.0461,2.1072,0.0793,0.3246,1.587,0.2272,2.8755],F_FACTOR=19/81,F_DECAY=-0.5;
const fClamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const fD0=G=>fClamp(FW[4]-(G-3)*FW[5],1,10);
const fR=(t,st)=>Math.pow(1+F_FACTOR*t/st,F_DECAY);
const boxOf=st=>st<1.5?1:st<4?2:st<10?3:st<25?4:5;
function fsrsReview(c,G){const t=c.last?(now()-c.last)/DAY:0;
  if(!c.st){if(c.seen&&c.box>1){c.st=INT[c.box];c.df=5}else{c.st=FW[G-1];c.df=fD0(G)}}
  else{const R=fR(t,c.st);
    if(G===1)c.st=Math.max(.1,FW[11]*Math.pow(c.df,-FW[12])*(Math.pow(c.st+1,FW[13])-1)*Math.exp(FW[14]*(1-R)));
    else c.st=c.st*(Math.exp(FW[8])*(11-c.df)*Math.pow(c.st,-FW[9])*(Math.exp(FW[10]*(1-R))-1)*(G===2?FW[15]:1)*(G===4?FW[16]:1)+1);
    c.df=fClamp(FW[7]*fD0(3)+(1-FW[7])*(c.df-FW[6]*(G-3)),1,10)}
  c.last=now();c.box=G===1?1:boxOf(c.st);
  let days=G===1?0:Math.max(1,Math.round(c.st));const ex=examDays();if(ex!==null&&ex>1&&days>ex-1)days=Math.max(1,ex-1);
  c.due=G===1?now()+10*60*1000:now()+days*DAY;return days}

/* ---------- content: basismodule militaire communicatie ---------- */
const SEED=[
 ['NATO-spelalfabet','Waarom gebruik je het NATO-spelalfabet bij radioverkeer?','Om letters ondubbelzinnig door te geven, ook bij een slechte verbinding of storing. Elke letter heeft een vast codewoord, van Alfa tot Zulu.','Roepnaam “BD” spel je als “Bravo Delta”, zodat niemand de B met de D verwart.'],
 ['Alfabet A tot M','Noem het spelalfabet van A tot en met M.','Alfa, Bravo, Charlie, Delta, Echo, Foxtrot, Golf, Hotel, India, Juliett, Kilo, Lima, Mike.',''],
 ['Alfabet N tot Z','Noem het spelalfabet van N tot en met Z.','November, Oscar, Papa, Quebec, Romeo, Sierra, Tango, Uniform, Victor, Whiskey, X-ray, Yankee, Zulu.',''],
 ['Cijfers uitspreken','Hoe spreek je cijfers uit over de radio, in het Engels en in het Nederlands?','In het Engels (NAVO/ICAO): zero, wun, too, tree, fower, fife, six, seven, ait, niner. In het Nederlands: nul, één, twee, drie, vier, vijf, zes, zeuven, acht, negen; de 7 spreek je uit als zeuven, zodat hij niet met 9 (negen) wordt verward. Cijfers worden altijd één voor één uitgesproken.','59 wordt in het Engels “fife niner”, in het Nederlands “vijf neegen”.'],
 ['Spellen en cijfers aankondigen','Hoe kondig je aan dat je gaat spellen of cijfers doorgeeft?','In het Engels met “I spell” en “figures”, in het Nederlands met “ik spel” en “cijfers”. Daarna volgt het woord letter voor letter in het spelalfabet, of het getal cijfer voor cijfer.','“Roepnaam, I spell Bravo Delta.” · “Ik spel Kilo Alfa Mike Papa.”'],
 ['Telefoonalfabet en NATO-spelalfabet','Mag je over de radio het Nederlandse telefoonalfabet (Anton, Bernard, Cornelis) gebruiken?','Nee. Over de radio gebruik je het NATO-spelalfabet (Alfa, Bravo, Charlie). Het Nederlandse telefoonalfabet is bedoeld voor telefoongesprekken en wordt internationaal niet begrepen.','“Anton” kan een buitenlandse eenheid niet plaatsen; “Alfa” wel.'],
 ['ROGER','Wat betekent het proword ROGER?','Ik heb je laatste uitzending goed ontvangen. ROGER zegt niets over of je een opdracht gaat uitvoeren.','“Hotel Two Zero, this is Hotel Two One, roger, out.”'],
 ['WILCO','Wat betekent WILCO, en waarom zeg je nooit “roger, wilco”?','WILCO betekent: ontvangen, begrepen en ik zal het uitvoeren. ROGER zit daar al in, dus “roger, wilco” is dubbelop.','Op de opdracht “verplaats naar checkpoint 3” antwoord je met “wilco, out”.'],
 ['OVER en OUT','Wat is het verschil tussen OVER en OUT?','OVER: einde van mijn uitzending, ik verwacht antwoord. OUT: einde van het gesprek, ik verwacht geen antwoord. Daarom zeg je nooit “over and out”.',''],
 ['SAY AGAIN','Wat zeg je als je een bericht niet goed hebt verstaan?','SAY AGAIN: herhaal je laatste uitzending of een deel ervan. Het woord “repeat” gebruik je hiervoor niet, want bij vuursteun betekent dat: nogmaals vuren.','“Say again all after grid.”'],
 ['Oproepvolgorde','In welke volgorde noem je de roepnamen bij een oproep?','Eerst de roepnaam van de ontvanger, dan “this is” en daarna je eigen roepnaam.','“Hotel Two Zero, this is Hotel Two One, radio check, over.”'],
 ['Radio check','Wat antwoord je op een radio check?','Je meldt de signaalsterkte en de verstaanbaarheid, bijvoorbeeld “loud and clear” of “weak but readable”.','“Hotel Two One, this is Hotel Two Zero, loud and clear, over.”'],
 ['RSVP','Waar staat RSVP voor bij spreken over de radio?','Rhythm, Speed, Volume en Pitch: spreek in korte zinsdelen met een natuurlijk ritme, iets langzamer dan normaal, op normaal volume (niet schreeuwen, dat vervormt) en met een heldere toon; een iets hogere toon komt beter door storing heen, maar niet schril.',''],
 ['Verbindingsdiscipline','Noem drie regels van goede verbindingsdiscipline.','Bedenk je bericht voordat je zendt, houd het kort en duidelijk, wacht na het indrukken van de spreektoets even voordat je spreekt, en zend niet onnodig: ga ervan uit dat de tegenstander meeluistert.',''],
 ['COMSEC','Wat houdt COMSEC in bij radioverkeer?','Communicatiebeveiliging: maatregelen die voorkomen dat onbevoegden informatie uit je verbindingen halen. Je bespreekt geen gerubriceerde informatie over een onbeveiligde verbinding en gebruikt de voorgeschreven codes en authenticatie.',''],
 ['Zulu-tijd','Wat is Zulu-tijd en waarom wordt die gebruikt?','Zulu-tijd is UTC, de wereldtijd. Door één tijdzone te gebruiken voorkom je verwarring tussen eenheden in verschillende tijdzones.','“1430Z” betekent 14.30 uur UTC.'],
 ['Netleider','Wat is de rol van de netleider (Net Control Station)?','De netleider beheert het radionet: bewaakt de verbindingsdiscipline, bepaalt wie wanneer zendt en lost problemen in het net op.',''],
 ['SALUTE-rapport','Waar staat SALUTE voor in een waarnemingsrapport?','Size (omvang), Activity (activiteit), Location (locatie), Unit/Uniform (eenheid of kenmerken), Time (tijd) en Equipment (uitrusting).',''],
 ['9-liner MEDEVAC','Wat is een 9-liner en wat staat in de eerste drie regels?','Een gestandaardiseerd verzoek om medische evacuatie in negen regels. De eerste drie: 1. locatie van de ophaalplaats, 2. frequentie en roepnaam, 3. aantal patiënten per urgentie.','']
];
/* Waarom dit in het veld telt (relevantie voor volwassen lerenden) */
const VELD={'NATO-spelalfabet':'Namen, roepnamen en coördinaten moeten bij storing en lawaai foutloos overkomen; één verkeerde letter kan een verkeerde positie betekenen.',
 'Alfabet A tot M':'Je spelt onder druk zonder nadenken; dat lukt alleen als het alfabet geautomatiseerd is.','Alfabet N tot Z':'Je spelt onder druk zonder nadenken; dat lukt alleen als het alfabet geautomatiseerd is.',
 'Spellen en cijfers aankondigen':'Door vooraf “I spell” of “figures” te zeggen weet de ontvanger meteen hoe hij moet luisteren en noteren.','Telefoonalfabet en NATO-spelalfabet':'Bij gezamenlijke inzet met buitenlandse eenheden moet iedereen dezelfde codewoorden gebruiken.',
 'Cijfers uitspreken':'Gridcoördinaten, frequenties en tijden bestaan uit cijfers; een verkeerd verstaan cijfer stuurt een eenheid naar de verkeerde plek.',
 'ROGER':'Wie ROGER en WILCO door elkaar haalt, laat de netleider denken dat een opdracht wordt uitgevoerd terwijl dat niet zo is.',
 'WILCO':'De netleider moet zeker weten dat een opdracht wordt uitgevoerd; WILCO is die bevestiging.',
 'OVER en OUT':'Het net blijft vrij en duidelijk: iedereen weet of er nog een antwoord komt.',
 'SAY AGAIN':'Alleen het ontbrekende deel opnieuw vragen houdt uitzendingen kort; "repeat" kan bij vuursteun een nieuw vuurcommando betekenen.',
 'Oproepvolgorde':'Op een druk net moet iedere ontvanger direct horen of een bericht voor hem bestemd is.',
 'Radio check':'Voor vertrek controleer je of je verbinding werkt; een gemiste verbinding in het veld kost tijd en veiligheid.',
 'RSVP':'Rustig en duidelijk spreken voorkomt herhalingen, ook als jij of de ontvanger onder stress staat.',
 'Verbindingsdiscipline':'Korte, voorbereide berichten houden het net bruikbaar en verkleinen de kans dat de tegenstander je peilt.',
 'COMSEC':'De tegenstander luistert mee; elke onbeveiligde uitspraak kan eenheden en operaties in gevaar brengen.',
 'Zulu-tijd':'Eenheden in verschillende tijdzones moeten exact dezelfde tijd bedoelen bij aanvallen, verplaatsingen en afspraken.',
 'Netleider':'De netleider houdt het net werkbaar; weten wat die van je verwacht, maakt je eigen verkeer sneller.',
 'SALUTE-rapport':'Een volledige, vaste opbouw zorgt dat waarnemingen direct bruikbaar zijn voor de commandant.',
 '9-liner MEDEVAC':'Bij een gewonde telt elke minuut; een vaste volgorde voorkomt vergeten gegevens en vertraging.'};
/* Lesmodule Antennetechniek: eigen vak naast Militaire communicatie */
const SEED_ANT=[
 ["Frequentie en golflengte", "Hoe bereken je de golflengte bij een bepaalde frequentie, en wat betekent dat voor de antenne?", "Golflengte (m) = 300 / frequentie (MHz). De 300 komt van de lichtsnelheid (300.000 km per seconde). Hoe hoger de frequentie, hoe korter de golflengte en hoe korter de antenne die je nodig hebt.", "Bij 50 MHz is de golflengte 300 / 50 = 6 meter; bij 7 MHz ongeveer 43 meter. Daarom is een HF-antenne veel langer dan een VHF-zweep."],
 ["Frequentiebanden HF, VHF en UHF", "Welke frequentiebanden onderscheid je, en waarvoor worden ze militair vooral gebruikt?", "HF loopt van 3 tot 30 MHz, VHF van 30 tot 300 MHz en UHF van 300 tot 3000 MHz. HF (militaire sets vaak 1,5 of 2 tot 30 MHz) gebruik je voor grote afstanden via grondgolf en ionosfeer. VHF (gevechtsnetten 30 tot 88 MHz) is voor korte afstand en werkt vooral via zichtlijn. UHF gebruik je onder meer voor lucht-grondverbindingen en satellietverbindingen.", "Een peloton praat over VHF met zijn compagnie; de compagnie houdt over HF contact met een post op 200 kilometer afstand."],
 ["Lengte van een dipool", "Hoe bereken je de lengte van een halvegolfdipool en van een kwartgolfantenne?", "Een halvegolfdipool is in totaal ongeveer 143 / f (MHz) meter lang: iets korter dan een halve golflengte, omdat de golf in een draad iets trager gaat. Elk been is de helft daarvan. Een kwartgolfantenne is ongeveer 71,5 / f (MHz) meter.", "Voor 7 MHz: 143 / 7 = 20,4 meter totaal, dus twee benen van 10,2 meter. Voor 60 MHz is een kwartgolfzweep 71,5 / 60 = ongeveer 1,2 meter."],
 ["Grondgolf", "Wat is een grondgolf, en waar hangt het bereik ervan van af?", "Een grondgolf volgt het aardoppervlak. Het bereik hangt af van de frequentie (lager gaat verder), het zendvermogen en de bodem: over zee en natte grond komt een grondgolf veel verder dan over droog zand of rots. Bij HF is dat meestal tientallen tot ongeveer honderd kilometer over land.", "Langs de kust of over open water haal je met dezelfde set een merkbaar grotere afstand dan in droog, rotsachtig terrein."],
 ["Ruimtegolf en dode zone", "Hoe werkt een ruimtegolf, en wat is de dode zone?", "Een ruimtegolf gaat schuin omhoog en wordt door de ionosfeer teruggebogen naar de aarde, zodat je honderden tot duizenden kilometers overbrugt. Tussen het einde van de grondgolf en de plek waar de ruimtegolf terugkomt, ligt een dode zone (skip zone) waar je niets ontvangt. De ionosfeer verandert over de dag: overdag werken hogere frequenties, ’s nachts lagere.", "Een station op 80 kilometer hoort je niet, terwijl een station op 600 kilometer je goed ontvangt: het eerste station ligt in de dode zone."],
 ["NVIS", "Wat is NVIS, en wanneer gebruik je het?", "NVIS (Near Vertical Incidence Skywave) straalt bijna recht omhoog; de ionosfeer kaatst het signaal terug in een cirkel van 0 tot ongeveer 300 à 400 kilometer, zonder dode zone. Je gebruikt lage HF-frequenties (ongeveer 2 tot 10 MHz) en een horizontale antenne laag boven de grond (ongeveer 0,15 tot 0,2 golflengte; in het veld vaak een paar meter). NVIS werkt ook achter heuvels en in dalen, waar geen zichtlijn is.", "Een eenheid in een dal haalt over VHF geen verbinding met de post achter de heuvelrug, maar wel met een HF-dipool laag tussen twee palen."],
 ["Zichtlijn en radiohorizon", "Hoe ver reikt een VHF- of UHF-verbinding ongeveer, en wat beperkt dat?", "VHF en UHF gaan vooral in een rechte lijn: je hebt (bijna) zichtlijn nodig. De radiohorizon is ongeveer 4,1 × (√h1 + √h2) kilometer, met de antennehoogtes in meters. Heuvels, gebouwen en bossen blokkeren of verzwakken het signaal. Hoogte is daarom de belangrijkste factor.", "Twee antennes op 2 meter hoogte: 4,1 × (1,4 + 1,4) = ongeveer 11,6 km. Staat één antenne op een heuvel van 100 meter: 4,1 × (10 + 1,4) = ongeveer 47 km."],
 ["Polarisatie", "Wat is polarisatie, en waarom moeten zender en ontvanger dezelfde polarisatie gebruiken?", "Polarisatie is de richting van het elektrische veld van de golf: verticaal bij een rechtopstaande zweepantenne, horizontaal bij een liggende dipool. Bij zichtlijnverbindingen moeten zender en ontvanger dezelfde polarisatie hebben; anders verlies je vaak 20 dB of meer (minder dan een honderdste van het vermogen). Bij ruimtegolf is het minder kritisch, omdat de ionosfeer de polarisatie verdraait.", "Een voertuig met een plat vastgebonden zweep heeft ineens een veel kleiner bereik naar de verticale manpack-antennes."],
 ["Zweepantenne", "Hoe werkt een zweepantenne, en wat zijn de beperkingen?", "Een zweep is een verticale antenne die rondom gelijk uitstraalt. Hij werkt als kwartgolfantenne, waarbij de set, de drager of het voertuig de tegenhelft vormt. Op lage frequenties is een zweep te kort, dus het rendement is laag. Op HF straalt een zweep vooral laag naar de horizon en is hij slecht geschikt voor NVIS.", "Een manpack-zweep van ongeveer een meter werkt prima op VHF, maar haalt op HF maar een beperkt bereik."],
 ["Dipool en inverted V", "Hoe is een dipool opgebouwd, en wat is het verschil met een inverted V?", "Een dipool bestaat uit twee even lange benen met de voeding (coax) in het midden. Horizontaal opgehangen straalt hij het sterkst haaks op de draad, in een achtvorm. Bij een inverted V hangt het midden hoog en lopen de uiteinden schuin naar beneden: je hebt maar één hoge steun nodig en de straling is bijna rondom.", "Met één mast in het midden en twee haringen maak je in een paar minuten een inverted V voor HF."],
 ["Richtantennes en winst", "Wat doen richtantennes zoals een Yagi, en wat betekent antennewinst?", "Een richtantenne bundelt het vermogen in één richting. De winst druk je uit in dBi (ten opzichte van een theoretische bolstraler) of dBd (ten opzichte van een dipool; een dipool is 2,15 dBi). Elke 3 dB extra winst staat gelijk aan een verdubbeling van het vermogen in die richting. Een richtantenne geeft meer bereik en straalt minder uit naar andere richtingen.", "Een Yagi met 6 dBd gericht op het tegenstation geeft hetzelfde effect als ongeveer vier keer zoveel zendvermogen met een dipool."],
 ["Impedantie en SWR", "Wat is SWR, en welke waarde is acceptabel?", "Set, kabel en antenne zijn gemaakt voor 50 ohm. Past de antenne daar niet bij, dan kaatst een deel van het vermogen terug; dat meet je als staandegolfverhouding (SWR). 1:1 is ideaal, tot ongeveer 1,5:1 is goed, boven 2:1 ontstaat een probleem: er wordt minder uitgestraald, de set regelt zijn vermogen terug en de eindtrap kan beschadigen.", "Na het verlengen van de dipoolbenen daalt de SWR van 3:1 naar 1,3:1 en is de verbinding ineens stabiel."],
 ["Antennetuner", "Wat doet een antennetuner, en wat doet hij niet?", "Een antennetuner (ATU) past de impedantie aan, zodat de set 50 ohm ziet en zijn volle vermogen kan leveren zonder schade. Hij maakt de antenne niet beter: verliezen in een te korte of slecht geplaatste antenne blijven bestaan. Veel HF-sets tunen automatisch bij elke frequentiewissel.", "Na een frequentiewissel tunet de HF-set eerst een paar seconden; zend pas daarna."],
 ["Coaxkabel en connectoren", "Waar let je op bij coaxkabel en connectoren?", "Het verlies in coaxkabel neemt toe met de frequentie en de lengte: houd de kabel zo kort mogelijk. Dunne kabel (zoals RG-58) heeft meer verlies dan dikke (zoals RG-213). Connectoren (BNC, N, TNC) moeten schoon, droog en goed vast zijn; buiten maak je ze waterdicht. Voorkom scherpe knikken en platgereden kabel.", "Een natte, half losse connector geeft dezelfde klachten als een kapotte set: ruis, wegvallen en een slechte SWR."],
 ["Tegencapaciteit en aarding", "Waarom heeft een kwartgolfantenne een tegencapaciteit nodig?", "Een kwartgolfantenne of eindgevoede draad is maar de helft van een antenne: de andere helft vormt een tegencapaciteit (counterpoise), zoals radialen, een draad over de grond of het metalen voertuigdak. Zonder goede tegencapaciteit krijg je een slechte SWR, veel verlies en hoogfrequente stroom op de behuizing en de bediener.", "Een long wire met een kwartgolfdraad over de grond als tegencapaciteit werkt veel beter dan alleen de draad."],
 ["Opstellen en terrein", "Waar let je op bij het opstellen van een antenne in het terrein?", "Zet de antenne zo hoog en vrij mogelijk, niet tegen metaal, voertuigen of dichte begroeiing, en met afstand tot andere antennes. Gebruik bij voorkeur de militaire kam (net onder de top) om geen silhouet te vormen. Gebruik terreinmaskering richting de tegenstander. Houd bij straalverbindingen de zichtlijn vrij, met ruimte rond de directe lijn (Fresnelzone).", "Een antenne iets lager op de helling, met de heuvel tussen jou en de tegenstander, geeft verbinding met de eigen post en verkleint de kans om gepeild te worden."],
 ["Veiligheid bij antennes", "Welke veiligheidsregels gelden bij het opstellen en gebruiken van antennes?", "Raak een antenne nooit aan tijdens het zenden: dat geeft brandwonden door hoogfrequente stroom. Houd afstand tot hoogspanningsleidingen: de antenne mag er nooit op kunnen vallen; houd minstens twee keer de antennehoogte (inclusief mast) aan, of de afstand uit het voorschrift van jouw set. Tuig een mast goed af en zet bij onweer geen antenne op. Let met voertuigantennes op bruggen en leidingen.", "Voor het opzetten van een mast kijk je eerst omhoog en rond: geen leidingen binnen twee keer de masthoogte."],
 ["Antennes en EMCON", "Hoe beperk je met je antennekeuze de kans dat de tegenstander je peilt?", "Elk uitgezonden signaal kan worden gepeild. Gebruik het laagste vermogen waarmee de verbinding werkt, zend kort en richt een richtantenne van de tegenstander af. Gebruik terreinmaskering. NVIS straalt omhoog en heeft een kleinere grondgolf, waardoor het op afstand lastiger te peilen is. Plaats antennes op afstand van de commandopost (remote antenna), zodat een peiling niet direct de post verraadt.", "De antenne staat 300 meter van de commandopost, achter een heuvelrug, met de bundel van de tegenstander af."],
 ["Storingen zoeken", "In welke volgorde zoek je een storing in een radioverbinding?", "Werk vast van eenvoudig naar ingewikkeld: 1. juiste frequentie, kanaal, modus en sleutels in de set; 2. voeding of accu; 3. antenne en connectoren vast, schoon en droog; 4. SWR of tune-melding; 5. polarisatie gelijk aan het tegenstation; 6. positie: hoger of een andere plek; 7. radio check met een station dichtbij; 8. pas daarna een andere antenne of set.", "Na stap 3 blijkt de antennevoet half los te zitten; vastdraaien lost het probleem op."]];
Object.assign(VELD,{"Frequentie en golflengte":"Met deze ene formule kun je in het veld antennelengtes, hoogtes en afstanden zelf uitrekenen als er geen kant-en-klare antenne is.",
 "Frequentiebanden HF, VHF en UHF":"De band bepaalt welke antenne, welke opstelling en welk bereik je kunt verwachten; wie de band kent, kiest sneller de juiste middelen.",
 "Lengte van een dipool":"Een veldantenne van draad moet op lengte zijn; een te lange of te korte draad geeft een slechte SWR en een kleiner bereik.",
 "Grondgolf":"Weten wanneer de grondgolf ophoudt, voorkomt dat je verbinding verwacht waar die er niet is.",
 "Ruimtegolf en dode zone":"Wie de dode zone kent, kiest een andere frequentie of NVIS in plaats van eindeloos opnieuw op te roepen.",
 "NVIS":"NVIS is de standaardoplossing voor verbindingen op middellange afstand in heuvelachtig terrein en bij bebouwing.",
 "Zichtlijn en radiohorizon":"Een paar meter hoger of een andere plek op de helling maakt vaak meer verschil dan meer vermogen.",
 "Polarisatie":"Een verkeerd geplaatste antenne kost meer bereik dan je met extra vermogen kunt terugwinnen.",
 "Zweepantenne":"De zweep is snel en altijd bij de hand, maar weet wanneer je moet overstappen op een draadantenne of dipool.",
 "Dipool en inverted V":"De dipool is de werkpaardantenne voor HF in het veld: goedkoop, licht en met de formule zelf op maat te maken.",
 "Richtantennes en winst":"Meer bereik zonder meer vermogen, en minder signaal richting de tegenstander.",
 "Impedantie en SWR":"Een slechte SWR is in het veld een van de meest voorkomende oorzaken van een zwakke of wegvallende verbinding.",
 "Antennetuner":"De tuner beschermt de set en maakt één antenne bruikbaar op meerdere frequenties, maar vervangt geen goede opstelling.",
 "Coaxkabel en connectoren":"De meeste verbindingsproblemen zitten niet in de set, maar in de kabel en de connectoren.",
 "Tegencapaciteit en aarding":"Een goede tegencapaciteit kost weinig tijd en levert direct meer bereik en een rustiger set op.",
 "Opstellen en terrein":"Een goede plek kiezen is de goedkoopste manier om bereik te winnen en minder op te vallen.",
 "Veiligheid bij antennes":"Antenneongevallen met hoogspanning zijn vaak dodelijk; deze regels zijn niet onderhandelbaar.",
 "Antennes en EMCON":"Een gepeilde zender is een doelwit; verstandig antennegebruik beschermt de hele eenheid.",
 "Storingen zoeken":"Een vaste volgorde voorkomt dat je onder druk een goede set vervangt terwijl een losse connector de oorzaak was."});
const veldOf=c=>c&&(c.veld||VELD[c.topic])||'';
const PHASES=['Activeren','Uitleg','Begeleid oefenen','Zelfstandig','Reflectie'];
const SEEDSRC={id:'seed',name:'Militaire communicatie – basis (voorbeeldmodule)',type:'INFO',added:ymd(new Date()),chars:0};
const SEEDSRC_ANT={id:'seed-ant',name:'Antennetechniek (lesmodule)',type:'INFO',added:ymd(new Date()),chars:0,vak:'ant'};
const isSeed=c=>/^seed/.test(c.src||'seed');

/* ---------- state ---------- */
/* Profielen: meerdere lerenden op één computer, elk met eigen opslag */
const PROF_KEY='aid-profielen';
let PROF=null;try{PROF=JSON.parse(localStorage.getItem(PROF_KEY))}catch(e){}
if(!PROF||!Array.isArray(PROF.list)||!PROF.list.length)PROF={list:[{id:'p0',naam:''}],active:'p0'};
if(!PROF.list.some(x=>x.id===PROF.active))PROF.active=PROF.list[0].id;
const lsKey=id=>id==='p0'?'aid-nikita-v3':'aid-nikita-v3:'+id;
const LS=lsKey(PROF.active);
function saveProf(){try{localStorage.setItem(PROF_KEY,JSON.stringify(PROF))}catch(e){}}
function fresh(){
  const t=new Date();
  return {
    profile:{naam:'',vak:'Militaire communicatie',exam:'',sessie:25,tijd:'19:00',week:150,eisen:'',voorbeelden:true,toon:'normaal'},
    cards:SEED.map((s,i)=>({id:'c'+i,src:'seed',topic:s[0],q:s[1],a:s[2],ex:s[3],box:1,due:0,seen:0})),
    sources:[{...SEEDSRC}],
    tasks:[],
    agenda:[
      {id:'e1',date:ymd(t),time:'19:00',kind:'Les',title:'Startles: NATO-spelalfabet',done:false},
      {id:'e2',date:ymd(addDays(t,1)),time:'19:00',kind:'Herhalen',title:'Kaarten herhalen',done:false},
      {id:'e3',date:ymd(addDays(t,4)),time:'19:00',kind:'Toets',title:'Oefentoets radioprocedure',done:false}],
    goals:[],
    log:{},
    stats:{answers:0,correct:0,cal:{1:[0,0],2:[0,0],3:[0,0]}},
    refl:[]
  };
}
let S;
try{S=JSON.parse(localStorage.getItem(LS))}catch(e){}
if(!S||!S.cards)S=fresh();
if(!S.sources)S.sources=[{...SEEDSRC}];
if(!S.tasks)S.tasks=[];
setTimeout(()=>{let n=0;S.tasks.forEach(t=>{if(t.status!=='done'&&!S.agenda.some(a=>a.task===t.id)){S.agenda.push(taakAfspraak(t));n++}});if(n)save()},0);
if(!S.pref)S.pref={notes:[],asked:[]};
if(!S.intake)S.intake={step:0,done:false};
if(!S.route)S.route={start:null,bron:null,log:[]};
if(!S.beh)S.beh=[];
if(!S.pathDone)S.pathDone={};
if(!S.portfolio)S.portfolio=[];
if(!S.profile.bot)S.profile.bot='Nikita';
if(!S.profile.fs)S.profile.fs=1;
if(!S.profile.fsV){if(S.profile.fs<1)S.profile.fs=1;S.profile.fsV=2}
function applyFs(){document.documentElement.style.setProperty('--fs',(+S.profile.fs||1)*(innerWidth>=1200?1.1:1));const f=document.getElementById('pFs');if(f)f.value=String(S.profile.fs)}
applyFs();
/* naam die de lerende aan de instructeur geeft */
function BN(){return(S.profile.bot||'Nikita').trim()||'Nikita'}
function renderBotName(){const n=BN();document.querySelectorAll('.bn').forEach(e=>e.textContent=n);
  document.title=`${n} · A.I.D, Agent`;
  const f=document.getElementById('pBot');if(f&&document.activeElement!==f)f.value=n}
function renameBot(){modal('Naam van je instructeur',`<p style="line-height:1.6">Geef je instructeur een eigen naam. Die naam zie en hoor je overal in het programma.</p>
  <input class="in" id="botIn" maxlength="24" value="${esc(BN())}" style="width:100%;font-size:calc(18px*var(--fs));margin:10px 0"><div class="row"><button class="btn sm" id="botOk">Opslaan</button></div>`);
  const i=$('#botIn');i.focus();i.select();const ok=()=>{const v=i.value.trim();if(!v)return;S.profile.bot=v;save();$('#modal').classList.remove('show');refreshAll()};
  $('#botOk').onclick=ok;i.onkeydown=e=>{if(e.key==='Enter')ok()}}
if(!S.bloom)S.bloom={};
if(!S.vakken)S.vakken=[{id:'mc',naam:S.profile.vak||'Militaire communicatie'}];
if(!S.vak||!S.vakken.some(v=>v.id===S.vak))S.vak=S.vakken[0].id;
S.sources.forEach(x=>{if(!x.vak)x.vak=x.id==='seed'?'mc':S.vakken[0].id});
/* nieuwe basisonderwerpen ook toevoegen aan bestaande profielen */
SEED.forEach((sd,i)=>{if(!S.cards.some(c=>c.src==='seed'&&c.topic===sd[0]))S.cards.push({id:'cs'+i+'_'+now().toString(36),src:'seed',topic:sd[0],q:sd[1],a:sd[2],ex:sd[3],box:1,due:0,seen:0});else{const c=S.cards.find(c=>c.src==='seed'&&c.topic===sd[0]);if(c.a!==sd[2]&&c.topic==='Cijfers uitspreken'){c.q=sd[1];c.a=sd[2];c.ex=sd[3]}}});
S.cards.forEach(c=>{c.src=c.src||'seed'});
/* hernoemde onderwerpen: voortgang, rode draad, logboek, taken en agenda gaan mee */
(function(){const R={'Fonetisch alfabet':'NATO-spelalfabet','Telefoonalfabet en NAVO-alfabet':'Telefoonalfabet en NATO-spelalfabet'};let ch=false;
  const nm=t=>R[t]||t,key=o=>{if(!o)return;for(const k of Object.keys(R))if(k in o){o[R[k]]=o[k];delete o[k];ch=true}};
  S.cards.forEach(c=>{if(R[c.topic]){const sd=SEED.find(x=>x[0]===R[c.topic]);Object.assign(c,{topic:R[c.topic]},sd?{q:sd[1],a:sd[2],ex:sd[3]}:{});ch=true}});
  key(S.pathDone);key(S.bloom);key(S.media);
  [S.beh,S.route&&S.route.log,S.tasks].forEach(L=>(L||[]).forEach(e=>{if(R[e.topic]){e.topic=nm(e.topic);ch=true}}));
  (S.agenda||[]).forEach(e=>{for(const k in R)if(e.title&&e.title.includes(k)){e.title=e.title.replace(k,R[k]);ch=true}});
  if(S.desk&&R[S.desk.topic]){S.desk.topic=R[S.desk.topic];ch=true}
  const dup=new Set();S.cards=S.cards.filter(c=>{if(c.src!=='seed')return true;const k=c.topic;if(dup.has(k))return false;dup.add(k);return true});
  if(ch)setTimeout(()=>{try{save()}catch(e){}},0)})();
if(!S.vakken.some(v=>v.id==='ant'))S.vakken.push({id:'ant',naam:'Antennetechniek'});
if(!S.sources.some(x=>x.id==='seed-ant'))S.sources.push({...SEEDSRC_ANT});
SEED_ANT.forEach((sd,i)=>{const c=S.cards.find(c=>c.src==='seed-ant'&&c.topic===sd[0]);if(!c)S.cards.push({id:'ca'+i+'_'+now().toString(36),src:'seed-ant',vak:'ant',topic:sd[0],q:sd[1],a:sd[2],ex:sd[3],box:1,due:0,seen:0});else Object.assign(c,{q:sd[1],a:sd[2],ex:sd[3]})});
let saveWarned=false;
const save=()=>{try{const o={...S,sources:S.sources.map(({text,...r})=>r)};localStorage.setItem(LS,JSON.stringify(o));const me=PROF.list.find(x=>x.id===PROF.active);if(me&&me.naam!==(S.profile.naam||'')){me.naam=S.profile.naam||'';saveProf()}}catch(e){if(e&&e.name==='QuotaExceededError'&&!saveWarned){saveWarned=true;alert('De opslag in je browser is vol. Maak een back-up (Planning › Doelen en instellingen › Gegevens) en verwijder oude gegevens, anders wordt nieuwe voortgang niet bewaard.')}}};

/* ---------- derived ---------- */
/* Vakken: elk vak bundelt eigen lesstof; leerlijn, les, oefenen en werkplaats werken met het actieve vak */
const vakOfCard=c=>{if(c.vak)return c.vak;const s=S.sources.find(x=>x.id===c.src);return s&&s.vak||'mc'};
const vakCards=id=>S.cards.filter(c=>vakOfCard(c)===(id||S.vak));
const vakNaam=id=>((S.vakken||[]).find(v=>v.id===(id||S.vak))||{}).naam||'';
const dueCards=()=>vakCards().filter(c=>c.due<=now());
const ownCards=()=>{const vc=vakCards();return vc.filter(c=>!isSeed(c)).concat(vc.filter(isSeed))};
const mins=d=>S.log[ymd(d)]||0;
function streak(){let d=new Date(),n=0;if(!mins(d))d=addDays(d,-1);while(mins(d)>0){n++;d=addDays(d,-1)}return n}
function weekMins(){const d=new Date(),dow=(d.getDay()+6)%7;let s=0;for(let i=0;i<=dow;i++)s+=mins(addDays(d,-i));return s}
function addMinutes(n){const k=ymd(new Date());S.log[k]=(S.log[k]||0)+n;save();refreshSide()}
function examDays(){if(!S.profile.exam)return null;return Math.ceil((parse(S.profile.exam)-parse(ymd(new Date())))/DAY)}
const naam=()=>S.profile.naam?(' '+S.profile.naam):'';

function setStatus(cls,txt){$('#dot').className='dot '+cls;$('#stat').textContent=txt;const k=$('#dicKnop');if(k){const aan=cls==='rec';k.setAttribute('aria-checked',aan?'true':'false');k.title=aan?'Uitzetten':'Weer aanzetten';k.setAttribute('aria-label',(LIVE&&LIVE.soort||'Dicteren')+(aan?' uitzetten':' aanzetten'))}}
/* Schakelaar naast het knipperende lampje in de kopbalk: zet dicteren of opnemen uit, en weer aan
   in hetzelfde veld. Na het uitzetten blijft het lampje (grijs) staan tot je naar een ander scherm gaat. */
let LIVE=null;
function liveAan(el,soort,tekst){LIVE={el,soort};setStatus('rec',tekst)}
function liveUit(){if(!LIVE)return setStatus('','');setStatus('uit',LIVE.soort+' uit')}
function liveWeg(){LIVE=null;setStatus('','')}

/* ---------- speech: speech-to-text ---------- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
/* Privacy: spraak liefst op deze computer verwerken. Zonder lokale herkenning gaat audio naar de server
   van de browsermaker (Google bij Chrome, Apple bij Safari); dat gebeurt alleen na toestemming. */
let SPEECH_LOCAL=null,SPEECH_LOCAL_EN=null;
async function checkLocalSpeech(){try{if(SR&&SR.available){SPEECH_LOCAL_EN=await SR.available({langs:['en-GB'],processLocally:true}).catch(()=>'unavailable');SPEECH_LOCAL=await SR.available({langs:['nl-NL'],processLocally:true})}else if(SR&&SR.availableOnDevice)SPEECH_LOCAL=await SR.availableOnDevice('nl-NL');else SPEECH_LOCAL='unavailable'}catch(e){SPEECH_LOCAL='unavailable'}renderSpeechSetting();return SPEECH_LOCAL}
checkLocalSpeech();
function speechMode(lang){if((lang==='en-GB'?SPEECH_LOCAL_EN:SPEECH_LOCAL)==='available')return'local';if(S.profile.cloudSpraak===true)return'cloud';return null}
async function installLocalSpeech(lang){lang=lang||'nl-NL';try{if(SR.install)await SR.install({langs:[lang],processLocally:true});else if(SR.installOnDevice)await SR.installOnDevice('nl-NL')}catch(e){}return checkLocalSpeech()}
function speechDialog(lang){const st=lang==='en-GB'?SPEECH_LOCAL_EN:SPEECH_LOCAL,dl=st==='downloadable'||st==='downloading';
  modal('Spraak naar tekst',`<p style="line-height:1.6">${dl?'Deze browser kan Nederlandse spraak op deze computer herkennen, maar het taalpakket moet eerst worden geïnstalleerd.':'Deze browser kan spraak niet op deze computer herkennen. Dicteren stuurt je stem dan naar de server van de browsermaker (Google bij Chrome, Apple bij Safari).'}</p>
    <p class="muted" style="font-size:calc(12px*var(--fs));line-height:1.5">Spreek nooit vertrouwelijke of gerubriceerde informatie in via een server. Opnemen zonder tekst blijft altijd op deze computer.</p>
    <div class="row">${dl?'<button class="btn sm" id="spInst">Taalpakket installeren</button>':''}<button class="${dl?'btn ghost sm':'btn sm'}" id="spCloud">Via server toestaan</button><button class="act" id="spNo">Niet dicteren</button></div><p class="muted" id="spMsg" style="font-size:calc(12px*var(--fs))"></p>`);
  if(dl)$('#spInst').onclick=async()=>{$('#spMsg').textContent='Bezig met installeren…';await installLocalSpeech(lang);const st2=lang==='en-GB'?SPEECH_LOCAL_EN:SPEECH_LOCAL;$('#spMsg').textContent=st2==='available'?'Geïnstalleerd. Klik opnieuw op de microfoon.':'Installeren is niet gelukt.'};
  $('#spCloud').onclick=()=>{S.profile.cloudSpraak=true;save();renderSpeechSetting();$('#modal').classList.remove('show')};
  $('#spNo').onclick=()=>$('#modal').classList.remove('show')}
function renderSpeechSetting(){const el=document.getElementById('pSpraakSrv');if(!el||typeof S==='undefined'||!S)return;el.value=S.profile.cloudSpraak?'server':'lokaal';
  const st=document.getElementById('spStatus');if(st)st.textContent=!SR?'niet ondersteund in deze browser':SPEECH_LOCAL==='available'?'lokaal op deze computer':SPEECH_LOCAL==='downloadable'?'lokaal mogelijk na installatie taalpakket':'alleen via server'}
function listen(onText,onEnd,lang){
  if(!SR)return null;lang=lang||'nl-NL';
  const mode=speechMode(lang);if(!mode){speechDialog(lang);return null}
  const r=new SR();r.lang=lang;r.interimResults=true;r.continuous=true;
  if(mode==='local'){try{r.processLocally=true}catch(e){}try{r.mode='ondevice-only'}catch(e){}}
  let fin='';
  r.onresult=e=>{let tmp='';for(let i=e.resultIndex;i<e.results.length;i++){const t=e.results[i][0].transcript;if(e.results[i].isFinal)fin+=t+' ';else tmp+=t}onText((fin+tmp).trim())};
  r.onerror=e=>{if(e.error==='not-allowed')teacher('Ik krijg geen toegang tot je microfoon. Sta de microfoon toe in je browser en probeer het opnieuw.')};
  r.onend=()=>onEnd&&onEnd(fin.trim());
  try{r.start()}catch(e){return null}
  return r;
}
/* dictation into any textarea */
function dictate(btn,target){
  if(!SR){btn.disabled=true;btn.title='Spraakherkenning wordt niet ondersteund in deze browser (probeer Chrome of Safari)';return}
  let r=null;
  btn.onclick=()=>{
    if(r){r.stop();return}
    
    const base=target.value?target.value.trim()+' ':'';
    btn.classList.add('live');liveAan(btn,'Dicteren','Dicteren…');
    r=listen(t=>{target.value=base+t;target.dispatchEvent(new Event('input'))},()=>{r=null;btn.classList.remove('live');liveUit()});
    if(!r){btn.classList.remove('live');liveWeg()}
  };
}

/* ---------- speech: recording (audio + live transcript) ---------- */
let rec=null;



/* ---------- chat ---------- */
let pending=null, phase=-1, lessonCard=null;
function bubble(who,html,extra,box='#msgs'){
  const m=document.createElement('div');m.className='msg '+who;
  m.innerHTML=`<div class="av">${who==='bot'?esc(BN().slice(0,2).toUpperCase()):'Jij'}</div><div><div class="bubble">${html}</div>${extra||''}</div>`;
  const B=$(box);if(!B){const t=document.createElement('div');t.innerHTML=html;agToast(t.textContent.trim().slice(0,400));return m}
  B.append(m);B.scrollTop=1e9;return m;
}
function teacher(html,opts={}){
  const btns=opts.buttons||[];
  const meta=`<div class="meta">${opts.tag?`<span class="tag">${opts.tag}</span>`:''}${btns.map((b,i)=>`<button class="act ${b[2]||''}" data-i="${i}">${b[0]}</button>`).join('')}</div>`;
  const m=bubble('bot',html,meta,opts.box);
  m.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{m.querySelectorAll('[data-i]').forEach(x=>x.disabled=true);b.style.borderColor='var(--accent)';btns[b.dataset.i][1]()});
  return m;
}
function think(fn,ms=650,box){const t=bubble('bot','<span class="typing"><span></span><span></span><span></span></span>','',box);setTimeout(()=>{t.remove();fn()},ms+Math.random()*400)}




/* keyword overlap → formative hint */
const STOP=new Set('de het een en van in op te dat die dit is zijn je jij ik we wat waarom hoe om met door voor aan bij als dan niet wel ook naar uit over maar zodat waar heeft wordt kan kun er of tot dus nog meer veel weinig zich elke steeds moet moeten kunnen worden zoals bijvoorbeeld'.split(' '));
const words=s=>s.toLowerCase().replace(/[^a-zà-ÿ0-9\s-]/g,' ').split(/\s+/).filter(w=>w.length>3&&!STOP.has(w));
function overlap(ans,model){
  const key=[...new Set(words(model))],aw=words(ans);
  const hit=key.filter(k=>aw.some(w=>w.slice(0,5)===k.slice(0,5)));
  return {score:key.length?hit.length/key.length:0,hit,miss:key.filter(k=>!hit.includes(k))};
}
const suggest=s=>s>=.45?'goed':s>=.2?'deels':'fout';
/* Automatische score is leidend: wie hoger kiest dan het voorstel, bevestigt dat bewust (beperkt overschatting). */
const GR={fout:0,deels:1,goed:2};
function gradeSeg(s,attr,typed){return`<div class="seg">${[['fout','Fout','r'],['deels','Deels','y'],['goed','Goed','g']].map(([k,l,c])=>`<button class="act ${c}${typed&&k===s?' sug':''}" ${attr}="${attr==='data-ll'?'g:':''}${k}">${l}${typed&&k===s?' <small>voorstel</small>':''}</button>`).join('')}</div>`}
function gradeGate(g,s,o,typed,go){
  if(!typed||GR[g]<=GR[s])return go(g,false);
  modal('Hoger dan de automatische score',`<p style="line-height:1.6">Je kiest <b>${g}</b>, de automatische score is <b>${s}</b> (${Math.round(o.score*100)}% van de kernbegrippen).${o.miss.length?` Niet herkend in je antwoord: <b>${esc(o.miss.slice(0,5).join(', '))}</b>.`:''}</p><p class="muted" style="font-size:calc(12px*var(--fs))">Kies alleen hoger als je antwoord deze punten in andere woorden wél bevat.</p><div class="row"><button class="btn sm" id="ggSug">Voorstel overnemen (${s})</button><button class="btn ghost sm" id="ggOwn">Mijn antwoord dekt dit (${g})</button></div>`);
  $('#ggSug').onclick=()=>{$('#modal').classList.remove('show');go(s,false)};$('#ggOwn').onclick=()=>{$('#modal').classList.remove('show');go(g,true)}}

/* grading + spaced repetition + calibration */
function grade(card,g,conf,src){
  S.stats.answers++;const prevBox=card.box;
  const v=g==='goed'?1:g==='deels'?.5:0;S.stats.correct+=v;
  S.beh.push({topic:card.topic,v,conf:conf||0,t:now(),src:src||'vraag'});if(S.beh.length>400)S.beh.shift();
  bl(card.topic,'onthouden',v);
  if(conf){S.stats.cal[conf][0]+=v;S.stats.cal[conf][1]++}
  const days=fsrsReview(card,g==='goed'?(conf===3?4:3):g==='deels'?2:1);
  card.seen++;
  if(prevBox<4&&card.box>=4&&!card.mastered){card.mastered=true;pf('mijlpaal',`Beheerst: ${card.topic}`,`“${card.topic}” zit nu in herhaalbak ${card.box}: je kent het onderwerp na meerdere herhalingen op verschillende dagen.`,{topic:card.topic})}
  addMinutes(1);save();refreshAll();if(src==='vraag'||src==='vraag-eigen')agentTick('vraag',card.topic,5);
  const wanneer=days<1?'over tien minuten':days===1?'morgen':`over ${days} dagen`;
  return g==='goed'?`Goed. Je ziet deze kaart ${wanneer} terug, op het moment dat je hem anders zou gaan vergeten.`
    :g==='deels'?`Bijna. Deze kaart komt ${wanneer} terug.`
    :'Nog niet. Deze kaart komt over tien minuten nog een keer langs.';
}
function praise(){const t=S.profile.toon;return t==='mild'?pick(['Goed gedaan.','Dat gaat goed.','Sterk uitgevoerd.']):t==='streng'?pick(['Akkoord.','Voldoende; het kan scherper.','Correct. Volgende.']):pick(['Goed.','Correct.','Netjes uitgevoerd.'])}

/* in-chat retrieval */
function quiz(card){const c=card||vakCards().slice().sort((a,b)=>a.box-b.box)[0];if(!c)return;nikita(`Overhoor me over "${c.topic}". Stel één open vraag tegelijk, wacht op mijn antwoord en geef dan feedback.`)}



/* EDI lesson */
const PHASE_BL=['onthouden','begrijpen','toepassen','toepassen','evalueren'];
function renderSteps(){$('#steps').innerHTML=PHASES.map((p,i)=>`<button class="step ${i===phase?'cur':i<phase?'done':''}" data-p="${i}" title="Denkniveau: ${BLn(PHASE_BL[i])}"><i>${i<phase?'✓':i+1}</i>${p}<span class="blt">${BL.find(b=>b.k===PHASE_BL[i]).n}</span></button>`).join('')}
function startLesson(card){const c=card||(typeof curStep==='function'&&curStep())||vakCards()[0];if(!c)return nikita('Geef me een korte les over het actieve vak.');nikita(`Geef me een korte les over "${c.topic}": leg het uit in eenvoudige taal, geef een voorbeeld uit het veld en stel me daarna één open vraag om te checken of ik het snap.`)}

const RQ=['Wat ging er goed?','Wat ging anders dan verwacht, en waarom?','Wat doe je volgende keer, en wanneer?'];
function reflect(inLesson){if(inLesson){phase=4;renderSteps()}go('refl')}

/* intent router */







/* ---------- oefenen (flashcards) ---------- */
let deckMode='due',cur=null,conf=0;
$('#deckMode').onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;deckMode=b.dataset.m;$$('#deckMode .act').forEach(x=>x.classList.toggle('sel',x===b));nextCard()};
function nextCard(){
  let pool=deckMode==='due'?dueCards():vakCards().slice();
  if(deckMode==='weak')pool.sort((a,b)=>a.box-b.box||a.seen-b.seen);
  else if(deckMode==='mix'){pool=pool.filter(c=>!cur||c.topic!==cur.topic);pool.sort(()=>Math.random()-.5)}
  else pool.sort((a,b)=>a.box-b.box);
  cur=pool[0]||null;conf=0;renderFlash();
}
function renderFlash(stage='q'){
  const f=$('#flash');
  if(!cur){const nx=S.cards.slice().sort((a,b)=>a.due-b.due)[0];
    f.innerHTML=`<div class="empty" style="margin:auto"><div style="font-size:calc(40px*var(--fs))"></div><b style="color:var(--text);font-size:calc(16px*var(--fs))">Alles herhaald</b><br>De volgende kaart komt ${fmtWhen(nx.due)} terug. Gespreid herhalen werkt het best als je nu even pauze neemt.<br><br><button class="btn sm" onclick="deckMode='mix';document.querySelector('[data-m=mix]').click()">Toch extra oefenen (door elkaar)</button></div>`;return}
  f.innerHTML=`<div class="row"><span class="pill pu">${esc(cur.topic)}</span><span class="pill ac">bak ${cur.box}</span><div class="sp"></div></div>
  <div class="qq">${esc(cur.q)}</div>
  <div><div class="meter" style="margin-bottom:8px">1. Hoe zeker ben je? <span class="muted">(metacognitie)</span></div><div class="seg" id="fConf">${['Gok','Redelijk zeker','Heel zeker'].map((x,i)=>`<button class="act ${conf===i+1?'sel':''}" data-c="${i+1}">${x}</button>`).join('')}</div></div>
  <div><div class="meter" style="margin-bottom:8px">2. Haal het antwoord op uit je geheugen</div>
  <div class="box"><textarea id="fAns" aria-label="Je antwoord" rows="2" placeholder="Typ of dicteer je antwoord…"></textarea><button class="icobtn" id="fMic" title="Dicteren"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5"/></svg></button></div></div>
  <div class="row"><button class="btn" id="fCheck">Controleer</button><button class="btn ghost" id="fSkip">Overslaan</button></div>
  <div id="fRes"></div>`;
  $('#fConf').onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;conf=+b.dataset.c;$$('#fConf .act').forEach(x=>x.classList.toggle('sel',x===b))};
  dictate($('#fMic'),$('#fAns'));
  $('#fSkip').onclick=nextCard;
  $('#fCheck').onclick=async()=>{
    const a=$('#fAns').value.trim();let o=overlap(a,cur.a),s=suggest(o.score),agf='';
    $('#fCheck').remove();$('#fSkip').remove();
    if(a&&agMode()!=='lokaal'){$('#fRes').innerHTML=`<p class="meter">${esc(BN())} beoordeelt je antwoord…</p>`;const r=await agentGrade(cur,a);if(r){o=r.o;s=r.s;agf=r.fb}}
    $('#fRes').innerHTML=`<div class="ans"><b>Modelantwoord:</b> ${esc(cur.a)}${S.profile.voorbeelden&&cur.ex?`<em>Voorbeeld: ${esc(cur.ex)}</em>`:''}</div>
    <p class="meter" style="margin:12px 0 8px">${a?(agf?`Beoordeling door ${esc(BN())}: <b>${s}</b>. ${esc(agf)}${o.miss.length?` · ontbreekt: ${esc(o.miss.slice(0,4).join(', '))}`:''}`:`Overeenkomst met kernbegrippen: <b>${Math.round(o.score*100)}%</b>${o.miss.length?` · nog niet genoemd: ${o.miss.slice(0,4).join(', ')}`:''} · ${BN()} denkt: <b>${s}</b>`):'Geen antwoord ingevuld: je beoordeelt jezelf zonder automatische score.'}</p>
    ${gradeSeg(s,'data-g',!!a)}<p class="meter" id="fMsg" style="margin-top:10px"></p>`;
    $('#fRes').querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>gradeGate(b.dataset.g,s,o,!!a,(g,ov)=>{const m=grade(cur,g,conf||null,ov?'vraag-eigen':'vraag');$('#fRes').querySelectorAll('[data-g]').forEach(x=>x.disabled=true);$('#fMsg').textContent=m;setTimeout(nextCard,1400)}));
  };
}
$('#addCardBtn').onclick=()=>{$('#addCard').style.display='block';$('#ncT').focus()};
$('#ncCancel').onclick=()=>$('#addCard').style.display='none';
$('#ncSave').onclick=()=>{const t=$('#ncT').value.trim(),q=$('#ncQ').value.trim(),a=$('#ncA').value.trim();if(!t||!q||!a)return;
  S.cards.push({id:'c'+now(),topic:t,q,a,ex:'',box:1,due:0,seen:0,vak:S.vak});save();['#ncT','#ncQ','#ncA'].forEach(s=>$(s).value='');$('#addCard').style.display='none';refreshAll();nextCard()};

function renderAI(){const st=$('#aiState');if(!st)return;const m=agMode(),on=m!=='lokaal';st.className='pill '+(on?'ok':'');st.textContent=m==='server'?'server':'niet ingesteld';const c=agCfg(),u=$('#agUrl'),cd=$('#agCode');if(u&&document.activeElement!==u)u.value=c.url;if(cd&&document.activeElement!==cd)cd.value=c.code;setAgState(AGSTATE.st)}
$('#tourBtn2').onclick=()=>tourStart(0);$('#agGeheugen').onclick=()=>agentPanel();

/* ---------- LEERAGENT: beoordeelt en stuurt bij na elke leerstap ----------
   server: de altijd-aan Worker (DeepSeek, met Workers AI als terugval);
   lokaal: de ingebouwde regels, als de server niet bereikbaar is. */
const AGENT_URL_STD='https://aid-agent.aid-agent-worker.workers.dev',AG_KEY='aid-agent';
/* uitnodigingslink: ?toegang=CODE koppelt deze browser meteen aan de leeragent */
(function(){try{const u=new URL(location.href),t=u.searchParams.get('toegang');if(t&&/^[a-z0-9-]{6,40}$/i.test(t)){let c={};try{c=JSON.parse(localStorage.getItem(AG_KEY))||{}}catch(e){}c.code=t;localStorage.setItem(AG_KEY,JSON.stringify(c));u.searchParams.delete('toegang');history.replaceState(null,'',u.pathname+(u.search||'')+u.hash)}}catch(e){}})();
const agCfg=()=>{let c={};try{c=JSON.parse(localStorage.getItem(AG_KEY))||{}}catch(e){}return{url:(c.url||AGENT_URL_STD||'').trim(),code:(c.code||'').trim()}};
function agMode(){return agCfg().url?'server':'lokaal'}
if(!S.agentId)S.agentId=Array.from(crypto.getRandomValues(new Uint8Array(14)),b=>'abcdefghijklmnopqrstuvwxyz0123456789'[b%36]).join('');
if(!S.agent)S.agent={log:[],mem:'',next:null,cnt:{}};
let AGSTATE={st:'',msg:''};
function setAgState(st,msg){AGSTATE={st,msg:msg||''};const c=$('#agChip');if(!c)return;const m=agMode();
  c.textContent=m==='lokaal'?'Leeragent: lokaal':st==='bezig'?'Leeragent beoordeelt…':st==='fout'?'Leeragent: niet bereikbaar':'Leeragent: actief';
  c.className='act agchip '+(m==='lokaal'?'':st==='fout'?'bad':'ok');c.title=msg||(m==='server'?'Verbonden met de leeragent-server':'Geen leeragent ingesteld: de ingebouwde regels sturen bij')}
async function agentCall(taak,gegevens){const m=agMode();if(m==='lokaal')return null;
  const ctrl=new AbortController(),to=setTimeout(()=>ctrl.abort(),55000);setAgState('bezig');
  try{let res;
    if(m==='server'){const c=agCfg();const r=await fetch(c.url.replace(/\/$/,'')+'/v1/agent',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:c.code,leerling:S.agentId,taak,gegevens}),signal:ctrl.signal});
      const d=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error(d.fout||('HTTP '+r.status)),{status:r.status});res=d.resultaat}
    if(res&&typeof res.geheugen==='string'&&res.geheugen.trim()){S.agent.mem=res.geheugen.slice(0,1200);save()}
    setAgState('actief');return res}
  catch(e){setAgState('fout',e.name==='AbortError'?'De leeragent reageerde niet op tijd.':e.message||'Geen verbinding met de leeragent.');return null}
  finally{clearTimeout(to)}}
function agentContext(topic){const sr=successRate();return{vak:vakNaam(),startstijl:S.route.start||'',mbti:S.route.type||'',
  voorkeuren:{ervaring:S.pref.niveau||'',uitleg:S.pref.uitleg||'',oefenen:S.pref.oefen||'',motivatie:S.pref.motivatie||''},
  succes_recent:sr.r===null?null:Math.round(sr.r*100)/100,recent:S.beh.slice(-8).map(e=>({onderwerp:e.topic,soort:e.src,score:Math.round(e.v*100)/100})),
  denkniveaus_onderwerp:topic?(S.bloom[topic]||{}):{},onderwerpen_leerlijn:pathTopics().slice(0,25).map(c=>c.topic)}}
async function agentGrade(card,ans){const r=await agentCall('antwoord',{vraag:card.q,modelantwoord:card.a,antwoord:ans,onderwerp:card.topic,context:agentContext(card.topic)});
  if(!r||!['fout','deels','goed'].includes(r.oordeel))return null;return{s:r.oordeel,o:{score:Math.max(0,Math.min(1,+r.score||0)),miss:r.ontbreekt||[],hit:[]},fb:r.feedback||''}}
async function agentStep(soort,gegevens){if(agMode()==='lokaal')return;const r=await agentCall('stap',{soort,...gegevens,context:agentContext(gegevens.onderwerp)});if(!r)return;
  const a=r.aanpassing||{},v=r.volgende||{};S.agent.next={actie:v.actie||'',onderwerp:v.onderwerp||'',reden:v.reden||'',stijl:a.stijl||'',denkniveau:a.denkniveau||'',steun:a.steun||'',waarom:a.reden||'',t:now()};
  S.agent.log.unshift({t:now(),soort,onderwerp:gegevens.onderwerp||'',beoordeling:r.beoordeling||'',feedback:r.feedback||'',aanpassing:a,volgende:v});S.agent.log=S.agent.log.slice(0,40);
  save()}
function agentTick(soort,topic,n){S.agent.cnt=S.agent.cnt||{};S.agent.cnt[soort]=(S.agent.cnt[soort]||0)+1;if(S.agent.cnt[soort]%n)return;
  const ev=S.beh.filter(e=>e.src===soort||(soort==='vraag'&&e.src==='vraag-eigen')).slice(-n);
  agentStep(soort==='vraag'?'herhalen':soort,{onderwerp:topic,laatste:ev.map(e=>({onderwerp:e.topic,score:Math.round(e.v*100)/100})),zwakke_letters:soort==='spel'?spWeak():undefined})}
const an_hoger=k=>BL.findIndex(x=>x.k===k)>1;/* bij een foute peiling geen hoger niveau dan begrijpen van de agent overnemen */
/* bij het openen van de app: de agent maakt een start voor deze sessie (hooguit eens per 3 uur) */
function agentSessieStart(){if(agMode()==='lokaal')return;if(now()-(S.agent.start||0)<3*3600*1000)return;S.agent.start=now();save();
  const ts=S.beh.map(e=>e.t),laatste=ts.length?Math.max(...ts):0;
  agentStep('sessiestart',{onderwerp:(curStep()||{}).topic||'',dagen_sinds_laatste_activiteit:laatste?Math.round((now()-laatste)/DAY):null,te_herhalen:dueCards().length,
    leergesprek_gedaan:!!S.intake.done,startpositie_bepaald:!!S.route.start,open_doelen:S.goals.filter(g=>g.p<100).map(g=>g.t).slice(0,3),examen_over_dagen:examDays()})}
const agentNext=()=>{const n=S.agent&&S.agent.next;return n&&now()-n.t<3*DAY?n:null};
function agToast(t){if(!t)return;let el=$('#agToast');if(!el){el=document.createElement('div');el.id='agToast';el.setAttribute('role','status');document.body.append(el)}
  el.innerHTML=`<b>${esc(BN())}</b><span>${esc(t)}</span><button class="wbtn" aria-label="Sluiten">✕</button>`;el.classList.add('show');el.querySelector('button').onclick=()=>el.classList.remove('show');clearTimeout(agToast.t);agToast.t=setTimeout(()=>el.classList.remove('show'),12000)}
const AG_ACT={leergesprek:['Leergesprek','ig'],leerlijn:['Leerlijn','ll'],herhalen:['Herhalen','oef'],spelalfabet:['Spelalfabet','spel'],radio:['Radioverkeer','radio'],reflectie:['Reflecteren','refl'],les:['Les','les'],pauze:['Pauze','']};
function agentAdviesHtml(){const n=agentNext();if(!n||!n.actie)return'';const a=AG_ACT[n.actie]||['',''];
  return`<div class="rbanner" style="--c:var(--accent);margin-bottom:12px"><b>Advies van ${esc(BN())}:</b> ${esc(a[0])}${n.onderwerp?' · '+esc(n.onderwerp):''}. <span class="muted">${esc(n.reden)}</span>${a[1]?`<div class="row" style="margin-top:8px"><button class="btn sm" data-agdo="1">${n.actie==='leerlijn'?'Start deze opdracht':'Ga naar '+esc(a[0].toLowerCase())}</button></div>`:''}</div>`}
function renderAgentAdvies(){['#agAdvVk'].forEach(id=>{const el=$(id);if(el)el.innerHTML=agentAdviesHtml()});setAgState(AGSTATE.st)}
document.addEventListener('click',e=>{if(e.target.closest('[data-agdo]')){const n=agentNext();if(!n)return;const a=AG_ACT[n.actie];if(!a||!a[1])return;
    if(n.actie==='leerlijn'){const c=vakCards().find(x=>x.topic===n.onderwerp);go('ll');LP=null;return startStep(c||undefined)}go(a[1]);return}
  if(e.target.closest('#agChip'))agentPanel()});
async function agentPanel(){const m=agMode(),lg=S.agent.log;let mem=S.agent.mem;
  if(m==='server'){try{const c=agCfg();const r=await fetch(`${c.url.replace(/\/$/,'')}/v1/geheugen?code=${encodeURIComponent(c.code)}&leerling=${S.agentId}`);const d=await r.json();if(r.ok)mem=d.geheugen}catch(e){}}
  modal(`Leeragent ${BN()}`,`<p style="line-height:1.6">${m==='lokaal'?'Er is nog geen leeragent ingesteld. De ingebouwde regels sturen bij. Stel de leeragent in bij Instellingen › Geavanceerd.':`De leeragent beoordeelt elke leerstap en past aanpak, denkniveau en steun aan. Verbonden met de server.`}</p>
    <h4 style="margin-top:6px">Wat de agent over je bijhoudt</h4><pre>${esc(mem||'Nog niets.')}</pre>
    <h4>Laatste beslissingen</h4>${lg.length?`<div style="max-height:260px;overflow:auto">${lg.slice(0,15).map(x=>`<div class="lrow"><div><b>${esc(x.soort)}${x.onderwerp?' · '+esc(x.onderwerp):''}</b> <span class="muted">${fmtDT(x.t)}</span><small>${esc(x.beoordeling)} ${x.aanpassing&&x.aanpassing.reden?'Aanpassing: '+esc([x.aanpassing.stijl,x.aanpassing.denkniveau,x.aanpassing.steun&&('steun '+x.aanpassing.steun)].filter(Boolean).join(', '))+' – '+esc(x.aanpassing.reden):''}</small></div></div>`).join('')}</div>`:'<p class="muted">Nog geen beslissingen.</p>'}
    <div class="row" style="margin-top:8px"><button class="act" id="agWipe">Geheugen wissen</button></div>`);
  $('#agWipe').onclick=async()=>{S.agent={log:[],mem:'',next:null,cnt:{}};save();if(m==='server'){try{const c=agCfg();await fetch(c.url.replace(/\/$/,'')+'/v1/geheugen',{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:c.code,leerling:S.agentId})})}catch(e){}}$('#modal').classList.remove('show');renderAgentAdvies()}}

/* ---------- reflectie met feedback (AI of ingebouwde coach) ---------- */
let RF={ans:['','',''],fb:null,src:null,busy:false};
function coachFeedback(a,topic){const fb=[],vague=/\b(beter|meer|minder|goed|prima|ok|oké|lastig|moeilijk)\b/i;
  a.forEach((t,i)=>{const w=t.trim().split(/\s+/).filter(Boolean).length;let f='',v='';
    if(!t.trim())f='Nog niet ingevuld.';
    else if(w<6)f='Maak het concreter: noem een voorbeeld uit de opdracht.';
    else if(vague.test(t)&&w<15)f=`Wat bedoel je precies met “${t.match(vague)[0]}”? Waaraan merk je dat?`;
    if(!f&&i===1&&!/\b(omdat|doordat|want|waardoor|door)\b/i.test(t))f='Benoem ook de oorzaak: waarom ging het anders?';
    if(!f&&i===2&&!/\b(morgen|vandaag|volgende|week|maandag|dinsdag|woensdag|donderdag|vrijdag|zaterdag|zondag|sessie|keer|oefening|dienst|\d)\b/i.test(t))f='Wanneer doe je het? Koppel je actie aan een moment.';
    fb.push({vraag:i+1,feedback:f||'Concreet geformuleerd.',voorstel:v})});
  return{samenvatting:'Feedback van de ingebouwde coach (zonder AI).',perVraag:fb,doorvragen:[topic?`Hoe pas je dit toe bij ${topic} in het veld?`:'Hoe pas je dit toe in het veld?','Wat zou een collega anders hebben gedaan?']}}
function renderRefl(){const F=$('#rfForm');if(!F)return;const sel=$('#rfTopic');const tops=[...new Set(vakCards().map(c=>c.topic))];
  const cur=sel.value||(LP&&LP.card.topic)||Object.entries(S.pathDone).sort((a,b)=>b[1].t-a[1].t).map(x=>x[0])[0]||'';
  sel.innerHTML=`<option value="">Algemeen</option>`+tops.map(t=>`<option ${t===cur?'selected':''}>${esc(t)}</option>`).join('');
  $('#rfMode').textContent=agMode()!=='lokaal'?'leeragent':'ingebouwde coach';$('#rfMode').className='pill '+(agMode()!=='lokaal'?'pu':'');
  F.innerHTML=RQ.map((q,i)=>`<div class="rfq"><label for="rf${i}">${i+1}. ${q}</label><div class="box"><textarea id="rf${i}" rows="2" aria-label="${q}">${esc(RF.ans[i])}</textarea><button class="icobtn" data-rfmic="${i}" title="Dicteren"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5"/></svg></button></div></div>`).join('')+
    `<div class="row"><button class="btn ghost sm" id="rfAsk">${agMode()!=='lokaal'?'Feedback van '+esc(BN())+' vragen':'Feedback van coach'}</button><button class="btn sm" id="rfSave">Opslaan in portfolio</button>${agMode()!=='lokaal'?'':'<span class="muted" style="font-size:calc(12px*var(--fs))">Leeragent instellen: Planning › Doelen en instellingen › Leeragent</span>'}</div>`;
  RQ.forEach((q,i)=>{const t=$('#rf'+i);t.oninput=()=>{RF.ans[i]=t.value};dictate(F.querySelector(`[data-rfmic="${i}"]`),t)});
  $('#rfAsk').onclick=askReflFeedback;$('#rfSave').onclick=saveRefl;renderReflFb()}
function renderReflFb(){const el=$('#rfFb');if(!el)return;if(RF.busy){el.innerHTML='Bezig met feedback…';return}if(!RF.fb){el.textContent=RF.err||'Schrijf je reflectie en vraag daarna om feedback.';return}
  const f=RF.fb;el.innerHTML=`<p style="color:var(--text);margin-bottom:8px">${esc(f.samenvatting)}</p>`+f.perVraag.map(x=>`<div style="margin-bottom:10px"><b style="color:var(--text)">Vraag ${x.vraag}</b><br>${esc(x.feedback)}${x.voorstel?`<div class="ans" style="margin-top:6px;padding:8px;border:1px dashed var(--line);border-radius:8px"><span class="muted">Voorstel:</span> ${esc(x.voorstel)}<div style="margin-top:6px"><button class="act" data-rfuse="${x.vraag-1}">Overnemen in vraag ${x.vraag}</button></div></div>`:''}</div>`).join('')+
    (f.doorvragen.length?`<b style="color:var(--text)">Om verder over na te denken</b><ul style="margin:6px 0 0 18px">${f.doorvragen.slice(0,3).map(q=>`<li>${esc(q)}</li>`).join('')}</ul>`:'')}
async function askReflFeedback(){RQ.forEach((q,i)=>RF.ans[i]=$('#rf'+i).value);if(!RF.ans.some(a=>a.trim())){RF.err='Vul eerst minstens één vraag in.';RF.fb=null;return renderReflFb()}
  const topic=$('#rfTopic').value;RF.err=null;
  if(agMode()==='lokaal'){RF.fb=coachFeedback(RF.ans,topic);RF.src='coach';return renderReflFb()}
  RF.busy=true;renderReflFb();
  const r=await agentCall('reflectie',{onderwerp:topic,vragen:RQ,antwoorden:RF.ans,context:agentContext(topic)});
  if(r&&Array.isArray(r.perVraag)){RF.fb=r;RF.src='ai'}else{RF.fb=coachFeedback(RF.ans,topic);RF.fb.samenvatting=`De leeragent was niet bereikbaar (${AGSTATE.msg||'onbekend'}). Hieronder feedback van de ingebouwde coach.`;RF.src='coach'}
  RF.busy=false;renderReflFb()}
function saveRefl(){RQ.forEach((q,i)=>RF.ans[i]=$('#rf'+i).value.trim());if(!RF.ans.some(Boolean))return;const topic=$('#rfTopic').value;
  S.refl.unshift({d:ymd(new Date()),topic,a:RF.ans.slice()});
  pf('reflectie',`Reflectie${topic?': '+topic:''}`,RQ.map((q,i)=>`${q}\n${RF.ans[i]||'–'}`).join('\n\n')+(RF.src?`\n\n(Feedback gevraagd aan ${RF.src==='ai'?'de leeragent':'de ingebouwde coach'}; de tekst is van de lerende.)`:''),{topic},'lerende');
  if(topic)bl(topic,'evalueren',.7);if(typeof phase!=='undefined'&&phase===4){phase=5;renderSteps()}
  agentStep('reflectie',{onderwerp:topic,antwoorden:RF.ans.slice()});addMinutes(3);RF={ans:['','',''],fb:null,src:null,busy:false};save();refreshAll();renderRefl();$('#rfFb').textContent='Opgeslagen in je portfolio.'}
document.addEventListener('click',e=>{const b=e.target.closest('[data-rfuse]');if(!b)return;const i=+b.dataset.rfuse,x=RF.fb&&RF.fb.perVraag.find(y=>y.vraag===i+1);if(!x)return;RF.ans[i]=x.voorstel;const t=$('#rf'+i);if(t){t.value=x.voorstel;t.focus()}});

/* ---------- rondleiding ---------- */
const TOUR=[
 {h:'Welkom',t:'Welkom bij A.I.D, Agent',x:'Deze rondleiding laat in ongeveer tien minuten alle onderdelen zien. Klik op Volgende of gebruik de pijltjestoetsen. Met Afsluiten of Esc stop je op elk moment; je kunt de rondleiding later opnieuw starten met de knop Rondleiding rechtsboven.'},
 {h:'Basis',t:'Voortgang is je startpagina',sel:'#oplVG',v:'vg',x:'Je begint altijd op Voortgang: hier zie je hoe lang de opleiding duurt, in welke week je zit en wanneer je toetsen zijn. Klik op een punt in de tijdlijn om te zien wat het is en wat je uitslag was.'},
 {h:'Basis',t:'Navigatie',sel:'#nav',v:'vg',x:'Links staan de onderdelen in drie groepen: Leren (Voortgang, Vakken, Leren, Werkplaats, Chat), Plannen en bewijs (Planning, Portfolio, Reflectie) en Bronnen (Lesstof, Leergesprek). Onderaan Instellingen en Instructeur. Een hoofdonderdeel met meer schermen toont die bovenin als tabbladen.'},
 {h:'Basis',t:'Chat',sel:'#nav [data-g="chat"]',v:'vk',x:'Chat (turquoise) opent een los venster dat boven alles blijft. Versleep het aan de titelbalk, maak het groter aan de hoek rechtsonder en sluit het met het kruisje. Je kunt maximaal vijf gesprekken bewaren als tabbladen; bij een zesde verdwijnt het oudste. Je praat er vrij met de chatbot, aangedreven door DeepSeek. Je kunt over elk onderwerp vragen stellen, ook buiten de lesstof. Begin je bericht met “Maak een afbeelding van …” of zet de beeldknop aan, dan maakt de chat een afbeelding die je kunt downloaden. Elk nieuw gesprek begint met “Hello, from Russia with love.” Het antwoord verschijnt woord voor woord; met de rode knop stop je het.'},
 {h:'Basis',t:'Je instructeur',sel:'.botchip',v:'vk',x:'Je instructeur heet standaard Nikita. Klik op de naam om hem te veranderen. Die naam zie en hoor je overal in de app.'},
 {h:'Basis',t:'Uitleg op aanvraag',sel:'#v-vk .vk',v:'vk',x:'Uitleg staat niet in beeld maar achter de knopjes met een i. Klik erop voor een korte toelichting; klik nogmaals of druk Esc om te sluiten. Met het paneel-icoon rechtsboven klap je het zijpaneel met timer en aandachtspunt open.'},
 {h:'Vakken',t:'Vakken',sel:'#vkList',v:'vk',x:'Hier staan al je vakken met onderwerpen, beheerste onderwerpen, kaarten om te herhalen en de score op de kernwaarden. Per vak kies je direct wat je wilt doen: Leerlijn, Les, Oefenen, Werkplaats, Reflecteren of Lesstof toevoegen.'},
 {h:'Vakken',t:'Nieuw vak',sel:'#vkNew',v:'vk',x:'Maak een nieuw vak aan door een naam in te vullen. Daarna voeg je er lesstof aan toe; daar maakt de instructeur onderwerpen, vragen en opdrachten van.'},
 {h:'Lesstof',t:'Lesstof toevoegen',sel:'#v-ls .grid',v:'ls',x:'Sleep bestanden (TXT, PDF, Word) in het vak of spreek de stof in. Kies bovenaan aan welk vak de lesstof wordt toegevoegd. Koppen in je tekst worden onderwerpen, regels als “Begrip: uitleg” worden vraagkaarten.'},
 {h:'Leergesprek',t:'Leergesprek',sel:'#v-ig .igchat',v:'ig',x:'In het leergesprek stemt de instructeur af hoe je wilt werken: ervaring, doel, uitlegvorm, planning en feedbackstijl. Je kunt typen, dicteren of inspreken. Doe dit bij de start; de antwoorden sturen de uitleg en opdrachten.'},
 {h:'Producten',t:'Producten',sel:'#prBody .pr-kop',v:'prod',x:'Alles wat je maakt en leert komt in een map: portfolio met bewijsstukken, reflecties, toetsen, lesstof, oefenkaarten, planning, gesprekken en een volledige back-up. Kies één keer een map; daarna houdt de app hem automatisch bij.'},
 {h:'Voortgang',t:'Opleiding Verbindingsdienst',sel:'#oplVG',v:'vg',x:'Bovenaan Voortgang zie je hoe lang de opleiding duurt, in welke week je zit en wanneer de toetsen zijn. Elk vak sluit af met een toetsweek: eerst een formatieve toets om te oefenen, aansluitend de summatieve toets die meetelt. De toetsmatrijs per toets volgt later.'},
 {h:'Voortgang',t:'Startpositie en stijlen',sel:'#llRoutes',v:'vg',x:'Hier bepaal je waar je start: als kunstenaar, ontwerper of ambachtsman. Doe de MBTI-test (48 stellingparen, ca. 8 minuten) of voer je eigen MBTI-uitslag in. Is een voorkeur onduidelijk, dan kies je zelf de beschrijving die het best past. Daarna kiest de app per opdracht de aanpak die bij jouw resultaten past.'},
 {h:'Leren',t:'Een opdracht',sel:'#llRun',v:'ll',x:'Een opdracht gaat in vier stappen: een korte peiling, de gekozen aanpak met uitleg, een analoge opdracht met pen en papier of een collega, en een korte nabespreking naar het voorbeeld van de after action review. Ken je een onderwerp al, kies dan “Ik beheers dit al” en laat het zien met twee toetsvragen.'},
 {h:'Leren',t:'Oefenen en herhalen',sel:'#boxes',v:'oef',x:'Herhalen wordt gepland met FSRS: elke kaart komt terug op het moment dat je hem anders zou vergeten. De automatische score is leidend; kies je hoger, dan vraagt de app om een korte bevestiging.'},
 {h:'Leren',t:'NATO-spelalfabet',sel:'#spBody',v:'spel',x:'Oefen het spelalfabet in drie vormen: naslag met uitspraak, flitsen en spellen. Kies bovenaan tussen Engels (NAVO) en een Nederlandstalig net; die verschillen in cijferuitspraak en aankondiging (I spell / ik spel).'},
 {h:'Leren',t:'Radioverkeer',sel:'#rdList',v:'radio',x:'Oefen radioprocedure in scenario’s met een netleider: radio check, opdracht bevestigen, SAY AGAIN, positie en tijd doorgeven. Na elke uitzending zie je per onderdeel wat goed ging.'},
 {h:'Werkplaats',t:'Werkplaats',sel:'#wpDesk',v:'wp',x:'De werkplaats is een bureaublad met vensters om te lezen, schrijven, luisteren, video te kijken en meerkeuzevragen te maken. Versleep vensters aan de titelbalk, trek aan een rand om te vergroten, en kies bovenaan een indeling.'},
 {h:'Werkplaats',t:'Openstaande acties',sel:'#wpMode',v:'wp',x:'Met Overzicht zie je wat er nog moet gebeuren: herhalen, opdrachten, deadlines en een herinnering om een back-up te maken.'},
 {h:'Planning',t:'Agenda',sel:'#agMain',v:'ag',x:'Je agenda met week-, 4-weken- en maandweergave. Klik op een leeg vak om een afspraak te maken, sleep afspraken naar een andere dag of tijd, en plak post-its op een dag of op het prikbord. De agenda toont je leermomenten, toetsen en deadlines. Met Week inplannen zet de instructeur sessies klaar rond je voorkeurstijd en examendatum.'},
 {h:'Planning',t:'Doelen',sel:'#v-dl .grid',v:'dl',x:'Hier stel je leerdoelen op; de instructeur toetst ze op SMART (specifiek, meetbaar, tijdgebonden).'},
 {h:'Instellingen',t:'Instellingen',sel:'#v-inst .grid',v:'inst',x:'Hier stel je je naam, de naam van je instructeur, lettergrootte, spraak naar tekst en feedbackstijl in. Spraak-naar-tekst gebeurt bij voorkeur op je eigen apparaat; via een server alleen na toestemming.'},
 {h:'Instellingen',t:'Back-up en profielen',sel:'#bkBtn',v:'inst',x:'Alles staat alleen in deze browser. Maak daarom regelmatig een back-up; daarmee stap je ook over naar een andere computer. Hier maak je ook profielen voor meerdere lerenden en stel je optioneel de AI-assistent in.'},
 {h:'Voortgang',t:'Verzegeld portfolio',sel:'#v-pf .card',v:'pf',x:'Het portfolio vult zich automatisch met opdrachten, mijlpalen en reflecties; eigen bewijs voeg je toe als PDF. Alles is verzegeld met een hashketen: niets kan worden gewijzigd, alleen spelfouten via een voorstel dat je zelf kiest.'},
 {h:'Voortgang',t:'Reflecteren met feedback',sel:'#rfForm',v:'refl',x:'Beantwoord drie korte vragen en vraag daarna feedback: van de AI-assistent als die is ingesteld, anders van de ingebouwde coach. Jij beslist wat je overneemt; in het portfolio komt jouw eigen tekst.'},
 {h:'Instructeur',t:'Instructeursoverzicht',sel:'#nav [data-g="ins"]',v:'vk',x:'De instructeur ziet per lerende de voortgang en controleert portfolio’s en back-ups. Met Vastleggen wordt de vingerafdruk van een portfolio bewaard, zodat latere wijzigingen opvallen. Het overzicht kan met een pincode worden afgeschermd.'},
 {h:'Afsluiting',t:'Klaar',x:'Dat was de rondleiding. Begin bij Vandaag: daar staat steeds je volgende stap, of doe eerst het Leergesprek. De rondleiding start je altijd opnieuw met de knop Rondleiding rechtsboven.'}
];
const TOUR_KEY='aid-tour';let TI=-1;
function tourEl(st){if(!st.sel)return null;const el=document.querySelector(st.sel);if(!el)return null;const r=el.getBoundingClientRect();return r.width>0&&r.height>0?el:null}
function tourShow(i){TI=Math.max(0,Math.min(TOUR.length-1,i));const st=TOUR[TI];if(st.v&&groupOf(st.v)){const cur=document.querySelector('.view.show');if(!cur||cur.id!=='v-'+st.v)go(st.v)}
  let spot=$('#tourSpot'),card=$('#tourCard');if(!spot){spot=document.createElement('div');spot.id='tourSpot';document.body.append(spot)}
  if(!card){card=document.createElement('div');card.id='tourCard';card.setAttribute('role','dialog');card.setAttribute('aria-modal','false');card.setAttribute('aria-labelledby','tourT');document.body.append(card)}
  const chs=[...new Set(TOUR.map(x=>x.h))];
  card.innerHTML=`<div class="th"><span class="tc">${esc(st.h)} · ${TI+1} / ${TOUR.length}</span><span class="sp"></span><button class="wbtn" data-tour="close" aria-label="Rondleiding afsluiten" title="Afsluiten (Esc)">✕</button></div>
    <b id="tourT" style="font-size:calc(16px*var(--fs))">${esc(st.t)}</b><p>${esc(st.x)}</p>
    <div class="bar"><i style="width:${(TI+1)/TOUR.length*100}%"></i></div>
    <div class="tf"><select class="in" id="tourCh" aria-label="Spring naar onderdeel">${chs.map(c=>`<option ${c===st.h?'selected':''}>${esc(c)}</option>`).join('')}</select><span class="sp"></span>
    <button class="act" data-tour="prev" ${TI===0?'disabled':''}>Vorige</button>${TI<TOUR.length-1?'<button class="btn sm" data-tour="next">Volgende</button>':'<button class="btn sm" data-tour="close">Afronden</button>'}</div>`;
  $('#tourCh').onchange=e=>tourShow(TOUR.findIndex(x=>x.h===e.target.value));
  requestAnimationFrame(()=>tourPlace());const nb=card.querySelector('[data-tour="next"],[data-tour="close"]:last-child');nb&&nb.focus({preventScroll:true});
  try{localStorage.setItem(TOUR_KEY,JSON.stringify({step:TI,done:false}))}catch(e){}}
function tourPlace(){if(TI<0)return;const st=TOUR[TI],spot=$('#tourSpot'),card=$('#tourCard');if(!spot||!card)return;let el=tourEl(st);
  if(el){el.scrollIntoView({block:'nearest',inline:'nearest'});const r=el.getBoundingClientRect(),pad=6,vh=innerHeight,vw=innerWidth;
    const top=Math.max(4,r.top-pad),left=Math.max(4,r.left-pad),w=Math.min(vw-8,r.width+pad*2),h=Math.min(vh-8,r.bottom+pad-top);
    Object.assign(spot.style,{display:'block',top:top+'px',left:left+'px',width:w+'px',height:h+'px'});
    const cw=card.offsetWidth,ch=card.offsetHeight;let x,y;
    if(left+w+16+cw<vw){x=left+w+16;y=Math.min(Math.max(8,top),vh-ch-8)}else if(left-16-cw>0){x=left-16-cw;y=Math.min(Math.max(8,top),vh-ch-8)}
    else if(top+h+12+ch<vh){y=top+h+12;x=Math.min(Math.max(8,left),vw-cw-8)}else if(top-12-ch>0){y=top-12-ch;x=Math.min(Math.max(8,left),vw-cw-8)}else{x=vw-cw-16;y=vh-ch-16}
    Object.assign(card.style,{left:x+'px',top:y+'px',transform:'none'})}
  else{Object.assign(spot.style,{display:'block',top:'50%',left:'50%',width:'0px',height:'0px'});Object.assign(card.style,{left:'50%',top:'50%',transform:'translate(-50%,-50%)'})}}
function tourClose(){TI=-1;['#tourSpot','#tourCard'].forEach(sl=>{const e=$(sl);e&&e.remove()});try{localStorage.setItem(TOUR_KEY,JSON.stringify({done:true}))}catch(e){}}
function tourStart(i){if(window.ISZAK)return;tourShow(i||0)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-tour]');if(!b)return;const a=b.dataset.tour;if(a==='next')tourShow(TI+1);else if(a==='prev')tourShow(TI-1);else tourClose()});
addEventListener('keydown',e=>{if(TI<0)return;if(e.target.closest&&e.target.closest('input,textarea,select')&&e.key!=='Escape')return;
  if(e.key==='Escape'){e.preventDefault();tourClose()}else if(e.key==='ArrowRight'){e.preventDefault();tourShow(TI+1)}else if(e.key==='ArrowLeft'){e.preventDefault();tourShow(TI-1)}});
addEventListener('resize',()=>{if(TI>=0)tourPlace()});addEventListener('scroll',()=>{if(TI>=0)tourPlace()},true);
$('#tourBtn').onclick=()=>tourStart(0);

/* ---------- vakkenoverzicht ---------- */
function setVak(id){if(!S.vakken.some(v=>v.id===id))return;const ander=S.vak!==id;S.vak=id;S.profile.vak=vakNaam(id);S.desk.topic='';LP=null;TOUT=null;save();
  // oefenkaart van het vorige vak niet laten staan
  if(ander&&cur&&vakOfCard(cur)!==id)nextCard();refreshAll()}
function vakStats(id){const cs=S.cards.filter(c=>vakOfCard(c)===id),topics=[...new Set(cs.map(c=>c.topic))],tset=new Set(topics);
  const kern=topics.length?topics.reduce((a,t)=>a+KERN.filter(k=>((S.bloom[t]||{})[k]||0)>=.6).length,0)/(topics.length*KERN.length):0;
  const ts=S.beh.filter(e=>tset.has(e.topic)).map(e=>e.t);return{topics:topics.length,beheerst:cs.filter(c=>c.box>=4).length,due:cs.filter(c=>c.due<=now()).length,kern,last:ts.length?Math.max(...ts):0,bronnen:S.sources.filter(x=>x.vak===id).length}}
// schermen die bij één vak horen (bijv. spelalfabet bij MC, trainers bij CCNA 1); andere modules vullen dit aan
const VAK_EXTRA={mc:[['spel','Spelalfabet'],['radio','Radioverkeer']]};
function renderVakken(){const el=$('#vkList');if(!el)return;
  const acts=v=>[['ll','Leerlijn'],['nk','Les met Nikita'],['oef','Oefenen'],['wp','Werkplaats'],['refl','Reflecteren'],['ls','Lesstof toevoegen']].concat(VAK_EXTRA[v.id]||[]);
  el.innerHTML=S.vakken.map(v=>{const x=vakStats(v.id),on=v.id===S.vak;return`<div class="vk ${on?'on':''}"><h3><span>${esc(v.naam)}</span>${on?'<span class="pill ok">actief</span>':''}</h3>
    <div class="vkst"><div><b>${x.topics}</b>onderwerpen</div><div><b>${x.beheerst}</b>beheerst</div><div><b>${x.due}</b>te herhalen</div><div><b>${(b=>b.tot<0?'–':b.tot+1+' · '+BL[b.tot].n)(bloomVak(v.id))}</b>Bloom beheerst tot</div></div>
    <div class="muted" style="font-size:calc(12px*var(--fs))">${x.bronnen} ${x.bronnen===1?'bron':'bronnen'} · ${x.last?'laatst geoefend '+fmtDT(x.last):'nog niet geoefend'}</div>
    <div class="vkact">${acts(v).map(([k,l])=>`<button class="${k==='ll'?'btn sm':'act'}" data-vk="${v.id}:${k}">${l}${k==='oef'&&x.due?` (${x.due})`:''}</button>`).join('')}</div>
    <div class="row" style="justify-content:flex-end"><button class="act" data-vkren="${v.id}" style="font-size:calc(11px*var(--fs))">Naam wijzigen</button>${S.vakken.length>1?`<button class="act" data-vkweg="${v.id}" style="font-size:calc(11px*var(--fs))">Vak verwijderen</button>`:''}</div></div>`}).join('')+
    `<div class="vk" style="border-style:dashed"><h3>Nieuw vak</h3><p class="muted" style="font-size:calc(12px*var(--fs));line-height:1.5">Een vak bundelt eigen lesstof met een eigen leerlijn, oefeningen en voortgang.</p><div class="row"><input class="in" id="vkNew" placeholder="Naam van het vak" aria-label="Naam nieuw vak" style="flex:1;min-width:160px"><button class="btn sm" id="vkAdd">Toevoegen</button></div>${window.ccna&&!ccna.ccIs()?`<p class="muted" style="font-size:calc(12px*var(--fs));margin-top:10px">Of zet de kant-en-klare lesmodule terug: <button class="act" data-ccplaats>CCNA 1 toevoegen</button></p>`:''}${S.vakWeg?`<p class="muted" style="font-size:calc(12px*var(--fs));margin-top:10px">Laatst verwijderd: ${esc(S.vakWeg.vak.naam)} (${fmtD(S.vakWeg.op)}). <button class="act" data-vkterug>Terugzetten</button></p>`:''}</div>`;
  $('#vkAdd').onclick=()=>{const n=$('#vkNew').value.trim();if(!n)return;const id='v'+now().toString(36);S.vakken.push({id,naam:n});setVak(id);go('ls')};
  const ls=$('#lsVak');if(ls){ls.innerHTML=S.vakken.map(v=>`<option value="${v.id}" ${v.id===S.vak?'selected':''}>${esc(v.naam)}</option>`).join('')}}
document.addEventListener('click',e=>{let b;if(b=e.target.closest('[data-vk]')){const[id,v]=b.dataset.vk.split(':');setVak(id);if(v==='nk')return startLesson();go(v);return}
  if(b=e.target.closest('[data-vkweg]'))return vakWegVraag(b.dataset.vkweg);
  if(e.target.closest('[data-vkterug]'))return vakTerug();
  if(e.target.closest('[data-ccplaats]'))return window.ccna&&ccna.plaats();
  if(b=e.target.closest('[data-vkren]')){const v=S.vakken.find(x=>x.id===b.dataset.vkren);modal('Naam van het vak',`<input class="in" id="vkRn" value="${esc(v.naam)}" aria-label="Naam van het vak" style="width:100%"><div class="row" style="margin-top:8px"><button class="btn sm" id="vkRnOk">Opslaan</button></div>`);$('#vkRnOk').onclick=()=>{const n=$('#vkRn').value.trim();if(n){v.naam=n;if(v.id===S.vak)S.profile.vak=n;save();refreshAll()}$('#modal').classList.remove('show')}}});

/* ---------- vak verwijderen en terugzetten ----------
   Haalt het vak met zijn kaarten, lesstof en toetsen weg. Uitslagen gaan via mxVervang naar het archief.
   Het laatst verwijderde vak blijft bewaard en is met één klik terug te zetten. */
const vakToetsen=id=>S.opl.matrijs?S.opl.matrijs.toetsen.filter(t=>(oplVak(t.vak)||{}).id===id):[];
function vakWegVraag(id){const v=S.vakken.find(x=>x.id===id);if(!v||S.vakken.length<2)return;
  const k=S.cards.filter(c=>c.vak===id).length,b=S.sources.filter(x=>x.vak===id).length,t=vakToetsen(id).length;
  modal('Vak verwijderen',`<p style="line-height:1.55">Je verwijdert <b>${esc(v.naam)}</b>: ${k} ${k===1?'kaart':'kaarten'}, ${b} ${b===1?'bron':'bronnen'}${t?` en ${t} ${t===1?'toets':'toetsen'} uit de toetsmatrijs`:''}. Uitslagen gaan naar het archief.</p><p class="muted" style="font-size:calc(12.5px*var(--fs));margin-top:6px">Je kunt het vak daarna terugzetten via Vakken.</p><div class="row" style="margin-top:12px"><button class="btn sm" id="vkWegOk">Verwijderen</button><button class="act" id="vkWegNee">Annuleren</button></div>`);
  $('#vkWegNee').onclick=closeModal;$('#vkWegOk').onclick=()=>{closeModal();vakWeg(id)}}
function vakWeg(id){const i=S.vakken.findIndex(x=>x.id===id);if(i<0||S.vakken.length<2)return;const v=S.vakken[i];
  const bewaar={vak:v,plek:i,op:ymd(new Date()),cards:S.cards.filter(c=>c.vak===id),sources:S.sources.filter(x=>x.vak===id),weken:S.opl.weken[id],ccna:id==='ccna1'?S.ccna:undefined,matrijs:S.opl.matrijs?mxKloon(S.opl.matrijs):null,mxT:null};
  const t=vakToetsen(id);
  if(t.length){mxVervang({...S.opl.matrijs,toetsen:S.opl.matrijs.toetsen.filter(x=>!t.includes(x))},v.naam+' verwijderd');bewaar.mxT=S.opl.mxVorige&&S.opl.mxVorige.t}
  S.vakken.splice(i,1);S.cards=S.cards.filter(c=>c.vak!==id);S.sources=S.sources.filter(x=>x.vak!==id);delete S.opl.weken[id];
  if(id==='ccna1')S.ccna={geplaatst:S.ccna&&S.ccna.geplaatst||ymd(new Date()),af:{},sub:{goed:0,totaal:0,per:{}},cli:{klaar:{}}};
  S.vakWeg=bewaar;if(S.vak===id)setVak(S.vakken[0].id);save();refreshAll();go('vk');agToast(v.naam+' is verwijderd. Terugzetten kan via Vakken.')}
function vakTerug(){const w=S.vakWeg;if(!w)return;if(S.vakken.some(x=>x.id===w.vak.id)){S.vakWeg=null;return refreshAll()}
  S.vakken.splice(Math.min(w.plek,S.vakken.length),0,w.vak);S.cards.push(...w.cards);S.sources.push(...w.sources.filter(x=>!S.sources.some(y=>y.id===x.id)));if(w.weken)S.opl.weken[w.vak.id]=w.weken;if(w.ccna)S.ccna=w.ccna;
  S.vakWeg=null;
  if(w.matrijs){if(w.mxT&&S.opl.mxVorige&&S.opl.mxVorige.t===w.mxT)mxTerug();else{const terug=vakToetsenUit(w);if(terug.length&&S.opl.matrijs)mxVervang({...S.opl.matrijs,toetsen:[...S.opl.matrijs.toetsen,...terug]},w.vak.naam+' teruggezet')}}
  setVak(w.vak.id);save();refreshAll();agToast(w.vak.naam+' is teruggezet.')}
const vakToetsenUit=w=>w.matrijs.toetsen.filter(t=>t.vak===w.vak.id||t.vak===w.vak.naam);

/* ---------- NATO-spelalfabet ---------- */
const NATO=[['A','Alfa','AL-fah','Alfa'],['B','Bravo','BRAH-voh','Bravo'],['C','Charlie','CHAR-lee','Tsjarlie'],['D','Delta','DELL-tah','Delta'],['E','Echo','ECK-oh','Ekko'],['F','Foxtrot','FOKS-trot','Fokstrot'],['G','Golf','GOLF','Golf'],['H','Hotel','hoh-TELL','Ho-tel'],['I','India','IN-dee-ah','India'],['J','Juliett','JEW-lee-ett','Dzjoe-li-et'],['K','Kilo','KEY-loh','Kie-lo'],['L','Lima','LEE-mah','Lie-ma'],['M','Mike','MIKE','Majk'],['N','November','no-VEM-ber','No-vember'],['O','Oscar','OSS-cah','Oskar'],['P','Papa','pah-PAH','Pa-pa'],['Q','Quebec','keh-BECK','Ke-bek'],['R','Romeo','ROW-me-oh','Ro-mee-o'],['S','Sierra','see-AIR-rah','Sie-erra'],['T','Tango','TANG-go','Tango'],['U','Uniform','YOU-nee-form','Joe-nie-form'],['V','Victor','VIK-tah','Viktor'],['W','Whiskey','WISS-key','Wis-kie'],['X','X-ray','ECKS-ray','Eks-ree'],['Y','Yankee','YANG-key','Jen-kie'],['Z','Zulu','ZOO-loo','Zoe-loe']];
const NUM_EN=['ZE-RO','WUN','TOO','TREE','FOW-ER','FIFE','SIX','SEV-EN','AIT','NIN-ER'],NUM_EN_W=['zero','wun','too','tree','fower','fife','six','seven','ait','niner'];
const NUM_NL=['nul','één','twee','drie','vier','vijf','zes','zeuven','acht','negen'],NUM_NL_W=['nul','één','twee','drie','vier','vijf','zes','zeuven','acht','negen'];
const SP_WORDS=['BD59','KAZERNE','RADIO','H21','GRID','NETLEIDER','ZULU','CP3','MEDEVAC','QRV','WILCO','RV7','FX20','JULIETT'];
let SP={lang:'en',mode:'tab',q:null,stat:{}};
const natoOf=ch=>NATO.find(x=>x[0]===ch);
function spellOf(w,lang){const parts=[];let mode=null;for(const ch of w){const isD=/\d/.test(ch);if(isD&&mode!=='d'){parts.push(lang==='nl'?'cijfers':'figures');mode='d'}else if(!isD&&mode!=='l'){parts.push(lang==='nl'?'ik spel':'I spell');mode='l'}parts.push(isD?(lang==='nl'?NUM_NL_W:NUM_EN_W)[+ch]:natoOf(ch)[1])}return parts.join(' ')}
const spNorm=t=>t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/alpha/g,'alfa').replace(/juliet\b/g,'juliett').replace(/x ray|xray/g,'x-ray').replace(/whisky/g,'whiskey').replace(/[^a-z0-9\s-]/g,' ').replace(/\s+/g,' ').trim();
function spWeak(){const e=Object.entries(SP.stat).filter(([,v])=>v.f>0).sort((a,b)=>b[1].f/b[1].n-a[1].f/a[1].n);return e.slice(0,5).map(x=>x[0])}
function spNext(){const weak=spWeak(),pool=Math.random()<.4&&weak.length?weak:NATO.map(x=>x[0]);const L=pool[Math.floor(Math.random()*pool.length)];
  if(SP.mode==='flits')SP.q={L,t0:now()};
  if(SP.mode==='spel')SP.q={w:SP_WORDS[Math.floor(Math.random()*SP_WORDS.length)]};renderSpel()}
function spRecord(ch,ok){const s=SP.stat[ch]=SP.stat[ch]||{n:0,f:0};s.n++;if(!ok)s.f++;(S.spel=S.spel||{})[ch]=s;}
function spResult(ok,topic,detail){S.beh.push({topic,v:ok?1:0,t:now(),src:'spel'});agentTick('spel',topic,6);bl(topic,ok?'toepassen':'onthouden',ok?.8:.3);save();$('#spFb').innerHTML=`<div class="rbanner" style="--c:${ok?'var(--ok)':'var(--bad)'};margin-top:10px">${ok?'Correct.':'Niet correct.'} ${detail}</div><div class="row" style="margin-top:8px"><button class="btn sm" data-sp="next">Volgende</button></div>`;const n=$('[data-sp="next"]');n&&n.focus()}
function renderSpel(){const B=$('#spBody');if(!B)return;SP.stat=S.spel||SP.stat;$$('#spLang .act').forEach(x=>x.classList.toggle('sel',x.dataset.sl===SP.lang));$$('#spMode .act').forEach(x=>x.classList.toggle('sel',x.dataset.sm===SP.mode));
  const weak=spWeak();const wk=weak.length?`<p class="muted" style="font-size:calc(12px*var(--fs));margin-top:10px">Vaakst fout: ${weak.map(c=>`${c} (${natoOf(c)?natoOf(c)[1]:c})`).join(', ')}. Deze komen vaker terug.</p>`:'';
  if(SP.mode==='tab'){B.innerHTML=`<div class="grid spgrid" style="grid-template-columns:2fr 1fr"><div style="overflow-x:auto"><table class="sptab"><tr><th></th><th>Codewoord</th><th>Uitspraak (Engels)</th><th>Uitspraak voor Nederlanders</th></tr>${NATO.map(x=>`<tr><td>${x[0]}</td><td>${x[1]}</td><td>${x[2]}</td><td>${x[3]}</td></tr>`).join('')}</table></div>
    <div style="overflow-x:auto"><table class="sptab"><tr><th></th><th>Engels</th><th>Nederlands</th></tr>${NUM_EN.map((e,i)=>`<tr><td>${i}</td><td>${e}</td><td>${NUM_NL[i]}</td></tr>`).join('')}</table>
    <p class="muted" style="font-size:calc(12px*var(--fs));line-height:1.55;margin-top:10px">Aankondigen: <b>I spell</b> / <b>ik spel</b> voor letters, <b>figures</b> / <b>cijfers</b> voor getallen. Cijfers altijd één voor één.</p></div></div>`;return}
  if(!SP.q)return spNext();
  if(SP.mode==='flits'){B.innerHTML=`<p class="muted">Typ het codewoord bij deze letter.</p><div class="spbig">${SP.q.L}</div><div class="box"><textarea id="spIn" rows="1" aria-label="Codewoord" placeholder="bijv. Alfa"></textarea></div><div class="row" style="margin-top:8px"><button class="btn sm" data-sp="chk">Controleer</button><button class="act" data-sp="next">Overslaan</button></div><div id="spFb"></div>${wk}`}
  if(SP.mode==='spel'){B.innerHTML=`<p class="muted">Spel dit over de radio, ${SP.lang==='nl'?'op een Nederlandstalig net':'in het Engels'}. Kondig letters en cijfers aan.</p><div class="spbig">${SP.q.w}</div><div class="box"><textarea id="spIn" rows="1" aria-label="Spelling" placeholder="${SP.lang==='nl'?'ik spel … / cijfers …':'I spell … / figures …'}"></textarea><button class="icobtn" id="spMic" title="Inspreken"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5"/></svg></button></div><div class="row" style="margin-top:8px"><button class="btn sm" data-sp="chk">Controleer</button><button class="act" data-sp="next">Ander woord</button></div><div id="spFb"></div>${wk}`;
    let rec=null;$('#spMic').onclick=()=>{if(rec){rec.stop();rec=null;$('#spMic').classList.remove('live');return}rec=listen(t=>{$('#spIn').value=t},()=>{rec=null;const m=$('#spMic');m&&m.classList.remove('live')},SP.lang==='nl'?'nl-NL':'en-GB');if(rec)$('#spMic').classList.add('live')}}
  const i=$('#spIn');if(i){i.focus();i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();spCheck()}}}}
function spCheck(){const v=($('#spIn')||{}).value||'';if(!SP.q)return;
  if(SP.mode==='flits'){const want=natoOf(SP.q.L)[1],ok=spNorm(v)===spNorm(want),sec=((now()-SP.q.t0)/1000).toFixed(1);spRecord(SP.q.L,ok);spResult(ok,SP.q.L<='M'?'Alfabet A tot M':'Alfabet N tot Z',`${SP.q.L} = <b>${want}</b> (${natoOf(SP.q.L)[2]}) · ${sec} s.${ok&&sec>3?' Streef naar minder dan 2 seconden.':''}`);SP.q=null;return}
  if(SP.mode==='spel'){const want=spellOf(SP.q.w,SP.lang),W=SP.lang==='nl'?NUM_NL_W:NUM_EN_W,canon=t=>spNorm(t).replace(/\d/g,d=>' '+spNorm(W[+d])+' ').replace(/\bde-?rie\b/g,'drie').replace(/\bzeuven\b/g,'zeven').replace(/\bneegen\b/g,'negen').replace(/\s+/g,' ').trim(),a=canon(v),w=canon(want);
    const annW=SP.lang==='nl'?['ik','spel','cijfers']:['i','spell','figures'],toks=w.split(' '),got=a.split(' ');const miss=[...new Set(toks.filter(t=>!annW.includes(t)&&!got.includes(t)))];const ann=SP.lang==='nl'?/ik spel|cijfers/:/i spell|figures/;
    const letters=[...SP.q.w].filter(c=>/[A-Z]/.test(c));letters.forEach(c=>spRecord(c,got.includes(spNorm(natoOf(c)[1]))));
    const ok=!miss.length&&ann.test(a);spResult(ok,/\d/.test(SP.q.w)?'Cijfers uitspreken':'NATO-spelalfabet',`${ok?'':'Ontbreekt of afwijkend: <b>'+esc(miss.join(', '))+'</b>. '}${ann.test(a)?'':'Let op: kondig aan met '+(SP.lang==='nl'?'“ik spel” / “cijfers”':'“I spell” / “figures”')+'. '}Model: <i>${esc(want)}</i>`);
    SP.q=null}}
document.addEventListener('click',e=>{const t=e.target;let b;
  if(b=t.closest('[data-sl]')){SP.lang=b.dataset.sl;SP.q=null;return renderSpel()}
  if(b=t.closest('[data-sm]')){SP.mode=b.dataset.sm;SP.q=null;return renderSpel()}
  if(b=t.closest('[data-sp]')){const a=b.dataset.sp;if(a==='next'){SP.q=null;return spNext()}if(a==='chk')return spCheck();}});

/* ---------- instructeursoverzicht ---------- */
const INS_KEY='aid-instructeur';
function insReg(){try{return JSON.parse(localStorage.getItem(INS_KEY))||{reg:{}}}catch(e){return{reg:{}}}}
function insSave(r){localStorage.setItem(INS_KEY,JSON.stringify(r))}
let INS_EXT=[],INS_OPEN=false;
function statsOf(st,key){const pfl=st.portfolio||[],v=verifyChain(pfl),cards=st.cards||[],topics=[...new Set(cards.map(c=>c.topic))];
  const kern=topics.length?topics.reduce((a,t)=>a+KERN.filter(k=>((st.bloom||{})[t]||{})[k]>=.6).length,0)/(topics.length*KERN.length):0;
  const ts=[...(st.beh||[]).map(e=>e.t),...pfl.map(e=>e.t)];const last=ts.length?Math.max(...ts):0;
  const rv=Object.values(st.radio||{});const reg=insReg().reg[key];let regOk=null;
  if(reg){const e=pfl[reg.n-1];regOk=!!e&&e.hash===reg.head}
  return{naam:(st.profile&&st.profile.naam)||'naamloos',type:(st.route&&st.route.type)||'–',last,stappen:Object.keys(st.pathDone||{}).length,topics:topics.length,
    beheerst:cards.filter(c=>c.box>=4).length,kern,radio:rv.length?rv.reduce((a,b)=>a+b,0)/rv.length:null,pf:pfl.length,keten:v,reg,regOk,backup:st.lastBackup||0}}
function insRow(x,key,ext){const k=x.keten.ok?(x.regOk===false?'<span class="pill bad">gewijzigd sinds vastlegging</span>':'<span class="pill ok">intact</span>'):`<span class="pill bad">verbroken bij item ${x.keten.bad.i+1}</span>`;
  return`<tr><td><b>${esc(x.naam)}</b><br><span class="muted">${esc(x.type)}</span></td><td>${x.last?fmtDT(x.last):'–'}</td><td>${x.stappen} / ${x.topics}</td><td>${x.beheerst}</td><td>${Math.round(x.kern*100)}%</td><td>${x.radio===null?'–':Math.round(x.radio*100)+'%'}</td><td>${x.pf}</td><td>${k}<br><span class="muted" title="${esc(x.keten.head)}">${esc(x.keten.head.slice(0,12))}</span>${x.reg?`<br><span class="muted">vastgelegd ${fmtDT(x.reg.t)}</span>`:''}</td><td>${ext?'':x.backup?fmtDT(x.backup):'<span style="color:var(--warn)">geen</span>'}</td><td><button class="act" data-insreg="${esc(key)}">Vastleggen</button></td></tr>`}
const INS_HEAD='<tr><th>Lerende</th><th>Laatst actief</th><th>Leerlijn</th><th>Beheerst</th><th>Kernwaarden</th><th>Radio</th><th>Portfolio</th><th>Hashketen</th><th>Back-up</th><th></th></tr>';
function localStates(){return PROF.list.map(pr=>{let st=null;if(pr.id===PROF.active)st=S;else try{st=JSON.parse(localStorage.getItem(lsKey(pr.id)))}catch(e){}return st?{key:'local:'+pr.id,st}:null}).filter(Boolean)}
function renderIns(){const el=$('#insLocal');if(!el)return;
  el.innerHTML=`<table class="itab">${INS_HEAD}${localStates().map(({key,st})=>insRow(statsOf(st,key),key,false)).join('')}</table>`;
  if(INS_EXT.length)$('#insExt').innerHTML=`<table class="itab">${INS_HEAD}${INS_EXT.map(({key,st,file})=>insRow({...statsOf(st,key),naam:(st.profile&&st.profile.naam)||file},key,true)).join('')}</table>`}
function insGate(next){const r=insReg();if(!r.pin||INS_OPEN)return next();
  modal('Instructeur',`<p>Voer de pincode in.</p><input class="in" type="password" id="insPinIn" inputmode="numeric" aria-label="Pincode" style="width:100%"><div class="row" style="margin-top:8px"><button class="btn sm" id="insPinOk">Openen</button></div><p class="muted" id="insPinMsg"></p>`);
  const i=$('#insPinIn');i.focus();const ok=()=>{if(sha256('aid|'+i.value)===r.pin){INS_OPEN=true;$('#modal').classList.remove('show');next()}else $('#insPinMsg').textContent='Onjuiste pincode.'};$('#insPinOk').onclick=ok;i.onkeydown=e=>{if(e.key==='Enter')ok()}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-insreg]');if(!b)return;const key=b.dataset.insreg;
  const it=[...localStates(),...INS_EXT].find(x=>x.key===key);if(!it)return;const v=verifyChain(it.st.portfolio||[]);if(!v.ok)return;
  const r=insReg();r.reg[key]={t:now(),head:v.head,n:v.n};insSave(r);renderIns()});
$('#insPin').onclick=()=>{modal('Pincode instructeur',`<p style="line-height:1.6">Met een pincode kan alleen de instructeur dit overzicht openen. Laat leeg om de pincode te verwijderen.</p><input class="in" type="password" id="insNewPin" inputmode="numeric" aria-label="Nieuwe pincode" style="width:100%"><div class="row" style="margin-top:8px"><button class="btn sm" id="insPinSave">Opslaan</button></div>`);
  $('#insPinSave').onclick=()=>{const v=$('#insNewPin').value.trim(),r=insReg();if(v)r.pin=sha256('aid|'+v);else delete r.pin;insSave(r);$('#modal').classList.remove('show')}};
$('#insImp').onclick=()=>{const f=document.createElement('input');f.type='file';f.multiple=true;f.accept='.json,application/json';
  f.onchange=async()=>{for(const file of f.files){try{const d=await readBackup(file),key='ext:'+((d.state.profile&&d.state.profile.naam)||file.name);INS_EXT=INS_EXT.filter(x=>x.key!==key);INS_EXT.push({key,st:d.state,file:file.name})}catch(e){}}renderIns()};f.click()};
$('#insCsv').onclick=()=>{const rows=[['lerende','type','laatst actief','stappen','onderwerpen','beheerst','kernwaarden %','radio %','portfolio','keten','vingerafdruk']];
  [...localStates(),...INS_EXT].forEach(({key,st})=>{const x=statsOf(st,key);rows.push([x.naam,x.type,x.last?new Date(x.last).toISOString():'',x.stappen,x.topics,x.beheerst,Math.round(x.kern*100),x.radio===null?'':Math.round(x.radio*100),x.pf,x.keten.ok?(x.regOk===false?'gewijzigd':'intact'):'verbroken',x.keten.head])});
  const csv=rows.map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(';')).join('\n'),a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+csv],{type:'text/csv'}));a.download=`aid-overzicht-${ymd(new Date())}.csv`;document.body.append(a);a.click();a.remove()};

/* ---------- radioverkeer: scenario's met de netleider ---------- */
const NL_CS='Hotel Two Zero',ME_CS='Hotel Two One';
const RCHK={
  order:{l:'volgorde roepnamen',f:t=>{const a=t.indexOf('hotel two zero'),b=t.indexOf('this is'),c=t.indexOf('hotel two one');return a>=0&&b>a&&c>b}},
  over:{l:'afsluiten met OVER',f:t=>/\bover$/.test(t)&&!/over and out/.test(t)},
  out:{l:'afsluiten met OUT',f:t=>/\bout$/.test(t)&&!/over and out/.test(t)},
  check:{l:'RADIO CHECK',f:t=>/radio check/.test(t)},
  roger:{l:'ROGER',f:t=>/\broger\b/.test(t)},
  wilco:{l:'WILCO zonder roger',f:t=>/\bwilco\b/.test(t)&&!/roger\W+wilco/.test(t)},
  sigs:{l:'signaal en verstaanbaarheid',f:t=>/(loud|good|weak|fair)\b.*\b(clear|readable)|unreadable|distorted|loud and clear/.test(t)},
  sayagain:{l:'SAY AGAIN (geen repeat)',f:t=>/say again/.test(t)&&!/\brepeat\b/.test(t)},
  after:{l:'deel aangeven (all after …)',f:t=>/all after|all before|word after/.test(t)},
  grid:{l:'cijfers: fife niner',f:t=>/fife\W+niner|five\W+nine/.test(t)},
  bd:{l:'fonetisch: bravo delta',f:t=>/bravo\W+delta/.test(t)},
  zulu:{l:'tijd: one four three zero zulu',f:t=>/one\W+four\W+three\W+zero\W+zulu/.test(t)},
  kort:{l:'kort (max. 20 woorden)',f:t=>t.split(/\s+/).length<=20}
};
const RSC=[
 {id:'rc',t:'Radio check uitvoeren',topic:'Radio check',brief:'Doe een radio check bij de netleider. Jij begint.',
  turns:[{me:['order','check','over','kort'],ans:'Hotel Two One, this is Hotel Two Zero, loud and clear, over.'},
         {me:['order','roger','out'],ans:null}],
  model:['Hotel Two Zero, this is Hotel Two One, radio check, over.','Hotel Two Zero, this is Hotel Two One, roger, out.']},
 {id:'rca',t:'Radio check beantwoorden',topic:'Radio check',brief:'De netleider roept je op voor een radio check. Je ontvangt hem goed.',
  open:'Hotel Two One, this is Hotel Two Zero, radio check, over.',
  turns:[{me:['order','sigs','over','kort'],ans:'Hotel Two One, this is Hotel Two Zero, roger, out.'}],
  model:['Hotel Two Zero, this is Hotel Two One, loud and clear, over.']},
 {id:'wil',t:'Opdracht bevestigen',topic:'WILCO',brief:'Je krijgt een opdracht die je gaat uitvoeren. Bevestig volgens procedure.',
  open:'Hotel Two One, this is Hotel Two Zero, move to checkpoint three, over.',
  turns:[{me:['order','wilco','out','kort'],ans:null}],
  model:['Hotel Two Zero, this is Hotel Two One, wilco, out.']},
 {id:'say',t:'Bericht niet verstaan',topic:'SAY AGAIN',brief:'Een deel van het bericht valt weg door storing. Vraag alleen het ontbrekende deel opnieuw.',
  open:'Hotel Two One, this is Hotel Two Zero, report your location … ksshh … over.',noisy:true,
  turns:[{me:['order','sayagain','after','over'],ans:'Hotel Two One, this is Hotel Two Zero, I say again: report your location and status, over.'}],
  model:['Hotel Two Zero, this is Hotel Two One, say again all after location, over.']},
 {id:'grid',t:'Positie doorgeven',topic:'Cijfers uitspreken',brief:'Geef je positie door: grid 59 BD. Let op de uitspraak van cijfers en letters.',
  open:'Hotel Two One, this is Hotel Two Zero, send your grid, over.',
  turns:[{me:['order','grid','bd','over'],ans:'Hotel Two One, this is Hotel Two Zero, roger, out.'}],
  model:['Hotel Two Zero, this is Hotel Two One, grid fife niner bravo delta, over.']},
 {id:'eta',t:'Verwachte aankomst melden',topic:'Zulu-tijd',brief:'De netleider vraagt je verwachte aankomsttijd: 14.30 uur UTC.',
  open:'Hotel Two One, this is Hotel Two Zero, send your E T A, over.',
  turns:[{me:['order','zulu','over'],ans:'Hotel Two One, this is Hotel Two Zero, roger, out.'}],
  model:['Hotel Two Zero, this is Hotel Two One, E T A one four three zero zulu, over.']}
];
const NUMW={0:'zero',1:'one',2:'two',3:'three',4:'four',5:'fife',6:'six',7:'seven',8:'eight',9:'niner'};
function radioNorm(t){return t.toLowerCase().replace(/\d/g,d=>' '+NUMW[d]+' ').replace(/\bfive\b/g,'fife').replace(/\bnine\b/g,'niner').replace(/\bh\s*2\s*0\b/g,'hotel two zero').replace(/[^a-z\s]/g,' ').replace(/\s+/g,' ').trim()}
let RD=null,rdRec=null;
function rdLine(who,text,checks){const el=document.createElement('div');el.className='rdl'+(who===ME_CS?' me':'');el.innerHTML=`<b>${esc(who===ME_CS?ME_CS+' (jij)':who)}</b><span>${esc(text)}</span>${checks?`<div class="rdchk">${checks.map(c=>`<span class="${c.ok?'y':'n'}">${c.ok?'✓':'✗'} ${esc(c.l)}</span>`).join('')}</div>`:''}`;$('#rdLog').append(el);$('#rdLog').scrollTop=1e6}
function renderRadio(){const done=S.radio||{};$('#rdList').innerHTML=RSC.map(x=>`<button class="rdsc ${RD&&RD.sc.id===x.id?'on':''}" data-rsc="${x.id}">${esc(x.t)}<small>${esc(x.topic)}${done[x.id]!==undefined?` · laatste score ${Math.round(done[x.id]*100)}%`:''}</small></button>`).join('')}
function startRadio(id){const sc=RSC.find(x=>x.id===id);RD={sc,turn:0,scores:[],log:[]};$('#rdLog').innerHTML='';$('#rdTitle').textContent=sc.t;const b=$('#rdBrief');b.style.display='';b.innerHTML=`<b>Opdracht:</b> ${esc(sc.brief)} Jij bent <b>${ME_CS}</b>, de netleider is <b>${NL_CS}</b>.`;renderRadio();
  if(sc.open){rdLine(NL_CS,sc.open);RD.log.push(NL_CS+': '+sc.open)}$('#rdInp').focus()}
function radioSend(){if(!RD){return}const raw=$('#rdInp').value.trim();if(!raw)return;$('#rdInp').value='';
  const t=radioNorm(raw),turn=RD.sc.turns[RD.turn],checks=turn.me.map(k=>({l:RCHK[k].l,ok:RCHK[k].f(t)}));
  rdLine(ME_CS,raw,checks);RD.log.push(ME_CS+': '+raw);RD.scores.push(checks.filter(c=>c.ok).length/checks.length);
  const next=()=>{RD.turn++;if(RD.turn>=RD.sc.turns.length)return radioDone()};
  if(turn.ans){setTimeout(()=>{rdLine(NL_CS,turn.ans);RD.log.push(NL_CS+': '+turn.ans);next()},700)}else next()}
function radioDone(){const sc=RD.sc,v=RD.scores.reduce((a,b)=>a+b,0)/RD.scores.length;agentStep('radio',{onderwerp:sc.topic,scenario:sc.t,score:Math.round(v*100)/100,verloop:RD.log.slice()});(S.radio=S.radio||{})[sc.id]=v;
  S.beh.push({topic:sc.topic,v,t:now(),src:'radio',bloom:'toepassen'});bl(sc.topic,'toepassen',v);addMinutes(3);
  pf('opdracht',`Radio-oefening: ${sc.t}`,`Scenario: ${sc.brief}\nScore: ${Math.round(v*100)}%.\n\nVerloop:\n${RD.log.join('\n')}`,{topic:sc.topic,bloom:'toepassen'});
  const el=document.createElement('div');el.className='rbanner';el.style.cssText='--c:'+(v>=.85?'var(--ok)':v>=.5?'var(--warn)':'var(--bad)')+';margin-top:6px';
  el.innerHTML=`<b>Afgerond: ${Math.round(v*100)}%.</b> ${v>=.85?'Procedure correct uitgevoerd.':'Vergelijk met het voorbeeld en probeer het nog eens.'}<br><span class="muted">Voorbeeld: ${sc.model.map(esc).join(' / ')}</span><div class="row" style="margin-top:8px"><button class="btn sm" data-rsc="${sc.id}">Opnieuw</button></div>`;
  $('#rdLog').append(el);$('#rdLog').scrollTop=1e6;RD=null;save();refreshAll();renderRadio()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-rsc]');if(b)startRadio(b.dataset.rsc)});
$('#rdSend').onclick=radioSend;$('#rdInp').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();radioSend()}};
$('#rdMic').onclick=()=>{const btn=$('#rdMic');if(rdRec){rdRec.stop();rdRec=null;btn.classList.remove('live');return}
  rdRec=listen(t=>{$('#rdInp').value=t},()=>{rdRec=null;btn.classList.remove('live')},'en-GB');if(rdRec)btn.classList.add('live')};

/* ---------- agenda ---------- */

function fmtDay(s){const d=parse(s),t=ymd(new Date());if(s===t)return'Vandaag';if(s===ymd(addDays(new Date(),1)))return'Morgen';return DAGEN[d.getDay()]+' '+d.getDate()+' '+MAAND[d.getMonth()]}
function fmtWhen(ts){const d=Math.ceil((ts-now())/DAY);return d<=0?'vandaag nog':d===1?'morgen':`over ${d} dagen`}
function planWeek(){
  const weak=S.cards.slice().sort((a,b)=>a.box-b.box);let j=0;
  for(let i=0;i<7;i++){const k=ymd(addDays(new Date(),i));if(S.agenda.some(e=>e.date===k))continue;
    const les=i%2===0;S.agenda.push({id:'e'+now()+i,date:k,time:S.profile.tijd,kind:les?'Les':'Herhalen',title:les?`Les: ${weak[j++%weak.length].topic} (${S.profile.sessie} min)`:`Kaarten herhalen (${Math.min(S.profile.sessie,15)} min)`,done:false})}
  save();refreshAll();
}
$('#planBtn').onclick=()=>{planWeek();go('ag')};

/* ---------- voortgang ---------- */
function renderProgress(){
  renderOpl();if(typeof renderEval==='function')renderEval();if(typeof renderVooruitblik==='function')renderVooruitblik();if(typeof renderCoach==='function')renderCoach();renderBloomVak();

}

/* ---------- opleiding Verbindingsdienst: looptijd, blokken en toetsplan ----------
   De toetsmatrijs staat in S.opl.matrijs en is altijd volledig te bewerken, te verwijderen en te
   vervangen via Voortgang › Toetsmatrijs beheren (zie mxBeheer verderop).
   Zolang er geen matrijs is, toont de app een concept: per vak een blok, afgesloten met een
   formatieve toets die aansluitend wordt gevolgd door de summatieve toets in dezelfde toetsweek. */
const oplVak=v=>S.vakken.find(x=>x.id===v||x.naam.toLowerCase()===String(v||"").trim().toLowerCase());
const OPL_TPW=3,OPL_KL=['var(--accent)','var(--accent2)','var(--ok)','var(--warn)'];
const vakTopics=id=>[...new Set(S.cards.filter(c=>vakOfCard(c)===id).map(c=>c.topic))];
const maandagVan=d=>{const x=new Date(d);x.setHours(0,0,0,0);x.setDate(x.getDate()-((x.getDay()+6)%7));return x};
const fmtD=s=>{const d=parse(s);return d.getDate()+' '+MAAND[d.getMonth()]+' '+d.getFullYear()};
const isYmd=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(parse(s));
if(!S.opl){const eerst=Object.keys(S.log||{}).filter(isYmd).sort()[0]||ymd(new Date());S.opl={start:ymd(maandagVan(parse(eerst))),weken:{},gedaan:{},matrijs:null}}
const oplMatrijs=()=>S.opl.matrijs;
function oplPlan(){
  const o=S.opl,M=oplMatrijs(),start=M&&M.opleiding&&isYmd(M.opleiding.start)?M.opleiding.start:o.start;
  let t=parse(start);const blokken=S.vakken.map((v,i)=>{const tp=vakTopics(v.id),w=Math.max(2,+o.weken[v.id]||Math.max(3,Math.ceil(tp.length/OPL_TPW))+1),b={vak:v.id,naam:v.naam,start:ymd(t),eind:ymd(addDays(t,w*7-3)),weken:w,wk0:Math.round((t-parse(start))/DAY/7)+1,onderwerpen:tp,k:OPL_KL[i%OPL_KL.length]};t=addDays(t,w*7);return b});
  let toetsen;
  if(M&&Array.isArray(M.toetsen)&&M.toetsen.length){
    toetsen=M.toetsen.map((x,i)=>{const v=oplVak(x.vak)||{},rows=Array.isArray(x.matrijs)?x.matrijs:[];return{id:x.id||'m'+i,naam:x.naam||'Toets '+(i+1),vak:v.id||'',soort:/sum/i.test(x.soort)?'summatief':'formatief',stakes:x.stakes||'',week:+x.week>0?+x.week:0,dag:+x.dag>=0&&+x.dag<=6?+x.dag:null,datum:isYmd(x.datum)?x.datum:'',vorm:x.vorm||'',duur:x.duur||'',weging:x.weging??'',cesuur:x.cesuur||'',feedback:x.feedback||'',matrijs:rows.length?rows:null,onderwerpen:rows.length?[...new Set(rows.flatMap(r=>Array.isArray(r.onderwerpen)&&r.onderwerpen.length?r.onderwerpen:[r.onderwerp]).filter(Boolean))]:(v.id?vakTopics(v.id):[]),concept:false}});
    // blokken zonder vaste datum: toetsen zonder datum krijgen de toetsweek van hun vak
    // blokken laten aansluiten op de vastgestelde toetsdata: elk vak loopt tot en met zijn laatste toets
    let bs=parse(start);blokken.forEach(b=>{const d=toetsen.filter(x=>x.vak===b.vak&&x.datum).map(x=>x.datum).sort().at(-1);if(d&&parse(d)>=bs){b.start=ymd(bs);b.eind=d;b.weken=Math.max(1,Math.ceil(((parse(d)-bs)/DAY+1)/7));b.wk0=Math.round((maandagVan(bs)-parse(start))/DAY/7)+1;bs=maandagVan(addDays(parse(d),7))}else{const w=b.weken;b.start=ymd(bs);b.eind=ymd(addDays(bs,w*7-3));b.wk0=Math.round((bs-parse(start))/DAY/7)+1;bs=addDays(bs,w*7)}});
    toetsen.forEach(x=>{if(!x.datum){const b=blokken.find(b=>b.vak===x.vak)||blokken.at(-1);
      // toets met een vaste week in het vak (bijv. week 3, dag 4 = vrijdag); anders aan het eind van het vak
      if(x.week){const d=addDays(maandagVan(parse(b.start)),(x.week-1)*7+(x.dag??(x.soort==='summatief'?4:2)));x.datum=ymd(d>parse(b.eind)?parse(b.eind):d)}
      else x.datum=x.soort==='summatief'?b.eind:ymd(addDays(parse(b.eind),-4))}});
  }else toetsen=blokken.flatMap(b=>{const e=parse(b.eind);return[
    {id:'f-'+b.vak,naam:'Oefentoets met feedback',vak:b.vak,soort:'formatief',datum:ymd(addDays(e,-4)),onderwerpen:b.onderwerpen,matrijs:null,concept:true},
    {id:'s-'+b.vak,naam:'Eindtoets van het vak',vak:b.vak,soort:'summatief',datum:b.eind,onderwerpen:b.onderwerpen,matrijs:null,concept:true}]});
  toetsen.sort((a,b)=>a.datum.localeCompare(b.datum)||(a.soort==='formatief'?-1:1));
  const laatst=[blokken.at(-1)?.eind,...toetsen.map(x=>x.datum)].filter(Boolean).sort().at(-1)||start;
  const eind=M&&M.opleiding&&isYmd(M.opleiding.eind)?M.opleiding.eind:laatst;
  return{start,eind,blokken,toetsen,vast:!!(M&&M.status!=='concept'&&Array.isArray(M.toetsen)&&M.toetsen.length),bron:M&&M.naam||''}
}
const oplWeek=(P,d)=>Math.floor((parse(d)-parse(P.start))/DAY/7)+1;
/* Interactieve tijdlijn: alle meetmomenten (toetsen uit het toetsplan, het examen uit het leergesprek en
   toetsen die je zelf in de agenda zet) als klikbare punten, met een detailpaneel en uitslagen. */
let OPL_SEL=null;
const OPL_UITLEG={formatief:'Formatieve toets: een oefentoets om te zien waar je staat. Je krijgt feedback en weet wat je nog moet herhalen. Telt niet mee voor je eindresultaat.',
  summatief:'Summatieve toets: de toets die meetelt. Hiermee laat je zien dat je de stof van dit vak beheerst. Komt direct na de formatieve toets in dezelfde toetsweek.',
  examen:'Examen: het moment dat je in het leergesprek hebt opgegeven. Je herhalingen worden hier naartoe gepland.',
  agenda:'Toets die je zelf in je agenda hebt gezet.'};
function oplPunten(P){const t=[...P.toetsen.map(x=>({...x}))];
  if(S.profile.exam&&isYmd(S.profile.exam))t.push({id:'examen',naam:'Examen',soort:'examen',vak:S.vak,datum:S.profile.exam,onderwerpen:[],matrijs:null});
  (S.agenda||[]).filter(a=>a.kind==='Toets'&&!String(a.id).startsWith('eopl-')&&isYmd(a.date)).forEach(a=>t.push({id:'ag-'+a.id,naam:a.title,soort:'agenda',vak:'',datum:a.date,onderwerpen:[],matrijs:null}));
  return t.sort((a,b)=>a.datum.localeCompare(b.datum))}
const oplUit=id=>(S.opl.uitslag||{})[id];
function oplStatus(x,nuK){const u=oplUit(x.id);if(u&&u.behaald===true)return['behaald','Behaald'];if(u&&u.behaald===false)return['niet','Niet behaald'];if(u)return['gemaakt','Uitslag: '+u.score];
  if(S.opl.gedaan[x.id])return['gemaakt','Gemaakt'];if(x.datum<nuK)return['open','Uitslag ontbreekt'];if(x.datum===nuK)return['vandaag','Vandaag'];return['gepland','Gepland']}
const OPL_VORM={formatief:'<circle cx="12" cy="12" r="7.5"/>',summatief:'<rect x="6" y="6" width="12" height="12" rx="1.5" transform="rotate(45 12 12)"/>',examen:'<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',agenda:'<rect x="5.5" y="5.5" width="13" height="13" rx="3"/>'};
const oplIcoon=(x,st)=>`<svg viewBox="0 0 24 24" class="tl-i ${x.soort} ${st}" aria-hidden="true">${OPL_VORM[x.soort]}</svg>`;
const oplSoortNaam=s=>({formatief:'Formatief',summatief:'Summatief',examen:'Examen',agenda:'Eigen toets'})[s];
function vsDetail(x,u){const v=vsVak(x.vak),log=S.vs.log[x.id],ck=(S.vs.checks||[]).find(c=>c.id===x.id);
  if(u)return log?`<div class="vs-det"><b>Voorspelling achteraf</b><p>Voorspeld: ${pctS(log.kans)} kans op een voldoende. Uitslag: ${u.behaald===true?'behaald':u.behaald===false?'niet behaald':'ingevoerd'}.${ck?` ${(ck.kans>=.5)===(ck.uit===1)?'<span class="vs-optijd">De voorspelling klopte.</span>':'<span class="vs-laat">De voorspelling klopte niet; het model is bijgesteld.</span>'}`:''}</p></div>`:'';
  if(v.kans==null)return`<div class="vs-det"><b>Kans op een voldoende</b><p class="muted">Nog te weinig gegevens. Na een paar opdrachten of herhalingen in ${esc(v.naam)} voorspelt de app je kans.</p></div>`;
  const plus=vsWatAls(x.vak,Math.round(v.tp.perWeek)+60);
  return`<div class="vs-det"><b>Kans op een voldoende</b><div class="vs-meter ${kansKl(v.kans)}"><i style="width:${Math.round(v.kans*100)}%"></i><em style="left:${Math.max(0,v.kans-v.marge)*100}%;width:${Math.min(1,2*v.marge)*100}%"></em></div><p><b class="vs-kg ${kansKl(v.kans)}">${pctS(v.kans)}</b> <span class="muted">± ${pctS(v.marge)}</span></p>
    <ul class="vs-fac">${v.factoren.map(([n,w])=>`<li><span>${n}</span><b class="${w>=.55?'vs-optijd':'vs-laat'}">${pctS(w)}</b></li>`).join('')}</ul>
    ${plus.kans!=null&&plus.kans-v.kans>=.03?`<p class="muted">Met een uur per week extra: ${pctS(plus.kans)}.</p>`:''}</div>`}
function oplNkKnoppen(x,u,nuK){const ai=Object.values(S.aiToetsen||{}).filter(t=>t.toets===x.id).sort((a,b)=>b.t-a.t)[0];let h='';
  if(ai)h+=`<button class="btn sm" data-ait="${ai.id}">${ai.uitslag?'Toets van '+esc(BN())+' bekijken':'Toets van '+esc(BN())+' maken'}</button>`;
  if(x.soort==='formatief'&&!u&&!ai)h+=nkBtn('toetsmaken','Laat Nikita een toets maken',x.id);
  if(u&&u.behaald!==true||!u&&x.datum<nuK)h+=nkBtn('herstel','Herstelplan met Nikita',x.id);
  else if(!u&&x.datum>=nuK&&x.soort!=='formatief')h+=nkBtn('voorbereiden','Voorbereiden met Nikita',x.id);
  return h}
function oplDetail(P,pts,x,nuK){if(!x)return'<p class="muted">Klik op een punt in de tijdlijn.</p>';
  const[st,stl]=oplStatus(x,nuK),u=oplUit(x.id),d=Math.round((parse(x.datum)-parse(nuK))/DAY),i=pts.findIndex(p=>p.id===x.id);
  const wanneer=d===0?'vandaag':d>0?`over ${d} ${d===1?'dag':'dagen'}`:`${-d} ${d===-1?'dag':'dagen'} geleden`;
  const rij=(k,v)=>v===undefined||v===''||v===null?'':`<dt>${k}</dt><dd>${v}</dd>`;
  const uitslag=u&&!OPL_EDIT?`<div class="tl-uit ${st}"><div><span class="muted">Uitslag</span><b>${esc(u.score||'–')}</b></div><div><span class="pill ${st==='behaald'?'ok':st==='niet'?'bad':'ac'}">${u.behaald===true?'Behaald':u.behaald===false?'Niet behaald':'Ingevoerd'}</span><br><span class="muted">${u.datum?fmtD(u.datum):''}</span></div>${u.opm?`<p>${esc(u.opm)}</p>`:''}<div class="row"><button class="act" data-tl-uitedit>Wijzigen</button><button class="act" data-tl-uitweg>Verwijderen</button></div></div>`
    :`<form class="tl-form" data-tl-form><b>Uitslag invoeren</b><div class="row"><label>Score<input class="in" name="score" placeholder="bijv. 7,5 of 82%" maxlength="20" autocomplete="off" value="${u?esc(u.score||''):''}"></label><label>Resultaat<select class="in" name="behaald"><option value="">Kies</option><option value="1" ${u&&u.behaald===true?'selected':''}>Behaald</option><option value="0" ${u&&u.behaald===false?'selected':''}>Niet behaald</option></select></label></div><label>Opmerking<input class="in" name="opm" maxlength="200" placeholder="bijv. feedback van de instructeur" autocomplete="off" value="${u?esc(u.opm||''):''}"></label><div class="row"><button class="btn sm" type="submit">Opslaan</button>${x.datum>nuK?'<span class="muted" style="font-size:calc(12px*var(--fs))">Deze toets is nog niet geweest.</span>':''}</div></form>`;
  return`<div class="tl-dkop">${oplIcoon(x,st)}<div><h5>${esc(x.naam)}${x.vak&&x.soort!=='examen'?` · ${esc(vakNaam(x.vak))}`:''}</h5><span class="pill ${x.soort==='formatief'?'warn':x.soort==='summatief'?'ac':'pu'}">${oplSoortNaam(x.soort)}</span> <span class="tl-st ${st}">${stl}</span></div>
      <div class="tl-nav"><button class="act" data-tl-ga="${i-1}" ${i<=0?'disabled':''} aria-label="Vorig meetmoment">‹</button><span class="muted">${i+1} / ${pts.length}</span><button class="act" data-tl-ga="${i+1}" ${i>=pts.length-1?'disabled':''} aria-label="Volgend meetmoment">›</button></div></div>
    <div class="tl-dgrid"><div><p class="tl-wat">${OPL_UITLEG[x.soort]}</p><dl class="opl-gegevens">${rij('Datum',`${DAGEN[parse(x.datum).getDay()]} ${fmtD(x.datum)} · week ${oplWeek(P,x.datum)}`)}${rij('Wanneer',wanneer)}${x.onderwerpen.length?rij('Inhoud',`${x.onderwerpen.length} onderwerpen · ${x.matrijs?(P.vast?'toetsmatrijs vastgesteld':'volgens de toetsmatrijs (concept)'):'toetsmatrijs volgt'}`):''}${rij('Vorm',x.vorm&&esc(x.vorm))}${rij('Duur',x.duur&&esc(String(x.duur)))}${rij('Weging',x.weging!==undefined&&x.weging!==''?esc(String(x.weging)):'')}${rij('Cesuur',x.cesuur&&esc(x.cesuur))}</dl>
      ${x.soort==='summatief'&&typeof vsVak==='function'?vsDetail(x,u):''}<div class="row" style="margin-top:10px">${x.onderwerpen.length?`<button class="btn ghost sm" data-opl-mx="${esc(x.id)}">Toetsmatrijs</button>`:''}${x.soort==='formatief'&&!u?`<button class="btn sm" data-opl-oef="${esc(x.vak)}">Oefen nu</button>`:''}${oplNkKnoppen(x,u,nuK)}</div></div>
      <div>${uitslag}</div></div>`}
let OPL_EDIT=false;
function renderOpl(){const el=$('#oplVG');if(!el)return;
  const P=oplPlan(),nuK=ymd(new Date()),pts=oplPunten(P);
  const dmin=[P.start,...pts.map(p=>p.datum)].sort()[0],dmax=[P.eind,...pts.map(p=>p.datum)].sort().at(-1);
  const s=parse(dmin),e=parse(dmax),tot=Math.max(1,(e-s)/DAY),pos=d=>1.5+97*Math.min(1,Math.max(0,(parse(d)-s)/DAY/tot));
  const ps=parse(P.start),pe=parse(P.eind),weken=Math.max(1,Math.ceil(((pe-ps)/DAY+1)/7)),wk=oplWeek(P,nuK);
  const fase=nuK<P.start?`begint ${fmtD(P.start)}`:nuK>P.eind?'afgerond':`week <b>${wk}</b> van ${weken}`;
  const verstreken=Math.round(Math.min(1,Math.max(0,(parse(nuK)-ps)/Math.max(1,pe-ps)))*100);
  if(!OPL_SEL||!pts.some(p=>p.id===OPL_SEL))OPL_SEL=(pts.find(p=>p.datum>=nuK)||pts.at(-1)||{}).id||null;
  const sel=pts.find(p=>p.id===OPL_SEL);
  const T=P.toetsen,gemaakt=T.filter(x=>oplUit(x.id)||S.opl.gedaan[x.id]).length,sum=T.filter(x=>x.soort==='summatief'),beh=sum.filter(x=>(oplUit(x.id)||{}).behaald===true).length;
  const volgende=pts.find(x=>x.datum>=nuK&&!oplUit(x.id)&&!S.opl.gedaan[x.id]),dg=x=>Math.round((parse(x.datum)-parse(nuK))/DAY);
  // maanden en weken
  let mnd='',tik='';for(let d=new Date(s.getFullYear(),s.getMonth()+1,1);d<=e;d=new Date(d.getFullYear(),d.getMonth()+1,1))mnd+=`<span style="left:${pos(ymd(d))}%">${MAAND[d.getMonth()]}${d.getMonth()===0?' '+d.getFullYear():''}</span>`;
  for(let d=new Date(ps),n=1;d<=e;d=addDays(d,7),n++)if(d>=s)tik+=`<span style="left:${pos(ymd(d))}%" class="${(n-1)%4===0?'m':''}"></span>`;
  // punten in banen zodat ze elkaar niet overlappen
  // elk punt krijgt een eigen plek onder de vakbalk: nooit over tekst of over elkaar heen.
  // Breedte = icoon (30px) plus eventueel het kanslabel; zoveel banen als nodig (max 8).
  const FS=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--fs'))||1,W=Math.max(matchMedia('(max-width:640px)').matches?676:280,(el.clientWidth||1100)-34),last=[],TUSSEN=4,MAXB=8,eerste={},kansVan=x=>eerste[x.vak]===x.id&&typeof vsVak==='function'?vsVak(x.vak).kans:null,baan={},naarL={};
  // kans op voldoende is per vak: alleen tonen bij de eerstvolgende open summatieve toets van dat vak
  pts.filter(x=>x.soort==='summatief'&&!oplUit(x.id)&&x.datum>=nuK).sort((a,b)=>a.datum<b.datum?-1:1).forEach(x=>{if(x.vak&&!eerste[x.vak])eerste[x.vak]=x.id});
  [...pts].sort((a,b)=>a.datum<b.datum?-1:a.datum>b.datum?1:0).forEach(x=>{const kv=kansVan(x),px=pos(x.datum)/100*W,bw=30+(kv!=null?(6+7.5*pctS(kv).length)*FS:0),links=px-15+bw>W-2,l=links?px+15-bw:px-15,r=l+bw;if(links)naarL[x.id]=1;
    let ln=last.findIndex(e=>l-e>=TUSSEN);if(ln<0){if(last.length<MAXB)ln=last.length;else ln=last.indexOf(Math.min(...last))}last[ln]=Math.max(last[ln]??-1e9,r);baan[x.id]=ln});
  const nBaan=Math.max(2,last.length);
  const knop=pts.map(x=>{const ln=baan[x.id];const[st,stl]=oplStatus(x,nuK);
    const kv=kansVan(x);
    return`<button class="tl-p ${x.id===OPL_SEL?'sel':''} ${kv!=null?'k':''} ${naarL[x.id]?'l':''}" style="left:${pos(x.datum)}%;--ln:${ln}" data-tl="${esc(x.id)}" aria-pressed="${x.id===OPL_SEL}" aria-label="${esc(oplSoortNaam(x.soort)+': '+x.naam+(x.vak&&x.soort!=='examen'?', '+vakNaam(x.vak):'')+', '+fmtD(x.datum)+', '+stl+(kv!=null?', kans op voldoende '+pctS(kv):''))}" title="${esc(oplSoortNaam(x.soort)+' · '+(x.vak&&x.soort!=='examen'?vakNaam(x.vak)+' · ':'')+fmtD(x.datum)+' · '+stl)}">${oplIcoon(x,st)}${kv!=null?`<span class="tl-kans ${kansKl(kv)}">${pctS(kv)}</span>`:''}</button>`}).join('');
  const blokken=P.blokken.map(b=>{const l=pos(b.start),r=pos(ymd(addDays(parse(b.eind),2)));return`<div class="tl-blok" style="left:${l}%;width:${Math.max(0,r-l)}%;--k:${b.k}"><span>${esc(b.naam)}</span><small>week ${b.wk0}–${b.wk0+b.weken-1}</small></div>`}).join('');
  const nuIn=nuK>=dmin&&nuK<=dmax;
  const rij=(x,aansl)=>{const[st,stl]=oplStatus(x,nuK),d=dg(x),u=oplUit(x.id);return`<div class="opl-rij ${x.id===OPL_SEL?'sel':''}"><div class="wnr"><b>Week ${oplWeek(P,x.datum)}</b>${fmtD(x.datum)}</div>
      <div><span class="pill ${x.soort==='formatief'?'warn':'ac'}">${oplSoortNaam(x.soort)}</span> <span class="tnaam">${esc(x.naam)}</span><br><span class="muted" style="font-size:calc(12.5px*var(--fs))">${aansl?'Aansluitend op de oefentoets · ':''}<span class="tl-st ${st}">${u?(u.score?esc(u.score)+' · ':'')+stl.replace(/^Uitslag: .*/,'Uitslag ingevoerd'):stl}</span>${!u&&d>0?` · over ${d} ${d===1?'dag':'dagen'}`:''}</span></div>
      <div class="acties"><button class="btn ghost sm" data-tl="${esc(x.id)}" data-tl-scroll>${u?'Uitslag bekijken':'Details'}</button>${x.soort==='formatief'&&!u?`<button class="btn sm" data-opl-oef="${esc(x.vak)}">Oefen nu</button>`:''}</div></div>`};
  const blok=b=>{const ts=T.filter(x=>x.vak===b.vak);if(!ts.length)return'';return`<div class="opl-paar" style="--k:${b.k}"><h5><span>${esc(b.naam)}</span><small>week ${b.wk0} t/m ${b.wk0+b.weken-1} · ${b.onderwerpen.length} onderwerpen</small></h5>${ts.map((x,i)=>rij(x,i&&x.soort==='summatief'&&ts[i-1].soort==='formatief')).join('')}</div>`};
  const los=T.filter(x=>!P.blokken.some(b=>b.vak===x.vak));
  const ringTop=nuK<P.start?'Start':nuK>P.eind?'Klaar':`Week ${wk}`,ringSub=nuK<P.start?`over ${Math.round((ps-parse(nuK))/DAY)} dagen`:nuK>P.eind?`${weken} weken`:`van ${weken}`;
  const ico={cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',klok:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',mx:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/></svg>'};
  el.innerHTML=`<header class="oh">
      <div class="oh-l"><div class="oh-eb">Opleiding</div><h2>Verbindingsdienst</h2>
        <div class="oh-meta"><span>${ico.cal}${fmtD(P.start)} – ${fmtD(P.eind)}</span><span>${ico.klok}${weken} weken</span><span class="oh-mx ${P.vast?'ok':''}"><button class="oh-mxb" data-mxopen title="Toetsmatrijs beheren">${ico.mx}Toetsmatrijs ${P.vast?'vastgesteld':S.opl.matrijs?'concept':'ontbreekt'}</button>${IB(P.vast?'De toetsmatrijs is vastgesteld'+(P.bron?': '+P.bron:'')+'. Data en inhoud van de toetsen komen daaruit. Klik om hem te bekijken of te wijzigen.':S.opl.matrijs?'De toetsmatrijs'+(P.bron?' ('+P.bron+')':'')+' is nog een concept en kan altijd volledig worden gewijzigd, verwijderd of vervangen. Klik om hem te beheren.':'Er is geen toetsmatrijs. Looptijd en toetsweken zijn een schatting op basis van de leerlijn. Klik om een matrijs te plaatsen.')}</span></div></div>
      <div class="oh-r"><div class="oh-ring" style="--p:${verstreken}" role="img" aria-label="${verstreken}% van de opleiding verstreken"><div><b>${ringTop}</b><small>${ringSub}</small></div></div><span class="oh-pct">${verstreken}% verstreken</span></div>
      <details class="oh-menu"><summary aria-label="Opleiding beheren" title="Beheren"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg></summary>
        <div class="oh-dd"><button id="oplEdit">Looptijd aanpassen</button><button id="oplImp">Toetsmatrijs beheren</button><button id="oplAg">Toetsen in agenda zetten</button></div></details>
    </header>
    <div class="oh-stats"><div><span>Reeks</span><b>${streak()}<small> ${streak()===1?'dag':'dagen'}</small></b></div><div><span>Deze week</span><b>${weekMins()}<small> / ${S.profile.week} min</small></b></div><div><span>Toetsen gemaakt</span><b>${gemaakt}<small> / ${T.length}</small></b></div><div><span>Summatief behaald</span><b>${beh}<small> / ${sum.length}</small></b></div>
      ${volgende?`<button class="oh-vlg" data-tl="${esc(volgende.id)}"><span>Volgend meetmoment</span><b>${volgende.soort==='agenda'?esc(volgende.naam):`${oplSoortNaam(volgende.soort)}${volgende.vak&&volgende.soort!=='examen'?' · '+esc(vakNaam(volgende.vak)):''}`}</b><small>${dg(volgende)===0?'vandaag':`over ${dg(volgende)} ${dg(volgende)===1?'dag':'dagen'}`} · ${fmtD(volgende.datum)}</small></button>`:'<div><span>Volgend meetmoment</span><b>–</b></div>'}</div>
    <div class="tl" role="group" aria-label="Tijdlijn van de opleiding met ${pts.length} meetmomenten. Gebruik de pijltjestoetsen om tussen de punten te gaan.">
      <div class="tl-mnd">${mnd}</div>
      <div class="tl-baan" style="--nb:${nBaan}">${blokken}<div class="tl-voorbij" style="width:${nuIn?pos(nuK):nuK>dmax?100:0}%"></div><div class="tl-tik">${tik}</div>${nuIn?`<b class="tl-nu ${pos(nuK)>82?'r':''}" style="left:${pos(nuK)}%"><span>Vandaag</span></b>`:''}<div class="tl-pnt">${knop}</div></div>
      <div class="tl-as"><span>${fmtD(dmin)}</span><span>${fmtD(dmax)}</span></div>
    </div>
    <div class="tl-leg"><span>${oplIcoon({soort:'formatief'},'gepland')}Formatief</span><span>${oplIcoon({soort:'summatief'},'gepland')}Summatief</span><span>${oplIcoon({soort:'examen'},'gepland')}Examen</span><span>${oplIcoon({soort:'agenda'},'gepland')}Eigen toets</span><span class="sp"></span><span><i class="tl-dot behaald"></i>Behaald</span><span><i class="tl-dot niet"></i>Niet behaald</span><span><i class="tl-dot gemaakt"></i>Gemaakt</span><span><i class="tl-dot open"></i>Uitslag ontbreekt</span><span><i class="tl-dot gepland"></i>Gepland</span></div>
    <div class="tl-det" id="tlDet" aria-live="polite">${oplDetail(P,pts,sel,nuK)}</div>
    <div class="opl-plan">${P.blokken.map(blok).join('')}${los.length?`<div class="opl-paar" style="--k:var(--muted)"><h5><span>Overige toetsen</span></h5>${los.map(x=>rij(x,false)).join('')}</div>`:''}</div>`;
}
function oplToonMatrijs(id){const P=oplPlan(),x=P.toetsen.find(t=>t.id===id);if(!x)return;
  const rows=x.matrijs||x.onderwerpen.map(o=>({onderwerp:o})),som=k=>rows.reduce((a,r)=>a+(+r[k]||0),0),tot=BL.reduce((a,b)=>a+som(b.k),0);
  const cel=v=>v===undefined||v===''||v===null?'<td class="leeg">–</td>':`<td>${esc(String(v))}</td>`;
  const gg=[['Vak',vakNaam(x.vak)],['Soort',x.soort==='formatief'?'Formatief (telt niet mee)':'Summatief (telt mee)'],['Belang',x.stakes&&MX_STAKES[x.stakes]?MX_STAKES[x.stakes]+': '+MX_STAKES_UITLEG[x.stakes]:''],['Datum',`week ${oplWeek(P,x.datum)}, ${fmtD(x.datum)}`],['Vorm',x.vorm],['Duur',x.duur],['Weging',x.weging===''||x.weging===undefined?'':x.weging],['Cesuur',x.cesuur],['Feedback',x.feedback]];
  modal(`Toetsmatrijs · ${x.naam} · ${vakNaam(x.vak)}`,`${x.matrijs?'':`<p class="opl-sub"><span class="pill warn">Nog niet vastgesteld</span> Er is voor deze toets nog geen matrijs: de onderwerpen hieronder komen uit de leerlijn. Via Toetsmatrijs beheren plaats je een matrijs of vul je hem zelf in.</p>`}
    <dl class="opl-gegevens">${gg.map(([k,v])=>`<dt>${k}</dt><dd>${v===undefined||v===''?'<span class="muted">volgt</span>':esc(String(v))}</dd>`).join('')}</dl>
    <div class="opl-mxw"><table class="opl-mx"><thead><tr><th>Onderwerp</th>${BL.map(b=>`<th title="${esc(b.v)}">${b.n}</th>`).join('')}<th>Totaal</th></tr></thead><tbody>${rows.map(r=>{const t=BL.reduce((a,b)=>a+(+r[b.k]||0),0);return`<tr><td>${esc(r.onderwerp||'')}${r.leerdoel?`<small class="mx-ld">${esc(r.leerdoel)}</small>`:''}</td>${BL.map(b=>cel(r[b.k])).join('')}${x.matrijs?`<td><b>${t}</b></td>`:'<td class="leeg">–</td>'}</tr>`}).join('')}</tbody>${x.matrijs?`<tfoot><tr><th>Totaal</th>${BL.map(b=>`<th>${som(b.k)}</th>`).join('')}<th>${tot}</th></tr></tfoot>`:''}</table></div>
    <div class="row">${S.opl.matrijs&&S.opl.matrijs.toetsen.some(t=>t.id===x.id)?`<button class="btn sm" data-mxbew="${S.opl.matrijs.toetsen.findIndex(t=>t.id===x.id)}">Deze toets bewerken</button>`:''}<button class="btn ghost sm" data-mxopen>Toetsmatrijs beheren</button></div>`)}
function oplImporteer(f){const r=new FileReader();r.onload=()=>{let d;try{d=JSON.parse(r.result)}catch(e){return agToast('Dit bestand is geen geldige toetsmatrijs (geen JSON).')}
  const n=mxNormaliseer(d,false);if(n.fout)return agToast('Niet geïmporteerd, er is niets gewijzigd: '+n.fout+'.');
  if(S.opl.matrijs&&!confirm(`De huidige toetsmatrijs in zijn geheel vervangen door "${n.m.naam||f.name}" (${n.m.toetsen.length} toetsen)? Uitslagen van toetsen die vervallen gaan naar het archief. Je kunt dit direct ongedaan maken.`))return;
  const g=mxVervang(n.m,'matrijs vervangen door '+(n.m.naam||f.name));if($('#modal').classList.contains('show'))mxBeheer();agToast(`Toetsmatrijs geplaatst: ${n.m.toetsen.length} toetsen`+(mxGevolg(g)?' ('+mxGevolg(g)+')':'')+'.')};r.readAsText(f)}
function oplAanpassen(){const P=oplPlan();
  modal('Looptijd van de opleiding',`<p class="opl-sub">Kies de startdatum en hoeveel weken elk vak duurt. De laatste week van elk vak is de toetsweek: eerst de formatieve toets, aansluitend de summatieve toets.</p>
    <label class="opl-sub">Startdatum<br><input class="in" type="date" id="oplStart" value="${P.start}"></label>
    ${P.blokken.map(b=>`<label class="opl-sub">${esc(b.naam)} <span class="muted">(${b.onderwerpen.length} onderwerpen)</span><br><input class="in" type="number" min="2" max="52" data-oplw="${b.vak}" value="${b.weken}" style="width:110px"> weken</label>`).join('')}
    <p class="opl-sub">Toetsen, data en de toetsmatrijs zelf wijzig je via <button class="btn ghost sm" data-mxopen>Toetsmatrijs beheren</button></p>
    <div class="row"><button class="btn sm" id="oplOk">Opslaan</button></div>`);
  $('#oplOk').onclick=()=>{const st=$('#oplStart').value;if(isYmd(st))S.opl.start=st;$$('[data-oplw]').forEach(i=>{const n=Math.round(+i.value);if(n>=2&&n<=52)S.opl.weken[i.dataset.oplw]=n});save();closeModal();refreshAll()};
}
$('#oplFile').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)oplImporteer(f)};
/* ---------- Toetsmatrijs beheren: bewerken, verwijderen en vervangen ----------
   Eén bron: S.opl.matrijs. Elke wijziging (één toets of de hele matrijs) loopt via mxVervang:
   1. eerst controleren (mxNormaliseer), pas daarna iets aanpassen;
   2. een volledige momentopname bewaren, zodat de laatste wijziging ongedaan kan;
   3. uitslagen van toetsen die vervallen gaan naar het archief (niets gaat stil verloren);
   4. vervallen toetsen verdwijnen uit de agenda, dan pas wordt de nieuwe matrijs geplaatst. */
const MX_STAKES={laag:'Laag',midden:'Midden',hoog:'Hoog'};
const MX_STAKES_UITLEG={laag:'oefenen met feedback, telt niet mee',midden:'voortgangsmeting, telt licht mee',hoog:'beslismoment, telt mee'};
const mxId=()=>'mx'+now().toString(36)+Math.random().toString(36).slice(2,6);
const mxIn=(s,r)=>[...r.querySelectorAll(s)];
const mxKloon=o=>o==null?o:JSON.parse(JSON.stringify(o));
const mxTot=x=>(x.matrijs||[]).reduce((a,r)=>a+BL.reduce((s,b)=>s+(+r[b.k]||0),0),0);
function mxNormaliseer(d,leegMag){
  if(d==null)return{m:null};
  if(typeof d!=='object')return{fout:'Het bestand is geen toetsmatrijs.'};
  const ts=Array.isArray(d)?d:d.toetsen;
  if(!Array.isArray(ts)||(!ts.length&&!leegMag))return{fout:'Geen toetsen gevonden.'};
  const fout=[],ids=new Set();
  const toetsen=ts.map((x,i)=>{
    if(!x||typeof x!=='object'){fout.push(`toets ${i+1} is leeg`);return null}
    if(x.datum&&!isYmd(x.datum))fout.push(`toets ${i+1}: datum moet JJJJ-MM-DD zijn`);
    if(x.vak&&!oplVak(x.vak))fout.push(`toets ${i+1}: vak "${x.vak}" bestaat niet in de app`);
    let id=str(x.id,40)||'m'+i;if(ids.has(id))id=mxId();ids.add(id);
    const rows=(Array.isArray(x.matrijs)?x.matrijs:[]).filter(r=>r&&typeof r==='object').map(r=>{
      const o={onderwerp:str(r.onderwerp,120),leerdoel:str(r.leerdoel,300)};
      if(Array.isArray(r.onderwerpen)&&r.onderwerpen.length)o.onderwerpen=r.onderwerpen.map(t=>str(t,120)).filter(Boolean);
      BL.forEach(b=>{const n=Math.round(+r[b.k]||0);if(!(n>=0&&n<=500))fout.push(`toets ${i+1}: aantal bij ${b.n} moet tussen 0 en 500 liggen`);o[b.k]=Math.max(0,Math.min(500,n||0))});return o}).filter(r=>r.onderwerp||r.leerdoel);
    const sum=/sum/i.test(x.soort||''),v=oplVak(x.vak);
    return{id,naam:str(x.naam,80)||'Toets '+(i+1),vak:v?v.id:'',soort:sum?'summatief':'formatief',stakes:MX_STAKES[x.stakes]?x.stakes:(sum?'hoog':'laag'),
      datum:isYmd(x.datum)?x.datum:'',week:Math.round(+x.week)>=1&&Math.round(+x.week)<=52?Math.round(+x.week):0,dag:x.dag===''||x.dag==null||isNaN(+x.dag)?null:Math.max(0,Math.min(6,Math.round(+x.dag))),vorm:str(x.vorm,120),duur:str(x.duur,40),weging:x.weging==null?'':str(x.weging,20),cesuur:str(x.cesuur,160),feedback:str(x.feedback,400),matrijs:rows}}).filter(Boolean);
  if(fout.length)return{fout:fout.slice(0,3).join('; ')};
  const o=d.opleiding&&typeof d.opleiding==='object'?{start:isYmd(d.opleiding.start)?d.opleiding.start:'',eind:isYmd(d.opleiding.eind)?d.opleiding.eind:''}:null;
  return{m:{naam:Array.isArray(d)?'':str(d.naam,80),versie:Array.isArray(d)?'':str(d.versie,20),status:d.status==='concept'?'concept':'vastgesteld',bron:Array.isArray(d)?'':str(d.bron,500),beslisregel:Array.isArray(d)?'':str(d.beslisregel,400),
    opleiding:o&&(o.start||o.eind)?o:null,toetsen,gewijzigd:ymd(new Date())}}}
function mxVervang(nieuw,melding){
  const oudP=oplPlan();
  const snap={matrijs:mxKloon(S.opl.matrijs),uitslag:mxKloon(S.opl.uitslag||{}),gedaan:mxKloon(S.opl.gedaan||{}),archief:mxKloon(S.opl.archief||[]),agenda:mxKloon((S.agenda||[]).filter(a=>String(a.id).startsWith('eopl-'))),melding,t:now()};
  S.opl.matrijs=nieuw?mxKloon(nieuw):null;if(S.opl.matrijs)S.opl.matrijs.gewijzigd=ymd(new Date());
  const blijft=new Set(oplPlan().toetsen.map(t=>t.id));
  S.opl.uitslag=S.opl.uitslag||{};S.opl.archief=S.opl.archief||[];let gearch=0,uitAg=0;
  oudP.toetsen.filter(t=>!blijft.has(t.id)).forEach(t=>{
    const u=S.opl.uitslag[t.id],g=S.opl.gedaan[t.id];
    if(u||g){S.opl.archief.push({id:t.id,naam:t.naam,vak:t.vak,soort:t.soort,datum:t.datum,uitslag:u||null,gedaan:g||null,matrijs:(snap.matrijs&&snap.matrijs.naam)||'concept',tot:ymd(new Date())});gearch++}
    delete S.opl.uitslag[t.id];delete S.opl.gedaan[t.id];
    const n=S.agenda.length;S.agenda=S.agenda.filter(a=>!(a.id==='eopl-'+t.id&&!a.done));uitAg+=n-S.agenda.length;
    if(OPL_SEL===t.id)OPL_SEL=null});
  // data van toetsen die blijven: agenda-afspraak meeverhuizen als de datum is veranderd
  oplPlan().toetsen.forEach(t=>{const a=S.agenda.find(a=>a.id==='eopl-'+t.id&&!a.done);if(a&&a.date!==t.datum)a.date=t.datum});
  S.opl.mxVorige=snap;save();refreshAll();
  return{gearch,uitAg}}
function mxTerug(){const v=S.opl.mxVorige;if(!v)return;
  const nu=S.opl.uitslag||{};S.opl.matrijs=v.matrijs;S.opl.uitslag=Object.assign({},v.uitslag,nu);S.opl.gedaan=Object.assign({},v.gedaan,S.opl.gedaan||{});S.opl.archief=v.archief;
  S.agenda=S.agenda.filter(a=>!String(a.id).startsWith('eopl-')).concat(v.agenda);S.opl.mxVorige=null;save();refreshAll();agToast('Ongedaan gemaakt: '+(v.melding||'laatste wijziging')+'.')}
function mxModal(t,h){modal(t,h);$('#modal').classList.add('breed')}

/* De moderne matrijs (concept), opgebouwd volgens:
   - Cito, toetsmatrijs in 5 stappen: onderwerpen, denkniveaus, weging, aantal vragen per onderwerp en niveau;
   - herziene taxonomie van Bloom (zes niveaus), met nadruk op toepassen en analyseren;
   - constructive alignment: per rij een leerdoel dat in de toets terugkomt;
   - programmatisch toetsen: laag-stakes oefentoets met feedback vóór de hoog-stakes toetsen,
     en een eindoordeel per vak op basis van meerdere meetmomenten (kennis én praktijk). */
const MX_MODERN={
  mc:{kennis:[
    ['Spelalfabet en cijfers','Spelt namen, roepnamen en getallen foutloos en vlot met het NATO-spelalfabet en de juiste cijferuitspraak.',['NATO-spelalfabet','Alfabet A tot M','Alfabet N tot Z','Cijfers uitspreken','Spellen en cijfers aankondigen','Telefoonalfabet en NATO-spelalfabet'],[2,1,3,1,0,0],[1,1,2,0,0,0]],
    ['Procedurewoorden','Kiest in een gegeven situatie het juiste procedurewoord en legt het verschil uit (bijvoorbeeld ROGER tegenover WILCO).',['ROGER','WILCO','OVER en OUT','SAY AGAIN'],[1,2,3,2,0,0],[1,1,2,0,0,0]],
    ['Verbinding opbouwen en controleren','Bouwt een verbinding op volgens de oproepvolgorde, voert een radio check uit en beoordeelt de kwaliteit van de verbinding.',['Oproepvolgorde','Radio check','RSVP','Netleider'],[1,2,4,2,1,0],[0,1,2,1,0,0]],
    ['Verbindingsdiscipline en COMSEC','Past verbindingsdiscipline en COMSEC-regels toe en herkent overtredingen in een netverkeer.',['Verbindingsdiscipline','COMSEC'],[1,2,2,2,1,0],[1,1,1,1,0,0]],
    ['Tijd en berichten','Noteert tijden in Zulu-tijd en stelt een SALUTE-rapport en een 9-liner MEDEVAC volledig en in de juiste volgorde op.',['Zulu-tijd','SALUTE-rapport','9-liner MEDEVAC'],[1,1,3,1,1,0],[0,1,2,1,0,0]]],
   praktijk:[
    ['Verbinding opbouwen en afsluiten','Volgt de oproepvolgorde, gebruikt de juiste procedurewoorden en sluit correct af.',['Oproepvolgorde','OVER en OUT','ROGER','WILCO'],'toepassen'],
    ['Spellen en getallen doorgeven','Geeft namen, coördinaten en getallen foutloos door met het NATO-spelalfabet.',['NATO-spelalfabet','Cijfers uitspreken'],'toepassen'],
    ['Discipline en COMSEC in het net','Houdt het net kort en zakelijk en geeft geen gevoelige informatie in klare taal.',['Verbindingsdiscipline','COMSEC'],'toepassen'],
    ['Slechte verbinding oplossen','Herkent een slechte verbinding (RSVP), zoekt de oorzaak en neemt passende maatregelen.',['RSVP','Radio check'],'analyseren'],
    ['Bericht opstellen en doorgeven','Stelt onder tijdsdruk een SALUTE-rapport of 9-liner MEDEVAC op en geeft het door.',['SALUTE-rapport','9-liner MEDEVAC'],'creeren'],
    ['Reflectie op eigen optreden','Beoordeelt het eigen netverkeer en noemt twee concrete verbeterpunten.',[],'evalueren']]},
  ant:{kennis:[
    ['Golven en frequentiebanden','Rekent tussen frequentie en golflengte en plaatst HF, VHF en UHF met hun toepassing.',['Frequentie en golflengte','Frequentiebanden HF, VHF en UHF'],[2,2,3,1,0,0],[1,1,2,0,0,0]],
    ['Voortplanting','Verklaart grondgolf, ruimtegolf, NVIS en zichtlijn en kiest de juiste voortplanting bij een gegeven afstand en terrein.',['Grondgolf','Ruimtegolf en dode zone','NVIS','Zichtlijn en radiohorizon','Polarisatie'],[1,2,3,2,1,0],[1,1,1,1,0,0]],
    ['Antennetypen en berekenen','Berekent de lengte van een dipool en kiest het passende antennetype bij een opdracht.',['Lengte van een dipool','Zweepantenne','Dipool en inverted V','Richtantennes en winst'],[1,1,4,2,0,0],[0,1,2,1,0,0]],
    ['Aanpassing en voeding','Verklaart impedantie en SWR, gebruikt de antennetuner en beoordeelt kabels, connectoren en aarding.',['Impedantie en SWR','Antennetuner','Coaxkabel en connectoren','Tegencapaciteit en aarding'],[1,2,3,2,1,0],[1,1,1,1,0,0]],
    ['Opstellen, veiligheid en storingen','Kiest een opstelplaats met oog op terrein, veiligheid en EMCON en zoekt storingen systematisch op.',['Opstellen en terrein','Veiligheid bij antennes','Antennes en EMCON','Storingen zoeken'],[1,1,2,1,1,0],[0,1,2,1,0,0]]],
   praktijk:[
    ['Dipool berekenen en opbouwen','Berekent de beenlengte voor een opgegeven frequentie en bouwt de dipool correct op.',['Lengte van een dipool','Dipool en inverted V'],'creeren'],
    ['SWR meten en aanpassen','Meet de SWR, verklaart de waarde en past de antenne of tuner aan tot een bruikbare waarde.',['Impedantie en SWR','Antennetuner'],'analyseren'],
    ['Opstelplaats kiezen','Kiest en verantwoordt een opstelplaats met oog op terrein, voortplanting en EMCON.',['Opstellen en terrein','Antennes en EMCON'],'evalueren'],
    ['Veilig werken','Werkt volgens de veiligheidsregels bij masten, hoogspanning en zenden.',['Veiligheid bij antennes'],'toepassen'],
    ['Storing zoeken','Spoort een ingebouwde storing op met een vaste, logische aanpak.',['Storingen zoeken','Coaxkabel en connectoren'],'analyseren']]}};
function mxModern(){
  const BK=BL.map(b=>b.k),rij=(o,l,ow,a)=>Object.assign({onderwerp:o,leerdoel:l,onderwerpen:ow},Object.fromEntries(BK.map((k,i)=>[k,a[i]||0])));
  const toetsen=S.vakken.flatMap(v=>{
    if(MX_MODERN[v.id]&&typeof MX_MODERN[v.id].toetsen==='function')return MX_MODERN[v.id].toetsen();
    let d=MX_MODERN[v.id];
    if(!d){const tp=vakTopics(v.id),gr=[];for(let i=0;i<tp.length;i+=4)gr.push(tp.slice(i,i+4));
      d={kennis:gr.map(g=>[g.join(', '),`Legt ${g.join(', ')} uit en past het toe in een praktijksituatie.`,g,[1,1,2,1,0,0],[1,1,1,0,0,0]]),
         praktijk:gr.slice(0,5).map(g=>[g[0],`Laat in een praktijkopdracht zien dat de lerende ${g[0]} beheerst.`,g,'toepassen'])}}
    const nm=v.naam;
    return[
      {id:'f-'+v.id,naam:'Formatieve kennistoets '+nm,vak:v.id,soort:'formatief',stakes:'laag',vorm:'Digitaal: meerkeuze en korte open vragen',duur:'40 min',weging:'0',cesuur:'Geen cijfer: feedback per leerdoel',
        feedback:'Direct na afloop per leerdoel: wat ging goed en wat moet je herhalen. Nikita maakt er een herstelplan van voor de summatieve toetsen.',matrijs:d.kennis.map(([o,l,ow,,f])=>rij(o,l,ow,f))},
      {id:'s-'+v.id,naam:'Summatieve kennistoets '+nm,vak:v.id,soort:'summatief',stakes:'hoog',vorm:'Digitaal: meerkeuze en open casusvragen',duur:'60 min',weging:'40%',cesuur:'70% van de punten (cijfer 5,5)',
        feedback:'Uitslag met toelichting per leerdoel binnen 5 werkdagen; inzage en herkansing volgens het examenreglement.',matrijs:d.kennis.map(([o,l,ow,s])=>rij(o,l,ow,s))},
      {id:'p-'+v.id,naam:'Praktijktoets '+nm,vak:v.id,soort:'summatief',stakes:'hoog',vorm:'Praktijkopdracht met beoordelingsrubric, twee beoordelaars',duur:'45 min',weging:'60%',cesuur:'Alle kritische criteria voldoende en minimaal 70% van de rubricpunten',
        feedback:'Mondelinge nabespreking direct na de opdracht en een ingevuld rubricformulier.',matrijs:d.praktijk.map(([o,l,ow,k])=>rij(o,l,ow,BK.map(x=>x===k?1:0)))}]});
  return{naam:'Toetsmatrijs Opleiding Verbindingsdienst',versie:'2026.1',status:'concept',
    bron:'Opgebouwd volgens de Cito-werkwijze voor een toetsmatrijs in 5 stappen, de herziene taxonomie van Bloom en programmatisch toetsen: per vak een oefentoets met feedback (laag belang) vóór de kennistoets en de praktijktoets (hoog belang). Bij praktijktoetsen telt elke rij als één beoordelingscriterium.',
    beslisregel:'Een vak is behaald als de kennistoets en de praktijktoets samen (40% en 60%) minimaal 5,5 zijn en geen van beide lager dan 5,0. De summatieve toetsen maak je pas na de formatieve toets en de feedback daarop.',
    opleiding:null,toetsen,gewijzigd:ymd(new Date())}}

function mxBeheer(){const M=S.opl.matrijs,P=oplPlan(),v=S.opl.mxVorige,ar=S.opl.archief||[];
  mxModal('Toetsmatrijs beheren',`<div class="mx">
   ${M?`<form class="mx-kop" data-mxkop>
      <label>Naam<input class="in" name="naam" maxlength="80" value="${esc(M.naam||'')}"></label>
      <label>Versie<input class="in" name="versie" maxlength="20" value="${esc(M.versie||'')}"></label>
      <label>Status<select class="in" name="status"><option value="concept"${M.status==='concept'?' selected':''}>Concept</option><option value="vastgesteld"${M.status!=='concept'?' selected':''}>Vastgesteld</option></select></label>
      <label class="mx-breed">Verantwoording<textarea class="in" name="bron" rows="2" maxlength="500">${esc(M.bron||'')}</textarea></label>
      <label class="mx-breed">Beslisregel per vak<textarea class="in" name="beslisregel" rows="2" maxlength="400">${esc(M.beslisregel||'')}</textarea></label>
      <div class="row mx-breed"><button class="btn sm">Gegevens opslaan</button><span class="muted">Laatst gewijzigd ${M.gewijzigd?fmtD(M.gewijzigd):'onbekend'}</span></div></form>
    <div class="opl-mxw"><table class="opl-mx mx-lijst"><thead><tr><th>Toets</th><th>Vak</th><th>Soort</th><th>Belang</th><th>Datum</th><th>Vragen / criteria</th><th>Weging</th><th aria-label="Acties"></th></tr></thead><tbody>
    ${M.toetsen.length?M.toetsen.map((x,i)=>{const p=P.toetsen.find(t=>t.id===x.id);return`<tr><td>${esc(x.naam)}</td><td>${esc(vakNaam(x.vak)||'–')}</td><td>${x.soort==='summatief'?'Summatief':'Formatief'}</td><td>${MX_STAKES[x.stakes]||'–'}</td><td>${x.datum?fmtD(x.datum):`<span class="muted">${p?fmtD(p.datum):''} (automatisch)</span>`}</td><td>${mxTot(x)||'–'}</td><td>${esc(x.weging===''?'–':String(x.weging))}</td><td class="mx-act"><button class="btn ghost sm" data-mxbew="${i}">Bewerken</button><button class="btn ghost sm" data-mxweg="${i}" aria-label="${esc(x.naam)} verwijderen">Verwijderen</button></td></tr>`}).join(''):'<tr><td colspan="8" class="leeg">Nog geen toetsen. Voeg er een toe; tot die tijd toont de tijdlijn het concept.</td></tr>'}
    </tbody></table></div>
    <div class="row"><button class="btn sm" data-mxnieuw>Toets toevoegen</button></div>`
   :`<p class="opl-sub"><span class="pill warn">Geen toetsmatrijs</span> De tijdlijn toont nu een concept op basis van de leerlijn. Plaats de moderne matrijs, importeer een bestand of begin met een lege matrijs.</p>`}
   <div class="mx-acties">
     <button class="btn ghost sm" data-mxmodern>${M?'Vervangen door de moderne matrijs':'Moderne matrijs plaatsen'}</button>
     <button class="btn ghost sm" data-mximp>${M?'Vervangen door een bestand':'Bestand importeren'}</button>
     ${M?'<button class="btn ghost sm" data-mxexp>Exporteren (JSON)</button><button class="btn ghost sm mx-gevaar" data-mxalles>Hele matrijs verwijderen</button>':'<button class="btn ghost sm" data-mxleeg>Lege matrijs</button>'}
     ${v?`<button class="btn ghost sm" data-mxterug>Ongedaan maken: ${esc(v.melding||'laatste wijziging')}</button>`:''}
   </div>
   ${ar.length?`<details class="mx-arch"><summary>Archief: ${ar.length} ${ar.length===1?'uitslag':'uitslagen'} van vervallen toetsen</summary><ul>${ar.slice(-30).reverse().map(a=>`<li>${esc(a.naam)}${a.vak?' · '+esc(vakNaam(a.vak)):''}${a.uitslag?' · uitslag '+esc(a.uitslag.score||(a.uitslag.behaald?'behaald':a.uitslag.behaald===false?'niet behaald':'ingevoerd')):' · gemaakt'} · vervallen op ${fmtD(a.tot)}</li>`).join('')}</ul></details>`:''}
  </div>`)}
function mxRij(r){return`<tr data-ow="${esc(JSON.stringify(r.onderwerpen||[]))}"><td><input class="in" name="o" maxlength="120" value="${esc(r.onderwerp||'')}" aria-label="Onderwerp" placeholder="Onderwerp"></td><td><textarea class="in" name="l" maxlength="300" rows="3" aria-label="Leerdoel" placeholder="De lerende kan …">${esc(r.leerdoel||'')}</textarea></td>${BL.map(b=>`<td><input class="in mx-n" type="number" min="0" max="500" step="1" name="${b.k}" value="${+r[b.k]||0}" aria-label="${b.n}"></td>`).join('')}<td><button type="button" class="icobtn" data-mxrijweg aria-label="Rij verwijderen">✕</button></td></tr>`}
function mxToetsForm(i){const M=S.opl.matrijs;if(!M)return;const x=i>=0?M.toetsen[i]:{naam:'',vak:S.vak||(S.vakken[0]||{}).id||'',soort:'formatief',stakes:'laag',datum:'',vorm:'',duur:'',weging:'',cesuur:'',feedback:'',matrijs:[]};if(!x)return;
  const opt=(a,w)=>a.map(([k,n])=>`<option value="${esc(k)}"${k===w?' selected':''}>${esc(n)}</option>`).join('');
  mxModal(i>=0?'Toets bewerken':'Toets toevoegen',`<form class="mx" data-mxtoets="${i}">
    <div class="mx-tf">
      <label class="mx-2">Naam<input class="in" name="naam" maxlength="80" required value="${esc(x.naam)}"></label>
      <label>Vak<select class="in" name="vak">${opt(S.vakken.map(v=>[v.id,v.naam]),x.vak)}</select></label>
      <label>Soort<select class="in" name="soort">${opt([['formatief','Formatief'],['summatief','Summatief']],x.soort)}</select></label>
      <label class="mx-2">Belang<select class="in" name="stakes">${opt(Object.keys(MX_STAKES).map(k=>[k,MX_STAKES[k]+': '+MX_STAKES_UITLEG[k]]),x.stakes)}</select></label>
      <label><span>Datum <span class="muted">(leeg = automatisch)</span></span><input class="in" type="date" name="datum" value="${esc(x.datum||'')}"></label>
      <label>Week in het vak <span class="muted">(leeg = eind)</span><input class="in" type="number" min="1" max="52" name="week" value="${x.week||''}"></label>
      <label>Weging<input class="in" name="weging" maxlength="20" value="${esc(x.weging===''?'':String(x.weging))}" placeholder="Bijv. 40%"></label>
      <label>Duur<input class="in" name="duur" maxlength="40" value="${esc(x.duur||'')}" placeholder="Bijv. 60 min"></label>
      
      <label class="mx-3">Vorm<input class="in" name="vorm" maxlength="120" value="${esc(x.vorm||'')}"></label>
      <label class="mx-breed">Cesuur<input class="in" name="cesuur" maxlength="160" value="${esc(x.cesuur||'')}"></label>
      <label class="mx-breed">Feedback<textarea class="in" name="feedback" rows="2" maxlength="400">${esc(x.feedback||'')}</textarea></label>
    </div>
    <div class="opl-mxw"><table class="opl-mx mx-rijen"><thead><tr><th>Onderwerp</th><th>Leerdoel</th>${BL.map(b=>`<th title="${esc(b.v)}">${b.n}</th>`).join('')}<th aria-label="Verwijderen"></th></tr></thead><tbody>${(x.matrijs||[]).map(mxRij).join('')}</tbody>
      <tfoot><tr><th colspan="2">Totaal <span class="mx-som">${mxTot(x)}</span></th>${BL.map(b=>`<th data-mxs="${b.k}">${(x.matrijs||[]).reduce((a,r)=>a+(+r[b.k]||0),0)}</th>`).join('')}<th></th></tr></tfoot></table></div>
    <div class="row"><button type="button" class="btn ghost sm" data-mxrij>Rij toevoegen</button><button type="button" class="btn ghost sm" data-mxvak>Onderwerpen van het vak overnemen</button></div>
    <div class="row mx-acties"><button class="btn sm">Opslaan</button><button type="button" class="btn ghost sm" data-mxterugnaar>Annuleren</button></div></form>`);
  $('#mBody [name="naam"]')?.focus()}
function mxSom(f){BL.forEach(b=>{const s=mxIn(`tbody [name="${b.k}"]`,f).reduce((a,i)=>a+(Math.max(0,+i.value)||0),0),c=f.querySelector(`[data-mxs="${b.k}"]`);if(c)c.textContent=s});
  const t=f.querySelector('.mx-som');if(t)t.textContent=mxIn('tbody .mx-n',f).reduce((a,i)=>a+(Math.max(0,+i.value)||0),0)}
function mxToetsOpslaan(f){const M=mxKloon(S.opl.matrijs),i=+f.dataset.mxtoets,g=n=>f.elements[n].value.trim();
  if(!g('naam'))return agToast('Geef de toets een naam.');
  const rows=mxIn('tbody tr',f).map(tr=>{const q=n=>tr.querySelector(`[name="${n}"]`).value.trim();let ow=[];try{ow=JSON.parse(tr.dataset.ow||'[]')}catch(e){}
    const o={onderwerp:q('o'),leerdoel:q('l')};if(ow.length)o.onderwerpen=ow;BL.forEach(b=>o[b.k]=+q(b.k));return o});
  const t={id:i>=0?M.toetsen[i].id:mxId(),naam:g('naam'),vak:g('vak'),soort:g('soort'),stakes:g('stakes'),datum:g('datum'),week:g('week'),dag:i>=0?M.toetsen[i].dag:null,vorm:g('vorm'),duur:g('duur'),weging:g('weging'),cesuur:g('cesuur'),feedback:g('feedback'),matrijs:rows};
  if(i>=0)M.toetsen[i]=t;else M.toetsen.push(t);
  const r=mxNormaliseer(Object.assign(M,{status:M.status}),true);if(r.fout)return agToast('Niet opgeslagen: '+r.fout+'.');
  mxVervang(r.m,`toets "${t.naam}" ${i>=0?'bewerkt':'toegevoegd'}`);mxBeheer();agToast(i>=0?'Toets opgeslagen.':'Toets toegevoegd.')}
function mxExporteer(){const M=S.opl.matrijs;if(!M)return;const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(Object.assign({_uitleg:'Toetsmatrijs van A.I.D, Agent. Pas aan en importeer via Voortgang › Toetsmatrijs beheren. soort: formatief of summatief; stakes: laag, midden of hoog; datum: JJJJ-MM-DD of leeg (automatisch); per rij het aantal vragen per denkniveau van Bloom.'},M),null,2)],{type:'application/json'}));
  const sl=(M.naam||'opleiding').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').replace(/^toetsmatrijs-?/,'');a.download=`toetsmatrijs-${sl?sl+'-':''}${M.versie?M.versie.replace(/[^\w.]+/g,'-')+'-':''}${ymd(new Date())}.json`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
function mxGevolg(r){return[r.gearch?`${r.gearch} ${r.gearch===1?'uitslag':'uitslagen'} naar het archief`:'',r.uitAg?`${r.uitAg} uit de agenda`:''].filter(Boolean).join(', ')}
document.addEventListener('submit',e=>{const f=e.target;
  if(f.matches('[data-mxkop]')){e.preventDefault();const M=mxKloon(S.opl.matrijs);['naam','versie','status','bron','beslisregel'].forEach(k=>M[k]=f.elements[k].value.trim());
    const r=mxNormaliseer(M,true);if(r.fout)return agToast('Niet opgeslagen: '+r.fout+'.');r.m.status=M.status==='concept'?'concept':'vastgesteld';mxVervang(r.m,'gegevens van de matrijs gewijzigd');mxBeheer();agToast('Gegevens opgeslagen.')}
  else if(f.matches('[data-mxtoets]')){e.preventDefault();mxToetsOpslaan(f)}});
document.addEventListener('input',e=>{const f=e.target.closest('[data-mxtoets]');if(f&&e.target.classList.contains('mx-n'))mxSom(f)});
document.addEventListener('click',e=>{const b=e.target.closest('#modal button, [data-mxopen]');if(!b)return;const d=b.dataset;
  if('mxopen' in d)return mxBeheer();
  if('mxbew' in d)return mxToetsForm(+d.mxbew);
  if('mxnieuw' in d)return mxToetsForm(-1);
  if('mxterugnaar' in d)return mxBeheer();
  if('mxweg' in d){const M=mxKloon(S.opl.matrijs),x=M.toetsen[+d.mxweg];if(!x)return;
    if(!confirm(`"${x.naam}" verwijderen uit de toetsmatrijs? Een uitslag gaat naar het archief. Je kunt dit direct ongedaan maken.`))return;
    M.toetsen.splice(+d.mxweg,1);const r=mxVervang(M,`toets "${x.naam}" verwijderd`);mxBeheer();return agToast('Toets verwijderd'+(mxGevolg(r)?' ('+mxGevolg(r)+')':'')+'.')}
  if('mxalles' in d){const n=S.opl.matrijs.toetsen.length;
    if(!confirm(`De hele toetsmatrijs verwijderen? Alle ${n} toetsen verdwijnen uit de tijdlijn en de agenda; uitslagen gaan naar het archief. De tijdlijn toont daarna het concept. Je kunt dit direct ongedaan maken.`))return;
    const r=mxVervang(null,'matrijs verwijderd');mxBeheer();return agToast('Toetsmatrijs verwijderd'+(mxGevolg(r)?' ('+mxGevolg(r)+')':'')+'.')}
  if('mxmodern' in d){if(S.opl.matrijs&&!confirm('De huidige toetsmatrijs in zijn geheel vervangen door de moderne matrijs? Uitslagen van toetsen die vervallen gaan naar het archief. Je kunt dit direct ongedaan maken.'))return;
    const r=mxVervang(mxModern(),'moderne matrijs geplaatst');mxBeheer();return agToast('Moderne toetsmatrijs geplaatst'+(mxGevolg(r)?' ('+mxGevolg(r)+')':'')+'.')}
  if('mxleeg' in d){mxVervang({naam:'Toetsmatrijs',versie:'',status:'concept',bron:'',beslisregel:'',opleiding:null,toetsen:[]},'lege matrijs aangemaakt');return mxBeheer()}
  if('mximp' in d)return $('#oplFile').click();
  if('mxexp' in d)return mxExporteer();
  if('mxterug' in d){mxTerug();return mxBeheer()}
  if('mxrij' in d){const tb=b.closest('form').querySelector('tbody');tb.insertAdjacentHTML('beforeend',mxRij({}));tb.lastElementChild.querySelector('input').focus();return}
  if('mxrijweg' in d){const f=b.closest('form');b.closest('tr').remove();return mxSom(f)}
  if('mxvak' in d){const f=b.closest('form'),tb=f.querySelector('tbody'),al=new Set(mxIn('tbody tr',f).flatMap(tr=>{let ow=[];try{ow=JSON.parse(tr.dataset.ow||'[]')}catch(e){}return[tr.querySelector('[name="o"]').value.trim(),...ow]}));
    const nw=vakTopics(f.elements.vak.value).filter(t=>!al.has(t));nw.forEach(t=>tb.insertAdjacentHTML('beforeend',mxRij({onderwerp:t,onderwerpen:[t]})));return agToast(nw.length?`${nw.length} onderwerpen toegevoegd.`:'Alle onderwerpen van dit vak staan er al in.')}});

$('#oplVG').addEventListener('submit',e=>{const f=e.target.closest('[data-tl-form]');if(!f)return;e.preventDefault();const id=OPL_SEL;if(!id)return;
  const sc=f.score.value.trim().slice(0,20),bh=f.behaald.value,op=f.opm.value.trim().slice(0,200);if(!sc&&bh===''){agToast('Vul een score in of kies een resultaat.');return f.score.focus()}
  S.opl.uitslag=S.opl.uitslag||{};S.opl.uitslag[id]={score:sc,behaald:bh===''?null:bh==='1',opm:op,datum:ymd(new Date())};S.opl.gedaan[id]=S.opl.gedaan[id]||ymd(new Date());OPL_EDIT=false;save();renderOpl();agToast('Uitslag opgeslagen.')});
$('#oplVG').addEventListener('keydown',e=>{const p=e.target.closest('.tl-p');if(!p||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();
  const all=$$('#oplVG .tl-p'),i=all.indexOf(p),j=e.key==='Home'?0:e.key==='End'?all.length-1:Math.max(0,Math.min(all.length-1,i+(e.key==='ArrowRight'?1:-1)));OPL_SEL=all[j].dataset.tl;OPL_EDIT=false;renderOpl();$(`#oplVG .tl-p[data-tl="${CSS.escape(OPL_SEL)}"]`)?.focus()});
$('#oplVG').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.tl!==undefined){OPL_SEL=b.dataset.tl;OPL_EDIT=false;renderOpl();const scroll=b.hasAttribute('data-tl-scroll');const t=$(`#oplVG .tl-p[data-tl="${CSS.escape(OPL_SEL)}"]`);if(scroll){$('#oplVG .tl').scrollIntoView({behavior:'smooth',block:'start'})}t&&t.focus({preventScroll:scroll});return}
  if(b.dataset.tlGa!==undefined){const P=oplPlan(),pts=oplPunten(P),x=pts[+b.dataset.tlGa];if(x){OPL_SEL=x.id;OPL_EDIT=false;renderOpl()}return}
  if(b.hasAttribute('data-tl-uitedit')){OPL_EDIT=true;renderOpl();$('#oplVG [data-tl-form] input')?.focus();return}
  if(b.hasAttribute('data-tl-uitweg')){if(confirm('Deze uitslag verwijderen?')){delete S.opl.uitslag[OPL_SEL];delete S.opl.gedaan[OPL_SEL];save();renderOpl()}return}
  if(b.closest('.oh-dd')){const d=b.closest('details');if(d)d.open=false}
  if(b.id==='oplEdit')return oplAanpassen();
  if(b.id==='oplImp')return mxBeheer();
  if(b.id==='oplAg'){const P=oplPlan(),t=ymd(new Date());let n=0;P.toetsen.filter(x=>x.datum>=t).forEach(x=>{const id='eopl-'+x.id;if(S.agenda.some(a=>a.id===id))return;S.agenda.push({id,date:x.datum,time:'09:00',kind:'Toets',title:`${x.soort==='formatief'?'Formatieve':'Summatieve'} toets ${vakNaam(x.vak)}`,done:false});n++});save();refreshAll();return agToast(n?`${n} toetsmomenten in je agenda gezet.`:'Alle komende toetsen staan al in je agenda.')}
  if(b.dataset.oplMx)return oplToonMatrijs(b.dataset.oplMx);
  if(b.dataset.oplOef){setVak(b.dataset.oplOef);go('oef');const m=$('[data-m=mix]');if(m)m.click();return}
  if(b.dataset.oplAf){const id=b.dataset.oplAf;if(S.opl.gedaan[id])delete S.opl.gedaan[id];else S.opl.gedaan[id]=ymd(new Date());save();renderOpl()}});

/* ---------- doelen & profiel ---------- */
const smart=(t,d)=>({S:t.split(/\s+/).length>=5,M:/\d/.test(t),T:!!d||/\b(binnen|uiterlijk|voor (de|het|eind)|deze week|weken|dagen|maand)\b/i.test(t)});

$('#gAdd').onclick=()=>{const t=$('#gTxt').value.trim();if(!t)return;const d=$('#gDate').value;$('#gTxt').value='';$('#gDate').value='';
  const s=smart(t,d);S.goals.push({id:'g'+now(),t,d,p:0});save();refreshAll();
  $('#gHint').innerHTML=s.S&&s.M&&s.T?'<span style="color:var(--ok)">Voldoet aan SMART</span>':'Tip van '+BN()+': '+[!s.S&&'maak het specifieker',!s.M&&'voeg een getal toe',!s.T&&'kies een deadline'].filter(Boolean).join(', ')};
$('#gTxt').oninput=e=>{const s=smart(e.target.value,$('#gDate').value);$('#gHint').innerHTML=`<span class="smart" style="display:inline-flex">${['S','M','T'].map(k=>`<span class="${s[k]?'y':''}">${k}</span>`).join('')}</span> specifiek · meetbaar · tijdgebonden`};
function renderGoals(){
  $('#goals').innerHTML=S.goals.length?S.goals.map(g=>{const s=smart(g.t,g.d),dl=g.d?Math.ceil((parse(g.d)-parse(ymd(new Date())))/DAY):null;
    return`<div class="goal"><div><div class="t ${g.p>=100?'done':''}">${esc(g.t)}</div><div class="row" style="margin-top:6px"><span class="smart">${['S','M','T'].map(k=>`<span class="${s[k]?'y':''}">${k}</span>`).join('')}</span>${dl!==null?`<span class="pill ${dl<0?'bad':dl<4?'warn':'ac'}">${dl<0?'verlopen':dl===0?'vandaag':dl+' dagen'}</span>`:''}</div></div>
    <div class="row"><input type="range" aria-label="Voortgang doel" min="0" max="100" step="10" value="${g.p}" data-g="${g.id}"><b style="width:40px">${g.p}%</b><button class="act" data-gd="${g.id}">✕</button></div></div>`}).join(''):'<div class="empty">Nog geen doelen. Wat wil jij bereiken? '+BN()+' helpt je het SMART te maken.</div>';
}
$('#goals').oninput=e=>{const id=e.target.dataset.g;if(!id)return;const g=S.goals.find(x=>x.id===id);g.p=+e.target.value;e.target.nextElementSibling.textContent=g.p+'%'};
$('#goals').onchange=e=>{const id=e.target.dataset.g;if(!id)return;const g=S.goals.find(x=>x.id===id);if(g.p>=100&&!g.pf){g.pf=true;pf('doel','Doel bereikt',`Leerdoel behaald: “${g.t}”${g.d?` (deadline ${g.d})`:''}.`)}save();refreshAll();if(g.p>=100){go('les');teacher(`Doel bereikt: <b>${esc(g.t)}</b>. Wat heeft je geholpen om dit te halen? En wat wordt je volgende doel?`)}};
$('#goals').onclick=e=>{const id=e.target.dataset.gd;if(!id)return;S.goals=S.goals.filter(g=>g.id!==id);save();refreshAll()};
function syncProfile(){
  const p=S.profile;$('#pNaam').value=p.naam;$('#pVak').value=p.vak;$('#pExam').value=p.exam;$('#pSessie').value=p.sessie;$('#pTijd').value=p.tijd;$('#pWeek').value=p.week;$('#pEisen').value=p.eisen;$('#pToon').value=p.toon;
  $$('.tog').forEach(t=>t.classList.toggle('on',!!p[t.dataset.k]));
}
[['#pNaam','naam'],['#pVak','vak'],['#pExam','exam'],['#pSessie','sessie',Number],['#pTijd','tijd'],['#pWeek','week',Number],['#pEisen','eisen'],['#pToon','toon']].forEach(([s,k,f])=>{$(s).onchange=e=>{S.profile[k]=f?f(e.target.value):e.target.value;save();if(k==='sessie'&&!tm.run)setTimer(S.profile.sessie);refreshAll()}});
$$('.tog').forEach(t=>t.onclick=()=>{const k=t.dataset.k;S.profile[k]=!S.profile[k];save();syncProfile()});
$('#pSpraakSrv').onchange=e=>{S.profile.cloudSpraak=e.target.value==='server';save();renderSpeechSetting()};renderSpeechSetting();
$('#bkBtn').onclick=()=>go('prod');$('#rsBtn').onclick=importDialog;$('#npBtn').onclick=newProfile;
$('#resetBtn').onclick=()=>{if(!confirm('Alle voortgang, doelen en agenda wissen? Je portfolio blijft bewaard: dat kan niet gewist worden.'))return;const keep=S.portfolio;S=fresh();S.portfolio=keep;save();location.reload()};

/* ---------- focus timer ---------- */

function renderToday(){renderTodos()}
function refreshSide(){const d=dueCards().length,b=$('#dueBadge');if(b){b.textContent=d||'';b.style.display=d?'':'none'}}
function renderBoxes(){const VC=vakCards();$('#boxes').innerHTML=[1,2,3,4,5].map(b=>{const n=VC.filter(c=>c.box===b).length;return`<div class="lb"><b>${n}</b><small>bak ${b} · ${["","< 2 d","2–4 d","4–10 d","10–25 d","> 25 d"][b]}</small><div class="bar" style="margin-top:8px"><i style="width:${n/S.cards.length*100}%"></i></div></div>`}).join('')}
document.addEventListener('keydown',e=>{const t=e.target.closest&&e.target.closest('.tog');if(t&&(e.key===' '||e.key==='Enter')){e.preventDefault();t.click()}});
function refreshAll(){if(typeof renderKoppelInst==='function'){renderKoppelInst();kpStuur()}if(typeof prAuto==='function'){prAuto();if(document.querySelector('#v-prod.show')){PR_LIJST=null;renderProducten()}}renderBotName();renderVakken();renderAI();renderAgentAdvies();if($('#v-spel.show'))renderSpel();renderProfiles();renderIns();if($('#rdList'))renderRadio();refreshSide();renderToday();renderBoxes();renderWeek();renderProgress();renderGoals();renderWorkspace();renderIG();renderLL();renderJourney();renderPF();renderThread();renderDeskTopics();if(window.ccna)ccna.herteken()}

/* ---------- lesstof: inlezen & kaarten maken ---------- */
const PRON=/^(het|dit|dat|er|hij|zij|ze|je|jij|ik|we|wij|u|deze|die|daar|hier|wat|dan|zo|men|iets|alles|niet|ook|wie|waar|hoe|dus|maar|en|of)$/i;
function extractCards(text,src,name){
  const lines=text.replace(/\r/g,'').split('\n').map(l=>l.trim());
  const secs=[];let cur={h:'',p:[]};
  const isHead=(l,nx)=>/^#{1,6}\s/.test(l)||(/^\d+(\.\d+)*\.?\s+\S/.test(l)&&l.length<70&&!/[.;:?!]$/.test(l))||(l.length>=3&&l.length<60&&!/[.,;:?!]$/.test(l)&&nx.length>60&&/^[A-ZÀ-Ý0-9]/.test(l));
  lines.forEach((l,i)=>{if(!l)return;let nx='';for(let j=i+1;j<lines.length;j++)if(lines[j]){nx=lines[j];break}
    if(isHead(l,nx)){if(cur.p.length||cur.h)secs.push(cur);cur={h:l.replace(/^#+\s*/,'').replace(/^\d+(\.\d+)*\.?\s+/,'').replace(/[*_`]/g,'').trim(),p:[]}}
    else cur.p.push(l.replace(/^[-*•]\s*/,''))});
  secs.push(cur);
  const out=[],seen=new Set(),base=now().toString(36);
  const add=(topic,q,a,ex)=>{topic=(topic||'').replace(/[*_`"“”]/g,'').trim();a=(a||'').trim();const k=topic.toLowerCase();
    if(topic.length<2||seen.has(k)||a.length<20||out.length>=80)return;seen.add(k);
    out.push({id:'c'+base+'_'+out.length,src,topic:topic.slice(0,60),q,a:a.length>450?a.slice(0,450).replace(/\s+\S*$/,'')+'…':a,ex:(ex||'').slice(0,250),box:1,due:0,seen:0})};
  const sent=t=>(t.match(/[^.!?]+[.!?]+["”')]?|[^.!?]+$/g)||[]).map(x=>x.trim()).filter(Boolean);
  let part=0;
  secs.forEach(s=>{
    const body=s.p.join(' ').replace(/\s+/g,' ').trim();if(!body)return;
    const ss=sent(body),ex=ss.find(x=>/bijvoorbeeld|zoals|bijv\.|bv\.|denk aan/i.test(x))||'';
    if(s.h)add(s.h,`Leg in je eigen woorden uit: ${s.h}`,ss.slice(0,3).join(' '),ex);
    else for(let i=0;i<ss.length;i+=4){part++;const ch=ss.slice(i,i+4);add(`${name.replace(/\.[^.]+$/,'')} · deel ${part}`,`Wat zijn de kernpunten van: “${ch[0].split(' ').slice(0,10).join(' ')}…”?`,ch.join(' '),'')}
    s.p.forEach(l=>{const m=l.match(/^([^:]{2,50}):\s+(.{20,})$/);if(m&&!/^(let op|tip|opmerking|voorbeeld|noot|bron)$/i.test(m[1].trim()))add(m[1],`Wat betekent “${m[1].trim()}”?`,m[2],'')});
    let nd=0;
    ss.forEach(x=>{if(nd>=3)return;const m=x.match(/^(?:een |de |het )?([^,;:()]{3,45}?)\s+(is|zijn|betekent|houdt in dat|noemen we|heet|wordt genoemd)\s+(.{12,})$/i);if(!m)return;
      const term=m[1].trim();if(term.split(' ').length>5||PRON.test(term)||PRON.test(term.split(' ')[0]))return;
      const v=m[2].toLowerCase();add(term.charAt(0).toUpperCase()+term.slice(1),v==='zijn'?`Wat zijn ${term}?`:v==='betekent'?`Wat betekent ${term}?`:`Wat is ${term}?`,x,'');nd++});
  });
  return out;
}
function addSource(name,type,text){
  text=(text||'').replace(/\r/g,'').trim();
  if(text.length<20){teacher(`Ik kon in <b>${esc(name)}</b> (bijna) geen tekst vinden. Is het misschien een scan? Probeer een tekstversie of spreek de stof in.`);return null}
  const id='s'+now().toString(36)+Math.random().toString(36).slice(2,5),cards=extractCards(text,id,name);
  const tv=(document.getElementById('lsVak')||{}).value||S.vak;
  const s={id,name,type,added:ymd(new Date()),chars:text.length,text:text.slice(0,200000),vak:tv};
  const hadSeed=S.sources.some(x=>x.id==='seed')&&!S.sources.some(x=>x.id!=='seed');
  S.sources.push(s);S.cards.push(...cards);IDB.put(srcKey(id),s.text).catch(()=>{});save();refreshAll();showResult(s,cards);
  const btns=cards.length?[['Start les',()=>startLesson(cards[0])],['Naar werkplaats',()=>go('wp')]]:[];
  if(hadSeed&&cards.length)btns.push(['Voorbeeldmodule weghalen',()=>{S.sources=S.sources.filter(x=>x.id!=='seed');S.cards=S.cards.filter(c=>c.src!=='seed');S.tasks=S.tasks.filter(t=>!SEED.some(q=>q[0]===t.topic));S.agenda=S.agenda.filter(e=>!['e1','e3'].includes(e.id));save();refreshAll();teacher('De voorbeeldmodule is weg. Vanaf nu werk ik alleen met jouw lesstof.')}]);
  teacher(`Ik heb <b>${esc(name)}</b> gelezen en er <b>${cards.length}</b> onderwerpen uit gehaald. Die staan nu als vragen in je herhaalbakken en op je takenlijst.${hadSeed&&cards.length?' Wil je de voorbeeldmodule weghalen, zodat ik alleen jouw stof gebruik?':''}`,{buttons:btns});
  return s;
}
function showResult(s,cards){
  const r=$('#lsResult');r.style.display='';
  r.innerHTML=`<h4>${BN()} heeft “${esc(s.name)}” gelezen <span class="pill ok">${cards.length} onderwerpen</span></h4>
  ${cards.length?cards.slice(0,40).map(c=>`<div class="sk"><span class="e">❓</span><div class="tx">${esc(c.q)}<small>${esc(c.a.slice(0,150))}${c.a.length>150?'…':''}</small></div><button class="act" data-dc="${c.id}" title="Deze kaart weghalen">✕</button></div>`).join(''):'<p class="muted">Ik kon er nog geen vragen uit halen. Gebruik koppen of regels als “Begrip: uitleg”, of voeg zelf kaarten toe bij Oefenen.</p>'}
  <div class="row" style="margin-top:12px">${cards.length?`<button class="btn sm" data-lsles="${s.id}">Start les uit deze stof</button>`:''}<button class="btn ghost sm" data-gowp>Naar werkplaats</button></div>`;
}
$('#lsResult').onclick=e=>{const d=e.target.dataset;
  if(d.dc){S.cards=S.cards.filter(c=>c.id!==d.dc);save();e.target.closest('.sk').remove();refreshAll();return}
  if(d.lsles){const c=S.cards.find(c=>c.src===d.lsles);if(c)startLesson(c);return}
  if('gowp' in d)go('wp')};
/* eerst de meegeleverde kopie (offline), alleen als die ontbreekt via internet */
async function loadLib(local,remote){try{await loadScript(local);return true}catch(e){await loadScript(remote);return false}}
function loadScript(src){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('hulpbibliotheek kon niet laden (geen internet?)'));document.head.append(s)})}
async function readFile(f){
  const ext=f.name.split('.').pop().toLowerCase();
  if(ext==='pdf'){
    if(!window.pdfjsLib){const loc=await loadLib('vendor/pdf.min.js','https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');pdfjsLib.GlobalWorkerOptions.workerSrc=loc?'vendor/pdf.worker.min.js':'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'}
    const pdf=await pdfjsLib.getDocument({data:await f.arrayBuffer()}).promise,pages=[];
    for(let i=1;i<=pdf.numPages;i++){const tc=await (await pdf.getPage(i)).getTextContent();let line='',lines=[],lastY=null;
      tc.items.forEach(it=>{const y=it.transform[5];if(lastY!==null&&Math.abs(y-lastY)>2){lines.push(line.trim());line=''}line+=it.str;lastY=y});lines.push(line.trim());pages.push(lines.join('\n'))}
    return pages.join('\n\n');
  }
  if(ext==='docx'){if(!window.mammoth)await loadLib('vendor/mammoth.browser.min.js','https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js');return (await mammoth.extractRawText({arrayBuffer:await f.arrayBuffer()})).value}
  return await f.text();
}
async function importFiles(files){
  const d=$('#drop'),old=d.innerHTML;
  for(const f of files){
    d.querySelector('b').textContent=`${BN()} leest ${f.name}…`;
    try{addSource(f.name,f.name.split('.').pop().toUpperCase(),await readFile(f))}
    catch(e){teacher(`Ik kon <b>${esc(f.name)}</b> niet lezen: ${esc(e.message)}.`)}
  }
  d.innerHTML=old;$('#file').onchange=fileChange;
}
const fileChange=e=>{importFiles([...e.target.files]);e.target.value=''};
$('#file').onchange=fileChange;
$('#drop').onclick=e=>{if(e.target.id!=='file')$('#file').click()};
$('#drop').ondragover=e=>{e.preventDefault();$('#drop').classList.add('over')};
$('#drop').ondragleave=()=>$('#drop').classList.remove('over');
$('#drop').ondrop=e=>{e.preventDefault();$('#drop').classList.remove('over');importFiles([...e.dataTransfer.files])};
$('#toLs').onclick=()=>go('ls');

/* lesstof via spraak: dicteren + opnemen met transcriptie */
let lsSpoken=false,lsRec=null;
$('#lsSpeechInfo').textContent=SR?'spraak → tekst in het Nederlands':'spraak-naar-tekst werkt niet in deze browser (wel in Chrome/Safari)';
dictate($('#lsMic'),$('#lsText'));
$('#lsMic').addEventListener('click',()=>lsSpoken=true);
$('#lsRec').onclick=async()=>{
  if(lsRec){if(lsRec.sr)lsRec.sr.stop();setTimeout(()=>lsRec&&lsRec.mr.state!=='inactive'&&lsRec.mr.stop(),350);return}
  if(!navigator.mediaDevices||!window.MediaRecorder){$('#lsSpeechInfo').textContent='Opnemen wordt niet ondersteund in deze browser';return}
  let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){$('#lsSpeechInfo').textContent='Geen toegang tot de microfoon: sta hem toe in je browser';return}
  
  lsSpoken=true;
  const mr=new MediaRecorder(stream),chunks=[],t0=now(),base=$('#lsText').value.trim();
  lsRec={mr};
  mr.ondataavailable=e=>e.data.size&&chunks.push(e.data);
  mr.onstop=()=>{stream.getTracks().forEach(t=>t.stop());clearInterval(lsRec.iv);
    const url=URL.createObjectURL(new Blob(chunks,{type:mr.mimeType||'audio/webm'}));
    $('#lsAudio').insertAdjacentHTML('beforeend',`<div class="row" style="margin-top:10px"><audio controls src="${url}" style="height:34px;flex:1;min-width:0"></audio><a class="act" href="${url}" download="lesstof-opname.webm">⬇ Bewaar opname</a></div>`);
    lsRec=null;$('#lsRecbar').classList.remove('show');$('#lsRec').textContent='Opnemen';$('#lsRec').classList.remove('live');liveUit()};
  mr.start();
  lsRec.sr=listen(t=>{$('#lsText').value=(base?base+' ':'')+t});
  lsRec.iv=setInterval(()=>{const s=Math.floor((now()-t0)/1000);$('#lsRecTime').textContent=Math.floor(s/60)+':'+z(s%60)},250);
  $('#lsRecbar').classList.add('show');$('#lsRec').textContent='Stop opname';$('#lsRec').classList.add('live');liveAan($('#lsRec'),'Opnemen','Lesstof opnemen');
};
$('#lsSave').onclick=()=>{
  const t=$('#lsText').value.trim();if(t.length<20){$('#lsText').focus();$('#lsText').placeholder='Er is nog (bijna) geen tekst. Dicteer, neem op of typ eerst je lesstof.';return}
  const name=$('#lsName').value.trim()||`Ingesproken lesstof ${new Date().getDate()} ${MAAND[new Date().getMonth()]}`;
  if(addSource(name,lsSpoken?'SPRAAK':'TEKST',t)){$('#lsText').value='';$('#lsName').value='';$('#lsAudio').innerHTML='';lsSpoken=false}
};

/* agent-geheugen doorzoeken */


const srcName=id=>(S.sources.find(s=>s.id===id)||{}).name||'lesstof';


/* bronnen bekijken */
document.addEventListener('click',e=>{if(e.target.closest('[data-rename]'))renameBot()});

document.getElementById('pFs').onchange=e=>{S.profile.fs=Number(e.target.value);save();applyFs();setTimeout(fitDesk,50)};applyFs();
document.getElementById('pBot').onchange=e=>{const v=e.target.value.trim();if(!v){e.target.value=BN();return}S.profile.bot=v;save();refreshAll()};
/* info-knop: één uitlegvenster voor de hele app */
/* Rijke uitleg in het info-venster (data-tiphtml) */
const TIPS_HTML={bloom:()=>{const lagen=[...BL].reverse(),n=lagen.length,W=360,H=222,top=2,lh=(H-top)/n;
  let svg=`<svg class="bpir" viewBox="0 0 ${W} ${H}" role="img" aria-label="Piramide van Bloom: van onder naar boven onthouden, begrijpen, toepassen, analyseren, evalueren, creëren">`;
  const wt=120,ww=i=>wt+(W-wt)*i/n;
  lagen.forEach((b,i)=>{const y0=top+i*lh,y1=y0+lh-2,w0=ww(i),w1=ww(i+1),x=v=>W/2+v/2,xl=v=>W/2-v/2,a=.95-i*.1;
    svg+=`<polygon points="${xl(w0)},${y0} ${x(w0)},${y0} ${x(w1)},${y1} ${xl(w1)},${y1}" fill="rgba(168,69,60,${a.toFixed(2)})"/>`;
    svg+=`<text x="${W/2}" y="${(y0+y1)/2+4}" text-anchor="middle" fill="#fff" font-size="12" font-weight="600">${n-i} · ${b.n}</text>`});
  svg+='</svg>';
  return`<p><b>Taxonomie van Bloom</b>: een indeling van denken in zes niveaus, van eenvoudig naar complex. Bedacht door Benjamin Bloom (1956) en in 2001 herzien door Anderson en Krathwohl.</p>${svg}
  <p>De piramide laat zien dat elk niveau rust op het niveau eronder: eerst moet je iets <b>onthouden</b> en <b>begrijpen</b>, pas dan kun je het <b>toepassen</b>, <b>analyseren</b>, <b>evalueren</b> en er iets nieuws mee <b>creëren</b>.</p>
  <p>Niveau 1 tot en met 3 heet lagere-orde-denken, 4 tot en met 6 hogere-orde-denken. Elke opdracht in de app krijgt een niveau; de rode draad laat zien hoeveel onderwerpen je per niveau al beheerst.</p>`}};
function IB(t){return`<button class="ib" type="button" aria-label="Uitleg" data-tip="${String(t).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')}">i</button>`}
(function(){const box=document.createElement('div');box.id='tipBox';box.setAttribute('role','tooltip');document.body.append(box);let cur=null;
  const hide=()=>{box.style.display='none';if(cur)cur.classList.remove('on');cur=null};
  document.addEventListener('click',e=>{const b=e.target.closest('.ib');if(!b){if(!e.target.closest('#tipBox'))hide();return}
    e.preventDefault();e.stopPropagation();if(cur===b)return hide();hide();cur=b;b.classList.add('on');const th=b.dataset.tiphtml&&TIPS_HTML[b.dataset.tiphtml];if(th){box.innerHTML=th();box.classList.add('rijk')}else{box.textContent=b.dataset.tip;box.classList.remove('rijk')}box.style.display='block';
    const r=b.getBoundingClientRect(),w=box.offsetWidth,h=box.offsetHeight;let x=Math.min(innerWidth-w-8,Math.max(8,r.left-12)),y=r.bottom+8;if(y+h>innerHeight-8)y=r.top-h-8;y=Math.max(8,Math.min(y,innerHeight-h-8));box.style.left=x+'px';box.style.top=y+'px'},true);
  addEventListener('keydown',e=>{if(e.key==='Escape')hide()});addEventListener('scroll',hide,true);addEventListener('resize',hide)})();
function modal(title,html){$('#modal').classList.remove('breed');$('#mTitle').textContent=title;$('#mBody').innerHTML=html;$('#modal').classList.add('show')}
const closeModal=()=>$('#modal').classList.remove('show');
$('#mClose').onclick=closeModal;$('#modal').onclick=e=>{if(e.target.id==='modal')closeModal()};
function renderSources(){
  const n=S.sources.length,lbl=n+' bron'+(n===1?'':'nen');$('#srcCount').textContent=lbl;$('#srcCount2').textContent=lbl;
  const html=S.sources.map(s=>{const k=S.cards.filter(c=>c.src===s.id).length;return`<div class="src" data-src="${s.id}"><div class="ic">${esc((s.type||'TXT').slice(0,5))}</div><div class="tx"><div>${esc(s.name)}</div><small>${k} onderwerpen · ${fmtDay(s.added)}</small></div><span class="muted">›</span></div>`}).join('');
  $('#srcList').innerHTML=html;$('#srcList2').innerHTML=html;
}
function openSource(id){
  const s=S.sources.find(x=>x.id===id);if(!s)return;const cs=S.cards.filter(c=>c.src===id);
  const txt=(id==='seed'?'Algemene basis volgens NAVO-radioprocedures. Bij verschillen gaan de voorschriften en de lesstof van jouw opleiding altijd voor.\n\n':id==='seed-ant'?'Algemene basis antennetechniek voor tactische radioverbindingen. Waarden en formules zijn vuistregels; bij verschillen gaan het voorschrift van jouw set en de lesstof van jouw opleiding altijd voor.\n\n':'')+(s.text||cs.map(c=>`${c.topic}\n${c.a}${c.ex?'\nVoorbeeld: '+c.ex:''}`).join('\n\n'));
  modal(s.name,`<div class="row"><span class="pill ac">${esc(s.type)}</span><span class="muted" style="font-size:calc(12px*var(--fs))">${cs.length} onderwerpen · toegevoegd ${fmtDay(s.added)}</span><div class="sp"></div>${cs.length?'<button class="btn sm" id="srcLes">Les uit deze bron</button>':''}<button class="btn ghost sm" id="srcDel">Verwijderen</button></div>
   <div>${cs.slice(0,24).map(c=>`<span class="pill pu" style="display:inline-block;margin:0 4px 4px 0">${esc(c.topic)}</span>`).join('')}</div><pre>${esc(txt.slice(0,20000))}${txt.length>20000?'\n…':''}</pre>`);
  if($('#srcLes'))$('#srcLes').onclick=()=>{closeModal();startLesson(cs.slice().sort((a,b)=>a.box-b.box)[0])};
  $('#srcDel').onclick=()=>{if(!confirm(`“${s.name}” en de ${cs.length} vragen eruit verwijderen?`))return;S.sources=S.sources.filter(x=>x.id!==id);S.cards=S.cards.filter(c=>c.src!==id);
    if(!S.cards.length){S.cards=fresh().cards;if(!S.sources.some(x=>x.id==='seed'))S.sources.unshift({...SEEDSRC})}
    save();closeModal();refreshAll();if($('#v-oef').classList.contains('show'))nextCard()};
}
document.addEventListener('click',e=>{const s=e.target.closest('[data-src]');if(s)openSource(s.dataset.src)});

/* ---------- opdrachten ---------- */
const TK={Opdracht:'#5b7fb8',Lezen:'#5e9e7e',Les:'#7d74a8',Uitleggen:'#c4ae6a',Schema:'#b98a96',Samenvatting:'#6a9cb0',Oefentoets:'#c79a4b'};
const TASK_BL={Lezen:'onthouden',Les:'begrijpen',Uitleggen:'begrijpen',Samenvatting:'begrijpen',Schema:'analyseren',Oefentoets:'onthouden',Opdracht:'toepassen'};
function addTask(t){t.bloom=t.bloom||TASK_BL[t.kind]||'toepassen';t.id='t'+now().toString(36)+Math.random().toString(36).slice(2,5);t.status=t.status||'todo';S.tasks.push(t);
  S.agenda.push(taakAfspraak(t));save()}
const taakAfspraak=t=>({id:'e'+t.id,date:t.due||ymd(new Date()),time:S.profile.tijd||'19:00',kind:t.kind==='Oefentoets'?'Toets':'Les',title:t.title,done:t.status==='done',task:t.id,notitie:t.topic?'Onderwerp: '+t.topic:''});
function syncTaskAgenda(t){const e=S.agenda.find(a=>a.task===t.id);if(e)e.done=t.status==='done'}
const cardOf=topic=>topic?S.cards.find(c=>c.topic===topic):null;
function startTask(x){
  const c=cardOf(x.topic);if(x.status==='todo'){x.status='doing';save()}refreshAll();
  if(x.kind==='Oefentoets'){go('oef');$('[data-m=mix]').click();return}
  if(x.kind==='Uitleggen'&&c){nikita(`Ik ga "${c.topic}" uitleggen alsof ik het aan een nieuwe collega uitleg. Lees mijn uitleg straks, beoordeel hem tegen de stof en vertel wat er ontbreekt of niet klopt.`);return}
  if(x.kind==='Lezen'&&c){const s=S.sources.find(q=>q.id===c.src);let txt=c.a;if(s&&s.text){const i=s.text.indexOf(c.topic);if(i>=0)txt=s.text.slice(i,i+2500)}
    modal(x.title,`<span class="muted" style="font-size:calc(12px*var(--fs))">${esc(srcName(c.src))}</span><pre>${esc(txt)}</pre><div class="row"><button class="btn sm" id="rdDone">Gelezen ✓</button><button class="btn ghost sm" id="rdQuiz">Overhoor me hierover</button></div>`);
    $('#rdDone').onclick=()=>{x.status='done';syncTaskAgenda(x);save();closeModal();refreshAll()};
    $('#rdQuiz').onclick=()=>{x.status='done';syncTaskAgenda(x);save();closeModal();quiz(c)};return}
  if(c&&x.kind!=='Schema'){startLesson(c);return}
  modal(x.title,`<p style="line-height:1.6">${x.kind==='Schema'?'Maak op papier of digitaal een schema, tijdlijn of tekening. Woord en beeld samen onthoud je beter (dual coding).':'Werk aan deze opdracht. Klaar? Vink hem dan af, dan houdt '+BN()+' je voortgang bij.'}${c?`<br><br><b>Onderwerp:</b> ${esc(c.topic)}<span class="muted"> · ${esc(c.a)}</span>`:''}</p><div class="row"><button class="btn sm" id="tkDone">Klaar ✓</button></div>`);
  $('#tkDone').onclick=()=>{x.status='done';syncTaskAgenda(x);save();closeModal();refreshAll()};
}
function renderBoard(){if(!$('#board'))return;
  const t=ymd(new Date());
  $('#board').innerHTML=[['todo','Te doen'],['doing','Bezig'],['done','Klaar']].map(([k,n])=>{
    const ts=S.tasks.filter(x=>x.status===k).sort((a,b)=>(a.due||'9').localeCompare(b.due||'9'));
    return`<div class="col"><h5>${n}<span>${ts.length}</span></h5>${ts.map(x=>{const late=x.due&&x.due<t&&k!=='done',col=TK[x.kind]||'var(--accent)';
      return`<div class="task" data-id="${x.id}" style="border-left:3px solid ${col}${k==='done'?';opacity:.55':''}"><div class="row" style="gap:6px"><span class="pill" style="background:var(--bg2);color:${col}">${esc(x.kind)}</span><span class="blchip">${BLn(x.bloom||TASK_BL[x.kind]||'toepassen')}</span>${x.origin==='A.I.D'?'<span class="pill pu">'+BN()+'</span>':''}<span class="sp"></span><span class="del" data-del="${x.id}" title="Verwijderen">✕</span></div>
      <div class="tt2">${esc(x.title)}</div><div class="row" style="justify-content:space-between">${x.due?`<small style="color:${late?'var(--bad)':'var(--muted)'}">${late?'verlopen · ':''}${fmtDay(x.due)}</small>`:'<small></small>'}${k!=='done'?`<button class="act" data-start="${x.id}">▶ Start</button>`:''}</div></div>`}).join('')||'<div class="empty" style="padding:10px;font-size:calc(12px*var(--fs))">–</div>'}</div>`}).join('');
  const sel=$('#tkTopic'),v=sel.value;sel.innerHTML='<option value="">Geen onderwerp</option>'+[...new Set(S.cards.map(c=>c.topic))].map(t=>`<option>${esc(t)}</option>`).join('');sel.value=v;
}
function aiTasks(){
  const pool=ownCards().sort((a,b)=>a.box-b.box||a.seen-b.seen),open=new Set(S.tasks.filter(x=>x.status!=='done').map(x=>x.topic)),topics=[];
  for(const c of pool){if(!open.has(c.topic)&&!topics.includes(c.topic))topics.push(c.topic);if(topics.length>=3)break}
  const kinds=[['Lezen',t=>`Lees de stof over ${t} en noteer 3 kernpunten`],['Uitleggen',t=>`Leg ${t} in 2 minuten uit (neem het op)`],['Schema',t=>`Maak een schema van ${t}: hoe hangen de onderdelen samen?`]];
  const first=S.pref.uitleg==='schema'?'Schema':S.pref.oefen==='hardop'?'Uitleggen':null;
  if(first)kinds.unshift(kinds.splice(kinds.findIndex(k=>k[0]===first),1)[0]);
  topics.forEach((t,i)=>{const[k,f]=kinds[i%3];addTask({title:f(t),kind:k,due:ymd(addDays(new Date(),i+1)),topic:t,origin:'A.I.D'})});
  if(!S.tasks.some(x=>x.kind==='Oefentoets'&&x.status!=='done'))addTask({title:'Oefentoets: alle onderwerpen door elkaar',kind:'Oefentoets',due:ymd(addDays(new Date(),4)),topic:'',origin:'A.I.D'});
  refreshAll();
  teacher(`Ik heb nieuwe opdrachten voor je klaargezet, gericht op je zwakste onderwerpen: <b>${topics.map(esc).join('</b>, <b>')||'herhaling'}</b>. Ze wisselen af tussen lezen, uitleggen en een schema maken, met de deadlines in je agenda.`,{buttons:[['Naar werkplaats',()=>go('wp')]]});
}
if($('#aiTasks'))$('#aiTasks').onclick=aiTasks;

/* ---------- skills van de agent & geleerd ---------- */
function renderAgentSkills(){
  const up=S.agenda.filter(e=>!e.done&&e.date>=ymd(new Date())).length,rec=!!(navigator.mediaDevices&&window.MediaRecorder);
  const rows=[
    ['','Lesstof lezen',`${S.sources.length} bronnen · ${S.cards.length} onderwerpen in geheugen`,true],
    ['','Uitleggen (EDI)',`vanuit jouw lesstof${S.profile.voorbeelden?' · met voorbeelden':''}`,true],
    ['❓','Overhoren & herhalen',`${dueCards().length} kaarten klaar · 5 herhaalbakken`,true],
    ['','Feedback geven',`feed up · feed back · feed forward · ${S.profile.toon}`,true],
    ['','Opdrachten maken',`${S.tasks.filter(x=>x.origin==='A.I.D').length} opdrachten uitgezet`,true],
    ['','Plannen & agenda',`${up} afspraken gepland`,true],
    ['','Rode draad (denkniveaus)',`${pathTopics().filter(c=>KERN.every(k=>reached(c.topic,k))).length} onderwerpen met alle vier kernwaarden`,true],
    ['','Portfolio bijhouden',`${S.portfolio.length} items · verzegeld`,true],
    ['','Differentiëren',S.route.start?`start: ${LV[S.route.start].n.toLowerCase()} · ${S.beh.filter(e=>e.src==='opdracht').length} opdrachten geobserveerd`:'startpositie nog onbekend',!!S.route.start],
    ['','Leervoorkeur kennen',S.intake.done?`${IQ.filter(q=>prefLabel(q)).length} voorkeuren · ${S.pref.notes.length} notities`:'leergesprek nog niet afgerond',S.intake.done],
    ['','Coachen & reflectie',`${S.refl.length} reflecties · ${S.goals.length} doelen`,true],
    ['','Spraak naar tekst',!SR?'niet in deze browser':SPEECH_LOCAL==='available'?'lokaal op deze computer':S.profile.cloudSpraak?'via server (toegestaan)':'alleen na toestemming',!!SR],
    ['','Opnemen',rec?'met live transcriptie':'niet ondersteund',rec]];
  $('#agentSkills').innerHTML=rows.map(r=>`<div class="sk"><span class="e">${r[0]}</span><div class="tx">${r[1]}<small>${esc(r[2])}</small></div><span class="pill ${r[3]?'ok':'bad'}">${r[3]?'actief':'uit'}</span></div>`).join('');
  const n=rows.filter(r=>r[3]).length;$('#skCount').textContent=`${n}/${rows.length} actief`;return[n,rows.length];
}
function renderLearned(){
  const VC=vakCards(),rows=S.sources.map(s=>{const cs=VC.filter(c=>c.src===s.id);if(!cs.length)return'';const v=Math.round(cs.reduce((a,c)=>a+(c.box-1),0)/(cs.length*4)*100);
    return`<div class="topic"><div class="row"><span>${esc(s.name)}</span><span class="muted">${v}%</span></div><div class="bar"><i style="width:${Math.max(2,v)}%"></i></div></div>`}).join('');
  const m=VC.filter(c=>c.box>=4),b=VC.filter(c=>c.box>1&&c.box<4).length,nw=VC.filter(c=>!c.seen).length;
  $('#learned').innerHTML=rows+`<div class="row" style="margin:6px 0 10px;gap:6px"><span class="pill ok">${m.length} beheerst</span><span class="pill warn">${b} in opbouw</span><span class="pill ac">${nw} nieuw</span></div>`+
    (m.length?m.slice(0,14).map(c=>`<span class="pill ok" style="display:inline-block;margin:0 4px 4px 0">✓ ${esc(c.topic)}</span>`).join(''):'<div class="muted" style="font-size:calc(12px*var(--fs))">Nog niets beheerst. Onderwerpen in bak 4 of 5 verschijnen hier.</div>')+
    (S.refl[0]?`<div class="refl" style="margin-top:12px"><small>Laatste reflectie · ${fmtDay(S.refl[0].d)}</small>→ ${esc(S.refl[0].a[2])}</div>`:'');
  return m.length;
}

/* ---------- A.I.D: wat moet nog gebeuren ---------- */
let TODO=[];
function todos(){
  const T=[],t=ymd(new Date()),d=dueCards().length,own=S.sources.some(s=>!/^seed/.test(s.id));
  if(!S.route.start)T.push({ic:'',t:'Bepaal je MBTI-type',s:'Doe de MBTI-test of geef je uitslag door: start je als kunstenaar, ontwerper of ambachtsman?',b:['Start',()=>openTest()]});
  else{const c=curStep();if(c){const f={s:styleBest()};T.push({ic:LV[f.s].i,t:`Leerlijn: ${c.topic}`,s:`Volgende analoge opdracht · aanpak nu: ${LV[f.s].n.toLowerCase()}`,b:['Start',()=>startStep()]})}
    else{const d=deepenStep();if(d)T.push({ic:'',t:`Verdiepen: ${d.card.topic}`,s:`Rode draad · kernwaarde ${BLn(d.level)}`,b:['Start',()=>startStep(d.card,d.level)]})}}
  if(!own)T.push({ic:'',t:'Lever je eigen lesstof aan',s:'Bestanden of inspreken: dan maak ik lessen uit jouw vak',b:['Lesstof',()=>go('ls')]});
  S.tasks.filter(x=>x.status!=='done'&&x.due&&x.due<=t).forEach(x=>T.push({ic:'',t:x.title,s:x.due<t?'Deadline verlopen: pak hem nu op':'Deadline vandaag',b:['Start',()=>startTask(x)]}));
  if(d)T.push({ic:'↻',t:`Herhaal ${d} kaart${d>1?'en':''}`,s:'Gespreid herhalen: precies op tijd voordat je het vergeet',b:['Start',()=>go('oef')]});
  S.sources.forEach(s=>{if(/^seed/.test(s.id)&&own)return;const u=S.cards.filter(c=>c.src===s.id&&!c.seen);if(u.length)T.push({ic:'',t:`Nieuwe stof: ${s.name}`,s:`${u.length} onderwerp${u.length>1?'en':''} nog niet behandeld`,b:['Start les',()=>{go('les');startLesson(u[0])}]})});
  S.agenda.filter(e=>e.date===t&&!e.done&&!e.task).forEach(e=>T.push({ic:'',t:e.title,s:`Vandaag om ${e.time} · ${e.kind}`,b:['Afvinken',()=>{e.done=true;save();refreshAll()}]}));
  S.tasks.filter(x=>x.status!=='done'&&(!x.due||x.due>t)).sort((a,b)=>(a.due||'9').localeCompare(b.due||'9')).slice(0,3).forEach(x=>T.push({ic:'',t:x.title,s:x.due?'Deadline '+fmtDay(x.due).toLowerCase():'Opdracht zonder deadline',b:['Start',()=>startTask(x)]}));
  S.goals.filter(g=>g.p<100&&g.d&&(parse(g.d)-parse(t))/DAY<=7).forEach(g=>T.push({ic:'',t:g.t,s:`Doel op ${g.p}% · deadline ${fmtDay(g.d).toLowerCase()}`,b:['Bekijk',()=>go('dl')]}));
  if(mins(new Date())>0&&!S.refl.some(r=>r.d===t))T.push({ic:'',t:'Reflecteer op vandaag',s:'Drie korte vragen: wat ging goed, wat was lastig, wat is je volgende stap',b:['Reflecteren',()=>{go('les');reflect()}]});
  if((S.portfolio.length||S.beh.length>5)&&(!S.lastBackup||now()-S.lastBackup>7*DAY))T.push({ic:'',t:'Maak een back-up',s:S.lastBackup?'Laatste back-up is meer dan een week oud':'Je gegevens staan alleen in deze browser',b:['Back-up',()=>backupDialog()]});
  if(!S.intake.done)T.unshift({ic:'',t:'Voer het leergesprek met '+BN()+'',s:S.intake.step?`Je was bij vraag ${S.intake.step+1} van ${IQ.length}: maak het af`:'Dan weet ik hoe jij het beste leert en stem ik alles op jou af',b:['Start gesprek',()=>go('ig')]});
  return T;
}
function renderTodos(){if(!$('#todoList'))return;
  TODO=todos();
  $('#todoSub').textContent=TODO.length?`${TODO.length} punt${TODO.length>1?'en':''} · op basis van je lesstof, opdrachten, agenda en voortgang`:'Alles is bij.';
  $('#todoList').innerHTML=TODO.map((x,i)=>`<div class="ti"><div class="ic">${x.ic}</div><div class="tx">${esc(x.t)}<small>${esc(x.s)}</small></div>${x.b?`<button class="act" data-ti="${i}">${x.b[0]}</button>`:''}</div>`).join('')||'<div class="empty">Geen openstaande acties. Neem pauze, of laat '+BN()+' nieuwe opdrachten maken.</div>';
  const b=$('#todoBadge');b.textContent=TODO.length||'';b.style.display=TODO.length?'':'none';
}
document.addEventListener('click',e=>{const el=e.target.closest('[data-ti]');if(el&&TODO[el.dataset.ti])TODO[el.dataset.ti].b[1]()});

function renderWorkspace(){
  renderSources();renderBoard();const[sk,skn]=renderAgentSkills(),m=renderLearned();
  const open=S.tasks.filter(x=>x.status!=='done').length;
  $('#flow').innerHTML=[['Lesstof',S.sources.length,`${S.cards.length} onderwerpen`],['Functies',`${sk}/${skn}`,'actief'],['Opdrachten',open,`open · ${S.tasks.length-open} klaar`],['Beheerst',`${m}/${S.cards.length}`,'onderwerpen']]
    .map(n=>`<div class="fnode"><small>${n[0]}</small><b>${n[1]}</b><span>${n[2]}</span></div>`).join('');
}

/* ---------- leergesprek: leervoorkeur van de lerende ---------- */
const IQ=[
 {k:'naam',t:'Naam',q:'Om te beginnen: hoe mag ik je noemen? Je voornaam of roepnaam is prima.',
  set:v=>{const n=String(v).replace(/^(ik ben|ik heet|mijn naam is|noem me|zeg maar)\s+/i,'').replace(/[.!,?]/g,'').trim().split(/\s+/).slice(0,3).join(' ');S.profile.naam=n;return`Aangenaam, <b>${esc(n)}</b>.`},show:()=>S.profile.naam},
 {k:'niveau',t:'Ervaring',q:'Hoeveel ervaring heb je al met radioverkeer en verbindingen?',o:[['Nieuw, net begonnen','nieuw'],['Basis, al wat geoefend','basis'],['Ervaren, wil opfrissen','ervaren']],
  ack:{nieuw:'Dan beginnen we bij de basis en bouwen we het stap voor stap op.',basis:'Mooi. Dan herhalen we de basis kort en gaan we daarna verder.',ervaren:'Dan focus ik op opfrissen en lastige situaties, en houd ik de basisuitleg kort.'}},
 {k:'doel',t:'Doel',q:'Waarvoor leer je dit vooral?',o:[['Opleiding of examen','examen'],['Voorbereiding op oefening of missie','missie'],['Kennis bijhouden','bijhouden']],
  ack:{examen:'Dan werk ik naar je examen toe en plan ik terug vanaf de datum.',missie:'Dan oefen ik veel met praktijksituaties, zoals in het veld.',bijhouden:'Dan houd ik je kennis bij met korte, regelmatige herhalingen.'}},
 {k:'datum',t:'Examen/oefening',q:'Wanneer is je examen, toets of oefening? Typ een datum (bijv. 15-01) of iets als “over 3 weken”.',o:[['Weet ik nog niet','']],
  set:v=>{const d=parseDate(String(v));if(d){S.profile.exam=d;return`Genoteerd: <b>${fmtDay(d).toLowerCase()}</b>. Ik plan je herhalingen daar naartoe.`}return'Geen probleem. Laat het me later weten, dan plan ik terug.'},show:()=>S.profile.exam&&fmtDay(S.profile.exam)},
 {k:'uitleg',t:'Uitleg',q:'Hoe snap je nieuwe stof het makkelijkst?',o:[['Met een praktijkvoorbeeld','scenario'],['Stap voor stap','stap'],['Met een schema of overzicht','schema'],['Kort en bondig','kort']],
  after:v=>{if(v==='scenario')S.profile.voorbeelden=true},
  ack:{scenario:'Dan koppel ik elke uitleg aan een situatie uit de praktijk.',stap:'Dan knip ik de uitleg op in genummerde stappen.',schema:'Dan geef ik bij elke uitleg een tip voor een schema, en zet ik vaker schema-opdrachten klaar.',kort:'Dan houd ik mijn uitleg kort: eerst de kern, details alleen als je erom vraagt.'}},
 {k:'oefen',t:'Oefenen',q:'Hoe oefen je het liefst?',o:[['Hardop, zoals op de radio','hardop'],['Door te typen','typen'],['Afwisselend','mix']],
  ack:{hardop:'Goed, dat lijkt het meest op de praktijk. Ik vraag je je antwoorden hardop te geven.',typen:'Prima, dan werk je vooral met typen.',mix:'Dan wissel ik af tussen hardop en typen.'}},
 {k:'sessie',t:'Sessieduur',q:'Hoe lang kun je je meestal goed concentreren in één sessie?',o:[['15 minuten','15'],['25 minuten','25'],['45 minuten','45']],
  after:v=>{S.profile.sessie=+v},ack:{15:'Kort en krachtig: sessies van 15 minuten.',25:'Dan plan ik sessies van 25 minuten.',45:'Dan plan ik langere sessies van 45 minuten, met een pauze ertussen.'}},
 {k:'tijd',t:'Leermoment',q:'Wanneer leer je het liefst?',o:[['Ochtend','07:00'],['Middag','13:00'],['Avond','19:00'],['Wisselt met mijn rooster','wissel']],
  after:v=>{if(v!=='wissel')S.profile.tijd=v},ack:{wissel:'Dan plan ik flexibel. Zet je diensten gerust in de agenda, dan plan ik eromheen.'}},
 {k:'plek',t:'Plek',q:'Waar leer je meestal?',o:[['Op de kazerne','kazerne'],['Thuis','thuis'],['Onderweg of in het veld','veld']],
  ack:{veld:'Dan houd ik het kort en kun je alles ook luisterend en sprekend doen.'}},
 {k:'toon',t:'Feedback',q:'Hoe wil je feedback krijgen?',o:[['Direct en streng','streng'],['Zakelijk','normaal'],['Bemoedigend','mild']],
  after:v=>{S.profile.toon=v},ack:{streng:'Duidelijk. Ik zeg het direct als het beter kan.',normaal:'Helder, zakelijke feedback dus.',mild:'Dan let ik er extra op dat ik ook benoem wat goed gaat.'}},
 {k:'motivatie',t:'Motivatie',q:'Wat helpt jou het meest om door te zetten?',o:[['Duidelijke doelen','doelen'],['Mijn voortgang zien','voortgang'],['Uitdaging','uitdaging'],['Herinneringen','herinnering']]},
 {k:'lastig',t:'Lastig',q:'Wat vind je lastig aan leren of aan radioverkeer? Vertel het gerust in je eigen woorden.',
  set:v=>{S.pref.lastig=String(v);return'Dank je dat je dat deelt. Daar ga ik extra op letten.'},show:()=>S.pref.lastig},
 {k:'extra',t:'Verder',q:'Laatste vraag: is er nog iets wat ik moet weten om je goed te helpen? Bijvoorbeeld dyslexie, een drukke periode, of iets waar je juist goed in bent.',o:[['Nee, dat is alles','']],
  set:v=>{if(v){S.profile.eisen=((S.profile.eisen||'')+' '+v).trim();return'Genoteerd. Dat neem ik mee.'}return'Helder.'},show:()=>S.profile.eisen}
];
const DEEP=['Denk aan een keer dat je iets snel onder de knie kreeg. Wat hielp je toen?','Wat doe je als je op de radio iets niet verstaat of de draad kwijt bent?','Hoe ga je om met druk, bijvoorbeeld als je snel een bericht moet doorgeven?','Wat maakt een instructeur voor jou een goede instructeur?','Wanneer ben je het scherpst: vroeg, na het sporten, of juist later op de dag?','Wat wil je over drie maanden kunnen op het gebied van verbindingen?'];
function parseDate(v){
  v=v.toLowerCase();const t=new Date();
  let m=v.match(/over\s+(\d+)\s*(dag|dagen|week|weken|maand|maanden)/);
  if(m){const n=+m[1];return ymd(addDays(t,m[2].startsWith('dag')?n:m[2].startsWith('we')?n*7:n*30))}
  m=v.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);if(m)return`${m[1]}-${z(+m[2])}-${z(+m[3])}`;
  m=v.match(/(\d{1,2})[-\/.](\d{1,2})(?:[-\/.](\d{2,4}))?/);
  if(m){let y=m[3]?+m[3]:t.getFullYear();if(y<100)y+=2000;let d=new Date(y,+m[2]-1,+m[1]);if(!m[3]&&d<t)d=new Date(y+1,+m[2]-1,+m[1]);return isNaN(d)?null:ymd(d)}
  return null;
}
const iteacher=(html,btns)=>teacher(html,{box:'#imsgs',buttons:btns});
const iuser=html=>bubble('user',html,'','#imsgs');
function prefLabel(q){if(q.show)return q.show();const v=S.pref[q.k];if(v===undefined||!q.o)return null;const o=q.o.find(x=>x[1]===v);return o?o[0]:null}
function matchOpt(q,raw){const l=raw.toLowerCase();for(const[lab,v]of q.o){const keys=lab.toLowerCase().split(/[ ,]+/).filter(w=>w.length>3&&!['door','mijn','zoals','liever','tempo'].includes(w));if(keys.some(k=>l.includes(k))||(v&&l.includes(String(v))))return v}return null}
function askIQ(prefix){
  $$('#imsgs [data-i]').forEach(b=>b.disabled=true);
  const q=IQ[S.intake.step];renderIG();
  iteacher(`${prefix?prefix+'<br><br>':''}<span class="muted" style="font-size:calc(12px*var(--fs))">Vraag ${S.intake.step+1} van ${IQ.length}</span><br>${q.q}`,
    q.o?q.o.map(([l,v])=>[l,()=>{iuser(esc(l));answerIQ(l,v)}]):undefined);
}
function answerIQ(raw,v){
  const q=IQ[S.intake.step];if(!q)return;
  if(v===undefined&&q.o)v=matchOpt(q,raw);
  let ack;
  if(q.set)ack=q.set(v!==undefined&&v!==null?v:raw);
  else if(v!==undefined&&v!==null){S.pref[q.k]=v;if(q.after)q.after(v);ack=(q.ack&&q.ack[v])||pick(['Helder.','Duidelijk, dat neem ik mee.','Genoteerd.'])}
  else{S.pref.notes.push({q:q.t,a:raw,d:ymd(new Date())});ack='Dank je, dat onthoud ik. Ik zet het bij je profiel.'}
  if(v!==undefined&&v!==null&&raw.length>40&&!q.set)S.pref.notes.push({q:q.t,a:raw,d:ymd(new Date())});
  S.intake.step++;save();refreshAll();
  think(()=>S.intake.step<IQ.length?askIQ(ack):finishIntake(ack),500,'#imsgs');
}
function profileSummary(){return IQ.map(q=>[q.t,prefLabel(q)]).filter(x=>x[1]).map(([t,v])=>`• <b>${t}:</b> ${esc(v)}`).join('<br>')}
function finishIntake(ack){
  S.intake.done=true;
  const pt=IQ.map(q=>[q.t,prefLabel(q)]).filter(x=>x[1]).map(([t,v])=>`${t}: ${v}`).join('\n'),lp=S.portfolio.filter(e=>e.type==='profiel').pop();
  if(!lp||lp.tekst!==pt)pf('profiel','Leerprofiel vastgelegd',pt);
  save();refreshAll();
  iteacher(`${ack?ack+'<br><br>':''}Bedankt${naam()}, nu ken ik je een stuk beter. Dit heb ik over je geleerd:<br><br>${profileSummary()}<br><br>Al mijn lessen, opdrachten en feedback stem ik hier vanaf nu op af. Klopt dit?`,
    [['Klopt, plan mijn week',()=>{planWeek();iteacher('Je week staat in de agenda, afgestemd op jouw sessieduur en leermoment. Op de <b>Werkplaats</b> zie je wat er nog moet gebeuren.',[['Naar werkplaats',()=>go('wp')]])}],
     ['Iets aanpassen',()=>iteacher('Vertel gewoon wat er anders moet, bijvoorbeeld “liever kortere uitleg”, “praat langzamer” of “meer praktijkvoorbeelden”. Je kunt het gesprek ook opnieuw doen.',[['Opnieuw beginnen',restartIG]])]]);
}
function adapt(t){
  const l=t.toLowerCase(),ch=[],P=S.profile;
  if(/te snel|langzamer|rustiger/.test(l)){P.rate=Math.max(.7,+(P.rate||1)-.1);ch.push('ik praat rustiger')}
  else if(/te langzaam|sneller/.test(l)){P.rate=Math.min(1.3,+(P.rate||1)+.1);ch.push('ik praat sneller')}
  if(/voorbeeld|praktijk|scenario/.test(l)){S.pref.uitleg='scenario';P.voorbeelden=true;ch.push('ik geef meer praktijkvoorbeelden')}
  else if(/stap voor stap|stapje|stappen/.test(l)){S.pref.uitleg='stap';ch.push('ik leg het stap voor stap uit')}
  else if(/schema|overzicht|tabel|tekening/.test(l)){S.pref.uitleg='schema';ch.push('ik werk vaker met schema’s')}
  else if(/korter|bondig|minder tekst|te lang/.test(l)){S.pref.uitleg='kort';ch.push('ik houd mijn uitleg kort')}
  if(/strenger|harder|meer uitdaging/.test(l)){P.toon='streng';S.pref.toon='streng';ch.push('mijn feedback wordt directer')}
  else if(/milder|vriendelijker|bemoedig|onzeker/.test(l)){P.toon='mild';S.pref.toon='mild';ch.push('ik geef meer aanmoediging')}
  if(/hardop|inspreken/.test(l)){S.pref.oefen='hardop';ch.push('je oefent voortaan hardop')}
  if(ch.length)syncProfile();
  return ch;
}
function igHandle(t){
  if(!S.intake.done)return answerIQ(t);
  const ch=adapt(t);
  S.pref.notes.push({q:S.pref.lastQ||'Gesprek',a:t,d:ymd(new Date())});if(S.pref.notes.length>40)S.pref.notes.shift();
  const next=DEEP.find(q=>!S.pref.asked.includes(q));if(next){S.pref.asked.push(next);S.pref.lastQ=next}else S.pref.lastQ='Gesprek';
  save();refreshAll();
  think(()=>iteacher((ch.length?`Begrepen: ${ch.join(', ')}. Ik heb je leerprofiel aangepast.`:pick(['Dank je, dat helpt me om je beter te begrijpen.','Helder, dat onthoud ik.','Goed om te weten. Dat neem ik mee in je lessen.']))+
    (next?`<br><br>${next}`:'<br><br>Vertel gerust meer, of ga naar de <b>Werkplaats</b> om aan de slag te gaan.')),500,'#imsgs');
}
function igSend(){const t=$('#iinp').value.trim();if(!t)return;$('#iinp').value='';$('#iinp').style.height='';iuser(esc(t));igHandle(t)}
$('#igSend').onclick=igSend;
$('#iinp').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();igSend()}};
$('#iinp').oninput=e=>{e.target.style.height='';e.target.style.height=e.target.scrollHeight+'px'};
dictate($('#igMic'),$('#iinp'));
(function(){let r=null;const btn=$('#igRec');
  const stop=()=>{if(!r)return;if(r.sr)r.sr.stop();setTimeout(()=>r&&r.mr.state!=='inactive'&&r.mr.stop(),350)};
  $('#igRecStop').onclick=stop;
  btn.onclick=async()=>{
    if(r)return stop();
    if(!navigator.mediaDevices||!window.MediaRecorder){iteacher('Opnemen wordt niet ondersteund in deze browser. Typ of dicteer je antwoord.');return}
    let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){iteacher('Ik krijg geen toegang tot je microfoon. Sta hem toe in je browser en probeer het opnieuw.');return}
    
    const mr=new MediaRecorder(stream),ch=[],t0=now();r={mr,text:''};
    mr.ondataavailable=e=>e.data.size&&ch.push(e.data);
    mr.onstop=()=>{stream.getTracks().forEach(t=>t.stop());clearInterval(r.iv);
      const url=URL.createObjectURL(new Blob(ch,{type:mr.mimeType||'audio/webm'})),txt=r.text,secs=Math.round((now()-t0)/1000);r=null;
      $('#igRecbar').classList.remove('show');btn.classList.remove('live');liveUit();
      iuser(`<audio controls src="${url}"></audio><span class="tr">${txt?'“'+esc(txt)+'”':'(geen transcriptie)'} · ${secs}s</span>`);
      if(txt)igHandle(txt);else iteacher('Ik heb je opname, maar kon er geen tekst van maken. Typ of dicteer je antwoord nog even.')};
    mr.start();
    r.sr=listen(t=>{if(r){r.text=t;$('#igRecLive').textContent=t||'Ik luister…'}});
    $('#igRecLive').textContent=SR?'Ik luister…':'Opname loopt (transcriptie niet beschikbaar in deze browser)';
    r.iv=setInterval(()=>{const s=Math.floor((now()-t0)/1000);$('#igRecTime').textContent=Math.floor(s/60)+':'+z(s%60)},250);
    $('#igRecbar').classList.add('show');btn.classList.add('live');liveAan(btn,'Opnemen','Opname loopt');
  };
})();
function igEnter(){
  if($('#imsgs').children.length)return;
  if(!S.intake.done){
    if(!S.intake.step)askIQ(`Goedendag, ik ben <b>${BN()}</b>, je instructeur voor <b>${esc(S.profile.vak)}</b>. Voordat we aan de slag gaan, wil ik je leren kennen: hoe leer jij het best, wat heb je nodig en wat vind je lastig?<br>Dit gesprek duurt ongeveer vijf minuten. Je kunt typen, dicteren met of inspreken met . Er zijn geen foute antwoorden.`);
    else askIQ(`Welkom terug${naam()}. We gaan verder waar we gebleven waren.`);
  }else{
    const next=DEEP.find(q=>!S.pref.asked.includes(q));if(next){S.pref.asked.push(next);S.pref.lastQ=next;save()}
    iteacher(`Welkom terug${naam()}. Wil je iets veranderen aan hoe ik lesgeef? Zeg het gewoon, bijvoorbeeld “praat langzamer” of “meer praktijkvoorbeelden”.${next?`<br><br>Of vertel me eens: ${next.charAt(0).toLowerCase()+next.slice(1)}`:''}`,[['Opnieuw beginnen',restartIG]]);
  }
}
function restartIG(){S.intake={step:0,done:false};S.pref={notes:S.pref.notes||[],asked:[]};save();$('#imsgs').innerHTML='';refreshAll();igEnter()}
$('#igRestart').onclick=()=>{if(confirm('Het leergesprek opnieuw beginnen? Je huidige leerprofiel wordt gewist.'))restartIG()};
function renderIG(){
  const known=IQ.filter(q=>prefLabel(q)).length,step=Math.min(S.intake.step,IQ.length);
  $('#igStepTxt').textContent=S.intake.done?'Afgerond · je kunt gewoon verder praten':`Vraag ${step+1} van ${IQ.length}`;
  $('#igBar').style.width=(S.intake.done?100:step/IQ.length*100)+'%';
  $('#igPct').textContent=`${known}/${IQ.length} bekend`;
  $('#igProfile').innerHTML=IQ.map(q=>{const v=prefLabel(q);return`<div class="pf"><span>${q.t}</span><b class="${v?'':'unk'}">${v?esc(v):'nog onbekend'}</b></div>`}).join('');
  const n=(S.pref.notes||[]).slice(-6).reverse();
  $('#igNotes').innerHTML=n.length?n.map(x=>`<div class="refl"><small>${esc(x.q)}</small>${esc(x.a.length>160?x.a.slice(0,160)+'…':x.a)}</div>`).join(''):'<div class="muted" style="font-size:calc(12px*var(--fs))">Alles wat je in het gesprek vertelt, komt hier te staan.</div>';
}

/* ---------- leerlijn: drie basisstijlen & differentiatie ---------- */
const STY=['kunstenaar','ontwerper','ambachtsman'];
const LV={
  kunstenaar:{n:'De kunstenaar',k:'Vanuit verwondering',c:'#b98a96',i:'<span class="sd" style="background:#b98a96"></span>',d:'Je start met een vraag of iets wat je verbaast, verkent het en geeft er je eigen vorm aan.'},
  ontwerper:{n:'De ontwerper',k:'Vanuit een opdracht of probleem',c:'#5b7fb8',i:'<span class="sd" style="background:#5b7fb8"></span>',d:'Je start met een probleem uit de praktijk en ontwerpt daar een oplossing voor.'},
  ambachtsman:{n:'De ambachtsman',k:'Vanuit iets heel concreets',c:'#c79a4b',i:'<span class="sd" style="background:#c79a4b"></span>',d:'Je start met iets concreets: precies zien hoe het moet en oefenen tot het goed gaat.'}};
/* MBTI-test: vier voorkeursschalen (MBTI-model). Eigen vragen, geen officiële MBTI-afname. */
/* MBTI-test: 48 stellingparen, 12 per schaal, verdeeld over de vijf facetten per schaal (indeling van MBTI Step II).
   Vier antwoordopties zonder midden (een type-indicator vraagt om een voorkeur); beide stellingen zijn even positief
   geformuleerd en de helft van de paren staat in omgekeerde volgorde, tegen een voorkeur voor links of rechts.
   Per item: [facet, letter van de linkerstelling, linkerstelling, rechterstelling]. Eigen formuleringen. */
const MF={EI:['Contact leggen','Zich uiten','Kring','Leren','Energie'],SN:['Waarnemen','Blik','Nut','Begrijpen','Werkwijze'],TF:['Beslissen','Overtuigen','Meningsverschil','Feedback','Toon'],JP:['Ordening','Plannen','Deadlines','Dagindeling','Aanpak']};
const MI={
EI:[[0,'E','Ik stap in een nieuwe groep zelf op mensen af','Ik wacht in een nieuwe groep tot iemand mij aanspreekt'],
 [0,'I','Op een bijeenkomst laat ik anderen meestal het gesprek beginnen','Op een bijeenkomst begin ik vaak zelf het gesprek'],
 [0,'E','Ik leg makkelijk contact met mensen die ik niet ken','Ik maak liever contact via mensen die ik al ken'],
 [1,'I','Ik houd gedachten en gevoelens voor mezelf tot ik ze heb geordend','Ik deel gedachten en gevoelens meestal direct'],
 [1,'E','Anderen weten snel wat ik ergens van vind','Anderen moeten mij eerst beter kennen voor ze weten wat ik vind'],
 [1,'I','Ik vertel pas over mezelf als ik iemand goed ken','Ik vertel ook aan nieuwe bekenden vrij open over mezelf'],
 [2,'E','Ik heb graag veel verschillende contacten','Ik heb liever een paar contacten die ik goed ken'],
 [2,'I','Een avond met een goede vriend spreekt mij meer aan dan een groot feest','Een groot feest spreekt mij meer aan dan een avond met een goede vriend'],
 [3,'E','Ik leer het best door mee te doen en erover te praten','Ik leer het best door eerst te kijken, te lezen en na te denken'],
 [3,'I','In een overleg denk ik eerst na voordat ik iets zeg','In een overleg denk ik hardop mee terwijl ik praat'],
 [4,'E','Ik krijg energie van drukte en contact met mensen','Ik krijg energie van rust en tijd voor mezelf'],
 [4,'I','Na een dag met veel mensen heb ik tijd alleen nodig om op te laden','Na een dag met veel mensen wil ik nog verder met anderen']],
SN:[[0,'S','Ik let vooral op feiten en details die ik zie en hoor','Ik let vooral op verbanden en wat erachter zit'],
 [0,'N','Als ik iets uitleg, begin ik bij het grote geheel','Als ik iets uitleg, begin ik bij de concrete stappen'],
 [0,'S','Ik vertrouw op wat ik zelf heb ervaren','Ik vertrouw op mijn ingeving, ook als ik die nog niet kan onderbouwen'],
 [1,'N','Ik denk vaak na over hoe dingen anders of beter kunnen','Ik richt me liever op hoe dingen nu werken'],
 [1,'S','Een nuchtere, beproefde oplossing spreekt mij het meest aan','Een verrassende, creatieve oplossing spreekt mij het meest aan'],
 [1,'N','Ik praat graag over mogelijkheden voor de toekomst','Ik praat liever over wat er nu concreet speelt'],
 [2,'S','Een idee is voor mij pas interessant als het in de praktijk bruikbaar is','Een idee kan mij boeien, ook als het nog niet bruikbaar is'],
 [2,'N','Ik houd van theorieën en modellen die iets verklaren','Ik houd van aanwijzingen die je direct kunt toepassen'],
 [3,'S','Ik leer een apparaat het best kennen door ermee te werken','Ik leer een apparaat het best kennen door het principe te begrijpen'],
 [3,'N','Ik wil eerst snappen waarom iets zo is','Ik wil eerst weten hoe ik het moet doen'],
 [4,'S','Ik werk graag met een methode die zich al heeft bewezen','Ik probeer graag een nieuwe methode uit'],
 [4,'N','Ik raak snel verveeld als iets steeds op dezelfde manier moet','Ik vind het prettig als iets steeds op dezelfde, vertrouwde manier gaat']],
TF:[[0,'T','Bij een beslissing kijk ik vooral naar de logische gevolgen','Bij een beslissing kijk ik vooral naar wat het voor de betrokkenen betekent'],
 [0,'F','Bij een probleem vraag ik me eerst af hoe de mensen zich erbij voelen','Bij een probleem vraag ik me eerst af wat de oorzaak is'],
 [0,'T','Ik vind het belangrijker dat een besluit klopt dan dat iedereen er blij mee is','Ik vind het belangrijker dat iedereen achter een besluit staat dan dat het perfect klopt'],
 [1,'F','Ik maak graag een uitzondering als iemand in een lastige situatie zit','Ik vind dat een regel voor iedereen hetzelfde moet gelden'],
 [1,'T','Ik word overtuigd door goede argumenten','Ik word overtuigd door wat iemand persoonlijk heeft meegemaakt'],
 [1,'F','Ik beoordeel een situatie vanuit de persoon','Ik beoordeel een situatie vanuit de principes'],
 [2,'T','Ik stel kritische vragen, ook als dat de sfeer even ongemakkelijk maakt','Ik houd vragen soms in om de sfeer goed te houden'],
 [2,'F','Bij een meningsverschil zoek ik vooral waar we het over eens zijn','Bij een meningsverschil zoek ik vooral uit wat juist is'],
 [3,'T','Als ik feedback geef, benoem ik vooral wat beter kan','Als ik feedback geef, benoem ik eerst wat goed ging'],
 [3,'F','Ik ga ervan uit dat mensen het goed bedoelen','Ik beoordeel mensen op wat ze laten zien'],
 [4,'T','Ik blijf zakelijk, ook als een gesprek emotioneel wordt','Ik laat merken wat een emotioneel gesprek met mij doet'],
 [4,'F','Een compliment over hoe ik met mensen omga, raakt mij het meest','Een compliment over mijn vakkennis en prestaties, raakt mij het meest']],
JP:[[0,'J','Ik houd mijn spullen en bestanden graag op een vaste plek','Ik vind mijn spullen en bestanden ook zonder vaste ordening terug'],
 [0,'P','Ik werk prima in een omgeving die er wat rommelig uitziet','Ik werk het best in een opgeruimde omgeving'],
 [0,'J','Ik maak graag lijstjes en vink af wat klaar is','Ik houd taken liever in mijn hoofd en pak op wat nodig is'],
 [1,'P','Ik houd mijn opties graag zo lang mogelijk open','Ik neem graag snel een besluit, zodat het vastligt'],
 [1,'J','Voor een reis maak ik vooraf een duidelijk plan','Op reis bepaal ik ter plekke wat ik ga doen'],
 [1,'P','Een plan is voor mij een beginpunt dat mag veranderen','Een plan is voor mij een afspraak waar ik me aan houd'],
 [2,'J','Ik begin ruim op tijd aan een opdracht met een deadline','Ik werk het best als de deadline dichtbij komt'],
 [2,'P','Tijdsdruk geeft mij energie en focus','Tijdsdruk geeft mij stress; ik ben liever vroeg klaar'],
 [3,'J','Ik vind een vaste dagindeling prettig','Ik vind een dag zonder vaste indeling prettig'],
 [3,'P','Ik vind het prima als mijn planning onverwacht verandert','Ik vind het vervelend als mijn planning onverwacht verandert'],
 [4,'J','Ik werk een taak af in een vaste volgorde, stap voor stap','Ik werk aan een taak in de volgorde die op dat moment logisch voelt'],
 [4,'P','Ik begin vaak aan iets en zie onderweg hoe het verder moet','Ik begin pas als ik weet hoe ik het ga aanpakken']]};
const MQ=[];[0,3,6,8,10,1,4,7,9,11,2,5].forEach(i=>['EI','SN','TF','JP'].forEach(k=>{const[f,l,a,b]=MI[k][i];MQ.push({s:k,f,l,a,b})}));
/* Beschrijvingen voor de best-fit-stap bij een onduidelijke voorkeur (eigen teksten). */
const BF={E:'Je krijgt energie van contact en actie. Je denkt het liefst hardop en samen, legt makkelijk contact en richt je op wat er om je heen gebeurt.',
 I:'Je krijgt energie van rust en je eigen gedachten. Je denkt eerst na voordat je iets zegt, hebt liever een kleine kring en verdiept je graag in een onderwerp.',
 S:'Je richt je op wat er concreet is: feiten, details en ervaring. Je werkt graag stap voor stap met methodes die zich hebben bewezen.',
 N:'Je richt je op verbanden, betekenis en mogelijkheden. Je ziet eerst het grote geheel en probeert graag nieuwe manieren uit.',
 T:'Je beslist op basis van logica en principes. Je weegt oorzaken en gevolgen zakelijk af en vindt het belangrijk dat een besluit klopt.',
 F:'Je beslist op basis van waarden en wat het voor mensen betekent. Je zoekt instemming en houdt rekening met de omstandigheden van de ander.',
 J:'Je houdt van structuur en duidelijkheid. Je plant vooruit, beslist graag en rondt taken op tijd af.',
 P:'Je houdt van flexibiliteit en ruimte. Je houdt opties open, past je plan onderweg aan en werkt goed onder tijdsdruk.'};
/* Voorkeursduidelijkheid zoals in de MBTI-handleiding (licht, matig, duidelijk, zeer duidelijk), als deel van de maximale score. */
const helderLabel=h=>h<=1/6?'lichte voorkeur':h<=.5?'matige voorkeur':h<=5/6?'duidelijke voorkeur':'zeer duidelijke voorkeur';
function mbtiScore(ans,dt){const R={};['EI','SN','TF','JP'].forEach(k=>R[k]={sum:0,n:0,f:[0,0,0,0,0],fn:[0,0,0,0,0],fv:[[],[],[],[],[]]});let links=0,n=0;
  MQ.forEach((q,i)=>{const v=ans[i];if(v==null)return;const p=q.l===q.s[0]?v:-v,r=R[q.s];r.sum+=p;r.n++;r.f[q.f]+=p;r.fn[q.f]++;r.fv[q.f].push(p);n++;if(v>0)links++});
  const out={schalen:{},waarschuwingen:[]};let tegen=0,fac=0;
  for(const k in R){const r=R[k],max=2*r.n||1,h=Math.abs(r.sum)/max;
    out.schalen[k]={som:r.sum,max,pct:(r.sum+max)/(2*max),helderheid:h,facetten:MF[k].map((nm,j)=>({naam:nm,score:r.fn[j]?r.f[j]/(2*r.fn[j]):0}))};
    r.fv.forEach(a=>{if(a.length<2)return;fac++;if(Math.max(...a)>0&&Math.min(...a)<0&&Math.max(...a)-Math.min(...a)>=3)tegen++})}
  if(n&&(links/n>=.85||links/n<=.15))out.waarschuwingen.push('Je koos bijna steeds dezelfde kant. De helft van de paren staat bewust in omgekeerde volgorde; lees de stellingen bij een nieuwe afname rustig door.');
  if(fac&&tegen/fac>=.35)out.waarschuwingen.push(`Bij ${tegen} van de ${fac} onderdelen gaven je antwoorden tegengestelde signalen. Je type kan dan bij een nieuwe afname anders uitvallen.`);
  if(dt&&dt.length>=10){const m=dt.slice().sort((x,y)=>x-y)[dt.length>>1];if(m<1500)out.waarschuwingen.push('Je hebt de stellingen erg snel beantwoord (gemiddeld minder dan anderhalve seconde). Neem bij twijfel de test nog eens rustig af.')}
  return out}
function mbtiKlaar(){const res=mbtiScore(TEST.ans,TEST.dt),open=MBTI_PAIRS.map(([a,b])=>a+b).filter(k=>res.schalen[k].helderheid<=1/6);
  if(open.length){TEST={mode:'fit',res,open,keuze:{}};return renderRun()}
  return mbtiType(res,{})}
function mbtiType(res,keuze){const c={};
  MBTI_PAIRS.forEach(([a,b])=>{const k=a+b;let ca=3*res.schalen[k].pct,cb=3-ca;const g=keuze[k];
    if(g){if((g===a&&ca<cb)||(g===b&&cb<ca))[ca,cb]=[cb,ca];if(ca===cb){if(g===a)ca+=.01;else cb+=.01}}c[a]=ca;c[b]=cb});
  TEST=null;return showTypeResult(c,'test',null,{res,keuze,items:MQ.length})}
const LETTER={E:'Extravert: energie uit contact met anderen',I:'Introvert: energie uit rust en eigen denken',S:'Sensing: concreet, feiten en ervaring',N:'iNtuïtie: het grote plaatje en mogelijkheden',T:'Thinking: beslist op logica',F:'Feeling: beslist op waarden en mensen',J:'Judging: plant en rondt af',P:'Perceiving: flexibel en open'};
// Samenwerken: P-typen verkennen en openen, J-typen structureren en ronden af. Samen sterk, mits je afspreekt wanneer verkennen stopt.
function mateFor(type){if(!type||type.length<4)return null;const p=type[3]==='P',m=type.slice(0,3)+(p?'J':'P');
  return{p,type,mate:m,
    jij:p?'Jij houdt opties open, ziet nieuwe invalshoeken en durft een aanpak ter discussie te stellen.':'Jij brengt structuur: je stelt mijlpalen, beslist en zorgt dat het af komt.',
    zwak:p?'Valkuil: blijven verkennen en niet afronden.':'Valkuil: te snel vastleggen, voordat je andere opties hebt gezien.',
    maat:p?`Een maat met J (bijvoorbeeld ${m}) maakt van jullie ideeën een plan en zorgt dat het wordt uitgevoerd.`:`Een maat met P (bijvoorbeeld ${m}) brengt nieuwe ideeën en ziet wat jij misschien over het hoofd ziet.`,
    afspraak:'Spreek vooraf samen af wanneer het verkennen stopt en het vastleggen begint.'}}
function beslisTip(mins){const t=mateFor(S.route.type);if(!t)return'';const h=Math.max(1,Math.round(mins/2));
  return t.p?`<b>Beslismoment:</b> verken de eerste ${h} minuten vrij. Kies daarna één aanpak en maak die af.`
    :`<b>Eerst verbreden:</b> bedenk in de eerste minuut nog één andere aanpak. Kies dan bewust en leg vast.`}
function typeToStyles(sc){
  const n=sc.N,p=sc.P,t=sc.T;
  const raw={kunstenaar:.6*n+.4*p,ontwerper:.45*n+.3*(1-p)+.25*t,ambachtsman:.9*(1-n)+.1*(1-p)};
  const sum=Object.values(raw).reduce((a,b)=>a+b,0)||1,o={};STY.forEach(s=>o[s]=raw[s]/sum);return o;
}
const TYPE_WHY={kunstenaar:'Je voorkeur voor iNtuïtie (N) en een open houding (P) past bij leren vanuit verwondering.',
  ontwerper:'Je voorkeur voor iNtuïtie (N) met structuur (J) of logisch denken (T) past bij leren vanuit een probleem.',
  ambachtsman:'Je voorkeur voor het concrete en waarneembare (S) past bij leren vanuit iets heel concreets.'};
const SPEC={
  'Alfabet A tot M':{kunstenaar:'Welke codewoorden van A tot M vind je mooi, raar of grappig? Maak bij elke letter een klein tekeningetje of ezelsbruggetje dat bij het codewoord past.',ontwerper:'Probleem: je moet je achternaam en je eenheid doorgeven over een slechte verbinding. Schrijf op hoe je dat spelt met het NATO-spelalfabet en test het bij een maat die met de rug naar je toe zit.',ambachtsman:'Schrijf A tot en met M onder elkaar met het codewoord erachter. Dek de codewoorden af met je hand en zeg ze één voor één hardop. Herhaal tot je de rij twee keer foutloos kunt.'},
  'Alfabet N tot Z':{kunstenaar:'Welke codewoorden van N tot Z roepen een beeld bij je op? Teken bij elk codewoord een klein symbool en vertel een maat welk woord je het lastigst vindt en waarom.',ontwerper:'Probleem: een post moet een kenteken met veel letters uit N tot Z doorgeven. Verzin zo’n kenteken, schrijf de juiste uitspraak op en test het bij een maat.',ambachtsman:'Schrijf N tot en met Z onder elkaar met het codewoord erachter. Dek de codewoorden af en zeg ze hardop. Herhaal tot je de rij twee keer foutloos kunt.'},
  'Oproepvolgorde':{kunstenaar:'Waarom zou je eerst de roepnaam van de ander noemen en pas daarna die van jezelf? Bedenk twee redenen, schrijf ze op en vergelijk ze daarna met je lesstof.',ontwerper:'Probleem: in een net met vier posten weet niemand wie er bedoeld wordt. Ontwerp met een maat een korte oproep die altijd duidelijk is en test hem met de rug naar elkaar.',ambachtsman:'Schrijf het patroon op een kaartje: [roepnaam ontvanger] – this is – [eigen roepnaam] – bericht – over. Vul het drie keer in met verzonnen roepnamen en lees het hardop.'},
  'OVER en OUT':{kunstenaar:'Waarom klinkt “over and out” zo logisch, terwijl het fout is? Schrijf op wat je dan eigenlijk zegt en bedenk een eigen manier om het verschil te onthouden.',ontwerper:'Probleem: twee posten wachten op elkaar en niemand zegt iets. Schrijf het gesprekje uit waarin dat gebeurt en verbeter het door OVER en OUT op de juiste plek te zetten.',ambachtsman:'Maak twee kaartjes: OVER en OUT, met de betekenis op de achterkant. Schrijf vijf korte radiozinnen op en leg bij elke zin het juiste kaartje.'},
  'Cijfers uitspreken':{kunstenaar:'Waarom zou “nine” over de radio verwarrend kunnen zijn? Bedenk welke andere cijfers je kunt verwarren en schrijf je ideeën op.',ontwerper:'Probleem: een coördinaat komt verkeerd aan. Schrijf drie getallen op en bedenk hoe je ze uitspreekt zodat ze niet verkeerd begrepen worden. Test het bij een maat.',ambachtsman:'Schrijf 0 tot en met 9 onder elkaar met de radio-uitspraak erachter. Lees daarna tien willekeurige getallen hardop voor met de juiste uitspraak.'}};
/* ---------- rode draad: zes denkniveaus (Bloom), vier kernwaarden ---------- */
const BL=[
  {k:'onthouden',n:'Onthouden',v:'opsommen, herkennen, herinneren'},
  {k:'begrijpen',n:'Begrijpen',v:'uitleggen in eigen woorden'},
  {k:'toepassen',n:'Toepassen',v:'gebruiken in een echte situatie'},
  {k:'analyseren',n:'Analyseren',v:'uit elkaar halen, oorzaken zoeken'},
  {k:'evalueren',n:'Evalueren',v:'beoordelen en feedback geven'},
  {k:'creeren',n:'Creëren',v:'iets nieuws maken'}];
const KERN=['toepassen','analyseren','evalueren','creeren'];
/* moderne toetsmatrijs één keer automatisch plaatsen (daarna nooit stiekem terugzetten) */
if(!S.opl.matrijs&&!S.opl.mxGeplaatst){S.opl.matrijs=mxModern();S.opl.mxGeplaatst=ymd(new Date());save()}
else if(!S.opl.mxGeplaatst)S.opl.mxGeplaatst=ymd(new Date());
const BLn=k=>{const i=BL.findIndex(b=>b.k===k);return i<0?'':`${i+1} · ${BL[i].n}`};
function bl(topic,level,v){if(!topic||!level)return;S.bloom[topic]=S.bloom[topic]||{};S.bloom[topic][level]=Math.max(S.bloom[topic][level]||0,Math.round(v*100)/100)}
const reached=(topic,k)=>((S.bloom[topic]||{})[k]||0)>=.6;
function nextLevel(topic,g){
  if(g==='fout')return reached(topic,'onthouden')?'begrijpen':'onthouden';
  if(g==='deels')return'begrijpen';
  return BL.map(b=>b.k).find(k=>k!=='onthouden'&&!reached(topic,k))||'creeren';
}
const ANALOG={
  onthouden:{kunstenaar:t=>`Maak bij “${t}” een eigen ezelsbruggetje of klein tekeningetje op een kaartje, zodat je het makkelijker onthoudt.`,
             ontwerper:t=>`Schrijf de kern van “${t}” zo kort mogelijk op een kaartje, alsof je het over de radio moet doorgeven. Lees het daarna hardop.`,
             ambachtsman:t=>`Maak drie flitskaartjes van papier over “${t}”: vraag op de voorkant, antwoord op de achterkant. Overhoor jezelf tot ze alle drie goed gaan.`},
  begrijpen:{kunstenaar:t=>`Teken hoe jij “${t}” voor je ziet en leg je tekening in één zin uit aan een maat.`,
             ontwerper:t=>`Leg “${t}” in één minuut uit aan een maat die het nog niet kent. Laat je maat één vraag terugstellen.`,
             ambachtsman:t=>`Schrijf “${t}” in je eigen woorden op, in maximaal drie zinnen en zonder te spieken. Vergelijk het daarna met de lesstof.`},
  toepassen:{kunstenaar:t=>`Bedenk zelf een korte radiosituatie waarin “${t}” nodig is en speel die met een maat na.`,
             ontwerper:t=>`Probleem: een post moet in het veld “${t}” toepassen. Schrijf het bericht uit zoals jij het zou zenden en test het bij een maat.`,
             ambachtsman:t=>`Gebruik “${t}” vijf keer hardop in een echte radiozin. Zet een streepje voor elke foutloze keer.`},
  analyseren:{kunstenaar:t=>`Wat zou er gebeuren als het misgaat met “${t}”? Schrijf drie mogelijke gevolgen op en omcirkel het ernstigste.`,
             ontwerper:t=>`Schrijf een kort radiogesprek uit waarin iets misgaat met “${t}”. Laat een maat de fout zoeken en zoek zelf de oorzaak.`,
             ambachtsman:t=>`Vergelijk “${t}” met een onderwerp dat erop lijkt. Maak op papier twee kolommen: wat is hetzelfde en wat is anders?`},
  evalueren:{kunstenaar:t=>`Kijk of luister hoe een maat “${t}” toepast. Schrijf één top en één tip op en bespreek ze samen.`,
             ontwerper:t=>`Stel zelf een checklist van drie punten op voor “${t}”. Beoordeel daarmee je eigen uitwerking: wat zou je verbeteren?`,
             ambachtsman:t=>`Laat een maat “${t}” uitvoeren en controleer met de lesstof stap voor stap of het klopt. Geef je maat feedback.`},
  creeren:{kunstenaar:t=>`Maak een poster, strip of rijmpje over “${t}” waarmee je anderen helpt het te onthouden.`,
             ontwerper:t=>`Ontwerp een spiekkaart over “${t}” voor een nieuwe collega. Test hem bij een maat en verbeter hem.`,
             ambachtsman:t=>`Maak een oefenkaartje met een eigen opdracht over “${t}” voor een maat, en laat die het uitvoeren.`}};
const NODIG={kunstenaar:'pen, papier en je nieuwsgierigheid',ontwerper:'pen, een kaartje en een maat om te testen',ambachtsman:'pen en een paar kaartjes'};
function analogFor(card,s,level){level=level||'toepassen';const sp=SPEC[card.topic];
  return{t:sp&&level==='toepassen'?sp[s]:ANALOG[level][s](card.topic),n:NODIG[s],m:s==='ambachtsman'||level==='onthouden'?5:10,level}}
function deepenStep(){
  const P=pathTopics();if(!P.length)return null;
  const sc=c=>KERN.filter(k=>reached(c.topic,k)).length;
  const c=P.slice().sort((a,b)=>sc(a)-sc(b))[0];if(sc(c)>=4)return null;
  return{card:c,level:KERN.find(k=>!reached(c.topic,k))};
}
function renderThread(){const M=$('#bmBloom');if(!M)return;
  M.innerHTML=`<div class="bm"><table><tr><th>Onderwerp</th>${BL.map((b,i)=>`<th class="${KERN.includes(b.k)?'kh':''}" title="${b.v}">${i+1}<br><span>${b.n}</span></th>`).join('')}</tr>${pathTopics().map(c=>`<tr><td>${esc(c.topic)}</td>${BL.map(b=>{const v=(S.bloom[c.topic]||{})[b.k]||0;return`<td><button class="cell" data-bm="${esc(c.topic)}|${b.k}" title="${esc(c.topic)} · ${b.n}: ${Math.round(v*100)}% · klik voor een opdracht op dit niveau" style="background:rgba(168,69,60,${v?(.15+v*.6).toFixed(2):0})">${v>=.6?'✓':''}</button></td>`}).join('')}</tr>`).join('')}</table></div>
  <p class="muted" style="font-size:calc(11px*var(--fs));margin-top:8px">Elk vakje koppelt een onderwerp aan een denkniveau. Hoe donkerder, hoe beter je het hebt laten zien. Klik op een vakje voor een opdracht op dat niveau.</p>`}
document.addEventListener('click',e=>{const c=e.target.closest('[data-bm]');if(!c)return;const[t,k]=c.dataset.bm.split('|');const card=pathTopics().find(x=>x.topic===t);if(card)startStep(card,k)});
/* ---------- Taxonomie van Bloom per vak ----------
   Een onderwerp staat op het hoogste denkniveau dat je er hebt laten zien (≥ 60%); wie een hoger niveau
   laat zien, heeft de lagere niveaus van dat onderwerp ook. Een niveau is per vak beheerst als minstens
   BLOOM_DREMPEL van de onderwerpen van het vak dat niveau (of hoger) heeft bereikt. */
const BLOOM_DREMPEL=.8;
const topicNiveau=t=>{const b=S.bloom[t]||{};let n=-1;BL.forEach((x,i)=>{if((b[x.k]||0)>=.6)n=i});return n};
const vakPad=id=>{const vc=vakCards(id),seen=new Set(),o=[];vc.filter(c=>!isSeed(c)).concat(vc.filter(isSeed)).forEach(c=>{if(!seen.has(c.topic)){seen.add(c.topic);o.push(c.topic)}});return o};
function bloomVak(id){const T=vakPad(id),n=T.length,nv=T.map(topicNiveau),pct=BL.map((b,i)=>n?nv.filter(x=>x>=i).length/n:0);
  let tot=-1;pct.forEach((p,i)=>{if(p>=BLOOM_DREMPEL&&tot===i-1)tot=i});
  const ci=T.findIndex(t=>!S.pathDone[t]),hoogst=Math.max(-1,...nv);
  return{n,pct,tot,hoogst,cur:ci<0?null:{i:ci,topic:T[ci],niveau:nv[ci]},af:T.filter(t=>S.pathDone[t]).length,gemiddeld:n?nv.reduce((a,x)=>a+x+1,0)/n:0}}
const blNaam=i=>i<0?'nog geen niveau':`${i+1} · ${BL[i].n}`;
function renderBloomVak(){const el=$('#bloomVak');if(!el)return;
  el.innerHTML=`<h4><span>Taxonomie van Bloom per vak<button class="ib" type="button" aria-label="Uitleg" data-tip="Per vak zie je waar je in de leerstof bent en tot welk niveau van Bloom je het vak beheerst. Een onderwerp telt op het hoogste niveau dat je er in een opdracht hebt laten zien; de lagere niveaus heb je dan ook. Een niveau geldt als beheerst als je het bij minstens ${Math.round(BLOOM_DREMPEL*100)}% van de onderwerpen van het vak hebt laten zien (de stippellijn).">i</button><button class="ib" type="button" aria-label="Uitleg over de taxonomie van Bloom" data-tip="Taxonomie van Bloom" data-tiphtml="bloom">?</button></span></h4>
  <div class="bv-grid">${S.vakken.map(v=>{const x=bloomVak(v.id),on=v.id===S.vak,nuNiv=x.cur?x.cur.niveau:x.hoogst;
    return`<div class="bv-vak ${on?'on':''}"><h5>${esc(v.naam)}${on?'<span class="pill ok">actief</span>':''}</h5>
      <div class="bv-st"><div>Waar je nu bent<b>${x.cur?`Onderwerp ${x.cur.i+1} van ${x.n}`:x.n?'Alle onderwerpen gehad':'Nog geen lesstof'}</b>${x.cur?esc(x.cur.topic)+' · '+blNaam(x.cur.niveau):x.n?'Verdiepen op hogere niveaus':''}</div>
      <div>Beheerst tot<b>${blNaam(x.tot)}</b>hoogste niveau laten zien: ${x.hoogst<0?'nog geen':BL[x.hoogst].n.toLowerCase()}</div></div>
      <div class="bv-trap" role="img" aria-label="${esc(v.naam)}: ${BL.map((b,i)=>b.n+' '+Math.round(x.pct[i]*100)+'%').join(', ')}">${BL.map((b,i)=>`<div class="bv-tr ${i<=x.tot?'ok':''} ${x.cur&&i===x.cur.niveau?'nu':''} ${i===S.opl.doelniveau-1?'doel':''}"><span>${i<=x.tot?'✓ ':''}<b>${i+1}</b> ${b.n}</span><div class="bb"><i style="width:${Math.round(x.pct[i]*100)}%"></i></div><span>${Math.round(x.pct[i]*100)}%</span></div>`).join('')}</div>
      <div class="row">${x.tot+1<S.opl.doelniveau?nkBtn('bloom',`Naar niveau ${S.opl.doelniveau} met Nikita`,v.id):'<span class="pill ok">Doelniveau bereikt</span>'}${on?'':`<button class="act" data-bv="${v.id}">Verder met dit vak</button>`}</div></div>`}).join('')}</div>
  <details class="bv-det"><summary>Per onderwerp en denkniveau · ${esc(vakNaam())}</summary><div id="bmBloom"></div></details>`;renderThread()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-bv]');if(!b)return;setVak(b.dataset.bv);go('ll')});
function pathTopics(){const seen=new Set(),o=[];ownCards().forEach(c=>{if(!seen.has(c.topic)){seen.add(c.topic);o.push(c)}});return o}
const curStep=()=>pathTopics().find(c=>!S.pathDone[c.topic]);
/* Stijlkeuze als "multi-armed bandit" (Thompson sampling):
   de startvragenlijst geeft alleen een voorkeur vooraf (prior), daarna telt wat de lerende laat zien.
   Zo blijft A.I.D af en toe andere aanpakken proberen, maar vaker de aanpak die bij déze lerende werkt. */
function styleScores(){
  const pr=S.route.profile||{kunstenaar:1/3,ontwerper:1/3,ambachtsman:1/3},o={};
  STY.forEach(s=>{const ev=S.beh.filter(e=>e.src==='opdracht'&&e.style===s).slice(-8),sum=ev.reduce((a,e)=>a+e.v,0);
    const a=1+3*pr[s]+sum,b=1+3*(1-pr[s])+(ev.length-sum);o[s]={a,b,score:a/(a+b),n:ev.length,avg:ev.length?sum/ev.length:null}});
  return o;
}
function rBeta(a,b){const g=k=>{if(k<1)return g(k+1)*Math.pow(Math.random(),1/k);const d=k-1/3,c=1/Math.sqrt(9*d);for(;;){let x,v;do{const u1=Math.random(),u2=Math.random();x=Math.sqrt(-2*Math.log(u1||1e-9))*Math.cos(2*Math.PI*u2);v=1+c*x}while(v<=0);v=v*v*v;const u=Math.random();if(u<1-.0331*x*x*x*x||Math.log(u)<.5*x*x+d*(1-v+Math.log(v)))return d*v}};const x=g(a),y=g(b);return x/(x+y)}
function styleBest(){const sc=styleScores();if(!S.route.start&&!S.beh.some(e=>e.src==='opdracht'))return'ambachtsman';return STY.slice().sort((a,b)=>sc[b].score-sc[a].score)[0]}
function styleFor(){
  const sc=styleScores(),nOp=S.beh.filter(e=>e.src==='opdracht').length;
  if(!S.route.start&&!nOp)return{s:'ambachtsman',why:'Je startpositie is nog onbekend; ik begin concreet.',sc};
  {const an=agentNext();if(an&&STY.includes(an.stijl))return{s:an.stijl,why:`${BN()} (leeragent): ${an.waarom||an.reden||'aanpak aangepast op je resultaten.'}`,sc}}
  if(!nOp)return{s:S.route.start,why:`Eerste opdracht: we beginnen bij je startpositie (${S.route.bron}).`,sc};
  const draw={};STY.forEach(x=>draw[x]=rBeta(sc[x].a,sc[x].b));
  const s=STY.slice().sort((a,b)=>draw[b]-draw[a])[0],best=STY.slice().sort((a,b)=>sc[b].score-sc[a].score)[0];
  let why;
  if(!sc[s].n)why=s===best&&S.route.bron?`Op basis van je startpositie (${S.route.bron}).`:`Verkennen: de aanpak van ${LV[s].n.toLowerCase()} heb je nog niet geprobeerd. Ik kijk of die ook bij je past.`;
  else if(s!==best)why=`Verkennen: ${LV[s].n.toLowerCase()} ging ${Math.round(sc[s].avg*100)}% goed (${sc[s].n}×). Ik probeer hem opnieuw om het zekerder te weten.`;
  else why=`${LV[s].n} past nu het best: je opdrachten in deze stijl gingen gemiddeld ${Math.round(sc[s].avg*100)}% goed (${sc[s].n}×).`;
  return{s,why,sc};
}
/* Moeilijkheid bijsturen: leren gaat het snelst rond ~85% succes (Wilson e.a., 2019). */
function successRate(){const ev=S.beh.filter(e=>['opdracht','peiling','meerkeuze','vraag','vraag-eigen','radio'].includes(e.src)).slice(-8);return{n:ev.length,r:ev.length?ev.reduce((a,e)=>a+e.v,0)/ev.length:null}}
function tuneLevel(level){const{n,r}=successRate(),ks=BL.map(b=>b.k),i=ks.indexOf(level);
  if(n>=4&&r<.6&&i>1)return{level:ks[i-1],steun:true,note:`De laatste opdrachten gingen ${Math.round(r*100)}% goed. Ik maak deze stap iets kleiner, zodat je weer grip krijgt.`};
  if(n>=5&&r>.92&&i<ks.length-1&&i>=1)return{level:ks[i+1],steun:false,note:`Je haalt ${Math.round(r*100)}% goed. Ik maak het iets uitdagender, want leren gaat het snelst als het niet té makkelijk is.`};
  if(n>=4&&r<.6)return{level,steun:true,note:`Het gaat nu nog lastig (${Math.round(r*100)}% goed). Daarom krijg je extra uitleg met een voorbeeld.`};
  return{level,note:n>=4&&r<=.92?`Je zit op ${Math.round(r*100)}% goed: een goede uitdaging.`:''}}
let TEST=null,LP=null,TOUT=null;
function firstSentence(t){return((t||'').match(/[^.!?]+[.!?]/)||[t||''])[0].trim()}
function startTestOut(c){const others=vakCards().filter(x=>x.topic!==c.topic&&x.a).sort(()=>Math.random()-.5).slice(0,3).map(x=>firstSentence(x.a));const right=firstSentence(c.a);const opts=[right,...others].sort(()=>Math.random()-.5);TOUT={card:c,step:0,opts,right:opts.indexOf(right)};renderRun()}
function openTest(){TEST={mode:'kies'};go('ll');renderRun();const r=$('#llRun');r&&r.scrollIntoView({block:'start',behavior:'smooth'})}
const MBTI_PAIRS=[['E','I'],['S','N'],['T','F'],['J','P']];
/* Eigen korte omschrijvingen per type (geen teksten van officiële MBTI-uitgevers). */
const TYPE16={ISTJ:['Plichtsgetrouwe planner','Betrouwbaar en nauwkeurig; werkt volgens procedure en maakt af wat is afgesproken.'],
 ISFJ:['Zorgzame beschermer','Trouw en praktisch; let op wat anderen nodig hebben en houdt het overzicht.'],
 INFJ:['Inzichtelijke adviseur','Ziet patronen en bedoelingen; werkt vanuit overtuiging en denkt vooruit.'],
 INTJ:['Strategische denker','Maakt een plan voor de lange termijn en werkt het zelfstandig en doelgericht uit.'],
 ISTP:['Praktische probleemoplosser','Kalm onder druk en handig met techniek; zoekt uit hoe iets werkt door het te doen.'],
 ISFP:['Rustige vakmens','Flexibel en oplettend; leert het liefst in de praktijk, in eigen tempo.'],
 INFP:['Idealistische bemiddelaar','Werkt vanuit waarden en verbeelding; zoekt betekenis in wat er geleerd wordt.'],
 INTP:['Analytische onderzoeker','Logisch en nieuwsgierig; wil snappen waarom iets zo is voordat het vastligt.'],
 ESTP:['Doener in actie','Snel en realistisch; reageert ter plekke en leert door het meteen te proberen.'],
 ESFP:['Energieke teamspeler','Enthousiast en sociaal; leert het best samen en in de praktijk.'],
 ENFP:['Enthousiaste verkenner','Vol ideeën en energie; ziet mogelijkheden en neemt anderen mee.'],
 ENTP:['Vindingrijke uitdager','Ziet nieuwe invalshoeken, stelt aannames ter discussie en bedenkt alternatieven.'],
 ESTJ:['Daadkrachtige organisator','Brengt structuur, verdeelt taken en stuurt op resultaat.'],
 ESFJ:['Betrokken verbinder','Zorgt voor een goede sfeer en samenwerking; helpt de groep vooruit.'],
 ENFJ:['Bezielende leider','Motiveert anderen en haalt het beste uit de groep.'],
 ENTJ:['Doortastende aanvoerder','Stelt doelen, plant en beslist; zet ideeën om in uitvoering.']};
function showTypeResult(c,bron,pct,det){
  const R=$('#llRun'),sc={E:c.E/3,N:c.N/3,T:c.T/3,P:c.P/3};
  const type=(c.E>c.I?'E':'I')+(c.S>c.N?'S':'N')+(c.T>c.F?'T':'F')+(c.J>c.P?'J':'P');
  const p=typeToStyles(sc),start=STY.slice().sort((a,b)=>p[b]-p[a])[0],zelf=bron==='zelf',T16=TYPE16[type];
  S.route.start=start;S.route.bron=(zelf?'eigen MBTI-uitslag · ':'MBTI-test · ')+type;S.route.profile=p;S.route.type=type;S.route.typeScores=c;S.route.typeBron=bron;S.route.typeDetail=det?{helderheid:Object.fromEntries(Object.entries(det.res.schalen).map(([k,r])=>[k,Math.round(r.helderheid*100)/100])),bestFit:det.keuze,waarschuwingen:det.res.waarschuwingen}:null;S.pref.sociaal=c.E>c.I?'samen':'alleen';
  const mt=mateFor(type);
  const sterkte=(a,b)=>{if(det){const k=a+b;return det.keuze[k]?'best-fit, zelf gekozen':helderLabel(det.res.schalen[k].helderheid)}if(zelf){const v=pct&&pct[a+b];if(!v)return'sterkte niet opgegeven';return v>=85?'sterke voorkeur':v>=65?'duidelijke voorkeur':'lichte voorkeur'}const d=Math.abs(c[a]-c[b])/3;return d>=.66?'duidelijke voorkeur':'lichte voorkeur'};
  const pctTxt=(a,b)=>{const v=Math.round(Math.max(c[a],c[b])/3*100);return zelf&&!(pct&&pct[a+b])?'':` (${v}%)`};
  pf('start','Startpositie bepaald',`MBTI-type: ${type}${T16?' · '+T16[0]:''} (${zelf?'zelf doorgegeven uitslag':'MBTI-test in '+BN()}).\n${MBTI_PAIRS.map(([a,b])=>{const l=c[a]>c[b]?a:b;return LETTER[l]+' · '+sterkte(a,b)+pctTxt(a,b)}).join('\n')}\n${det&&det.res.waarschuwingen.length?'Let op: '+det.res.waarschuwingen.join(' ')+'\n':''}Daarmee start je als ${LV[start].n.toLowerCase()} (${LV[start].k.toLowerCase()}). ${TYPE_WHY[start]}\nProfiel: ${STY.map(k=>`${LV[k].n} ${Math.round(p[k]*100)}%`).join(', ')}.\nSamenwerken: ${mt.jij} ${mt.zwak} ${mt.maat} ${mt.afspraak}`,{style:start});
  save();refreshAll();
  const pair=(a,b)=>{const pa=c[a]/3;return`<div class="topic"><div class="row" style="justify-content:space-between"><span class="${c[a]>c[b]?'':'muted'}">${a} · ${LETTER[a].split(':')[0]}${c[a]>c[b]?pctTxt(a,b):''}</span><span class="muted" style="font-size:calc(11px*var(--fs))">${sterkte(a,b)}</span><span class="${c[b]>c[a]?'':'muted'}">${c[b]>c[a]?pctTxt(a,b).trim()+' ':''}${LETTER[b].split(':')[0]} · ${b}</span></div><div class="bar" style="display:flex"><i style="width:${pa*100}%"></i></div></div>`};
  R.innerHTML=`<h4><span>Jouw MBTI-uitslag${IB(`${zelf?'Je hebt je eigen uitslag doorgegeven.':'De MBTI-test in '+BN()+' gebruikt de vier voorkeursschalen van het MBTI-model met eigen vragen; het is geen officiële MBTI-afname.'} Je type is je beginpunt, geen etiket. Onderzoek laat zien dat zo'n type vooral iets zegt over hoe je graag werkt, niet over hoe je het best leert. Daarom weegt de uitslag alleen mee bij de eerste opdrachten; daarna kijkt ${BN()} vooral naar wat bij jou écht werkt. Bij een lichte voorkeur kan je type bij een nieuwe test anders uitvallen; dat is normaal.${c.E>c.I?' Omdat je energie haalt uit anderen, krijg je vaker de tip om samen met een maat te werken.':' Omdat je energie haalt uit rust, krijg je de ruimte om eerst alleen te werken.'}`)}</span><span class="muted">${zelf?'zelf doorgegeven':'uit de MBTI-test'}</span></h4>
    <div class="row" style="align-items:baseline;gap:14px;margin-bottom:4px"><span style="font-size:calc(32px*var(--fs));font-weight:700;letter-spacing:3px">${type}</span><span style="font-weight:600">${T16?T16[0]:''}</span></div>
    <p class="muted" style="margin:0 0 10px;line-height:1.5">${T16?T16[1]:''}</p>
    ${MBTI_PAIRS.map(([a,b])=>pair(a,b)).join('')}
    ${det?`<details class="analog mfac" style="margin-top:12px"><summary>Facetten en betrouwbaarheid</summary>
      ${det.res.waarschuwingen.length?det.res.waarschuwingen.map(w=>`<p class="warnp">${esc(w)}</p>`).join(''):'<p class="muted">Je antwoorden zijn consistent: geen eenzijdig of tegenstrijdig antwoordpatroon gevonden.</p>'}
      ${MBTI_PAIRS.map(([a,b])=>{const r=det.res.schalen[a+b];return`<div class="mfrow"><b>${a} of ${b}</b><span class="muted">${helderLabel(r.helderheid)} · ${Math.round(r.helderheid*100)}% duidelijkheid</span></div>
        <div class="mfgrid">${r.facetten.map(f=>`<span>${f.naam}</span><span class="muted">${f.score>.2?a:f.score<-.2?b:'gemengd'}</span>`).join('')}</div>`}).join('')}
      <p class="muted" style="margin-top:8px">Duidelijkheid: hoe ver je antwoorden naar één kant gaan (0% is precies in het midden). Facetten laten zien hoe je voorkeur per onderdeel uitvalt; gemengde facetten zijn normaal.</p></details>`:''}
    
    <div class="rbanner" style="--c:${LV[start].c};margin-top:12px">Je start als <b>${LV[start].i} ${LV[start].n.toLowerCase()}</b>: ${LV[start].k.toLowerCase()}.<br>${TYPE_WHY[start]}</div>
    <div class="analog" style="margin-top:12px;line-height:1.6"><div class="muted" style="font-size:calc(12px*var(--fs));margin-bottom:6px">Samenwerken · ${mt.p?'verkennen':'structureren'}</div>${mt.jij}<br><span class="muted">${mt.zwak}</span><br>${mt.maat}<br><b>Afspraak:</b> ${mt.afspraak}</div>
    <div style="margin-top:14px">${STY.map(s=>`<div class="topic"><div class="row" style="justify-content:space-between"><span>${LV[s].i} ${LV[s].n}</span><span class="muted">${Math.round(p[s]*100)}%</span></div><div class="bar"><i style="width:${p[s]*100}%;background:${LV[s].c}"></i></div></div>`).join('')}</div>
    
    <div class="row"><button class="btn sm" data-ll="next">Start eerste opdracht</button><button class="act" data-ll="test">Andere uitslag invoeren of test opnieuw</button></div>`;
}
function chooseStyle(s,bron){const p={kunstenaar:.2,ontwerper:.2,ambachtsman:.2};p[s]=.6;S.route.start=s;S.route.bron=bron||'zelf gekozen';S.route.profile=p;
  pf('start','Startpositie gekozen',`Je koos zelf om te starten als ${LV[s].n.toLowerCase()} (${LV[s].k.toLowerCase()}).`,{style:s});save();refreshAll();renderRun()}
function startStep(card,level){let c=card||curStep();if(!c){const d=deepenStep();if(!d)return;c=d.card;level=d.level}
  LP={phase:'check',card:c,conf:0,forceLevel:level||null,idx:pathTopics().findIndex(x=>x.topic===c.topic)};go('ll');renderRun()}
function renderLL(){
  const sc=styleScores(),top=STY.slice().sort((a,b)=>sc[b].score-sc[a].score)[0],pr=S.route.profile;
  $('#llRoutes').innerHTML=`<h4>Drie basisstijlen <span class="muted">${S.route.start?`start: ${LV[S.route.start].n} (${esc(S.route.bron)})`:'startpositie nog onbekend'}</span></h4>
  <div class="routes">${STY.map(s=>`<div class="rc ${S.route.start&&s===top?'on':''}" style="--c:${LV[s].c}"><b>${LV[s].i} ${LV[s].k}</b><div class="muted" style="font-size:calc(12px*var(--fs))">${LV[s].n}</div><p>${LV[s].d}</p>
    ${pr?`<div class="bar" style="margin-top:10px"><i style="width:${Math.round(sc[s].score*100)}%;background:${LV[s].c}"></i></div>`:''}
    <div class="tags">${S.route.start===s?'<span class="pill ac">startstijl</span>':''}${S.route.start&&s===top?'<span class="pill ok">past nu het best</span>':''}${sc[s].n?`<span class="pill pu">${sc[s].n} opdracht${sc[s].n>1?'en':''}</span>`:''}${!S.route.start?`<button class="act" data-ll="pick:${s}">Hier start ik</button>`:''}</div></div>`).join('')}</div>
  <div class="row" style="margin-top:12px"><button class="btn sm" data-ll="test">${S.route.start?'MBTI opnieuw: test of eigen uitslag':'MBTI-test doen of uitslag doorgeven'}</button>${S.route.start?`<span class="muted" style="font-size:calc(12px*var(--fs))">De stijl per opdracht wordt steeds opnieuw bepaald uit wat je doet.</span>`:''}</div>`;
  const P=pathTopics(),cur=curStep(),done=P.filter(c=>S.pathDone[c.topic]).length;
  $('#llProg').textContent=`${done} van ${P.length} opdrachten`;
  $('#llTrack').innerHTML=`<div class="track">${P.map((c,i)=>{const d=S.pathDone[c.topic],isCur=cur&&c.topic===cur.topic,l=d?LV[d.style]:null;
    return`<button class="st ${d?'done':''} ${isCur?'cur':''}" data-step="${i}"><small>${z(i+1)}</small><b>${esc(c.topic)}</b>${d?`<span style="color:${l.c}">${l.i} ${esc(d.rating)}</span>`:isCur?'<span style="color:var(--accent)">▶ nu</span>':'<span class="muted">later</span>'}</button>`}).join('')}</div>`;
  const lg=S.route.log.slice(-8).reverse();
  $('#llLog').innerHTML=lg.length?lg.map(x=>`<div class="lrow"><i style="background:${LV[x.style].c}"></i><div><b>${esc(x.topic)}</b> → ${LV[x.style].i} ${LV[x.style].n}${x.steun?' · met extra uitleg':''}<small>${esc(x.why)}</small></div></div>`).join(''):'<div class="muted" style="font-size:calc(12px*var(--fs))">Nog geen opdrachten gedaan.</div>';
}
function renderRun(){
  const R=$('#llRun');
  if(TEST){
    if(TEST.mode==='kies'){R.innerHTML=`<h4><span>MBTI-test${IB('Je MBTI-type bepaalt je startstijl: kunstenaar, ontwerper of ambachtsman. Daarna wordt de aanpak per opdracht bijgestuurd op je resultaten. De test volgt de opbouw van het MBTI-model: vier voorkeursschalen met elk vijf facetten, 48 stellingparen met eigen formuleringen, een voorkeursduidelijkheid per schaal en een best-fit-stap als een voorkeur onduidelijk is. Het is geen officiële MBTI-afname.')}</span></h4>
      <div class="routes" style="margin-top:12px"><div class="rc"><b>MBTI-test doen</b><p class="muted" style="font-size:calc(12px*var(--fs));margin:6px 0 10px;line-height:1.5">48 stellingparen · ca. 8 minuten</p><button class="btn sm" data-ll="tq">Start de test</button></div>
      <div class="rc"><b>Eigen uitslag invoeren</b><p class="muted" style="font-size:calc(12px*var(--fs));margin:6px 0 10px;line-height:1.5">Type en eventueel percentages</p><button class="btn ghost sm" data-ll="tz">Uitslag doorgeven</button></div></div>`;return}
    if(TEST.mode==='zelf'){const Z=TEST.z,ok=MBTI_PAIRS.every(([a,b])=>Z[a+b]);
      R.innerHTML=`<h4>Je MBTI-uitslag doorgeven</h4>
      <div class="row" style="margin:4px 0 12px"><input class="in" id="tzCode" aria-label="MBTI-type" maxlength="6" placeholder="bijv. ENTP of ENTP-A" value="${esc(TEST.code||'')}" style="width:170px;text-transform:uppercase;letter-spacing:2px">${IB('Typ je type (bijv. ENTP of ENTP-A) of kies per schaal. Percentages staan meestal in je uitslag, bijv. “72% extravert”. Laat je ze leeg, dan wordt met een gemiddelde voorkeur gerekend.')}</div>
      ${MBTI_PAIRS.map(([a,b])=>{const k=a+b,v=Z[k];return`<div class="field" style="flex-wrap:wrap"><div style="min-width:180px">${LETTER[a].split(':')[0]} of ${LETTER[b].split(':')[0]}</div>
        <div class="row" style="gap:6px"><div class="seg">${[a,b].map(l=>`<button class="act ${v===l?'sel':''}" data-ll="tzl:${k}${l}" title="${esc(LETTER[l])}"><b>${l}</b> ${LETTER[l].split(':')[0]}</button>`).join('')}</div>
        <label class="row" style="gap:4px;font-size:calc(12px*var(--fs))" title="Hoe sterk is deze voorkeur in je uitslag? Leeg laten mag."><input class="in" type="number" id="tzp-${k}" min="50" max="100" step="1" placeholder="%" value="${TEST.pct[k]||''}" style="width:68px"><span class="muted">%</span></label></div></div>`}).join('')}
      <div style="height:10px"></div>
      <div class="row"><button class="btn sm" data-ll="tzok" ${ok?'':'disabled style="opacity:.45;cursor:not-allowed"'}>Bekijk mijn uitslag</button><button class="act" data-ll="test">Terug</button></div>`;
      const ci=$('#tzCode');ci.oninput=()=>{const t=ci.value.toUpperCase().replace(/[^EISNTFJP]/g,'');TEST.code=ci.value;if(t.length>=4){const T=t.slice(0,4);if(/^[EI][SN][TF][JP]$/.test(T)){MBTI_PAIRS.forEach(([a,b],i)=>TEST.z[a+b]=T[i]);renderRun();const n=$('#tzCode');n.focus();n.setSelectionRange(n.value.length,n.value.length)}}};
      MBTI_PAIRS.forEach(([a,b])=>{const el=$('#tzp-'+a+b);el.oninput=el.onchange=()=>{const n=+el.value;TEST.pct[a+b]=el.value&&n>=50&&n<=100?n:null}});return}
    if(TEST.mode==='fit'){const k=TEST.open.find(x=>!TEST.keuze[x]);if(!k)return mbtiType(TEST.res,TEST.keuze);const[a,b]=[k[0],k[1]],r=TEST.res.schalen[k],pa=Math.round(r.pct*100);
      R.innerHTML=`<h4><span>Best-fit: ${LETTER[a].split(':')[0]} of ${LETTER[b].split(':')[0]}${IB('Bij een lichte voorkeur is de testuitslag op deze schaal onzeker. Daarom kies je, net als bij een officiële MBTI-terugkoppeling, zelf welke beschrijving het best bij je past (best-fit). Denk aan hoe je je voelt als je jezelf kunt zijn, niet aan wat je werk van je vraagt.')}</span><span class="muted">${TEST.open.indexOf(k)+1} van ${TEST.open.length}</span></h4>
      <p class="muted" style="margin:6px 0 12px">Je antwoorden verdelen zich bijna gelijk: ${pa}% ${a} tegen ${100-pa}% ${b}. Welke beschrijving past het best bij je?</p>
      <div class="mpair">${[a,b].map(l=>`<button class="mst mfit" data-ll="fit:${k}${l}"><b>${l} · ${LETTER[l].split(':')[0]}</b>${BF[l]}</button>`).join('')}</div>`;return}
    if(TEST.mode==='q'){const q=MQ[TEST.i],v=TEST.ans[TEST.i];
      R.innerHTML=`<h4><span>MBTI-test${IB('Kies per paar welke stelling het best bij je past, en hoe sterk. Denk aan hoe je meestal bent als je jezelf kunt zijn, niet aan hoe je zou willen zijn of wat je werk vraagt. Er zijn geen goede of foute antwoorden. Met de toetsen 1 tot en met 4 kies je ook; met de pijl naar links ga je terug.')}</span><span class="muted">${TEST.i+1} van ${MQ.length}</span></h4><div class="bar"><i style="width:${TEST.i/MQ.length*100}%"></i></div>
      <div class="mpair"><div class="mst"><b>A</b>${esc(q.a)}</div><div class="mst"><b>B</b>${esc(q.b)}</div></div>
      <div class="mscale" role="group" aria-label="Welke stelling past het best bij je?">${[[2,'A past sterk'],[1,'A past iets beter'],[-1,'B past iets beter'],[-2,'B past sterk']].map(([w,t],j)=>`<button class="act ${v===w?'sel':''}" data-ll="ans:${w}" aria-keyshortcuts="${j+1}">${t}</button>`).join('')}</div>
      <div class="row" style="margin-top:12px">${TEST.i?'<button class="act" data-ll="tprev">Vorige</button>':''}<button class="act" data-ll="test">Stoppen</button></div>`;return}
  }
  if(!S.route.start&&!LP){R.innerHTML=`<h4><span>Startpositie bepalen${IB('Iedereen leert dezelfde stof, maar niet iedereen begint op dezelfde manier. Doe de MBTI-test, voer je eigen uitslag in, of kies hierboven zelf een stijl.')}</span></h4><div class="row" style="margin-top:12px"><button class="btn sm" data-ll="tq">MBTI-test doen</button><button class="btn ghost sm" data-ll="tz">Eigen uitslag invoeren</button></div>`;return}
  if(TOUT){const c=TOUT.card;
    if(TOUT.step===0){R.innerHTML=`<h4><span>Voorkennis aantonen: ${esc(c.topic)}</span><span class="muted">vraag 1 van 2</span></h4><div class="tq">${esc(c.q)}</div>
      <div class="box"><textarea id="toAns" rows="2" placeholder="Antwoord in je eigen woorden" aria-label="Antwoord"></textarea></div><div class="row" style="margin-top:10px"><button class="btn sm" data-ll="to1">Volgende</button><button class="act" data-ll="toStop">Annuleren</button></div>`;return}
    if(TOUT.step===1){R.innerHTML=`<h4><span>Voorkennis aantonen: ${esc(c.topic)}</span><span class="muted">vraag 2 van 2</span></h4><div class="tq">Welke omschrijving hoort bij “${esc(c.topic)}”?</div>
      <div class="mlist">${TOUT.opts.map((o,i)=>`<button class="mopt" data-ll="to2:${i}"><b>${'ABCD'[i]}</b><span>${esc(o)}</span></button>`).join('')}</div>`;return}
    const ok=TOUT.s1>=.45&&TOUT.ok2;
    R.innerHTML=`<h4>Voorkennis: ${esc(c.topic)}</h4><div class="rbanner" style="--c:${ok?'var(--ok)':'var(--warn)'}"><b>${ok?'Aangetoond.':'Nog niet aangetoond.'}</b> Open vraag: ${Math.round(TOUT.s1*100)}% van de kernbegrippen · meerkeuze: ${TOUT.ok2?'goed':'fout'}.<br>${ok?'Het onderwerp is vastgelegd als beheerst. Je gaat door naar de volgende stap.':'Geen probleem: met de opdracht zit het snel goed.'}</div>
      <div class="ans" style="margin-top:10px;line-height:1.6"><b>Modelantwoord:</b> ${esc(c.a)}</div><div class="row" style="margin-top:10px"><button class="btn sm" data-ll="toEnd">${ok?'Volgende stap':'Start de opdracht'}</button></div>`;return}
  if(!LP){const c=curStep();R.innerHTML=(c?`<h4><span>Volgende opdracht${IB('Eerst een peiling van één vraag. Daarna wordt de aanpak gekozen en krijg je een opdracht met pen en papier of met een collega.')}</span></h4><div class="tq">${esc(c.topic)}</div><div class="row"><button class="btn sm" data-ll="next">Start opdracht</button><button class="btn ghost sm" data-ll="tout">Ik beheers dit al</button>${nkBtn('opdracht','Hulp van Nikita')}${IB('Ken je dit onderwerp al uit opleiding of praktijk? Laat het zien met een korte toets van twee vragen. Beide goed: het onderwerp wordt als beheerst vastgelegd in je portfolio en je gaat door naar de volgende stap.')}</div>`:(()=>{const d=deepenStep();return d?`<h4>Verdiepen langs de rode draad</h4><p style="line-height:1.6">Je hebt elke stap van de leerlijn één keer gedaan. Nu ga je dieper: <b>${esc(d.card.topic)}</b> op het niveau <b>${BLn(d.level)}</b>, een kernwaarde.</p><button class="btn sm" data-ll="next" style="margin-top:12px">▶ Start verdieping</button>`:`<h4>Alle kernwaarden bereikt</h4><p style="line-height:1.6">Je hebt bij elk onderwerp toepassen, analyseren, evalueren en creëren laten zien. Voeg nieuwe lesstof toe om verder te gaan.</p>`})());return}
  const c=LP.card,head=`<h4>Opdracht ${LP.idx+1}: ${esc(c.topic)} <span class="pill ${LP.phase==='check'||LP.phase==='checked'?'ac':'pu'}">${{check:'1 · peiling',checked:'1 · peiling',instr:'2 · aanpak',analog:'3 · opdracht',rate:'4 · nabespreking',done:'klaar'}[LP.phase]}</span>${LP.phase==='check'?IB('De peiling is geen toets: het antwoord bepaalt alleen welke aanpak en welk denkniveau nu passen.'):''}</h4>`;
  if(LP.phase==='check'){
    R.innerHTML=`${head}<div class="tq">${esc(c.q)}</div>
    <div class="seg" id="lpConf">${['Gok','Redelijk zeker','Heel zeker'].map((x,i)=>`<button class="act ${LP.conf===i+1?'sel':''}" data-ll="conf:${i+1}">${x}</button>`).join('')}</div>
    <div class="box" style="margin-top:12px"><textarea id="lpAns" aria-label="Je antwoord" rows="2" placeholder="Typ of dicteer je antwoord…"></textarea><button class="icobtn" id="lpMic" title="Dicteren"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5"/></svg></button></div>
    <div class="row" style="margin-top:12px"><button class="btn sm" data-ll="chk">Controleer</button><button class="btn ghost sm" data-ll="idk">Weet ik (nog) niet</button></div>`;
    dictate($('#lpMic'),$('#lpAns'));return;
  }
  if(LP.phase==='checked'){if(LP.agBusy){R.innerHTML=`${head}<div class="tq" style="font-size:calc(15px*var(--fs))">${esc(c.q)}</div><p class="meter">${esc(BN())} beoordeelt je antwoord…</p>`;return}
    const o=LP.ag?LP.ag.o:overlap(LP.ans||'',c.a),sg=LP.ag?LP.ag.s:suggest(o.score);
    R.innerHTML=`${head}<div class="tq" style="font-size:calc(15px*var(--fs))">${esc(c.q)}</div><div class="ans" style="background:rgba(94,158,126,.07);border:1px solid rgba(94,158,126,.3);border-radius:12px;padding:12px;line-height:1.6"><b>Antwoord:</b> ${esc(c.a)}</div>
    <p class="meter" style="margin:10px 0">${LP.ans?(LP.ag?`Beoordeling door ${esc(BN())}: <b>${sg}</b>. ${esc(LP.ag.fb)} `:`Automatische score: <b>${sg}</b> (${Math.round(o.score*100)}% van de kernbegrippen). `):'Geen antwoord ingevuld. '}Hoe beoordeel je jezelf?</p>${gradeSeg(sg,'data-ll',!!(LP.ans||'').trim())}`;return;
  }
  if(LP.phase==='instr'){const L=LV[LP.style],zin=c.a.match(/[^.!?]+[.!?]+/g)||[c.a];
    const intro={kunstenaar:`<b>Verwonder je eerst:</b> wat zou er gebeuren als niemand “${esc(c.topic)}” zou kennen? Denk daar even over na voordat je verder leest.`,
      ontwerper:`<b>Het probleem:</b> in het veld gaat het mis omdat iemand “${esc(c.topic)}” niet goed toepast. Jij gaat dat oplossen. Dit moet je oplossing in elk geval goed doen:`,
      ambachtsman:`<b>Zo zit het, stap voor stap:</b>`}[LP.style];
    const pu=S.pref.uitleg,stap=LP.style==='ambachtsman'||pu==='stap';
    const kern=stap?zin.map((s,i)=>`<b>${i+1}.</b> ${esc(s.trim())}`).join('<br>'):esc(LP.steun&&pu!=='kort'?c.a:zin[0].trim());
    const extra=(pu==='schema'?`<p class="muted" style="margin-top:8px;line-height:1.6"><b>Tip:</b> zet de kern eerst in een klein schema op papier.</p>`:'')+((LP.steun||pu==='scenario')&&c.ex?`<p class="muted" style="margin-top:8px;line-height:1.6"><b>Voorbeeld${LP.steun?' (uitgewerkt)':''}:</b> ${esc(c.ex)}</p>`:'');
    R.innerHTML=`${head}<div class="rbanner" style="--c:${L.c}">Aanpak voor deze opdracht: <b>${L.i} ${L.n}</b> · ${L.k.toLowerCase()}<br>Denkniveau: <b style="color:var(--text)">${BLn(LP.level)}</b>${KERN.includes(LP.level)?' <span class="blchip">kernwaarde</span>':''} <span class="muted" style="font-size:calc(12px*var(--fs))">· ${BL.find(b=>b.k===LP.level).v}</span>${IB(LP.why+' '+(LP.steun?'Eerst de kern met een uitgewerkt voorbeeld; dat helpt het meest zolang iets nog nieuw is.':'Je peiling was goed, dus de uitleg blijft kort: extra voorbeelden zouden nu eerder afremmen.')+(LP.tune?' '+LP.tune:''))}</div>
    ${veldOf(c)?`<p class="muted" style="margin-top:12px;line-height:1.6"><b style="color:var(--text)">In het veld:</b> ${esc(veldOf(c))}</p>`:''}
    <p style="line-height:1.65;margin-top:14px">${intro}</p><p style="line-height:1.65;margin-top:8px">${kern}</p>${extra}
    <div class="row" style="margin-top:14px"><button class="btn sm" data-ll="go">Naar de opdracht</button>${STY.filter(s=>s!==LP.style).map(s=>`<button class="act" data-ll="sw:${s}">Liever als ${LV[s].n.toLowerCase()}</button>`).join('')}</div>`;
    return;
  }
  if(LP.phase==='analog'){const A=analogFor(c,LP.style,LP.level),L=LV[LP.style];LP.mins=A.m;LP.task=A.t;
    R.innerHTML=`${head}<div class="analog"><div class="muted" style="font-size:calc(12px*var(--fs));margin-bottom:6px">${L.i} ${L.n} · ${BLn(LP.level)} · analoge opdracht</div>${esc(A.t)}
      <div class="meta2"><span class="pill ac">Nodig: ${A.n}</span><span class="pill pu">± ${A.m} minuten</span>${S.pref.sociaal?`<span class="pill ok">${S.pref.sociaal==='samen'?'Tip: doe het samen met een maat':'Tip: begin eerst even alleen'}</span>`:''}<span class="pill" style="background:var(--bg2)" id="lpT"></span></div>${S.route.type?`<p style="font-size:calc(13px*var(--fs));line-height:1.6;margin-top:10px">${beslisTip(A.m)}${S.pref.sociaal==='samen'?` <span class="muted">Werk je met een maat? ${mateFor(S.route.type).afspraak}</span>`:''}</p>`:''}</div>
      <div class="row" style="margin-top:14px"><button class="btn ghost sm" data-ll="tm">Start ${A.m} min</button><button class="btn sm" data-ll="klaar">Klaar ✓</button><button class="act" data-ll="skip">Lukt nu niet</button></div>`;
    return;
  }
  if(LP.phase==='rate'){R.innerHTML=`${head}<div class="tq">Nabespreking (AAR)${IB('Naar het model van de after action review: kort terugkijken verbetert de volgende uitvoering. Invullen is optioneel.')}</div>
    <div class="aar"><label>Wat ging anders dan gepland, en waarom?<div class="box"><textarea id="aar1" rows="1" placeholder="Typ of dicteer…"></textarea><button class="icobtn" id="aarM1" title="Dicteren"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5"/></svg></button></div></label>
    <label>Wat doe je volgende keer hetzelfde of anders?<div class="box"><textarea id="aar2" rows="1" placeholder="Typ of dicteer…"></textarea><button class="icobtn" id="aarM2" title="Dicteren"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5"/></svg></button></div></label></div>
    <div class="tq" style="font-size:calc(14px*var(--fs));margin-top:10px">Hoe ging de opdracht?${IB('Je beoordeling bepaalt mee welke aanpak bij de volgende opdracht wordt gekozen.')}</div><div class="seg"><button class="act r" data-ll="rt:Lastig">Lastig</button><button class="act y" data-ll="rt:Ging wel">Ging redelijk</button><button class="act g" data-ll="rt:Ging goed">Ging goed</button></div>`;dictate($('#aarM1'),$('#aar1'));dictate($('#aarM2'),$('#aar2'));return}
  if(LP.phase==='done'){const nx=curStep(),f={s:styleBest()},dp=nx?null:deepenStep();
    R.innerHTML=`${head}<div class="rbanner" style="--c:var(--ok)"><b>Opdracht afgerond</b> op het niveau ${BLn(LP.level)}. ${LP.rating==='Lastig'?'Afgerond. Lastige opdrachten leveren vaak het meeste op.':praise()}${motiveLine()}</div>
    <p style="line-height:1.6;margin-top:12px">${nx?`Volgende opdracht: <b>${esc(nx.topic)}</b>. Na de peiling bepaal ik opnieuw de aanpak en het denkniveau; nu lijkt ${LV[f.s].i} <b>${LV[f.s].n.toLowerCase()}</b> het best te passen.`:dp?`De leerlijn is rond. Volgende stap langs de rode draad: <b>${esc(dp.card.topic)}</b> op niveau <b>${BLn(dp.level)}</b>.`:'Alle kernwaarden zijn bereikt.'}</p>
    ${nx||dp?`<button class="btn sm" data-ll="next" style="margin-top:12px">▶ ${nx?'Volgende opdracht':'Start verdieping'}</button>`:''}`;
  }
}
function motiveLine(){const m=S.pref.motivatie,done=Object.keys(S.pathDone).length,tot=pathTopics().length;
  if(m==='voortgang')return`<br><span class="muted">Voortgang: ${done} van ${tot} stappen van de leerlijn gedaan.</span>`;
  if(m==='doelen'){const g=(S.goals||[]).find(x=>x.p<100);return g?`<br><span class="muted">Dit brengt je dichter bij je doel: ${esc(g.t)}.</span>`:'<br><span class="muted">Stel bij Planning › Doelen en instellingen een concreet doel in om de bijdrage per opdracht te zien.</span>'}
  if(m==='uitdaging')return'<br><span class="muted">Je kunt bij de volgende opdracht een andere aanpak of een hoger denkniveau kiezen.</span>';
  if(m==='herinnering')return'<br><span class="muted">In de Agenda zie je wanneer je volgende herhaling gepland staat.</span>';return''}
/* ---------- portfolio: gevuld door A.I.D en de lerende, verzegeld ---------- */
const PFT={opdracht:['','Opdracht'],start:['','Startpositie'],reflectie:['','Reflectie'],profiel:['','Leerprofiel'],doel:['','Doel'],mijlpaal:['','Mijlpaal'],bewijs:['','Eigen bewijs (PDF)'],notitie:['','Notitie']};
function seal(str){let h=0x811c9dc5;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}return h.toString(16).padStart(8,'0')}
/* SHA-256 (synchroon, werkt ook zonder beveiligde verbinding) */
function sha256(msg){const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  const b=typeof msg==='string'?new TextEncoder().encode(msg):msg,l=b.length,n=((l+9+63)>>6)<<6,m=new Uint8Array(n);m.set(b);m[l]=0x80;const dv=new DataView(m.buffer);dv.setUint32(n-4,(l*8)>>>0);dv.setUint32(n-8,Math.floor(l/0x20000000));
  let H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];const w=new Uint32Array(64),r=(x,k)=>(x>>>k)|(x<<(32-k));
  for(let o=0;o<n;o+=64){for(let i=0;i<16;i++)w[i]=dv.getUint32(o+i*4);for(let i=16;i<64;i++){const s0=r(w[i-15],7)^r(w[i-15],18)^(w[i-15]>>>3),s1=r(w[i-2],17)^r(w[i-2],19)^(w[i-2]>>>10);w[i]=(w[i-16]+s0+w[i-7]+s1)>>>0}
    let[a,bb,c,d,e,f,g,h]=H;for(let i=0;i<64;i++){const t1=(h+(r(e,6)^r(e,11)^r(e,25))+((e&f)^(~e&g))+K[i]+w[i])>>>0,t2=((r(a,2)^r(a,13)^r(a,22))+((a&bb)^(a&c)^(bb&c)))>>>0;h=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=bb;bb=a;a=(t1+t2)>>>0}
    H=H.map((x,i)=>(x+[a,bb,c,d,e,f,g,h][i])>>>0)}
  return H.map(x=>x.toString(16).padStart(8,'0')).join('')}
/* Hashketen: elk item bevat de vingerafdruk van het vorige. Wie later iets wijzigt of verwijdert, breekt de keten. */
const pfCanon=e=>JSON.stringify([e.id,e.t,e.bron,e.type,e.orig.titel,e.orig.tekst,e.topic||'',e.style||'',e.bloom||'',e.file?[e.file.name,e.file.size,e.fileHash||'']:null]);
function chainEntry(e,prev){e.prev=prev;e.hash=sha256(prev+'|'+pfCanon(e))}
function replayRev(e){let t={titel:e.orig.titel,tekst:e.orig.tekst};for(const r of e.rev){if(r.field==='pdf')continue;t[r.field]=t[r.field].replace(new RegExp(`(^|[^\\p{L}])${escRe(r.van)}(?=$|[^\\p{L}])`,'gu'),(m,p)=>p+r.naar)}return t}
function verifyChain(list){list=list||S.portfolio;let prev='0'.repeat(64),bad=null;
  for(let i=0;i<list.length;i++){const e=list[i];if(!e.hash||e.prev!==prev||sha256(prev+'|'+pfCanon(e))!==e.hash){bad={i,e,reden:'inhoud of volgorde gewijzigd'};break}
    const t=replayRev(e);if(t.titel!==e.titel||t.tekst!==e.tekst){bad={i,e,reden:'tekst wijkt af van origineel plus spellingcorrecties'};break}prev=e.hash}
  return{ok:!bad,bad,head:list.length?list[list.length-1].hash:prev,n:list.length}}
/* bestaande items (van vóór de hashketen) eenmalig opnemen */
(function migrateChain(){let prev='0'.repeat(64),ch=false;for(const e of S.portfolio){if(!e.orig)e.orig={titel:e.titel,tekst:e.tekst};if(!e.hash){chainEntry(e,prev);ch=true}prev=e.hash}if(ch)save()})();
function pf(type,titel,tekst,meta={},bron='A.I.D'){
  const e={id:'p'+now().toString(36)+Math.random().toString(36).slice(2,5),t:now(),bron,type,titel,tekst:tekst||'',topic:meta.topic||'',style:meta.style||'',bloom:meta.bloom||'',file:meta.file||null,pdfText:meta.pdfText||'',rev:[],errata:[],ign:[]};
  if(meta.fileHash)e.fileHash=meta.fileHash;
  e.orig={titel:e.titel,tekst:e.tekst};e.seal=seal(e.type+e.titel+e.tekst+(e.file?e.file.name+e.file.size:''));
  chainEntry(e,S.portfolio.length?S.portfolio[S.portfolio.length-1].hash:'0'.repeat(64));
  S.portfolio.push(e);save();return e;
}
/* ---------- back-up: alles van dit profiel in één bestand ---------- */
const blobToData=b=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(r.error);r.readAsDataURL(b)});
const dataToBlob=d=>fetch(d).then(r=>r.blob());
async function backupBlob(withMedia){
  const files={},texts={};
  for(const s of S.sources)if(s.text)texts[s.id]=s.text;
  for(const k of profileFileKeys(S)){const isMedia=!S.portfolio.some(e=>e.id===k);if(isMedia&&!withMedia)continue;try{const b=await IDB.get(k);if(b)files[k]=await blobToData(b)}catch(e){}}
  const chain=typeof verifyChain==='function'?verifyChain():null;
  const out={app:'aid-agent',formaat:2,gemaakt:new Date().toISOString(),profiel:{naam:S.profile.naam||'',bot:BN()},keten:chain&&{ok:chain.ok,laatste:chain.head},state:{...S,sources:S.sources.map(({text,...r})=>r)},texts,files};
  return new Blob([JSON.stringify(out)],{type:'application/json'})}
async function exportBackup(withMedia){
  const blob=await backupBlob(withMedia),a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download=`aid-backup-${(S.profile.naam||'profiel').replace(/[^\w-]+/g,'_')}-${ymd(new Date())}.json`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  S.lastBackup=now();save();refreshAll();return blob.size}
function backupDialog(){modal('Back-up maken',`<p style="line-height:1.6">Een back-up bevat je voortgang, portfolio (met PDF's), lesstof, agenda en instellingen. Bewaar het bestand op een veilige plek, bijvoorbeeld een USB-stick of je persoonlijke map.</p>
  <label class="row" style="gap:8px"><input type="checkbox" id="bkMedia"> Ook eigen audio en video meenemen (maakt het bestand groter)</label>
  <div class="row"><button class="btn sm" id="bkGo">Back-up downloaden</button></div><p class="muted" id="bkMsg" style="font-size:calc(12px*var(--fs))"></p>`);
  $('#bkGo').onclick=async()=>{$('#bkGo').disabled=true;$('#bkMsg').textContent='Bezig…';try{const n=await exportBackup($('#bkMedia').checked);$('#bkMsg').textContent=`Klaar: ${(n/1024/1024).toFixed(1)} MB gedownload.`}catch(e){$('#bkMsg').textContent='Back-up mislukt: '+e.message}$('#bkGo').disabled=false}}
async function readBackup(file){const d=JSON.parse(await file.text());if(d.app!=='aid-agent'||!d.state||!d.state.cards)throw new Error('Dit is geen back-up van A.I.D, Agent.');return d}
async function restoreBackup(d,asNew){
  let id=PROF.active;
  if(asNew){id='p'+now().toString(36);PROF.list.push({id,naam:d.profiel&&d.profiel.naam||'Hersteld profiel'})}
  for(const [k,v] of Object.entries(d.files||{})){try{await IDB.put(k,await dataToBlob(v))}catch(e){}}
  for(const [sid,t] of Object.entries(d.texts||{})){try{await IDB.put(id+':src:'+sid,t)}catch(e){}}
  localStorage.setItem(lsKey(id),JSON.stringify(d.state));PROF.active=id;saveProf();location.reload()}
function importDialog(){const f=document.createElement('input');f.type='file';f.accept='.json,application/json';
  f.onchange=async()=>{const file=f.files[0];if(!file)return;let d;try{d=await readBackup(file)}catch(e){modal('Back-up terugzetten',`<p>${esc(e.message||'Het bestand kon niet worden gelezen.')}</p>`);return}
    const n=(d.state.portfolio||[]).length,nm=d.profiel&&d.profiel.naam||'onbekend';
    modal('Back-up terugzetten',`<p style="line-height:1.6">Back-up van <b>${esc(nm)}</b>, gemaakt op ${esc(new Date(d.gemaakt).toLocaleString('nl-NL'))}: ${n} portfolio-items, ${(d.state.cards||[]).length} onderwerpen.</p>
      <div class="row"><button class="btn sm" id="rsNew">Toevoegen als nieuw profiel</button><button class="btn ghost sm" id="rsOver">Huidig profiel overschrijven</button></div>
      <p class="muted" style="font-size:calc(12px*var(--fs))">Overschrijven vervangt alle gegevens van het huidige profiel en kan niet ongedaan worden gemaakt.</p>`);
    $('#rsNew').onclick=()=>restoreBackup(d,true);
    $('#rsOver').onclick=()=>{$('#rsOver').outerHTML='<button class="btn sm" id="rsOver2" style="background:var(--bad)">Ja, overschrijven</button>';$('#rsOver2').onclick=()=>restoreBackup(d,false)}};
  f.click()}
/* ---------- profielen ---------- */
function switchProfile(id){PROF.active=id;saveProf();location.reload()}
function newProfile(){modal('Nieuw profiel',`<p style="line-height:1.6">Een profiel per lerende. Elk profiel heeft een eigen voortgang, portfolio en lesstof.</p><input class="in" id="npNaam" placeholder="Naam van de lerende" maxlength="40" style="width:100%"><div class="row" style="margin-top:8px"><button class="btn sm" id="npOk">Aanmaken en openen</button></div>`);
  const i=$('#npNaam');i.focus();const ok=()=>{const n=i.value.trim();if(!n)return;const id='p'+now().toString(36);PROF.list.push({id,naam:n});const st=fresh();st.profile.naam=n;localStorage.setItem(lsKey(id),JSON.stringify(st));switchProfile(id)};$('#npOk').onclick=ok;i.onkeydown=e=>{if(e.key==='Enter')ok()}}
async function deleteProfile(id){const pr=PROF.list.find(x=>x.id===id);if(!pr||id===PROF.active)return;let st={};try{st=JSON.parse(localStorage.getItem(lsKey(id)))||{}}catch(e){}
  for(const k of profileFileKeys(st))try{await IDB.del(k)}catch(e){}
  for(const s of st.sources||[])try{await IDB.del(id+':src:'+s.id)}catch(e){}
  localStorage.removeItem(lsKey(id));PROF.list=PROF.list.filter(x=>x.id!==id);saveProf();renderProfiles()}
function askDeleteProfile(id){const pr=PROF.list.find(x=>x.id===id);modal('Profiel verwijderen',`<p style="line-height:1.6">Hiermee verdwijnen voortgang, portfolio en lesstof van <b>${esc(pr.naam||'naamloos profiel')}</b> van deze computer. Maak eerst een back-up als je het portfolio wilt bewaren. Dit kan niet ongedaan worden gemaakt.</p><p>Typ <b>verwijderen</b> om te bevestigen.</p><input class="in" id="dpTxt" style="width:100%"><div class="row" style="margin-top:8px"><button class="btn sm" id="dpOk" style="background:var(--bad)">Profiel verwijderen</button></div>`);
  $('#dpOk').onclick=async()=>{if($('#dpTxt').value.trim().toLowerCase()!=='verwijderen')return;await deleteProfile(id);$('#modal').classList.remove('show')}}
function renderProfiles(){const el=$('#profList');if(!el)return;
  el.innerHTML=PROF.list.map(x=>`<div class="field"><div>${esc(x.naam||'Naamloos profiel')}${x.id===PROF.active?' <span class="pill ok">actief</span>':''}</div><div class="row" style="gap:6px">${x.id===PROF.active?'':`<button class="act" data-prof="open:${x.id}">Openen</button><button class="act" data-prof="del:${x.id}">Verwijderen</button>`}</div></div>`).join('');
  const lb=$('#bkLast');if(lb)lb.textContent=S.lastBackup?`Laatste back-up: ${fmtDT(S.lastBackup)}`:'Nog geen back-up gemaakt';
  const sw=$('#profSide');if(sw){const me=PROF.list.find(x=>x.id===PROF.active);sw.textContent=PROF.list.length>1?`Profiel: ${me&&me.naam||'naamloos'}`:''}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-prof]');if(!b)return;const[a,id]=b.dataset.prof.split(':');if(a==='open')switchProfile(id);if(a==='del')askDeleteProfile(id)});
/* PDF-bestanden apart in IndexedDB (te groot voor gewone opslag) */
const IDB={db:null,
  open(){return new Promise((res,rej)=>{if(this.db)return res(this.db);const r=indexedDB.open('aid-portfolio',1);r.onupgradeneeded=()=>r.result.createObjectStore('files');r.onsuccess=()=>{this.db=r.result;res(this.db)};r.onerror=()=>rej(r.error)})},
  async put(k,v){const db=await this.open();return new Promise((res,rej)=>{const tx=db.transaction('files','readwrite');tx.objectStore('files').put(v,k);tx.oncomplete=res;tx.onerror=()=>rej(tx.error)})},
  async get(k){const db=await this.open();return new Promise((res,rej)=>{const q=db.transaction('files').objectStore('files').get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)})},
  async del(k){const db=await this.open();return new Promise((res,rej)=>{const tx=db.transaction('files','readwrite');tx.objectStore('files').delete(k);tx.oncomplete=res;tx.onerror=()=>rej(tx.error)})}};
/* lesstoftekst staat per profiel in IndexedDB; in het geheugen hangt hij aan s.text */
const srcKey=id=>PROF.active+':src:'+id;
async function loadSourceTexts(){let changed=false;
  for(const s of S.sources){if(/^seed/.test(s.id))continue;
    if(s.text){try{await IDB.put(srcKey(s.id),s.text)}catch(e){}changed=true}
    else{try{const t=await IDB.get(srcKey(s.id));if(t)s.text=t}catch(e){}}}
  if(changed)save();refreshAll()}
/* bestanden die bij dit profiel horen (voor back-up en verwijderen) */
function profileFileKeys(st){const k=[];(st.portfolio||[]).forEach(e=>{if(e.file)k.push(e.id)});Object.values(st.media||{}).forEach(a=>a.forEach(m=>{if(m.type!=='youtube')k.push(m.id)}));return k}

/* spelling: alleen opties geven, nooit zelf aanpassen */
const MIS={eigelijk:'eigenlijk',eigenlijks:'eigenlijk',zowiezo:'sowieso',zoiezo:'sowieso',sowiezo:'sowieso',opzich:'op zich',perse:'per se',nogsteeds:'nog steeds',nogeens:'nog eens',zometeen:'zo meteen',ofzo:'of zo',enzo:'en zo',bijvoorbaat:'bij voorbaat',onmiddelijk:'onmiddellijk',interresse:'interesse',interresant:'interessant',intressant:'interessant',interessent:'interessant',defenitief:'definitief',definatief:'definitief',parralel:'parallel',paralel:'parallel',apparte:'aparte',accomodatie:'accommodatie',commisie:'commissie',comissie:'commissie',uberhaupt:'überhaupt',efficient:'efficiënt',financiëel:'financieel',officiëel:'officieel',geinteresseerd:'geïnteresseerd',geinformeerd:'geïnformeerd',ideeen:'ideeën',creeren:'creëren',beinvloeden:'beïnvloeden',reeel:'reëel',naief:'naïef',egoistisch:'egoïstisch',kado:'cadeau',pannekoek:'pannenkoek',bijvoorbeld:'bijvoorbeeld',bijvoorbeel:'bijvoorbeeld',bijvoorbaald:'bijvoorbeeld',natuurlik:'natuurlijk',natuurlyk:'natuurlijk',makkelyk:'makkelijk',moeilyk:'moeilijk',moeielijk:'moeilijk',vervelent:'vervelend',belangerijk:'belangrijk',belangrijks:'belangrijk',gebruikelyk:'gebruikelijk',duidelyk:'duidelijk',duidlijk:'duidelijk',onduidlijk:'onduidelijk',wilko:'wilco',willco:'wilco',alfabeth:'alfabet',alphabet:'alfabet',procedurre:'procedure',prosedure:'procedure',frequencie:'frequentie',frequensie:'frequentie',frekwentie:'frequentie',comunicatie:'communicatie',communikatie:'communicatie',kommunicatie:'communicatie',disipline:'discipline',dicipline:'discipline',roepnam:'roepnaam',verbinding:'verbinding',verbindig:'verbinding',ontvagen:'ontvangen',ontfangen:'ontvangen',uitzenden:'uitzenden',uitzendig:'uitzending',oefenig:'oefening',opdracht:'opdracht',opdrag:'opdracht',reflecie:'reflectie',reflektie:'reflectie',motievatie:'motivatie',concentratie:'concentratie',konsentratie:'concentratie',concentrasie:'concentratie',examnen:'examen',examem:'examen'};
Object.keys(MIS).forEach(k=>{if(MIS[k]===k)delete MIS[k]});
const COMMON=('de het een en van in is dat op te zijn voor met die niet aan er om ook als dan bij maar uit nog wel naar of door over ze zich worden heeft hebben had geen tot kan kunnen moet moeten zal zou wordt werd was waren omdat want toen waar wat wie hoe welke deze dit daar hier nu al alle alles veel meer minder meest heel erg goed beter best slecht fout juist zeker misschien vaak soms altijd nooit weer even eerst daarna later straks vandaag morgen gisteren week dag maand jaar tijd keer moment begin einde start stap stappen manier vorm deel kant plek plaats ruimte veld kazerne thuis onderweg maat maten collega collega\'s instructeur docent leraar groep team eenheid post posten net netleider radio radio\'s verbinding verbindingen bericht berichten uitzending ontvangen ontvanger zenden zender spreken spreektoets praten zeggen vragen vraag vragen antwoord antwoorden luisteren horen verstaan begrijpen snappen leren lesstof les lessen oefenen oefening oefeningen opdracht opdrachten probleem problemen oplossing oplossingen ontwerp ontwerpen maken bedenken bekijken verwondering concreet concrete kunstenaar ontwerper ambachtsman schema tekening kaartje kaartjes papier pen uitleg uitleggen voorbeeld voorbeelden bijvoorbeeld kennis vaardigheid vaardigheden procedure procedures spelalfabet letter letters cijfer cijfers getal getallen roepnaam roepnamen volgorde regel regels discipline beveiliging codes tijd tijdzone rapport verzoek evacuatie locatie frequentie storing signaal sterkte duidelijk duidelijke onduidelijk lastig makkelijk moeilijk moeilijke belangrijk belangrijke handig nuttig fijn leuk mooi lekker rustig snel sneller langzaam langzamer kort korte lang lange klein kleine groot grote nieuw nieuwe oud oude eigen andere ander anders samen alleen elkaar iemand niemand iets niets mijn mij me ik jij je jou jouw hij zij wij we ons onze jullie hun hen u uw zelf denk denken dacht vind vinden vond weet weten wist voel voelen gaat gaan ging komt komen kwam doe doen deed zie zien zag krijg krijgen kreeg geef geven gaf neem nemen nam houd houden hield probeer proberen probeerde lukt lukken lukte helpt helpen hielp werkt werken werkte gebruik gebruiken gebruikte noteer noteren schrijf schrijven schreef lees lezen las herhaal herhalen herhaling herhalingen onthouden vergeten oefende geleerd gedaan gemaakt gezegd gevraagd gegeven begrepen ontvangen uitgevoerd uitvoeren klaar af volgende vorige eerste tweede derde laatste reflectie motivatie concentratie examen toets doel doelen planning agenda voortgang portfolio stress druk paniek zenuwachtig zeker onzeker eerlijk gewoon natuurlijk eigenlijk inderdaad sowieso echt helemaal precies ongeveer zoals tussen tijdens zonder onder boven achter voor na binnen buiten naast tegen sinds totdat zodat terwijl hoewel daarom dus toch nou ja nee oké goed verbeteren verbeterd verschil communicatie militair militaire leger oefenen geoefend hardop luid stil wachten wacht').split(/\s+/);
function vocab(){const V=new Map();const add=(w,n)=>{w=w.toLowerCase();if(w.length>1)V.set(w,(V.get(w)||0)+n)};
  COMMON.forEach(w=>add(w,50));
  S.cards.forEach(c=>(c.topic+' '+c.q+' '+c.a+' '+(c.ex||'')).match(/[\p{L}'’-]+/gu)?.forEach(w=>add(w,3)));
  S.sources.forEach(s=>(s.text||'').slice(0,60000).match(/[\p{L}'’-]+/gu)?.forEach(w=>add(w,2)));
  Object.values(MIS).forEach(w=>w.split(' ').forEach(x=>add(x,20)));
  return V}
function lev(a,b,max){if(Math.abs(a.length-b.length)>max)return max+1;let p=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){const c=[i];let lo=i;for(let j=1;j<=b.length;j++){c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));lo=Math.min(lo,c[j])}if(lo>max)return max+1;p=c}return p[b.length]}
function inflectOK(w,V){for(const suf of ['en','s','e','t','d','je','jes','tje','tjes','\'s','te','ten','de','den','er','ste'])if(w.endsWith(suf)&&V.has(w.slice(0,-suf.length)))return true;
  for(const suf of ['en','s','e','t','n'])if(V.has(w+suf))return true;return false}
function suggestFor(w,V){
  const lw=w.toLowerCase();if(MIS[lw])return[MIS[lw]];
  if(lw.length<4||/\d/.test(w)||(w.length>1&&w===w.toUpperCase()))return null;
  if(V.has(lw)||inflectOK(lw,V))return null;
  const max=lw.length<=5||/^\p{Lu}/u.test(w)?1:2,c=[];
  for(const[v,f]of V){if(Math.abs(v.length-lw.length)>max||v.length<3)continue;const d=lev(lw,v,max);if(d<=max)c.push([v,d,f])}
  c.sort((a,b)=>a[1]-b[1]||b[2]-a[2]);return c.length?c.slice(0,3).map(x=>x[0]):null;
}
const matchCase=(src,s)=>/^\p{Lu}/u.test(src)?s.charAt(0).toUpperCase()+s.slice(1):s;
function spellIssues(e){
  const V=vocab(),out=[];
  [['titel',e.titel],['tekst',e.tekst],['pdf',e.pdfText.slice(0,20000)]].forEach(([field,txt])=>{
    const seen=new Set();(txt.match(/[\p{L}'’-]+/gu)||[]).forEach(w=>{const k=field+':'+w;if(seen.has(k)||e.ign.includes(w.toLowerCase()))return;seen.add(k);
      if(field==='pdf'&&e.errata.some(x=>x.van===w))return;
      const s=suggestFor(w,V);if(s)out.push({field,w,s:s.map(x=>matchCase(w,x))})})});
  return out;
}
const escRe=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function applyFix(e,field,from,to,sugs){
  if(!sugs.includes(to))return;
  if(field==='pdf')e.errata.push({t:now(),van:from,naar:to});
  else e[field]=e[field].replace(new RegExp(`(^|[^\\p{L}])${escRe(from)}(?=$|[^\\p{L}])`,'gu'),(m,p)=>p+to);
  e.rev.push({t:now(),field,van:from,naar:to});save();
}

/* weergave */
let pfFilter='all',pfOpen=null,pfPending=null;
const fmtDT=t=>{const d=new Date(t);return`${d.getDate()} ${MAAND[d.getMonth()]} ${d.getFullYear()}, ${z(d.getHours())}:${z(d.getMinutes())}`};
function renderPF(){
  const all=S.portfolio,aid=all.filter(e=>e.bron==='A.I.D').length;
  {const v=verifyChain(),el=$('#pfChain');if(el){el.className='pill '+(v.ok?'ok':'bad');el.textContent=v.ok?`Keten intact · ${v.n} items`:`Keten verbroken bij item ${v.bad.i+1}`;el.title=v.ok?'Alle items zijn ongewijzigd ten opzichte van het origineel (afgezien van gelogde spellingcorrecties).':v.bad.reden}}
  $('#pfCount').textContent=`${all.length} items · ${aid} door ${BN()} · ${all.length-aid} door jou`;
  const b=$('#pfBadge');b.textContent=all.length||'';b.style.display=all.length?'':'none';
  const list=all.filter(e=>pfFilter==='all'||(pfFilter==='aid'?e.bron==='A.I.D':e.bron!=='A.I.D')).slice().reverse();
  $('#pfList').innerHTML=list.length?list.map(e=>{const T=PFT[e.type]||['',e.type],L=e.style&&LV[e.style];
    const iss=pfOpen===e.id?spellIssues(e):null;
    return`<div class="pfi" data-pf="${e.id}"><div class="ic">${T[0]}</div><div>
      <div class="hd"><b>${esc(e.titel)}</b><span class="pill ${e.bron==='A.I.D'?'pu':'ok'}">${e.bron==='A.I.D'?BN():'jij'}</span><span class="pill ac">${T[1]}</span>${e.bloom?`<span class="blchip">${BLn(e.bloom)}</span>`:''}${L?`<span class="pill" style="background:${BAND[e.style]}22;color:${BAND[e.style]}">${L.i} ${L.n}</span>`:''}${e.topic?`<span class="muted" style="font-size:calc(11px*var(--fs))">${esc(e.topic)}</span>`:''}</div>
      ${e.tekst?`<div class="tx">${esc(e.tekst)}</div>`:''}
      ${e.file?`<div class="row" style="margin-top:8px"><button class="act" data-pfopen="${e.id}">${esc(e.file.name)} openen</button><span class="muted" style="font-size:calc(11px*var(--fs))">${(e.file.size/1024).toFixed(0)} kB · origineel, ongewijzigd</span></div>`:''}
      ${e.errata.length?`<div class="tx muted" style="font-size:calc(12px*var(--fs))">Errata (spelling, PDF zelf ongewijzigd): ${e.errata.map(x=>`“${esc(x.van)}” lees “${esc(x.naar)}”`).join('; ')}</div>`:''}
      <div class="ft"><span>${fmtDT(e.t)}</span><span class="seal lock" title="Vingerafdruk (SHA-256) van dit item in de hashketen">zegel ${(e.hash||e.seal).slice(0,12)}</span>${e.rev.length?`<span>${e.rev.length} spellingcorrectie${e.rev.length>1?'s':''}</span>`:''}<div class="sp"></div><button class="act" data-pfspell="${e.id}">${pfOpen===e.id?'Sluit spellingcontrole':'Abc Spelling controleren'}</button></div>
      ${iss?`<div class="spell">${iss.length?`<div class="muted" style="margin-bottom:6px">Mogelijke spelfouten. Kies zelf een verbetering, of geef aan dat het goed is. Er wordt niets automatisch aangepast.</div>`+iss.map((x,i)=>`<div class="w"><span class="bad">${esc(x.w)}</span><span class="muted">${x.field==='pdf'?'in PDF → erratum':x.field==='titel'?'in titel':''}</span>→ ${x.s.map(s=>`<button class="act g" data-fix="${e.id}|${i}|${esc(s)}">${esc(s)}</button>`).join('')}<button class="act" data-ign="${e.id}|${esc(x.w)}">Geen fout</button></div>`).join(''):'<span style="color:var(--ok)">✓ Geen spelfouten gevonden.</span>'}
        ${e.rev.length?`<div class="muted" style="margin-top:8px">Geschiedenis: ${e.rev.map(r=>`${fmtDT(r.t)}: “${esc(r.van)}” → “${esc(r.naar)}”`).join(' · ')}</div>`:''}
        ${!e.pdfText&&e.file?'<div class="muted" style="margin-top:6px">De tekst van deze PDF kon niet worden gelezen, dus alleen titel en toelichting zijn gecontroleerd.</div>':''}</div>`:''}
    </div></div>`}).join(''):`<div class="empty">Je portfolio is nog leeg. Zodra je een opdracht afrondt, je startpositie bepaalt of reflecteert, vult ${BN()} het voor je. Je kunt ook zelf een PDF toevoegen.</div>`;
  if(pfOpen){const e=S.portfolio.find(x=>x.id===pfOpen);if(e)pfIssues=spellIssues(e)}
}
let pfIssues=[];
$('#pfFilter').onclick=e=>{const b=e.target.closest('[data-f]');if(!b)return;pfFilter=b.dataset.f;$$('#pfFilter .act').forEach(x=>x.classList.toggle('sel',x===b));renderPF()};
$('#pfList').onclick=async e=>{
  const d=e.target.dataset;
  if(d.pfspell){pfOpen=pfOpen===d.pfspell?null:d.pfspell;return renderPF()}
  if(d.fix){const[id,i,to]=d.fix.split('|');const en=S.portfolio.find(x=>x.id===id),it=pfIssues[+i];if(!en||!it)return;applyFix(en,it.field,it.w,to,it.s);renderPF();return}
  if(d.ign){const[id,w]=d.ign.split('|');const en=S.portfolio.find(x=>x.id===id);en.ign.push(w.toLowerCase());save();renderPF();return}
  if(d.pfopen){try{const blob=await IDB.get(d.pfopen);if(!blob)throw new Error('niet gevonden');window.open(URL.createObjectURL(blob),'_blank')}catch(err){alert('Deze PDF kon niet worden geopend in deze browser ('+err.message+').')}}
};
$('#pfAdd').onclick=()=>$('#pfFile').click();
$('#pfFile').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  if(!/\.pdf$/i.test(f.name)&&f.type!=='application/pdf'){alert('Alleen PDF-bestanden kunnen aan je portfolio worden toegevoegd.');return}
  pfPending=f;const F=$('#pfForm');F.style.display='';
  F.innerHTML=`<h4>PDF toevoegen aan je portfolio</h4><div class="row" style="margin-bottom:10px"><span class="pill ac">${esc(f.name)}</span><span class="muted" style="font-size:calc(12px*var(--fs))">${(f.size/1024).toFixed(0)} kB</span></div>
  <input class="in" id="pfT" aria-label="Titel van het bewijs" placeholder="Titel, bijv. Uitwerking oproepvolgorde" style="width:100%;margin-bottom:10px">
  <textarea class="in" id="pfN" aria-label="Toelichting bij het bewijs" placeholder="Korte toelichting (optioneel): wat laat dit bewijs zien?"></textarea>
  <div class="row" style="margin-top:10px"><select class="in" id="pfTopic" aria-label="Onderwerp van het bewijs"><option value="">Koppel aan onderwerp (optioneel)</option>${[...new Set(S.cards.map(c=>c.topic))].map(t=>`<option>${esc(t)}</option>`).join('')}</select></div>
  <label class="row" style="margin-top:12px;font-size:calc(13px*var(--fs));cursor:pointer"><input type="checkbox" id="pfOk"> Ik begrijp dat dit na toevoegen verzegeld is: niets kan nog veranderd of verwijderd worden, alleen spelfouten verbeteren.</label>
  <div class="row" style="margin-top:12px"><button class="btn sm" id="pfSave">Toevoegen aan portfolio</button><button class="btn ghost sm" id="pfCancel">Annuleren</button></div>`;
  $('#pfCancel').onclick=()=>{pfPending=null;F.style.display='none'};
  $('#pfSave').onclick=async()=>{
    const t=$('#pfT').value.trim();if(!t){$('#pfT').focus();return}
    if(!$('#pfOk').checked){$('#pfOk').parentElement.style.color='var(--warn)';return}
    $('#pfSave').textContent='Bezig…';
    let text='';try{text=await readFile(pfPending)}catch(err){}
    let fh='';try{fh=sha256(new Uint8Array(await pfPending.arrayBuffer()))}catch(err){}
    const en=pf('bewijs',t,$('#pfN').value.trim(),{topic:$('#pfTopic').value,file:{name:pfPending.name,size:pfPending.size},pdfText:(text||'').slice(0,50000),fileHash:fh},'lerende');
    try{await IDB.put(en.id,pfPending)}catch(err){alert('Let op: het PDF-bestand zelf kon in deze browser niet worden opgeslagen. Titel en toelichting staan wel in je portfolio.')}
    pfPending=null;F.style.display='none';refreshAll();
  };
};
function printPF(){
  const P=S.profile,done=Object.values(S.pathDone);
  $('#pfPrint').innerHTML=`<h1>Portfolio${P.naam?' van '+esc(P.naam):''}</h1><div class="m">${esc(P.vak)} · opgesteld met A.I.D, Agent · ${fmtDT(now())}${S.route.start?` · startstijl: ${LV[S.route.start].n.toLowerCase()}`:''} · ${done.length} opdrachten afgerond</div>
  <div class="jrbox">${journeySVG()}</div>
  ${S.portfolio.map(e=>`<div class="pe"><b>${esc((PFT[e.type]||['',''])[1])}: ${esc(e.titel)}</b><div class="m">${fmtDT(e.t)} · ${e.bron==='A.I.D'?'vastgelegd door '+BN()+'':'toegevoegd door de lerende'}${e.bloom?' · denkniveau '+BLn(e.bloom):''}${e.topic?' · '+esc(e.topic):''} · SHA-256 ${e.hash||e.seal}</div>
    ${e.tekst?`<div class="t">${esc(e.tekst)}</div>`:''}${e.file?`<div class="t">Bijlage: ${esc(e.file.name)} (origineel, ongewijzigd)</div>`:''}
    ${e.errata.length?`<div class="m">Errata: ${e.errata.map(x=>`“${esc(x.van)}” lees “${esc(x.naar)}”`).join('; ')}</div>`:''}
    ${e.rev.length?`<div class="m">Spellingcorrecties: ${e.rev.map(r=>`“${esc(r.van)}” → “${esc(r.naar)}” (${fmtDT(r.t)})`).join('; ')}</div>`:''}</div>`).join('')||'<p>Nog geen items.</p>'}`;
  document.body.classList.add('print-pf');
  const done2=()=>{document.body.classList.remove('print-pf');removeEventListener('afterprint',done2)};addEventListener('afterprint',done2);
  window.print();setTimeout(done2,1500);
}
$('#pfPrintBtn').onclick=printPF;

/* ---------- Zo doe jij het! (voortgangsgrafiek, middelpunt) ---------- */
const BAND={kunstenaar:'#b9826f',ontwerper:'#6f8fc9',ambachtsman:'#bfa24e'};
const opdrachtEvents=()=>S.beh.filter(e=>e.src==='opdracht'&&e.bloom&&!e.skip);
const ratingLabel=v=>v>=.9?'ging goed':v>=.5?'ging wel':'lastig';
function journeySVG(Wb){
  const ev=opdrachtEvents();
  const W=Math.max(320,Math.round(Wb||900)),H=250,L=W<520?104:128,R=20,T=10,B=34,ch=H-T-B,row=ch/6;
  const yOf=k=>T+ch-(BL.findIndex(b=>b.k===k)+.5)*row;
  const n=Math.max(ev.length,W<520?6:8),step=(W-L-R)/n,xOf=i=>L+step*(i+.5);
  let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Voortgang: denkniveau per opdracht">`;
  s+=`<rect x="${L}" y="${T}" width="${W-L-R}" height="${row*6}" fill="rgba(168,69,60,.08)"/>`;
  s+=`<text x="${W-R-8}" y="${T+15}" text-anchor="end" style="fill:var(--rose2)" font-size="11" font-weight="600" letter-spacing=".6">TAXONOMIE VAN BLOOM</text>`;
  BL.forEach((b,i)=>{const y=yOf(b.k),kern=KERN.includes(b.k);
    s+=`<line x1="${L}" x2="${W-R}" y1="${y}" y2="${y}" style="stroke:var(--grid)"/>`;
    s+=`<text x="${L-12}" y="${y+4}" text-anchor="end" style="fill:var(--strong)" font-size="12" font-weight="600">${i+1}  ${b.n}</text>`});
  s+=`<text x="${L-12}" y="${H-12}" text-anchor="end" style="fill:var(--muted)" font-size="11">opdracht</text>`;
  for(let i=0;i<n;i++)s+=`<text x="${xOf(i)}" y="${H-12}" text-anchor="middle" style="fill:${i<ev.length?'var(--strong)':'var(--dim)'}" font-size="11">${i+1}</text>`;
  if(ev.length>1)s+=`<polyline points="${ev.map((e,i)=>`${xOf(i)},${yOf(e.bloom)}`).join(' ')}" fill="none" stroke="#4f5a72" stroke-width="2"/>`;
  ev.forEach((e,i)=>{s+=`<circle cx="${xOf(i)}" cy="${yOf(e.bloom)}" r="7" fill="${BAND[e.style]||'#7f8fb0'}" style="stroke:var(--panel)" stroke-width="2"><title>Opdracht ${i+1}: ${esc(e.topic)}\nDenkniveau: ${BLn(e.bloom)}\nStijl: ${LV[e.style]?LV[e.style].n.toLowerCase():'–'}\nHoe ging het: ${ratingLabel(e.v)}</title></circle>`});
  if(!ev.length)s+=`<text x="${(L+W-R)/2}" y="${T+ch/2+4}" text-anchor="middle" style="fill:var(--muted)" font-size="13">Na je eerste opdracht verschijnt hier je eerste punt.</text>`;
  return s+'</svg>';
}
let jrRO=null;function jrWatch(){if(jrRO||!window.ResizeObserver)return;let t;jrRO=new ResizeObserver(es=>{if(es.some(e=>{const el=e.target,w=Math.round(e.contentRect.width);return w&&Math.abs(w-(+el.dataset.w||0))>4}))
  {clearTimeout(t);t=setTimeout(renderJourney,60)}});['#jrWP'].forEach(id=>{const el=$(id);if(el)jrRO.observe(el)})}
function renderJourney(){
  const ev=opdrachtEvents(),nx=curStep(),dp=nx?null:deepenStep();
  const kern=ev.filter(e=>KERN.includes(e.bloom)).length,top=ev.reduce((m,e)=>Math.max(m,BL.findIndex(b=>b.k===e.bloom)),-1);
  let msg;
  if(!S.route.start)msg='Bepaal eerst je startpositie. Daarna zie je hier bij elke opdracht op welk denkniveau je werkte.';
  else if(!ev.length)msg='Elke opdracht wordt hier een punt: hoe hoger, hoe dieper het denkniveau. Het doel is het vlak van de kernwaarden.';
  else msg=`${ev.length} opdracht${ev.length>1?'en':''} gedaan, waarvan <b>${kern}</b> op een kernwaarde. Hoogste niveau tot nu toe: <b>${top+1} · ${BL[top].n}</b>.${nx?` Volgende: <b>${esc(nx.topic)}</b>.`:dp?` Volgende: <b>${esc(dp.card.topic)}</b> op niveau ${BLn(dp.level)}.`:''}`;
  const legend=STY.map(k=>`<span class="lg"><i style="background:${BAND[k]}"></i>${LV[k].n.replace('De ','').replace(/^./,c=>c.toUpperCase())}</span>`).join('');
  const btn=!S.route.start?'<button class="btn sm" data-jr="test">Startpositie bepalen</button>':nx||dp?'<button class="btn sm" data-jr="next">Volgende opdracht</button>':'';
  const html=`<div class="jr-h"><span class="jr-title">Jouw voortgang</span><span class="muted" style="font-size:calc(12px*var(--fs))">denkniveau per opdracht · kleur = stijl</span><div class="sp"></div>${legend}</div>%%SVG%%<div class="jr-f"><span class="jmsg">${msg}</span>${btn}</div>`;
  ['#jrWP'].forEach(id=>{const el=$(id);if(!el)return;const w=el.clientWidth?el.clientWidth-parseFloat(getComputedStyle(el).paddingLeft)-parseFloat(getComputedStyle(el).paddingRight):0;el.dataset.w=Math.round(w);el.innerHTML=html.replace('%%SVG%%',journeySVG(w))});
  jrWatch();
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-jr]');if(!b)return;if(b.dataset.jr==='test')return openTest();LP=null;startStep()});

addEventListener('keydown',e=>{if(!TEST||TEST.mode!=='q'||!$('#v-ll').classList.contains('show')||e.target.closest('input,textarea,select'))return;const k='1234'.indexOf(e.key);
  if(k>=0){e.preventDefault();$$('#llRun .mscale .act')[k]?.click()}else if(e.key==='ArrowLeft'&&TEST.i){e.preventDefault();$('#llRun [data-ll="tprev"]').click()}});
$('#v-ll').addEventListener('click',e=>{
  const st=e.target.closest('[data-step]');if(st){startStep(pathTopics()[+st.dataset.step]);return}
  const b=e.target.closest('[data-ll]');if(!b)return;const[a,v]=b.dataset.ll.split(':');
  if(a==='test')return openTest();
  if(a==='pick')return chooseStyle(v);
  if(a==='ans'){const t=Date.now();TEST.dt[TEST.i]=t-TEST.ts;TEST.ts=t;TEST.ans[TEST.i]=+v;TEST.i++;if(TEST.i>=MQ.length)return mbtiKlaar();renderRun();return $('#llRun .mscale .act')?.focus({preventScroll:true})}
  if(a==='tprev'){TEST.i=Math.max(0,TEST.i-1);TEST.ts=Date.now();return renderRun()}
  if(a==='fit'){TEST.keuze[v.slice(0,2)]=v[2];return renderRun()}
  if(a==='tq'){TEST={mode:'q',i:0,ans:Array(MQ.length).fill(null),dt:[],ts:Date.now()};return renderRun()}
  if(a==='tz'){TEST={mode:'zelf',z:{},pct:{},code:''};return renderRun()}
  if(a==='tzl'){TEST.z[v.slice(0,2)]=v[2];TEST.code='';return renderRun()}
  if(a==='tzok'){if(!MBTI_PAIRS.every(([x,y])=>TEST.z[x+y]))return;const c={},pct={};
    MBTI_PAIRS.forEach(([x,y])=>{const k=x+y,l=TEST.z[k],o=l===x?y:x,q=(TEST.pct[k]||67)/100;c[l]=3*q;c[o]=3*(1-q);if(TEST.pct[k])pct[k]=TEST.pct[k]});
    TEST=null;return showTypeResult(c,'zelf',pct)}
  if(a==='next'){LP=null;TOUT=null;return startStep()}
  if(a==='tout'){const c=curStep();if(c)startTestOut(c);return}
  if(a==='to1'){TOUT.ans=$('#toAns').value.trim();TOUT.s1=overlap(TOUT.ans,TOUT.card.a).score;TOUT.step=1;return renderRun()}
  if(a==='to2'){TOUT.ok2=+v===TOUT.right;TOUT.step=2;const c=TOUT.card,ok=TOUT.s1>=.45&&TOUT.ok2;
    S.beh.push({topic:c.topic,v:ok?1:.3,t:now(),src:'toets-uit'});
    if(ok){bl(c.topic,'onthouden',1);bl(c.topic,'begrijpen',.8);fsrsReview(c,4);c.seen++;S.pathDone[c.topic]={t:now(),style:styleBest(),rating:'Vrijgesteld',level:'begrijpen',vrij:true};
      pf('mijlpaal',`Voorkennis aangetoond: ${c.topic}`,`Toets-uit afgelegd.\nOpen vraag: “${TOUT.ans||'–'}” (${Math.round(TOUT.s1*100)}% van de kernbegrippen).\nMeerkeuzevraag: goed.`,{topic:c.topic,bloom:'begrijpen'})}
    agentStep('voorkennis',{onderwerp:c.topic,geslaagd:ok,score_open_vraag:Math.round(TOUT.s1*100)/100});save();refreshAll();return renderRun()}
  if(a==='toStop'){TOUT=null;return renderRun()}
  if(a==='toEnd'){const ok=TOUT.s1>=.45&&TOUT.ok2,c=TOUT.card;TOUT=null;if(ok)return renderRun();return startStep(c)}
  if(!LP)return;
  if(a==='conf'){LP.conf=+v;$$('#lpConf .act').forEach((x,i)=>x.classList.toggle('sel',i+1===LP.conf));return}
  if(a==='chk'){LP.ans=$('#lpAns').value.trim();LP.phase='checked';LP.ag=null;LP.agBusy=false;if(LP.ans&&agMode()!=='lokaal'){LP.agBusy=true;const card=LP.card;agentGrade(card,LP.ans).then(r=>{if(!LP||LP.card!==card)return;LP.agBusy=false;LP.ag=r;renderRun()})}return renderRun()}
  if(a==='idk'){LP.ans='';LP.conf=LP.conf||1;v2('fout');return}
  if(a==='g'){const o=LP.ag?LP.ag.o:overlap(LP.ans||'',LP.card.a);return gradeGate(v,LP.ag?LP.ag.s:suggest(o.score),o,!!(LP.ans||'').trim(),g=>v2(g))}
  if(a==='sw'){LP.style=v;LP.why='Zelf gekozen: je wilde deze opdracht anders aanpakken.';S.route.log.push({t:now(),topic:LP.card.topic,style:v,why:LP.why,steun:LP.steun});S.beh.push({topic:LP.card.topic,v:.6,t:now(),src:'keuze',style:v});save();renderLL();return renderRun()}
  if(a==='go'){LP.phase='analog';return renderRun()}
  if(a==='tm'){clearInterval(LP.iv);let s=LP.mins*60;const tick=()=>{const el=$('#lpT');if(!el||!LP){clearInterval(LP&&LP.iv);return}el.textContent=`${Math.floor(s/60)}:${z(s%60)}`;const mt=mateFor(S.route.type);if(mt&&s===Math.floor(LP.mins*60/2)&&s>0)agToast(mt.p?'Beslismoment. Stop met verkennen, kies één aanpak en maak die af.':'Halverwege. Heb je een andere aanpak overwogen? Leg nu je keuze vast.');if(s--<=0){clearInterval(LP.iv);el.textContent='tijd';agToast('De tijd is om. Hoe ging het?')}};tick();LP.iv=setInterval(tick,1000);b.disabled=true;return}
  if(a==='klaar'){clearInterval(LP.iv);LP.phase='rate';return renderRun()}
  if(a==='skip'){clearInterval(LP.iv);S.beh.push({topic:LP.card.topic,v:.1,t:now(),src:'opdracht',style:LP.style,skip:true});save();LP=null;refreshAll();renderRun();
    $('#llRun').insertAdjacentHTML('afterbegin','<div class="rbanner" style="--c:var(--warn);margin-bottom:12px">Geen probleem. Ik noteer dat deze aanpak nu niet lukte en kies volgende keer misschien een andere.</div>');return}
  if(a==='rt'){const val={'Lastig':.25,'Ging wel':.6,'Ging goed':1}[v];LP.rating=v;LP.aar=[($('#aar1')||{}).value||'',($('#aar2')||{}).value||''].map(x=>x.trim());
    S.beh.push({topic:LP.card.topic,v:val,t:now(),src:'opdracht',style:LP.style,bloom:LP.level});S.pathDone[LP.card.topic]={t:now(),style:LP.style,rating:v,level:LP.level};addMinutes(LP.mins||5);
    bl(LP.card.topic,LP.level,val);
    const tk=S.tasks.find(x=>x.topic===LP.card.topic&&x.status!=='done');if(tk){tk.status='done';syncTaskAgenda(tk)}
    pf('opdracht',`Opdracht: ${LP.card.topic}`,`Denkniveau: ${BLn(LP.level)}${KERN.includes(LP.level)?' (kernwaarde)':''}.\nAanpak: ${LV[LP.style].n.toLowerCase()} (${LV[LP.style].k.toLowerCase()}).\nPeiling vooraf: ${LP.g||'–'}.\nAnaloge opdracht: ${LP.task||'–'}\nTerugblik: ${v}.${LP.aar[0]?`\nAnders dan gepland: ${LP.aar[0]}`:''}${LP.aar[1]?`\nVolgende keer: ${LP.aar[1]}`:''}`,{topic:LP.card.topic,style:LP.style,bloom:LP.level});
    const used=new Set(Object.values(S.pathDone).map(d=>d.style));if(used.size===3&&!S.route.maker){S.route.maker=true;pf('mijlpaal','Volledige maker ingezet','Je hebt opdrachten gedaan als kunstenaar, als ontwerper én als ambachtsman. Daarmee zet je je volledige maker in.')}
    agentStep('opdracht',{onderwerp:LP.card.topic,aanpak:LP.style,denkniveau:LP.level,peiling:LP.g||'',beoordeling:v,nabespreking:LP.aar||[]});
    LP.phase='done';save();refreshAll();return renderRun()}
  function v2(g){LP.g=g;grade(LP.card,g,LP.conf||null,'peiling');
    if(g==='goed'&&LP.ans&&overlap(LP.ans,LP.card.a).score>=.45)bl(LP.card.topic,'begrijpen',.7);const f=styleFor();LP.style=f.s;LP.why=f.why;
    const nv=S.pref.niveau;LP.steun=g==='fout'||(g==='deels'&&nv!=='ervaren')||(nv==='nieuw'&&!(g==='goed'&&LP.conf===3));
    {const an=agentNext();LP.agentLvl=an&&!LP.forceLevel&&(!an.onderwerp||an.onderwerp===LP.card.topic)?an:null}
    if(LP.forceLevel){LP.level=LP.forceLevel;LP.tune=''}else{const t=tuneLevel(nextLevel(LP.card.topic,g));LP.level=t.level;LP.tune=t.note;if(t.steun)LP.steun=true;if(t.steun===false&&g==='goed')LP.steun=false}
    if(LP.agentLvl&&!(g==='fout'&&an_hoger(LP.agentLvl.denkniveau))){const an=LP.agentLvl;if(BL.some(b=>b.k===an.denkniveau)){LP.level=an.denkniveau;LP.tune=`Denkniveau gekozen door de leeragent: ${an.waarom||an.reden}`}if(an.steun==='meer')LP.steun=true;if(an.steun==='minder')LP.steun=false}
    S.route.log.push({t:now(),topic:LP.card.topic,style:f.s,why:f.why,steun:LP.steun});save();LP.phase='instr';renderLL();renderRun()}
});

/* ---------- bureaublad: lezen, schrijven, luisteren, video, meerkeuze ---------- */
if(!S.desk)S.desk={topic:'',win:{}};
if(!S.notes)S.notes={};
if(!S.media)S.media={};
const APPS={
  lezen:{t:'Lezen',i:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H2z"/><path d="M22 5h-7a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h8z"/></svg>',bl:'onthouden'},
  schrijven:{t:'Schrijven',i:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',bl:'begrijpen'},
  luisteren:{t:'Luisteren',i:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1v-6h3zM3 19a2 2 0 0 0 2 2h1v-6H3z"/></svg>',bl:'onthouden'},
  video:{t:'Video',i:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="15" height="14" rx="2"/><path d="m17 10 5-3v10l-5-3z"/></svg>',bl:'onthouden'},
  mc:{t:'Meerkeuze',i:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="m8 12 3 3 5-6"/></svg>',bl:'onthouden'}};
const LAYOUTS={
  ls:{lezen:[0,0,.5,1],schrijven:[.5,0,.5,1]},
  vs:{video:[0,0,.6,1],schrijven:[.6,0,.4,1]},
  hs:{luisteren:[0,0,.45,1],schrijven:[.45,0,.55,1]},
  mc:{mc:[.12,0,.76,1]},
  all:{lezen:[0,0,1/3,.5],video:[1/3,0,1/3,.5],luisteren:[2/3,0,1/3,.5],schrijven:[0,.5,.5,.5],mc:[.5,.5,.5,.5]}};
let Z=10,deskT=null;
const saveDeskSoon=()=>{clearTimeout(deskT);deskT=setTimeout(save,400)};
const dkCard=()=>vakCards().find(c=>c.topic===S.desk.topic)||curStep()||vakCards()[0]||S.cards[0];
const fs=c=>((c.a.match(/[^.!?]+[.!?]+/)||[c.a])[0]).trim();
const mmss=s=>`${Math.floor(s/60)}:${z(Math.floor(s%60))}`;
function rdText(c){const s=S.sources.find(x=>x.id===c.src);if(s&&s.text){const i=s.text.indexOf(c.topic);if(i>=0)return s.text.slice(i,i+3000).trim()}return c.a+(c.ex?'\n\nVoorbeeld: '+c.ex:'')}
function deskRect(){const d=$('#wpDesk');return{W:d.clientWidth,H:d.clientHeight-80}}
function applyLayout(L){
  const P=LAYOUTS[L],{W,H}=deskRect(),g=12;
  Object.keys(APPS).forEach(k=>{const w=S.desk.win[k];if(w&&!P[k])w.open=false;const el=$('#win-'+k);if(el&&!P[k])el.style.display='none'});
  Object.entries(P).forEach(([k,[x,y,w,h]])=>{S.desk.win[k]={x:Math.round(g+x*(W-g)),y:Math.round(g+y*(H-g)),w:Math.round(w*(W-g)-g),h:Math.round(h*(H-g)-g),open:true,min:false};openApp(k,true)});
  $$('#dkLayout .act').forEach(b=>b.classList.toggle('sel',b.dataset.l===L));S.desk.layout=L;S.desk.dw=W;S.desk.dh=H;saveDeskSoon();renderDock();
}
function ensureWin(k){
  let el=$('#win-'+k);if(el)return el;const A=APPS[k];
  el=document.createElement('div');el.className='win';el.id='win-'+k;
  el.innerHTML=`<div class="wbar"><span class="wi">${A.i}</span><b>${A.t}</b><small class="wt"></small><div class="sp"></div><button class="wbtn" data-wmin="${k}" title="Minimaliseren">–</button><button class="wbtn" data-wmax="${k}" title="Maximaliseren">□</button><button class="wbtn" data-wclose="${k}" title="Sluiten">✕</button></div><div class="wbody" id="wb-${k}"></div>`+
    ['n','s','e','w','ne','nw','se','sw'].map(d=>`<div class="rz ${d}" data-rz="${d}" title="Sleep om te vergroten of verkleinen"></div>`).join('');
  $('#wpDesk').append(el);
  el.addEventListener('pointerdown',()=>focusWin(k));
  const bar=el.querySelector('.wbar');
  // venster verschuiven aan de titelbalk (met uitlijnen tegen linker-/rechterhelft of maximaliseren bovenaan)
  bar.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('.wbtn')||STACK())return;e.preventDefault();const w=S.desk.win[k];
    if(w.max){const r=el.getBoundingClientRect(),rel=(e.clientX-r.left)/r.width;toggleMax(k);const d=$('#wpDesk').getBoundingClientRect();w.x=Math.round(e.clientX-d.left-rel*w.w);w.y=0;placeWin(k)}
    const sx=e.clientX,sy=e.clientY,ox=w.x,oy=w.y;let snap=null;bar.setPointerCapture(e.pointerId);el.classList.add('moving');document.body.classList.add('wdrag');
    const mv=ev=>{const{W,H}=deskRect();w.x=Math.max(60-w.w,Math.min(W-60,ox+ev.clientX-sx));w.y=Math.max(0,Math.min(H+30,oy+ev.clientY-sy));el.style.left=w.x+'px';el.style.top=w.y+'px';
      const d=$('#wpDesk').getBoundingClientRect(),px=ev.clientX-d.left,py=ev.clientY-d.top;snap=py<8?'max':px<10?'l':px>d.width-10?'r':null;showSnap(snap)};
    const up=()=>{bar.removeEventListener('pointermove',mv);bar.removeEventListener('pointerup',up);el.classList.remove('moving');document.body.classList.remove('wdrag');showSnap(null);
      if(snap==='max')toggleMax(k);else if(snap){const{W,H}=deskRect(),g=12;Object.assign(w,{x:snap==='l'?g:Math.round(W/2+g/2),y:g,w:Math.round(W/2-g*1.5),h:H-g});placeWin(k)}saveDeskSoon()};
    bar.addEventListener('pointermove',mv);bar.addEventListener('pointerup',up)});
  bar.addEventListener('dblclick',e=>{if(!e.target.closest('.wbtn')&&!STACK())toggleMax(k)});
  // vergroten/verkleinen aan elke rand en hoek
  el.querySelectorAll('.rz').forEach(h=>h.addEventListener('pointerdown',e=>{if(e.button||STACK())return;e.preventDefault();e.stopPropagation();focusWin(k);
    const w=S.desk.win[k],d=h.dataset.rz,sx=e.clientX,sy=e.clientY,o={...w},MW=240,MH=160;h.setPointerCapture(e.pointerId);el.classList.add('sizing');document.body.classList.add('wdrag');
    const mv=ev=>{const{W,H}=deskRect(),dx=ev.clientX-sx,dy=ev.clientY-sy;
      if(d.includes('e'))w.w=Math.max(MW,Math.min(W-o.x,o.w+dx));
      if(d.includes('s'))w.h=Math.max(MH,Math.min(H+70-o.y,o.h+dy));
      if(d.includes('w')){const nx=Math.max(0,Math.min(o.x+o.w-MW,o.x+dx));w.w=o.w+(o.x-nx);w.x=nx}
      if(d.includes('n')){const ny=Math.max(0,Math.min(o.y+o.h-MH,o.y+dy));w.h=o.h+(o.y-ny);w.y=ny}
      placeWin(k)};
    const up=()=>{h.removeEventListener('pointermove',mv);h.removeEventListener('pointerup',up);el.classList.remove('sizing');document.body.classList.remove('wdrag');saveDeskSoon()};
    h.addEventListener('pointermove',mv);h.addEventListener('pointerup',up)}));
  return el;
}
const STACK=()=>innerWidth<=600;
function showSnap(t){let g=$('#snapG');if(!g){g=document.createElement('div');g.id='snapG';g.className='snapg';$('#wpDesk').append(g)}
  if(!t){g.style.display='none';return}const{W,H}=deskRect(),m=8;const r=t==='max'?[m,m,W-2*m,H+70-2*m]:t==='l'?[m,m,W/2-m*1.5,H-m]:[W/2+m/2,m,W/2-m*1.5,H-m];
  Object.assign(g.style,{display:'block',left:r[0]+'px',top:r[1]+'px',width:r[2]+'px',height:r[3]+'px'})}
function toggleMax(k){const w=S.desk.win[k];if(w.max){Object.assign(w,w.prev||{});w.max=false;delete w.prev}else{const{W,H}=deskRect();w.prev={x:w.x,y:w.y,w:w.w,h:w.h};Object.assign(w,{x:0,y:0,w:W,h:H+80,max:true})}placeWin(k);focusWin(k);saveDeskSoon()}
function placeWin(k){const w=S.desk.win[k],el=ensureWin(k);if(w.max){const{W,H}=deskRect();w.w=W;w.h=H+80;w.x=0;w.y=0}
  el.style.left=w.x+'px';el.style.top=w.y+'px';el.style.width=w.w+'px';el.style.height=w.h+'px';el.style.display=w.open&&!w.min?'flex':'none';el.classList.toggle('max',!!w.max);
  const b=el.querySelector('[data-wmax]');b.textContent=w.max?'❐':'□';b.title=w.max?'Vorige grootte':'Maximaliseren'}
function focusWin(k){const el=$('#win-'+k);if(!el)return;el.style.zIndex=++Z;$$('.win').forEach(x=>x.classList.toggle('wtop',x===el))}
function openApp(k,noFocus){
  const{W,H}=deskRect();let w=S.desk.win[k];
  if(!w){const n=Object.values(S.desk.win).filter(x=>x.open).length;w=S.desk.win[k]={x:30+n*36,y:20+n*30,w:Math.min(520,W-60),h:Math.min(460,H-40)}}
  w.open=true;w.min=false;placeWin(k);focusWin(k);renderApp(k);renderDock();updHint();saveDeskSoon();
}
function renderApp(k){const c=dkCard(),el=$('#win-'+k);if(!el||!c)return;el.querySelector('.wt').textContent='· '+c.topic;({lezen:rLezen,schrijven:rSchrijven,luisteren:rLuisteren,video:rVideo,mc:rMC})[k](c,$('#wb-'+k))}
function renderDock(){$('#dock').innerHTML=Object.entries(APPS).map(([k,a])=>{const w=S.desk.win[k];return`<button class="dk ${w&&w.open?'open':''} ${w&&w.open&&!w.min?'on':''}" data-app="${k}" title="${a.t}"><span>${a.i}</span><small>${a.t}</small></button>`}).join('')}
function updHint(){let h=$('#dkHint');const any=Object.values(S.desk.win).some(w=>w.open&&!w.min);
  if(!h){h=document.createElement('div');h.id='dkHint';h.className='dhint';h.innerHTML='<div><b style="color:var(--text);font-size:calc(15px*var(--fs))">Je bureaublad</b><br>Open een app in het dock hieronder, of kies bovenaan een indeling.<br>Versleep vensters aan de titelbalk. Trek aan een rand of hoek om ze groter of kleiner te maken.<br>Dubbelklik op de titelbalk of sleep naar boven om te maximaliseren, naar links of rechts voor een halve breedte.</div>';$('#wpDesk').prepend(h)}
  h.style.display=any?'none':''}
function renderDeskTopics(){const sel=$('#dkTopic');if(!sel)return;const P=pathTopics();if(!S.desk.topic||!S.cards.some(c=>c.topic===S.desk.topic))S.desk.topic=(curStep()||P[0]||{}).topic||'';
  sel.innerHTML=P.map(c=>`<option ${c.topic===S.desk.topic?'selected':''}>${esc(c.topic)}</option>`).join('')}
$('#dkTopic').onchange=e=>{S.desk.topic=e.target.value;MC=null;saveDeskSoon();Object.keys(APPS).forEach(k=>{const w=S.desk.win[k];if(w&&w.open)renderApp(k)})};
$('#dkLayout').onclick=e=>{const b=e.target.closest('[data-l]');if(b)applyLayout(b.dataset.l)};
$('#wpMode').onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;const ov=b.dataset.m==='ov';$$('#wpMode .act').forEach(x=>x.classList.toggle('sel',x===b));
  $('#wpDesk').style.display=ov?'none':'';$('#wpOverview').style.display=ov?'':'none';$$('.dkl').forEach(x=>x.style.visibility=ov?'hidden':'')};
$('#wpDesk').addEventListener('click',e=>{
  const a=e.target.closest('[data-app]');if(a){const k=a.dataset.app,w=S.desk.win[k],el=$('#win-'+k);
    if(w&&w.open&&!w.min&&el&&el.classList.contains('wtop')){w.min=true;placeWin(k)}else openApp(k);renderDock();updHint();saveDeskSoon();return}
  const mx=e.target.closest('[data-wmax]');if(mx){toggleMax(mx.dataset.wmax);return}
  const m=e.target.closest('[data-wmin]');if(m){S.desk.win[m.dataset.wmin].min=true;placeWin(m.dataset.wmin);renderDock();updHint();saveDeskSoon();return}
  const c=e.target.closest('[data-wclose]');if(c){const k=c.dataset.wclose;S.desk.win[k].open=false;placeWin(k);if(k==='luisteren')renderDock();updHint();saveDeskSoon()}
});
function fitDesk(){
  const d=$('#wpDesk');if(!d||!d.offsetParent||STACK())return;const{W,H}=deskRect();if(W<200)return;
  if(S.desk.dw&&S.desk.dh&&(Math.abs(W-S.desk.dw)>4||Math.abs(H-S.desk.dh)>4)){const fx=W/S.desk.dw,fy=H/S.desk.dh;
    Object.entries(S.desk.win).forEach(([k,w])=>{w.x=Math.round(w.x*fx);w.w=Math.max(280,Math.round(w.w*fx));w.y=Math.round(w.y*fy);w.h=Math.max(200,Math.round(w.h*fy));if($('#win-'+k))placeWin(k)});saveDeskSoon()}
  S.desk.dw=W;S.desk.dh=H;
}
let fitT;addEventListener('resize',()=>{clearTimeout(fitT);fitT=setTimeout(fitDesk,150)});
function deskInit(){
  renderDeskTopics();renderDock();fitDesk();
  const open=Object.entries(S.desk.win).filter(([,w])=>w.open);
  if(open.length)open.forEach(([k])=>{placeWin(k);renderApp(k)});else applyLayout('ls');
  updHint();
}

/* Lezen */
let rdSize=13;
function rLezen(c,b){
  const txt=rdText(c);
  b.innerHTML=`<div class="wtool"><button class="act" data-rd="-">A−</button><button class="act" data-rd="+">A+</button><button class="act" data-rd="sel" title="Selecteer eerst tekst">✎ Selectie naar notities</button></div>
  <div class="rd" style="font-size:${rdSize}px"><h5>${esc(c.topic)}</h5>${esc(txt)}${veldOf(c)?`\n\nIn het veld: ${esc(veldOf(c))}`:''}</div>
  <div class="wfoot"><span>${esc(srcName(c.src))}</span><span class="blchip">${BLn('onthouden')}</span><span class="blchip">${BLn('begrijpen')}</span></div>`;
  b.onclick=e=>{const d=e.target.dataset.rd;if(!d)return;
    if(d==='-'||d==='+'){rdSize=Math.max(12,Math.min(22,rdSize+(d==='+'?1:-1)));b.querySelector('.rd').style.fontSize=rdSize+'px'}
    if(d==='sel'){const s=String(getSelection()).trim();if(!s){e.target.textContent='Selecteer eerst tekst';setTimeout(()=>e.target.textContent='✎ Selectie naar notities',1500);return}addToNote(c,`> ${s}\n`)}};
}
function addToNote(c,txt){S.notes[c.topic]=(S.notes[c.topic]||'')+(S.notes[c.topic]&&!S.notes[c.topic].endsWith('\n')?'\n':'')+txt;save();openApp('schrijven');const t=$('#wb-schrijven .note');if(t){t.focus();t.selectionStart=t.selectionEnd=t.value.length}}

/* Schrijven */
function rSchrijven(c,b){
  b.innerHTML=`<div class="wtool"><button class="act" data-wr="cornell" title="Vast notitiesjabloon">Sjabloon</button><button class="icobtn" id="wrMic" title="Dicteren" style="width:30px;height:30px"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5"/></svg></button><button class="act" data-wr="spell">Abc spelling</button><div class="sp"></div><span class="muted" style="font-size:calc(11px*var(--fs))" id="wrCount"></span></div>
  <textarea class="note" aria-label="Aantekeningen" placeholder="Jouw aantekeningen bij “${esc(c.topic)}”. Tip: kies Sjabloon voor een vaste indeling.">${esc(S.notes[c.topic]||'')}</textarea>
  <div id="wrSpell"></div>
  <div class="wfoot"><span>Automatisch bewaard</span><span class="blchip">${BLn('begrijpen')}</span><span class="muted">samenvatten in eigen woorden</span></div>`;
  const t=b.querySelector('.note'),cnt=()=>{const n=(t.value.match(/\S+/g)||[]).length;$('#wrCount').textContent=n+' woorden'};cnt();
  let tm;t.oninput=()=>{S.notes[c.topic]=t.value;cnt();clearTimeout(tm);tm=setTimeout(()=>{
    const o=overlap(t.value,c.a);if((t.value.match(/\S+/g)||[]).length>=25&&o.score>=.45&&!reached(c.topic,'begrijpen')){bl(c.topic,'begrijpen',.65);refreshAll()}save()},600)};
  dictate($('#wrMic'),t);
  b.onclick=e=>{const d=e.target.dataset;
    if(d.wr==='cornell'){if(!/KERNWOORDEN/.test(t.value)){t.value=`KERNWOORDEN EN VRAGEN\n- \n\nAANTEKENINGEN\n- \n\nSAMENVATTING IN EIGEN WOORDEN\n`+(t.value?'\n'+t.value:'');t.dispatchEvent(new Event('input'))}t.focus()}
    if(d.wr==='spell'){const V=vocab(),seen=new Set(),iss=[];(t.value.match(/[\p{L}'’-]+/gu)||[]).forEach(w=>{if(seen.has(w))return;seen.add(w);const s=suggestFor(w,V);if(s)iss.push([w,s.map(x=>matchCase(w,x))])});
      $('#wrSpell').innerHTML=`<div class="spell">${iss.length?'<div class="muted" style="margin-bottom:6px">Mogelijke spelfouten. Kies zelf; er wordt niets automatisch aangepast.</div>'+iss.map(([w,s])=>`<div class="w"><span class="bad">${esc(w)}</span>→ ${s.map(x=>`<button class="act g" data-fx="${esc(w)}|${esc(x)}">${esc(x)}</button>`).join('')}</div>`).join(''):'<span style="color:var(--ok)">✓ Geen spelfouten gevonden.</span>'}</div>`}
    if(d.fx){const[w,x]=d.fx.split('|');t.value=t.value.replace(new RegExp(`(^|[^\\p{L}])${escRe(w)}(?=$|[^\\p{L}])`,'gu'),(m,p)=>p+x);t.dispatchEvent(new Event('input'));e.target.closest('.w').remove()}};
}

/* Luisteren */
let lsnRec=null;
function rLuisteren(c,b){
  const items=(S.media[c.topic]||[]).filter(m=>m.type==='audio');
  b.innerHTML=`
  <div><b style="font-size:calc(13px*var(--fs))">Jezelf horen</b><p class="muted" style="font-size:calc(12px*var(--fs));margin:4px 0 8px">Leg het onderwerp hardop uit en luister het terug. ${BN()} controleert of de kernbegrippen erin zitten.</p><div class="wtool"><button class="act" data-ls="rec">${lsnRec?'Stop opname':'Neem jezelf op'}</button><button class="act" data-ls="add">+ Audiobestand</button></div><div class="muted" style="font-size:calc(12px*var(--fs));margin-top:6px" id="lsnLive"></div></div>
  <div class="mlist">${items.map(m=>`<div class="mitem" style="cursor:default;flex-direction:column;align-items:stretch"><span>${esc(m.name)}</span><audio controls data-mid="${m.id}" style="width:100%;height:32px"></audio>${m.tr?`<span class="muted">“${esc(m.tr)}”</span>`:''}</div>`).join('')||'<span class="muted" style="font-size:calc(12px*var(--fs))">Nog geen eigen audio bij dit onderwerp.</span>'}</div>
  <div class="wfoot"><span class="blchip">${BLn('onthouden')}</span><span class="blchip">${BLn('begrijpen')}</span><span>horen en hardop uitleggen</span></div>`;
  b.querySelectorAll('audio[data-mid]').forEach(async a=>{try{const bl2=await IDB.get(a.dataset.mid);if(bl2)a.src=URL.createObjectURL(bl2)}catch(e){}});
  b.onclick=async e=>{const d=e.target.dataset.ls;if(!d)return;
    if(d==='add')pickMedia(c,'audio');
    if(d==='rec'){
      if(lsnRec){if(lsnRec.sr)lsnRec.sr.stop();setTimeout(()=>lsnRec&&lsnRec.mr.state!=='inactive'&&lsnRec.mr.stop(),350);return}
      if(!navigator.mediaDevices||!window.MediaRecorder){$('#lsnLive').textContent='Opnemen wordt niet ondersteund in deze browser.';return}
      let st;try{st=await navigator.mediaDevices.getUserMedia({audio:true})}catch(err){$('#lsnLive').textContent='Geen toegang tot de microfoon.';return}
      
      const mr=new MediaRecorder(st),ch=[];lsnRec={mr,text:''};
      mr.ondataavailable=ev=>ev.data.size&&ch.push(ev.data);
      mr.onstop=async()=>{st.getTracks().forEach(t=>t.stop());const blob=new Blob(ch,{type:mr.mimeType||'audio/webm'}),tr=lsnRec.text;lsnRec=null;
        const id='m'+now().toString(36);try{await IDB.put(id,blob)}catch(err){}
        (S.media[c.topic]=S.media[c.topic]||[]).push({id,type:'audio',name:`Eigen uitleg · ${fmtDT(now())}`,tr});
        if(tr){const o=overlap(tr,c.a);bl(c.topic,'begrijpen',Math.min(1,o.score*1.6))}
        save();refreshAll();renderApp('luisteren')};
      mr.start();lsnRec.sr=listen(t=>{if(lsnRec){lsnRec.text=t;const el=$('#lsnLive');if(el)el.textContent='“'+t+'”'}});
      e.target.textContent='Stop opname';$('#lsnLive').textContent=SR?'Ik luister…':'Opname loopt…'}
  };
}
function pickMedia(c,type){const f=$('#dkFile');f.accept=type==='audio'?'audio/*':'video/*';
  f.onchange=async()=>{const file=f.files[0];f.value='';if(!file)return;const id='m'+now().toString(36);
    try{await IDB.put(id,file)}catch(err){alert('Dit bestand kon in deze browser niet worden bewaard.');return}
    (S.media[c.topic]=S.media[c.topic]||[]).push({id,type,name:file.name});save();renderApp(type==='audio'?'luisteren':'video')};f.click()}

/* Video */
let vidSel={};
const ytId=u=>(u.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/)||[])[1];
function rVideo(c,b){
  const items=(S.media[c.topic]||[]).filter(m=>m.type==='video'||m.type==='youtube'),cur=items.find(m=>m.id===vidSel[c.topic])||items[0];
  b.innerHTML=`${cur?(cur.type==='youtube'?`<iframe class="vid" src="https://www.youtube-nocookie.com/embed/${cur.yt}?rel=0" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="${esc(cur.name)}"></iframe>`:`<video class="vid" controls data-mid="${cur.id}"></video>`):`<div class="vid" style="display:grid;place-items:center;color:var(--muted);font-size:calc(13px*var(--fs));background:var(--bg2)">Nog geen video bij “${esc(c.topic)}”</div>`}
  ${cur&&cur.type!=='youtube'?`<div class="wtool">${[.75,1,1.25,1.5].map(r=>`<button class="act" data-vr="${r}">${r}×</button>`).join('')}<div class="sp"></div><button class="act" data-vn="1">Notitie op dit moment</button></div>`:cur?`<div class="wtool"><div class="sp"></div><button class="act" data-vn="1">✎ Notitie bij deze video</button></div>`:''}
  <div class="mlist">${items.map(m=>`<div class="mitem ${cur&&m.id===cur.id?'sel':''}" data-vsel="${m.id}">${esc(m.name)}</div>`).join('')}</div>
  <div class="wtool"><input class="in" data-vu aria-label="YouTube-link" placeholder="Plak een YouTube-link" style="flex:1;min-width:140px;padding:5px 8px;font-size:calc(12px*var(--fs))"><button class="act" data-va="yt">Toevoegen</button><button class="act" data-va="file">+ Videobestand</button></div>
  <div class="wfoot"><span class="blchip">${BLn('onthouden')}</span><span class="blchip">${BLn('begrijpen')}</span><span>pauzeer en maak notities</span></div>`;
  const v=b.querySelector('video[data-mid]');if(v)IDB.get(v.dataset.mid).then(x=>{if(x)v.src=URL.createObjectURL(x)}).catch(()=>{});
  b.onclick=e=>{const d=e.target.dataset;
    if(d.vsel){vidSel[c.topic]=d.vsel;return rVideo(c,b)}
    if(d.vr&&v)v.playbackRate=+d.vr;
    if(d.vn){if(v)v.pause();addToNote(c,v?`[${mmss(v.currentTime)}] `:`[video: ${cur.name}] `)}
    if(d.va==='file')pickMedia(c,'video');
    if(d.va==='yt'){const inp=b.querySelector('[data-vu]'),id=ytId(inp.value.trim());if(!id){inp.value='';inp.placeholder='Dat is geen geldige YouTube-link';return}
      const m={id:'m'+now().toString(36),type:'youtube',yt:id,name:'YouTube-video '+id};(S.media[c.topic]=S.media[c.topic]||[]).push(m);vidSel[c.topic]=m.id;save();rVideo(c,b)}};
}

/* Meerkeuze */
let MC=null,mcMode='mix',mcScore={g:0,n:0};
function newMC(c){
  const pool=mcMode==='topic'?vakCards().filter(x=>x.topic===c.topic):vakCards();
  const card=(!MC&&pool.includes(c))?c:pool[Math.floor(Math.random()*pool.length)]||c;
  const right=fs(card),others=[...new Set(vakCards().filter(x=>x.topic!==card.topic).map(fs))].filter(x=>x!==right).sort(()=>Math.random()-.5).slice(0,3);
  MC={card,opts:[right,...others].sort(()=>Math.random()-.5),right,picked:null};
}
function rMC(c,b){
  if(!MC)newMC(c);
  const q=MC;
  b.innerHTML=`<div class="wtool"><div class="seg"><button class="act ${mcMode==='mix'?'sel':''}" data-mm="mix">Door elkaar</button><button class="act ${mcMode==='topic'?'sel':''}" data-mm="topic">Alleen dit onderwerp</button></div><div class="sp"></div><span class="muted" style="font-size:calc(12px*var(--fs))">Score: ${mcScore.g}/${mcScore.n}</span></div>
  <div class="muted" style="font-size:calc(12px*var(--fs))">${esc(q.card.topic)}</div><div style="font-size:calc(15px*var(--fs));font-weight:600;line-height:1.45">${esc(q.card.q)}</div>
  <div class="mlist">${q.opts.map((o,i)=>`<button class="mopt ${q.picked!==null?(o===q.right?'ok':i===q.picked?'no':''):''}" data-mo="${i}" ${q.picked!==null?'disabled':''}><b>${'ABCD'[i]}</b><span>${esc(o)}</span></button>`).join('')}</div>
  ${q.picked!==null?`<div class="rbanner" style="--c:${q.opts[q.picked]===q.right?'var(--ok)':'var(--warn)'}">${q.opts[q.picked]===q.right?'<b>Goed.</b> ':'<b>Niet goed.</b> Het juiste antwoord is '+'ABCD'[q.opts.indexOf(q.right)]+'. '}${esc(q.card.a)}</div><div class="row"><button class="btn sm" data-mn="1">Volgende vraag</button><button class="act" data-mr="1">Lees de stof</button></div>`:''}
  <div class="wfoot"><span class="blchip">${BLn('onthouden')}</span><span>telt mee in je herhaalbakken</span></div>`;
  b.onclick=e=>{const d=e.target.closest('[data-mo],[data-mn],[data-mm],[data-mr]');if(!d)return;
    if(d.dataset.mm){mcMode=d.dataset.mm;MC=null;newMC(c);return rMC(c,b)}
    if(d.dataset.mn){newMC(c);return rMC(c,b)}
    if(d.dataset.mr){S.desk.topic=q.card.topic;renderDeskTopics();openApp('lezen');return}
    if(d.dataset.mo&&q.picked===null){q.picked=+d.dataset.mo;const ok=q.opts[q.picked]===q.right;mcScore.n++;if(ok)mcScore.g++;grade(q.card,ok?'goed':'fout',null,'meerkeuze');rMC(c,b)}};
}

/* ---------- navigation ---------- */
const TITLES={prod:'Producten',groep:'Groepschat',inst:'Instellingen',vk:'Vakken',refl:'Reflectie',spel:'Spelalfabet',ins:'Instructeur',radio:'Radioverkeer',pf:'Portfolio',wp:'Werkplaats',ll:'Leerlijn',ig:'Leergesprek',ls:'Lesstof',les:'Les',oef:'Oefenen',ag:'Agenda',vg:'Voortgang',dl:'Doelen'};
const GROUPS={inst:['inst'],vk:['vk'],wp:['wp'],leren:['ll','oef','spel','radio'],plan:['ag','dl'],vg:['vg'],pf:['pf'],refl:['refl'],prod:['prod'],groep:['groep'],ls:['ls'],ig:['ig'],ins:['ins']},LASTV={};
/* telefoon: vier vaste knoppen onderin, de rest onder Meer */

/* ---------- Chat: DeepSeek als vrije chatbot; elk gesprek begint met dezelfde begroeting ---------- */
const CHAT_GROET='Hello, from Russia with love.';let CH=null,CIMG=false;const CIMGS=new Map(),imgKey=id=>PROF.active+':img:'+id;
/* beeldverzoek herkennen: "maak een afbeelding van…", "teken…", "/beeld …", maar niet "hoe maak ik een afbeelding in Word?" */
const isBeeld=t=>!/^\s*(hoe|waarom|wat|welke|how|why|what)\b/i.test(t)&&(/^\s*\/beeld\b/i.test(t)||/^\s*((kun|kan|wil) je |graag )?(een |mij een |me een )?(maak|teken|genereer|creëer|creeer|ontwerp|schilder|draw|generate|create|make)\b.{0,40}\b(afbeelding|plaatje|tekening|foto|beeld|illustratie|logo|poster|schilderij|portret|image|picture|drawing|photo|illustration)/i.test(t)||/\b(afbeelding|plaatje|tekening|illustratie|poster|logo|schilderij|portret)\b.{0,40}\b(maken|tekenen|genereren|ontwerpen)\b/i.test(t)||/^\s*teken\b/i.test(t));
function chatImgDel(ms){ms.forEach(m=>{if(m.img){CIMGS.delete(m.img);IDB.del(imgKey(m.img)).catch(()=>{})}})}
async function chatImgFill(){const box=$('#cMsgs');for(const el of box.querySelectorAll('img[data-cimg]')){const id=el.dataset.cimg;let u=CIMGS.get(id);if(!u){try{u=await IDB.get(imgKey(id))}catch(e){}if(u)CIMGS.set(id,u)}
  const dl=box.querySelector(`[data-cdl="${id}"]`);if(u){el.src=u;if(dl)dl.href=u;el.onload=()=>{if(box.scrollHeight-box.scrollTop-box.clientHeight<500)box.scrollTop=box.scrollHeight}}else{el.replaceWith(Object.assign(document.createElement('span'),{className:'muted',textContent:'Deze afbeelding is niet meer beschikbaar in deze browser.'}));dl&&dl.remove()}}}
async function chatBeeld(u){const M=CC().msgs,bot={role:'assistant',content:'',t:now()};M.push(bot);chatRender();
  const box=$('#cMsgs'),bub=box.lastElementChild.querySelector('.bubble');bub.innerHTML='<div class="cimgph" role="status"><span class="typing"><i></i><i></i><i></i></span>Afbeelding wordt gemaakt</div>';box.scrollTop=box.scrollHeight;box.setAttribute('aria-busy','true');
  const ctrl=new AbortController();CH=ctrl;chatBtn();const to=setTimeout(()=>ctrl.abort(),70000);
  try{const c=agCfg();const r=await fetch(c.url.replace(/\/$/,'')+'/v1/beeld',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:c.code,leerling:S.agentId,vraag:u.content.replace(/^\s*\/beeld\s*/i,'')}),signal:ctrl.signal});
    const d=await r.json().catch(()=>({}));if(!r.ok||!d.beeld)throw new Error(d.fout||'serverfout '+r.status);
    const id=Date.now().toString(36)+Math.random().toString(36).slice(2,6),url='data:image/jpeg;base64,'+d.beeld;CIMGS.set(id,url);try{await IDB.put(imgKey(id),url)}catch(e){}
    Object.assign(bot,{img:id,prompt:d.prompt||'',content:`[Afbeelding gemaakt: ${u.content.slice(0,300)}]`})}
  catch(e){bot.fout=1;bot.content=ctrl.gestopt?'Gestopt.':e.name==='AbortError'?'Het maken van de afbeelding duurde te lang. Probeer het opnieuw.':e.message||'Geen verbinding met de server.'}
  finally{clearTimeout(to);CH=null;box.removeAttribute('aria-busy');save();chatRender();chatBtn()}}
const SEND_IC='<svg viewBox="0 0 24 24" fill="none" stroke-width="2.2"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></svg>',STOP_IC='<svg viewBox="0 0 24 24" fill="none" stroke-width="2.4"><rect x="6" y="6" width="12" height="12" rx="1.5"/></svg>';
/* Gesprekken: maximaal 5 bewaard als tabbladen; elk nieuw gesprek begint met de begroeting. */
const CHAT_MAX=5;
function chatState(){if(!Array.isArray(S.chats)){S.chats=[];if(S.chat&&S.chat.msgs&&S.chat.msgs.length)S.chats.push({id:'c'+now().toString(36),msgs:S.chat.msgs,t:now()})}delete S.chat;
  if(!S.chats.length)chatNew();if(!S.chats.some(c=>c.id===S.chatId))S.chatId=S.chats[S.chats.length-1].id}
const CC=()=>{chatState();return S.chats.find(c=>c.id===S.chatId)};
function chatNew(){S.chats=S.chats||[];let weg=null;if(S.chats.length>=CHAT_MAX){weg=S.chats.shift();chatImgDel(weg.msgs)}
  const c={id:'c'+now().toString(36)+Math.random().toString(36).slice(2,5),msgs:[{role:'assistant',content:CHAT_GROET,t:now()}],t:now()};S.chats.push(c);S.chatId=c.id;save();
  if(weg)agToast(`Het oudste gesprek (“${chatTitel(weg)}”) is verwijderd: er worden maximaal ${CHAT_MAX} gesprekken bewaard.`)}
const chatTitel=c=>{const u=(c.msgs||[]).find(m=>m.role==='user');return u?u.content.replace(/\s+/g,' ').slice(0,28)+(u.content.length>28?'…':''):'Nieuw gesprek'};
function chatTabs(){const el=$('#cTabs');if(!el)return;el.innerHTML=S.chats.map(c=>`<div class="ctab ${c.id===S.chatId?'on':''}"><button role="tab" aria-selected="${c.id===S.chatId}" data-ctab="${c.id}" title="${esc(chatTitel(c))}">${esc(chatTitel(c))}</button><button data-cdel="${c.id}" aria-label="Gesprek verwijderen" title="Gesprek verwijderen">×</button></div>`).join('')+
  `<div class="ctab plus"><button id="cNew" title="Nieuw gesprek (maximaal ${CHAT_MAX} worden bewaard)">+ Nieuw</button></div>`}
const geenLatex=t=>t.replace(/\\\[|\\\]|\\\(|\\\)/g,'').replace(/\\text\{([^}]*)\}/g,'$1').replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g,'$1 / $2').replace(/\\approx/g,'≈').replace(/\\times/g,'×').replace(/\\cdot/g,'·').replace(/\\[;,:! ]/g,' ').replace(/\\sqrt\{([^{}]*)\}/g,'√($1)').replace(/_\{([^{}]*)\}/g,'_$1');
function mdChat(t){const code=[];t=geenLatex(String(t||'')).replace(/```[\w-]*\n?([\s\S]*?)(```|$)/g,(m,c)=>{code.push(c.replace(/\n$/,''));return'\n\u0000'+(code.length-1)+'\u0000\n'});
  const inl=x=>x.replace(/`([^`\n]+)`/g,'<code>$1</code>').replace(/\*\*([^*\n]+)\*\*/g,'<b>$1</b>').replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,:;]|$)/g,'$1<i>$2</i>').replace(/(https?:\/\/[^\s<)]+)/g,'<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>');
  const out=[];let L=null;
  for(const raw of esc(t).split('\n')){const line=raw.trimEnd(),c=line.match(/^\u0000(\d+)\u0000$/),ul=line.match(/^\s*[-*•]\s+(.*)/),ol=line.match(/^\s*\d+[.)]\s+(.*)/),hd=line.match(/^#{1,4}\s+(.*)/);
    if(c){L=null;out.push(`<pre><code>${esc(code[+c[1]])}</code></pre>`);continue}
    if(ul||ol){const tg=ul?'ul':'ol';if(!L||L.tg!==tg){L={tg,it:[]};out.push(L)}L.it.push(inl((ul||ol)[1]));continue}
    if(!line.trim())continue;L=null;out.push(hd?`<h3>${inl(hd[1])}</h3>`:`<p>${inl(line)}</p>`)}
  return out.map(x=>typeof x==='string'?x:`<${x.tg}>${x.it.map(i=>`<li>${i}</li>`).join('')}</${x.tg}>`).join('')}
const chatMsg=(m,i)=>`<div class="msg ${m.role==='user'?'user':'bot'}"><div class="av">${m.role==='user'?'Jij':esc(BN().slice(0,2).toUpperCase())}</div><div class="bubble">${m.role==='user'?esc(m.content).replace(/\n/g,'<br>'):i===0&&m.content===CHAT_GROET?`<span class="cgreet">${CHAT_GROET}</span>`:m.img?`<img class="cimg" data-cimg="${m.img}" alt="${esc(m.prompt||'Gemaakte afbeelding')}" title="${esc(m.prompt||'')}"><div class="meta"><a class="act" data-cdl="${m.img}" download="${esc(BN())}-afbeelding.jpg">Downloaden</a><button class="act" data-cagain="${i}">Nieuwe versie</button></div>`:m.fout?`<span class="muted">${esc(m.content)}</span><div class="meta"><button class="act" data-cretry>Opnieuw proberen</button></div>`:mdChat(zonderActies(m.content))+actieHtml(m,i)}</div></div>`;
function chatRender(){const box=$('#cMsgs');$('#cName').textContent=BN();chatTabs();box.innerHTML=CC().msgs.map(chatMsg).join('');box.scrollTop=box.scrollHeight;chatImgFill()}
function chatBtn(){const b=$('#cSend');b.classList.toggle('stop',!!CH);b.innerHTML=CH?STOP_IC:SEND_IC;b.setAttribute('aria-label',CH?'Antwoord stoppen':'Versturen')}
function chatOpen(){chatState();chatRender();chatBtn();if(!matchMedia('(pointer:coarse)').matches)$('#cInp').focus()}
/* De chat kent de lerende: vak, leerlijn, resultaten, voorkeuren, agenda en doelen uit de app. */
function chatContext(){try{const P=pathTopics(),cur=curStep(),VC=vakCards(),t=ymd(new Date()),v=$('.view.show');
  return{naam:S.profile.naam||'',instructeur:BN(),scherm:v?TITLES[v.id.slice(2)]||'':'',vak:vakNaam(),alle_vakken:S.vakken.map(x=>x.naam),
    leerlijn:{af:P.filter(c=>S.pathDone[c.topic]).length,totaal:P.length,huidige_opdracht:cur?cur.topic:'',onderwerpen:P.map(c=>c.topic)},
    beheerst:VC.filter(c=>c.box>=4).map(c=>c.topic).slice(0,12),lastig:VC.filter(c=>c.seen&&c.box<=1).map(c=>c.topic).slice(0,8),te_herhalen:dueCards().length,
    leergesprek_afgerond:!!S.intake.done,startpositie_bepaald:!!S.route.start,mbti:S.route.type||'',startstijl:S.route.start||'',voorkeuren:IQ.map(q=>[q.t,prefLabel(q)]).filter(x=>x[1]).map(x=>x.join(': ')),
    agenda_vandaag:S.agenda.filter(e=>e.date===t&&!e.done).map(e=>`${e.time} ${e.kind}: ${e.title}`),doelen:(S.goals||[]).filter(g=>(g.p||0)<100).map(g=>g.t).slice(0,5),
    toets:S.profile.exam||'',lopende_toets:(typeof AIT!=='undefined'&&AIT&&S.aiToetsen[AIT.id]&&!S.aiToetsen[AIT.id].uitslag)?S.aiToetsen[AIT.id].titel:null,lopende_opdracht:(typeof LP!=='undefined'&&LP&&LP.card)?{onderwerp:LP.card.topic,fase:LP.phase,denkniveau:LP.level}:null,einddoel:einddoelTekst(),voorspellingen:typeof vsVoorNikita==='function'?vsVoorNikita():null,doelniveau:blNaam(S.opl.doelniveau-1),geselecteerd_meetmoment:OPL_SEL||'',recente_opdrachten:opdrachtEvents().slice(-8).map(e=>({onderwerp:e.topic,niveau:e.bloom,score:Math.round((e.v||0)*100)/100})),recente_reflecties:(S.refl||[]).slice(0,3).map(r=>({datum:r.d,onderwerp:r.topic,antwoorden:r.a})),ai_toetsen:Object.values(S.aiToetsen||{}).slice(-5).map(t=>({titel:t.titel,vak:vakNaam(t.vak),gemaakt:!!t.uitslag,score:t.uitslag?t.uitslag.pct+'%':null})),bloom_per_vak:S.vakken.map(v=>{const x=bloomVak(v.id);return{vak:v.naam,waar:x.cur?`onderwerp ${x.cur.i+1} van ${x.n}: ${x.cur.topic}`:'alle onderwerpen gehad',beheerst_tot:blNaam(x.tot),hoogste_niveau:blNaam(x.hoogst),per_niveau:Object.fromEntries(BL.map((b,i)=>[b.n,Math.round(x.pct[i]*100)+'%']))}}),opleiding:(()=>{const P=oplPlan();return{naam:"Opleiding Verbindingsdienst",start:P.start,eind:P.eind,toetsmatrijs_vastgesteld:P.vast,toetsen:oplPunten(P).map(x=>({id:x.id,naam:x.naam,soort:x.soort,vak:vakNaam(x.vak),datum:x.datum,gemaakt:!!S.opl.gedaan[x.id],uitslag:oplUit(x.id)||null}))}})(),geheugen_leeragent:(S.agent&&S.agent.mem||'').slice(0,800),
    vandaag:t,vandaag_voluit:new Date().toLocaleDateString('nl-NL',{weekday:'long',day:'numeric',month:'long',year:'numeric'}),komende_dagen:[1,2,3,4,5,6,7].map(i=>{const d=addDays(new Date(),i);return ymd(d)+' '+d.toLocaleDateString('nl-NL',{weekday:'long'})}),vakken:S.vakken.map(x=>({id:x.id,naam:x.naam,actief:x.id===S.vak})),
    portfolio:S.portfolio.slice(-15).map(e=>({id:e.id,soort:e.type,titel:e.titel,datum:ymd(new Date(e.t)),tekst:e.tekst.slice(0,220)})),
    doelen_lijst:(S.goals||[]).map(g=>({id:g.id,tekst:g.t,deadline:g.d||'',procent:g.p||0})),
    agenda_komend:S.agenda.filter(e=>e.date>=t&&!e.done).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).slice(0,10).map(e=>`${e.date} ${e.time} ${e.kind}: ${e.title}`),
    schermen:Object.entries(TITLES).map(([k,v])=>k+'='+v).join(', ')}}catch(e){return{}}}
/* ---------- Chat-acties: de chatbot stelt wijzigingen voor, de lerende bevestigt ze ----------
   Het portfolio blijft verzegeld: alleen iets toevoegen of een spelfout verbeteren (via dezelfde weg als de spellingcontrole). */
const levAfst=(a,b)=>{a=a.toLowerCase();b=b.toLowerCase();const d=Array.from({length:a.length+1},(_,i)=>[i]);for(let j=1;j<=b.length;j++)d[0][j]=j;
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length]};
/* een spelfout: één woord van letters (geen cijfers, geen andere betekenis), dat maar een paar letters verschilt */
const WOORD=/^\p{L}[\p{L}'’-]*$/u;
const isSpelfout=(van,naar)=>typeof van==='string'&&typeof naar==='string'&&(van=van.trim())!==(naar=naar.trim())&&WOORD.test(van)&&WOORD.test(naar)&&van.length>=3&&levAfst(van,naar)<=(van.length<=5?1:Math.max(2,Math.ceil(van.length/5)));
const woordIn=(t,w)=>new RegExp(`(^|[^\\p{L}])${escRe(w)}(?=$|[^\\p{L}])`,'u').test(t||'');
const str=(x,n)=>String(x==null?'':x).trim().slice(0,n);
const vindVak=v=>S.vakken.find(x=>x.id===v||x.naam.toLowerCase()===String(v||'').toLowerCase());
/* portfolio-item zoeken op id, en anders op titel of op het foute woord (de AI noemt soms de titel) */
const pfItem=a=>S.portfolio.find(x=>x.id===a.item)||S.portfolio.find(x=>a.item&&String(x.titel).toLowerCase()===String(a.item).toLowerCase())||S.portfolio.find(x=>a.van&&(woordIn(x.titel,a.van)||woordIn(x.tekst,a.van)))||S.portfolio.find(x=>a.van&&String(a.van).trim().length>=4&&(x.titel+' '+x.tekst).toLowerCase().includes(String(a.van).trim().toLowerCase()));
/* het foute woord in het item zoeken: de AI noemt soms een stukje van een samengesteld woord of een andere hoofdletter */
function spFixes(e,a){const van=String(a.van||'').trim(),naar=String(a.naar||'').trim(),uit=[];if(!e||!van||!naar)return uit;const vl=van.toLowerCase();
  for(const field of['titel','tekst']){const ws=[...new Set(String(e[field]||'').match(/\p{L}[\p{L}'’-]*/gu)||[])];
    const ws2=ws.filter(w=>w===van).length?ws.filter(w=>w===van):ws.filter(w=>w.toLowerCase().includes(vl));
    for(const w of ws2){const i=w.toLowerCase().indexOf(vl);let n=w.slice(0,i)+naar+w.slice(i+van.length);if(i===0&&w[0]!==n[0]&&w[0].toLowerCase()===n[0].toLowerCase())n=w[0]+n.slice(1);if(n!==w)uit.push({field,van:w,naar:n})}}
  return uit}
const CHAT_ACTIES={
  portfolio_toevoegen:{tekst:a=>`Toevoegen aan je portfolio: <b>${esc(str(a.titel,120))}</b><div class="cact-v">${esc(str(a.tekst,400))}${str(a.tekst,9999).length>400?'…':''}</div>`,ok:a=>str(a.titel,120)&&str(a.tekst,4000),
    doe:a=>{pf('notitie',str(a.titel,120),str(a.tekst,4000)+'\n\n(Toegevoegd via de chat en bevestigd door de lerende.)',{topic:str(a.onderwerp,80)},'lerende');return'pf'}},
  portfolio_spelling:{tekst:a=>{const e=pfItem(a);return`Spelfout verbeteren in je portfolio (<i>${esc(e?e.titel:'')}</i>): <s>${esc(a.van)}</s> → <b>${esc(a.naar)}</b>`},
    ok:a=>{const f=spFixes(pfItem(a),a);return f.length>0&&f.every(x=>isSpelfout(x.van,x.naar))},
    weiger:'Dit is geen spelfout. Het portfolio is verzegeld: alleen spelfouten mogen worden verbeterd.',
    doe:a=>{const e=pfItem(a);spFixes(e,a).forEach(x=>applyFix(e,x.field,x.van,x.naar,[x.naar]));return'pf'}},
  doel_toevoegen:{tekst:a=>`Nieuw leerdoel: <b>${esc(str(a.tekst,200))}</b>${/^\d{4}-\d\d-\d\d$/.test(a.datum||'')?' · deadline '+esc(fmtDay(a.datum)):''}`,ok:a=>str(a.tekst,200),
    doe:a=>{S.goals.push({id:'g'+now(),t:str(a.tekst,200),d:/^\d{4}-\d\d-\d\d$/.test(a.datum||'')?a.datum:'',p:0});return'dl'}},
  doel_voortgang:{tekst:a=>{const g=(S.goals||[]).find(x=>x.id===a.doel);return`Voortgang van je doel <i>${esc(g?g.t:'')}</i> op <b>${Math.max(0,Math.min(100,Math.round(+a.procent||0)))}%</b>`},
    ok:a=>(S.goals||[]).some(x=>x.id===a.doel)&&Number.isFinite(+a.procent),doe:a=>{const g=S.goals.find(x=>x.id===a.doel);g.p=Math.max(0,Math.min(100,Math.round(+a.procent)));return'dl'}},
  agenda_toevoegen:{tekst:a=>`In je agenda: <b>${esc(str(a.titel,120))}</b> · ${esc(fmtDay(a.datum))} om ${esc(/^\d\d:\d\d$/.test(a.tijd||'')?a.tijd:S.profile.tijd)} (${esc(['Les','Herhalen','Toets','Deadline'].includes(a.soort)?a.soort:'Les')})`,
    ok:a=>/^\d{4}-\d\d-\d\d$/.test(a.datum||'')&&str(a.titel,120),
    doe:a=>{S.agenda.push({id:'e'+now(),date:a.datum,time:/^\d\d:\d\d$/.test(a.tijd||'')?a.tijd:S.profile.tijd,kind:['Les','Herhalen','Toets','Deadline'].includes(a.soort)?a.soort:'Les',title:str(a.titel,120),done:false});return'ag'}},
  kaart_toevoegen:{tekst:a=>`Oefenkaart in <i>${esc(vakNaam())}</i>: <b>${esc(str(a.vraag,200))}</b><div class="cact-v">${esc(str(a.antwoord,300))}</div>`,ok:a=>str(a.vraag,300)&&str(a.antwoord,1000),
    doe:a=>{S.cards.push({id:'c'+now(),topic:str(a.onderwerp,80)||str(a.vraag,60),q:str(a.vraag,300),a:str(a.antwoord,1000),ex:'',box:1,due:0,seen:0,vak:S.vak});return'oef'}},
  reflectie_opslaan:{tekst:a=>`Reflectie opslaan in je portfolio${a.onderwerp?` (${esc(str(a.onderwerp,80))})`:''}<div class="cact-v">${(a.antwoorden||[]).slice(0,3).map((x,i)=>`${i+1}. ${esc(str(x,200))}`).join('<br>')}</div>`,
    ok:a=>Array.isArray(a.antwoorden)&&a.antwoorden.some(x=>str(x,10)),
    doe:a=>{const an=[0,1,2].map(i=>str((a.antwoorden||[])[i],1500)),tp=str(a.onderwerp,80);S.refl.unshift({d:ymd(new Date()),topic:tp,a:an});
      pf('reflectie',`Reflectie${tp?': '+tp:''}`,RQ.map((q,i)=>`${q}\n${an[i]||'–'}`).join('\n\n')+'\n\n(Opgesteld in de chat en bevestigd door de lerende.)',{topic:tp},'lerende');return'pf'}},
  vak_wisselen:{tekst:a=>`Wisselen naar het vak <b>${esc((vindVak(a.vak)||{}).naam||'')}</b>`,ok:a=>!!vindVak(a.vak),doe:a=>{setVak(vindVak(a.vak).id);return'vk'}},
  naar_scherm:{tekst:a=>`Openen: <b>${esc(TITLES[a.scherm]||'')}</b>`,ok:a=>!!TITLES[a.scherm]&&!!groupOf(a.scherm),doe:a=>{setTimeout(()=>a.scherm==='ins'?insGate(()=>go('ins')):go(a.scherm),0);return a.scherm}}};
/* het actieblok uit het antwoord halen (en tijdens het typen verbergen) */
const ACT_RE=/```aid-acties\s*([\s\S]*?)(```|$)/;
function chatActies(content){const m=content.match(ACT_RE);if(!m)return null;try{const L=JSON.parse(m[1]);return(Array.isArray(L)?L:[L]).filter(a=>a&&CHAT_ACTIES[a.actie]).slice(0,6).map(a=>({...a,status:''}))}catch(e){return null}}
const zonderActies=t=>String(t||'').replace(/```aid-acties[\s\S]*$/,'').trim();
function actieHtml(m,mi){return(m.acties||[]).map((a,ai)=>{const A=CHAT_ACTIES[a.actie],geldig=A.ok(a);
  return`<div class="cact ${a.status}"><div class="cact-t">${A.tekst(a)}</div>${!geldig&&!a.status?`<div class="cact-f">${esc(A.weiger||'Deze wijziging kan niet worden uitgevoerd.')}</div>`:''}
  <div class="cact-b">${a.status==='gedaan'?`<span class="pill ok">Uitgevoerd</span>${a.scherm?`<button class="act" data-cgo="${a.scherm}">${esc(TITLES[a.scherm]||'Bekijken')}</button>`:''}`:a.status==='nee'?'<span class="muted">Niet uitgevoerd</span>':geldig?`<button class="btn sm" data-cdo="${mi}:${ai}">Uitvoeren</button><button class="act" data-cno="${mi}:${ai}">Niet doen</button>`:''}</div></div>`}).join('')}
function chatVoerUit(mi,ai){const m=CC().msgs[mi],a=m&&m.acties&&m.acties[ai];if(!a||a.status)return;const A=CHAT_ACTIES[a.actie];if(!A.ok(a))return;
  try{a.scherm=A.doe(a);a.status='gedaan';save();refreshAll()}catch(e){a.status='nee';agToast('Dit lukte niet: '+(e.message||'onbekende fout'))}save();chatRender()}
const ACTIE_VRAAG=/\b(zet|plan|plannen|inplannen|voeg|toevoeg|maak|maken|herstelplan|agenda|afspraak|kaart|kaarten|oefenkaart|toets|doel|verbeter|spelfout|portfolio|reflectie|opslaan|klaarzetten|wissel)/i;
async function chatActiesOphalen(hist,antwoord,signal){const c=agCfg();
  const r=await fetch(c.url.replace(/\/$/,'')+'/v1/chat',{method:'POST',headers:{'Content-Type':'application/json'},signal,body:JSON.stringify({code:c.code,leerling:S.agentId,naam:BN(),context:chatContext(),berichten:[...hist,{role:'assistant',content:zonderActies(antwoord)},{role:'user',content:'Zet wat je net voorstelde nu klaar als acties. Antwoord uitsluitend met het aid-acties-blok met geldige JSON, zonder andere tekst.'}]})});
  if(!r.ok)return null;const t=await r.text(),m=t.match(/```(?:aid-acties|json)?\s*([\s\S]*?)```/)||[null,t];try{const L=JSON.parse(m[1].trim());return JSON.stringify(Array.isArray(L)?L:[L])}catch(e){return null}}
async function chatSend(opnieuw){if(CH){CH.gestopt=1;CH.abort();return}
  const inp=$('#cInp'),M=CC().msgs;
  if(opnieuw){if(M[M.length-1]&&M[M.length-1].fout)M.pop()}else{const t=inp.value.trim();if(!t)return;M.push({role:'user',content:t.slice(0,6000),t:now(),...(CIMG||isBeeld(t)?{beeld:1}:{})});inp.value='';inp.style.height='';CIMG=false;chatImgBtn()}
  if(M.length>80)chatImgDel(M.splice(1,M.length-80));
  const vr=M.filter(m=>m.role==='user').pop();if(vr&&vr.beeld)return chatBeeld(vr);
  const hist=M.filter(m=>!m.fout).slice(-20).map(m=>({role:m.role,content:zonderActies(m.content)+((m.acties||[]).length?'\n[Voorgestelde acties: '+m.acties.map(a=>a.actie+(a.status==='gedaan'?' (uitgevoerd)':a.status==='nee'?' (afgewezen)':' (nog niet bevestigd)')).join(', ')+']':'')}));
  const bot={role:'assistant',content:'',t:now()};M.push(bot);chatRender();
  const box=$('#cMsgs'),bub=box.lastElementChild.querySelector('.bubble');bub.innerHTML='<span class="typing" role="status" aria-label="Aan het typen"><i></i><i></i><i></i></span>';box.setAttribute('aria-busy','true');
  const ctrl=new AbortController();CH=ctrl;chatBtn();let to=setTimeout(()=>ctrl.abort(),60000),raf=0;
  try{const c=agCfg();const r=await fetch(c.url.replace(/\/$/,'')+'/v1/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:c.code,leerling:S.agentId,naam:BN(),context:chatContext(),berichten:hist}),signal:ctrl.signal});
    if(!r.ok){let f='';try{f=(await r.json()).fout}catch(e){}throw new Error(f||'serverfout '+r.status)}
    const md=r.headers.get('X-Model');if(md)$('#cModel').textContent=md.startsWith('@cf/')?'Workers AI':/deepseek/i.test(md)?'DeepSeek':md;
    const rd=r.body.getReader(),dec=new TextDecoder();
    for(;;){const{done,value}=await rd.read();if(done)break;clearTimeout(to);to=setTimeout(()=>ctrl.abort(),60000);bot.content+=dec.decode(value,{stream:true});
      if(!raf)raf=requestAnimationFrame(()=>{raf=0;const bij=box.scrollHeight-box.scrollTop-box.clientHeight<90;bub.innerHTML=mdChat(zonderActies(bot.content));if(bij)box.scrollTop=box.scrollHeight})}
    if(!bot.content.trim())throw new Error('leeg antwoord');let ac=chatActies(bot.content);
    // vangnet: vroeg de lerende iets klaar te zetten maar kwam er geen actieblok, vraag dan alleen de acties nog eens op
    if(!(ac&&ac.length)&&vr&&ACTIE_VRAAG.test(vr.content)){try{const extra=await chatActiesOphalen(hist,bot.content,ctrl.signal);if(extra){bot.content+='\n\n```aid-acties\n'+extra+'\n```';ac=chatActies(bot.content)}}catch(er){}}
    if(ac&&ac.length)bot.acties=ac}
  catch(e){if(bot.content.trim())bot.content+=ctrl.gestopt?' …':'\n\n[Verbinding onderbroken.]';else{bot.fout=1;bot.content=ctrl.gestopt?'Gestopt.':'Geen antwoord ontvangen ('+(e.name==='AbortError'?'te lang geen reactie':e.message||'geen verbinding')+').'}}
  finally{clearTimeout(to);cancelAnimationFrame(raf);CH=null;box.removeAttribute('aria-busy');save();chatRender();chatBtn()}}
$('#cSend').onclick=()=>chatSend();
$('#cInp').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();chatSend()}};
$('#cInp').oninput=e=>{const t=e.target;t.style.height='auto';t.style.height=Math.min(t.scrollHeight,160)+'px'};
$('#cTabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;
  if(b.id==='cNew'){if(CH){CH.gestopt=1;CH.abort()}if(CC().msgs.length>1)chatNew();chatRender();return $('#cInp').focus()}
  if(CH)return agToast('Wacht tot het antwoord klaar is, of stop het eerst.');
  if(b.dataset.ctab){S.chatId=b.dataset.ctab;save();chatRender();return}
  if(b.dataset.cdel){const c=S.chats.find(x=>x.id===b.dataset.cdel);if(!c||!confirm(`Gesprek “${chatTitel(c)}” verwijderen?`))return;
    chatImgDel(c.msgs);S.chats=S.chats.filter(x=>x!==c);save();chatState();chatRender()}};
/* Venster: blijft bovenop, verplaatsen aan de titelbalk, groter maken aan de hoek, sluiten met het kruisje. */
const CW=()=>S.chatWin||(S.chatWin={open:false,x:null,y:null,w:420,h:600});
function chatPlaats(){const el=$('#chatWin'),w=CW();if(innerWidth<=640)return;
  const W=Math.min(w.w||420,innerWidth-16),H=Math.min(w.h||600,innerHeight-16);el.style.width=W+'px';el.style.height=H+'px';
  const x=w.x==null?innerWidth-W-24:w.x,y=w.y==null?64:w.y;el.style.left=Math.max(8,Math.min(x,innerWidth-W-8))+'px';el.style.top=Math.max(8,Math.min(y,innerHeight-48))+'px'}
function chatToggle(open){const el=$('#chatWin'),o=open===undefined?el.hidden:open;el.hidden=!o;CW().open=o;save();
  const nb=$('#nav [data-g="chat"]');nb&&nb.classList.toggle('open',o);nb&&nb.setAttribute('aria-expanded',String(o));if(o){chatPlaats();chatOpen()}}
$('#cwClose').onclick=()=>chatToggle(false);
(function(){const top=$('#cwTop'),el=$('#chatWin');let d=null;
  top.addEventListener('pointerdown',e=>{if(e.target.closest('button')||innerWidth<=640)return;const r=el.getBoundingClientRect();d={dx:e.clientX-r.left,dy:e.clientY-r.top};top.setPointerCapture(e.pointerId)});
  top.addEventListener('pointermove',e=>{if(!d)return;const x=Math.max(8-el.offsetWidth+80,Math.min(e.clientX-d.dx,innerWidth-80)),y=Math.max(8,Math.min(e.clientY-d.dy,innerHeight-48));el.style.left=x+'px';el.style.top=y+'px'});
  top.addEventListener('pointerup',()=>{if(!d)return;d=null;const w=CW();w.x=parseInt(el.style.left);w.y=parseInt(el.style.top);save()});
  let t=0;new ResizeObserver(()=>{if(el.hidden||innerWidth<=640)return;clearTimeout(t);t=setTimeout(()=>{const w=CW();w.w=el.offsetWidth;w.h=el.offsetHeight;save()},300)}).observe(el);
  addEventListener('resize',()=>{if(!el.hidden)chatPlaats()});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!el.hidden&&el.contains(document.activeElement))chatToggle(false)})})();
$('#cMsgs').onclick=e=>{const cd=e.target.closest('[data-cdo]'),cn=e.target.closest('[data-cno]'),cg=e.target.closest('[data-cgo]');
  if(cd){const[mi,ai]=cd.dataset.cdo.split(':').map(Number);return chatVoerUit(mi,ai)}
  if(cn){const[mi,ai]=cn.dataset.cno.split(':').map(Number);const a=CC().msgs[mi].acties[ai];a.status='nee';save();return chatRender()}
  if(cg){const v=cg.dataset.cgo;return v==='ins'?insGate(()=>go('ins')):go(v)}
  if(CH)return;if(e.target.closest('[data-cretry]'))return chatSend(true);const g=e.target.closest('[data-cagain]');if(g){const u=CC().msgs.slice(0,+g.dataset.cagain).filter(m=>m.role==='user').pop();if(u)chatBeeld(u)}};
function chatImgBtn(){const b=$('#cImg');b.classList.toggle('on',CIMG);b.setAttribute('aria-pressed',String(CIMG));$('#cInp').placeholder=CIMG?'Beschrijf de afbeelding die je wilt …':'Typ een vraag of beeldverzoek …'}
$('#cImg').onclick=()=>{CIMG=!CIMG;chatImgBtn();$('#cInp').focus()};
/* ---------- Vandaag: één duidelijke volgende stap ---------- */
/* ---------- licht / donker ---------- */
function applyThema(){const l=document.documentElement.dataset.theme==='light',b=$('#themaBtn');if(b){b.setAttribute('aria-pressed',String(l));b.setAttribute('aria-label',l?'Donker thema':'Licht thema');b.title=l?'Naar donker':'Naar licht'}
  const m=document.querySelector('meta[name=theme-color]');if(m)m.content=l?'#e9edf4':'#0a0d14'}
$('#themaBtn').onclick=()=>{const l=document.documentElement.dataset.theme!=='light';if(l)document.documentElement.dataset.theme='light';else delete document.documentElement.dataset.theme;try{localStorage.setItem('aid-thema',l?'licht':'donker')}catch(e){}applyThema();renderJourney()};
applyThema();
addEventListener('resize',()=>{clearTimeout(applyFs.t);applyFs.t=setTimeout(()=>applyFs(),150)});
const groupOf=v=>Object.keys(GROUPS).find(g=>GROUPS[g].includes(v));
function go(v){if(['cc','sub','cli'].includes(v)&&window.ccna&&!ccna.ccIs())v='vk';if(!document.getElementById('v-'+v))return;if(LIVE&&!$('#dot').classList.contains('rec'))liveWeg();if(typeof gebruikTel==='function')gebruikTel('schermen',v);if(v==='groep'&&typeof gcRender==='function'){setTimeout(()=>{GC.ongelezen=0;gcRender(true);const L=$('#gcBody .gc-lijst');if(L)L.scrollTop=L.scrollHeight;const t=$('#gcBody .gc-in textarea');if(t&&!('ontouchstart' in window))t.focus()},0)}if(v==='prod'&&typeof renderProducten==='function'){PR_LIJST=null;PR_SEL='';setTimeout(renderProducten,0)}const g=groupOf(v);LASTV[g]=v;$$('.nav button').forEach(x=>x.classList.toggle('active',x.dataset.g===g));
  const sn=$('#subnav');if(sn){const vs=GROUPS[g]||[];sn.innerHTML=vs.length>1?vs.map(x=>`<button class="act ${x===v?'sel':''}" role="tab" aria-selected="${x===v}" data-sub="${x}">${TITLES[x]}</button>`).join(''):''}$$('.view').forEach(x=>x.classList.remove('show'));$('#v-'+v).classList.add('show');$('#title').textContent=TITLES[v];if(v==='oef'&&!$('#fAns'))nextCard();refreshAll();if(v==='ig')igEnter();if(v==='ll')renderRun();if(v==='wp')fitDesk();if(v==='spel')renderSpel();if(v==='refl')renderRefl()}
$('#nav').onclick=e=>{const b=e.target.closest('button[data-g]');if(!b)return;const g=b.dataset.g;if(g==='chat')return chatToggle();if(g==='ins')return insGate(()=>go('ins'));go(LASTV[g]||GROUPS[g][0])};
document.addEventListener('click',e=>{const b=e.target.closest('[data-sub]');if(b)go(b.dataset.sub)});

/* ---------- boot ---------- */
/* ---- extra chatacties: de AI kan op elk onderdeel van de opleiding iets klaarzetten ---- */
const isD=x=>/^\d{4}-\d\d-\d\d$/.test(x||'')&&!isNaN(parse(x));
const SOORTEN=['Les','Herhalen','Toets','Deadline'];
const actVak=a=>{const v=a.vak?vindVak(a.vak):null;return v?v.id:S.vak};
Object.assign(CHAT_ACTIES,{
  einddoel_vastleggen:{tekst:a=>`Einddoel van de opleiding vastleggen: <b>${esc(str(a.tekst,600))}</b>${a.niveau?` · beheersen tot niveau <b>${BLn(BLk(a.niveau))}</b>`:''}`,ok:a=>str(a.tekst,600),
    doe:a=>{S.opl.einddoel=str(a.tekst,600);if(a.niveau)S.opl.doelniveau=BL.findIndex(b=>b.k===BLk(a.niveau))+1;return'vg'}},
  toets_uitslag:{tekst:a=>{const x=oplPunten(oplPlan()).find(t=>t.id===a.toets);return`Uitslag invoeren voor <b>${esc(x?x.naam+(x.vak&&x.soort!=='examen'?' · '+vakNaam(x.vak):''):'')}</b>: ${esc(str(a.score,20)||'–')}${a.behaald===true?' · behaald':a.behaald===false?' · niet behaald':''}${a.opmerking?`<div class="cact-v">${esc(str(a.opmerking,200))}</div>`:''}`},
    ok:a=>oplPunten(oplPlan()).some(t=>t.id===a.toets)&&(str(a.score,20)||typeof a.behaald==='boolean'),
    doe:a=>{S.opl.uitslag=S.opl.uitslag||{};S.opl.uitslag[a.toets]={score:str(a.score,20),behaald:typeof a.behaald==='boolean'?a.behaald:null,opm:str(a.opmerking,200),datum:ymd(new Date())};S.opl.gedaan[a.toets]=ymd(new Date());OPL_SEL=a.toets;return'vg'}},
  toets_maken:{tekst:a=>{const V=(a.vragen||[]).filter(v=>v&&str(v.vraag,10));return`Formatieve toets klaarzetten: <b>${esc(str(a.titel,100)||'Formatieve toets '+vakNaam(actVak(a)))}</b> · ${V.length} vragen<div class="cact-v">${V.slice(0,4).map((v,i)=>`${i+1}. ${esc(str(v.onderwerp,60))} · ${BL.find(b=>b.k===BLk(v.niveau)).n}`).join('<br>')}${V.length>4?'<br>…':''}</div>`},
    ok:a=>Array.isArray(a.vragen)&&a.vragen.filter(v=>v&&str(v.vraag,10)&&str(v.antwoord,4)).length>=2,
    doe:a=>{const vak=actVak(a),P=oplPlan(),nuK=ymd(new Date());const toets=P.toetsen.some(t=>t.id===a.toets)?a.toets:(P.toetsen.find(t=>t.vak===vak&&t.soort==='formatief'&&!oplUit(t.id))||{}).id||'';
      const id='ait'+now().toString(36);S.aiToetsen[id]={id,toets,vak,titel:str(a.titel,100)||'Formatieve toets '+vakNaam(vak),t:now(),antwoorden:[],uitslag:null,
        vragen:a.vragen.filter(v=>v&&str(v.vraag,10)&&str(v.antwoord,4)).slice(0,15).map(v=>({onderwerp:str(v.onderwerp,80)||vakNaam(vak),niveau:BLk(v.niveau),vraag:str(v.vraag,600),antwoord:str(v.antwoord,1200)}))};
      setTimeout(()=>aiToetsOpen(id),50);return'vg'}},
  planning_maken:{tekst:a=>{const L=(a.items||[]).filter(x=>x&&isD(x.datum)&&str(x.titel,4));return`${esc(str(a.titel,80)||'Planning')} in je agenda: <b>${L.length} ${L.length===1?'moment':'momenten'}</b><div class="cact-v">${L.slice(0,6).map(x=>`${esc(fmtDay(x.datum))} ${esc(/^\d\d:\d\d$/.test(x.tijd||'')?x.tijd:S.profile.tijd)} · ${esc(str(x.titel,80))}`).join('<br>')}${L.length>6?'<br>…':''}</div>`},
    ok:a=>Array.isArray(a.items)&&a.items.some(x=>x&&isD(x.datum)&&str(x.titel,4)),
    doe:a=>{a.items.filter(x=>x&&isD(x.datum)&&str(x.titel,4)).slice(0,21).forEach((x,i)=>S.agenda.push({id:'e'+now()+'_'+i,date:x.datum,time:/^\d\d:\d\d$/.test(x.tijd||'')?x.tijd:S.profile.tijd,kind:SOORTEN.includes(x.soort)?x.soort:'Les',title:str(x.titel,120),done:false}));return'ag'}},
  kaarten_toevoegen:{tekst:a=>{const L=(a.kaarten||[]).filter(k=>k&&str(k.vraag,5)&&str(k.antwoord,2));return`${L.length} oefenkaarten in <i>${esc(vakNaam(actVak(a)))}</i><div class="cact-v">${L.slice(0,4).map(k=>esc(str(k.vraag,120))).join('<br>')}${L.length>4?'<br>…':''}</div>`},
    ok:a=>Array.isArray(a.kaarten)&&a.kaarten.some(k=>k&&str(k.vraag,5)&&str(k.antwoord,2)),
    doe:a=>{const vak=actVak(a);a.kaarten.filter(k=>k&&str(k.vraag,5)&&str(k.antwoord,2)).slice(0,20).forEach((k,i)=>S.cards.push({id:'c'+now()+'_'+i,topic:str(k.onderwerp,80)||str(k.vraag,60),q:str(k.vraag,300),a:str(k.antwoord,1000),ex:str(k.voorbeeld,300),box:1,due:0,seen:0,vak}));return'oef'}},
  opdracht_starten:{tekst:a=>`Opdracht starten: <b>${esc(str(a.onderwerp,80))}</b> op niveau <b>${BLn(BLk(a.niveau))}</b>${a.vak?' · '+esc(vakNaam(actVak(a))):''}`,
    ok:a=>!!vindKaart(a.onderwerp,a.vak?actVak(a):null),
    weiger:'Dit onderwerp staat niet in de leerlijn.',
    doe:a=>{const c=vindKaart(a.onderwerp,a.vak?actVak(a):null);const v=vakOfCard(c);if(v!==S.vak)setVak(v);setTimeout(()=>{go('ll');startStep(c,BLk(a.niveau))},60);return'll'}},
  oefenen_starten:{tekst:a=>`Oefenen in <b>${esc(vakNaam(actVak(a)))}</b>: ${({herhalen:'te herhalen kaarten',mix:'alles door elkaar',zwak:'zwakste eerst'})[a.modus]||'te herhalen kaarten'}`,ok:()=>true,
    doe:a=>{const v=actVak(a);if(v!==S.vak)setVak(v);setTimeout(()=>{go('oef');const m=$(`[data-m=${({herhalen:'due',mix:'mix',zwak:'weak'})[a.modus]||'due'}]`);if(m)m.click()},60);return'oef'}},
  looptijd_aanpassen:{tekst:a=>`Looptijd van de opleiding: ${isD(a.start)?'start <b>'+esc(fmtD(a.start))+'</b>':''}${a.weken&&typeof a.weken==='object'?' · '+Object.entries(a.weken).map(([k,n])=>esc(vakNaam((vindVak(k)||{}).id)||k)+' '+(+n)+' weken').join(', '):''}`,
    ok:a=>(isD(a.start)||(a.weken&&typeof a.weken==='object'&&Object.entries(a.weken).some(([k,n])=>vindVak(k)&&+n>=2&&+n<=52))),
    weiger:'De looptijd is vastgesteld door de opleiding.',
    doe:a=>{if(isD(a.start))S.opl.start=a.start;if(a.weken&&typeof a.weken==='object')Object.entries(a.weken).forEach(([k,n])=>{const v=vindVak(k);if(v&&+n>=2&&+n<=52)S.opl.weken[v.id]=Math.round(+n)});return'vg'}}});
/* ================= Nikita als opleidingscoach =================
   Eén samenhangend geheel: einddoel → toetsplan → Bloom per vak → opdrachten, oefenen, planning,
   portfolio en reflectie. De AI ziet alles (chatContext) en kan op elk onderdeel een wijziging
   klaarzetten; de lerende bevestigt altijd zelf. */
if(!S.opl.einddoel)S.opl.einddoel='';
if(!S.opl.doelniveau)S.opl.doelniveau=3;
if(!S.aiToetsen)S.aiToetsen={};
const BLk=v=>{if(typeof v==='number'||/^\d$/.test(String(v))){const i=Math.max(1,Math.min(6,+v))-1;return BL[i].k}const k=String(v||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');const b=BL.find(x=>x.k===k||x.n.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'')===k);return b?b.k:'begrijpen'};
const einddoelTekst=()=>S.opl.einddoel||`Aan het eind van de Opleiding Verbindingsdienst beheers je ${S.vakken.map(v=>v.naam).join(' en ')} tot minimaal niveau ${S.opl.doelniveau} (${BL[S.opl.doelniveau-1].n.toLowerCase()}) van de taxonomie van Bloom en haal je alle summatieve toetsen.`;
const vindKaart=(t,vak)=>{const T=String(t||'').toLowerCase();const C=S.cards.filter(c=>!vak||vakOfCard(c)===vak);return C.find(c=>c.topic.toLowerCase()===T)||C.find(c=>T&&c.topic.toLowerCase().includes(T))};

/* ---- Nikita vragen vanuit elk scherm ---- */
function nikita(vraag){closeModal();chatToggle(true);const inp=$('#cInp');if(!inp)return;inp.value=vraag;if(CH)return;setTimeout(()=>chatSend(),60)}
const NK_IC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3l1.8 4.6L18 9.4l-4.2 1.8L12 16l-1.8-4.8L6 9.4l4.2-1.8z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg>';
const nkBtn=(sleutel,label,arg='')=>`<button class="nk-btn" type="button" data-nkic data-nikita="${sleutel}"${arg?` data-nk-arg="${esc(arg)}"`:''}>${NK_IC}<span>${label}</span></button>`;
const NK_VRAAG={
  coach:()=>`Je bent mijn opleidingscoach. Kijk naar mijn einddoel, het toetsplan, mijn uitslagen en mijn Bloom-stand per vak. Waar sta ik, wat is het belangrijkste om nu te doen, en zet de eerste stappen voor de komende twee weken klaar in mijn planning.`,
  einddoel:()=>`Help me een concreet einddoel voor de Opleiding Verbindingsdienst te formuleren, passend bij mijn vakken, de toetsen en mijn huidige stand. Stel het daarna voor als einddoel.`,
  toetsmaken:id=>{const P=oplPlan(),x=P.toetsen.find(t=>t.id===id)||{};return`Maak een formatieve toets voor ${vakNaam(x.vak)||'mijn actieve vak'} (meetmoment ${id}). Gebruik de onderwerpen van het vak en de toetsmatrijs als die er is, met vragen op verschillende niveaus van Bloom en de nadruk op mijn zwakke onderwerpen. Zet de toets klaar.`},
  herstel:id=>{const P=oplPunten(oplPlan()),x=P.find(t=>t.id===id)||{},u=oplUit(id);return`Mijn uitslag voor ${x.naam||'deze toets'}${x.vak?' ('+vakNaam(x.vak)+')':''} was ${u?(u.score||'')+(u.behaald===false?', niet behaald':u.behaald?', behaald':''):'nog niet ingevoerd'}${u&&u.opm?'. Opmerking: '+u.opm:''}. Maak een herstelplan tot de volgende toets: welke onderwerpen en niveaus, en zet de oefenmomenten in mijn planning.`},
  voorbereiden:id=>{const P=oplPunten(oplPlan()),x=P.find(t=>t.id===id)||{};return`Bereid me voor op ${x.naam||'de toets'}${x.vak?' van '+vakNaam(x.vak):''} op ${x.datum||''}. Wat moet ik nog beheersen, en zet een voorbereidingsplan in mijn planning.`},
  bloom:vak=>{const x=bloomVak(vak),doel=S.opl.doelniveau;return`Help me in ${vakNaam(vak)} van ${blNaam(x.tot)} naar niveau ${doel} (${BL[doel-1].n.toLowerCase()}) van Bloom. Kies de onderwerpen waar het meeste te winnen valt en zet passende opdrachten of oefenkaarten klaar.`},
  opdracht:()=>{const c=curStep();return c?`Help me met de opdracht over "${c.topic}". Leg kort uit waar het om draait en geef me een tip om te beginnen, zonder het antwoord voor te zeggen.`:'Welke opdracht kan ik nu het best doen?'},
  week:()=>`Plan mijn komende week rond mijn toetsen, mijn zwakke onderwerpen en mijn sessieduur. Zet het in mijn planning.`,
  portfolio:()=>`Vat mijn portfolio samen per vak: wat heb ik laten zien en op welk niveau van Bloom? Wat ontbreekt er nog richting mijn einddoel? Zet de samenvatting klaar als notitie in mijn portfolio.`,
  reflectie:()=>`Help me reflecteren op wat ik deze week heb gedaan. Stel me de drie reflectievragen één voor één en zet daarna de reflectie klaar om op te slaan.`,
  lesstof:()=>`Maak van de lesstof van ${vakNaam()} opdrachten en oefenkaarten op de hogere niveaus van Bloom (toepassen, analyseren, evalueren, creëren) en zet ze klaar.`,
  uitleg:arg=>`Leg dit uit, kort en met een voorbeeld uit het veld: ${arg}`,
  prognose:()=>`Bespreek mijn vooruitblik: wat is mijn kans op een voldoende per eindtoets, haal ik mijn doelniveau op tijd, wat dreigt weg te zakken en welke signalen zie je? Leg uit waarom en wat het meeste oplevert. Zet de belangrijkste stappen klaar in mijn planning.`};
$$('[data-nkic]').forEach(b=>b.insertAdjacentHTML('afterbegin',NK_IC));
document.addEventListener('click',e=>{const b=e.target.closest('[data-nikita]');if(!b)return;if(typeof gebruikTel==='function')gebruikTel('acties','nikita:'+b.dataset.nikita);const f=NK_VRAAG[b.dataset.nikita];if(f)nikita(f(b.dataset.nkArg))});

/* ---- AI-formatieve toets: maken (via de chat), afnemen, nakijken, uitslag en Bloom bijwerken ---- */
let AIT=null;
function aiToetsOpen(id){const T=S.aiToetsen[id];if(!T)return;if($('#chatWin')&&CW().open)chatToggle(false);AIT={id,i:T.uitslag?T.vragen.length:0,busy:false};aiToetsRender()}
function aiToetsRender(){const T=AIT&&S.aiToetsen[AIT.id];if(!T)return;
  if(T.uitslag){const u=T.uitslag;modal(`${T.titel}`,`<div class="ait-res"><div class="ait-score ${u.pct>=55?'ok':'niet'}"><b>${u.pct}%</b><span>${u.pct>=55?'Voldoende':'Nog niet voldoende'} · ${u.goed} goed, ${u.deels} deels, ${u.fout} fout</span></div>
    <div class="ait-lijst">${T.vragen.map((v,i)=>{const r=u.per[i]||{};return`<div class="ait-v ${r.s||''}"><div class="ait-vk"><span class="pill ${r.s==='goed'?'ok':r.s==='deels'?'warn':'bad'}">${r.s||'–'}</span> <b>${esc(v.onderwerp)}</b> <span class="muted">· ${BLn(v.niveau)}</span></div><p>${esc(v.vraag)}</p><p class="muted">Jouw antwoord: ${esc(T.antwoorden[i]||'–')}</p>${r.fb?`<p>${esc(r.fb)}</p>`:''}${r.s!=='goed'?`<p class="muted">Modelantwoord: ${esc(v.antwoord)}</p>`:''}</div>`}).join('')}</div>
    <div class="row">${nkBtn('herstel','Herstelplan met Nikita',T.toets||'')}<button class="btn ghost sm" id="aitTl">Bekijk in de tijdlijn</button></div></div>`);
    const b=$('#aitTl');if(b)b.onclick=()=>{closeModal();OPL_SEL=T.toets||OPL_SEL;go('vg');renderOpl()};return}
  if(AIT.busy){modal(T.titel,`<p class="opl-sub">${esc(BN())} kijkt je antwoorden na…</p><div class="bar"><i style="width:${Math.round(AIT.klaar/T.vragen.length*100)}%"></i></div>`);return}
  const i=AIT.i,v=T.vragen[i];
  modal(`${T.titel} · vraag ${i+1} van ${T.vragen.length}`,`<div class="ait-q"><div class="ait-vk"><b>${esc(v.onderwerp)}</b> <span class="pill pu">${BLn(v.niveau)}</span></div><p class="ait-vraag">${esc(v.vraag)}</p>
    <textarea class="in" id="aitAns" rows="5" aria-label="Jouw antwoord" placeholder="Typ je antwoord in je eigen woorden…">${esc(T.antwoorden[i]||'')}</textarea>
    <div class="row"><button class="btn ghost sm" id="aitPrev" ${i?'':'disabled'}>Vorige</button><div class="sp"></div><span class="muted">${T.antwoorden.filter(Boolean).length} van ${T.vragen.length} beantwoord</span><button class="btn sm" id="aitNext">${i<T.vragen.length-1?'Volgende':'Inleveren'}</button></div></div>`);
  const ta=$('#aitAns');ta.focus();const bewaar=()=>{T.antwoorden[i]=ta.value.trim();save()};
  $('#aitPrev').onclick=()=>{bewaar();AIT.i--;aiToetsRender()};
  $('#aitNext').onclick=()=>{bewaar();if(i<T.vragen.length-1){AIT.i++;return aiToetsRender()}aiToetsNakijken()}}
async function aiToetsNakijken(){const T=S.aiToetsen[AIT.id];AIT.busy=true;AIT.klaar=0;aiToetsRender();
  const per=await Promise.all(T.vragen.map(async(v,i)=>{const a=T.antwoorden[i]||'',card={q:v.vraag,a:v.antwoord,topic:v.onderwerp};let r=null;
    if(a&&agMode()!=='lokaal')r=await agentGrade(card,a).catch(()=>null);
    if(!r){const o=a?overlap(a,v.antwoord):{score:0};r={s:a?suggest(o.score):'fout',o,fb:a?'':'Geen antwoord gegeven.'}}
    AIT.klaar++;if($('#modal.show'))aiToetsRender();return{s:r.s,score:r.s==='goed'?1:r.s==='deels'?.5:0,fb:r.fb||''}}));
  const pct=Math.round(per.reduce((a,x)=>a+x.score,0)/per.length*100),tel=k=>per.filter(x=>x.s===k).length;
  T.uitslag={pct,per,goed:tel('goed'),deels:tel('deels'),fout:tel('fout'),datum:ymd(new Date())};
  // Bloom-stand per onderwerp bijwerken met wat je in de toets liet zien
  T.vragen.forEach((v,i)=>{if(per[i].score>0)bl(v.onderwerp,v.niveau,per[i].score===1?.8:.5);S.beh.push({topic:v.onderwerp,v:per[i].score,t:now(),src:'aitoets',bloom:v.niveau})});if(S.beh.length>400)S.beh.splice(0,S.beh.length-400);
  if(T.toets){S.opl.uitslag=S.opl.uitslag||{};S.opl.uitslag[T.toets]={score:pct+'%',behaald:pct>=55,opm:`Formatieve toets van ${BN()}: ${T.vragen.length} vragen, ${tel('goed')} goed, ${tel('deels')} deels, ${tel('fout')} fout.`,datum:ymd(new Date())};S.opl.gedaan[T.toets]=ymd(new Date())}
  pf('opdracht',`${T.titel} (${pct}%)`,`Formatieve toets ${vakNaam(T.vak)}, gemaakt en nagekeken met ${BN()}.\n\n`+T.vragen.map((v,i)=>`${i+1}. ${v.onderwerp} (${BL.find(b=>b.k===v.niveau).n}): ${per[i].s}`).join('\n'),{topic:vakNaam(T.vak)},'A.I.D');
  AIT.busy=false;save();refreshAll();aiToetsRender()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-ait]');if(b)aiToetsOpen(b.dataset.ait)});

/* ---- Coach-paneel op Voortgang ---- */
async function coachMaak(){if(S.coach&&S.coach.busy)return;S.coach={busy:true,tekst:'',t:now(),acties:[]};renderCoach();
  const vraag=`Maak mijn coachplan. Schrijf kort (max. 120 woorden) en concreet in drie delen met kopjes: **Waar je staat** (t.o.v. mijn einddoel en de toetsen), **Wat nu het belangrijkst is**, **Je volgende drie stappen** (genummerd, met datum). Gebruik de voorspellingen (kans op voldoende, verwacht doelniveau, wat dreigt weg te zakken) en noem de belangrijkste. Zet de stappen ook klaar als acties in mijn planning of als opdrachten.`;
  try{const c=agCfg();const r=await fetch(c.url.replace(/\/$/,'')+'/v1/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:c.code,leerling:S.agentId,naam:BN(),context:chatContext(),berichten:[{role:'user',content:vraag}]})});
    if(!r.ok)throw new Error('serverfout '+r.status);const t=await r.text();S.coach={busy:false,tekst:t,t:now(),acties:chatActies(t)||[]}}
  catch(e){S.coach={busy:false,fout:'Het coachplan kon niet worden gemaakt: '+(e.message||'geen verbinding')+'.',t:now(),acties:[]}}save();renderCoach()}
function renderCoach(){const el=$('#coachVG');if(!el)return;const C=S.coach;
  const acties=(C&&C.acties||[]).map((a,ai)=>{const A=CHAT_ACTIES[a.actie];if(!A)return'';const ok=A.ok(a);return`<div class="cact ${a.status||''}"><div class="cact-t">${A.tekst(a)}</div><div class="cact-b">${a.status==='gedaan'?'<span class="pill ok">Uitgevoerd</span>':a.status==='nee'?'<span class="muted">Niet uitgevoerd</span>':ok?`<button class="btn sm" data-kdo="${ai}">Uitvoeren</button><button class="act" data-kno="${ai}">Niet doen</button>`:''}</div></div>`}).join('');
  el.innerHTML=`<div class="coach-k"><div class="coach-av">${NK_IC}</div><div><h4 class="coach-h">${esc(BN())} · je opleidingscoach</h4><p class="opl-sub">${C&&C.t&&!C.busy?'Bijgewerkt '+fmtDT(C.t):'Samen naar je einddoel'}</p></div>
      <div class="row" style="gap:6px;margin-left:auto">${C&&C.tekst?`<button class="act" id="coachNieuw">Vernieuwen</button>`:''}${nkBtn('coach','Bespreek in de chat')}</div></div>
    <div class="coach-doel"><span>Einddoel</span><p>${esc(einddoelTekst())}</p><button class="act" id="coachDoel">${S.opl.einddoel?'Aanpassen':'Samen vastleggen'}</button></div>
    ${C&&C.busy?`<p class="opl-sub coach-bezig">${esc(BN())} maakt je coachplan…</p>`:C&&C.fout?`<p class="opl-sub">${esc(C.fout)}</p>`:C&&C.tekst?`<div class="coach-t">${mdChat(zonderActies(C.tekst))}</div>${acties?`<div class="coach-a">${acties}</div>`:''}`:`<div class="coach-leeg"><p class="opl-sub">${esc(BN())} kijkt naar je einddoel, toetsen, uitslagen en Bloom-stand per vak, en maakt een plan met je volgende stappen.</p><button class="btn sm" id="coachMaak">Maak mijn coachplan</button></div>`}`;
}
$('#coachVG')&&$('#coachVG').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.id==='coachMaak'||b.id==='coachNieuw')return coachMaak();
  if(b.id==='coachDoel')return einddoelBewerk();
  const C=S.coach;if(b.dataset.kdo!==undefined){const a=C.acties[+b.dataset.kdo],A=CHAT_ACTIES[a.actie];if(a.status||!A.ok(a))return;try{A.doe(a);a.status='gedaan'}catch(er){a.status='nee';agToast('Dit lukte niet: '+(er.message||''))}save();refreshAll();renderCoach()}
  if(b.dataset.kno!==undefined){C.acties[+b.dataset.kno].status='nee';save();renderCoach()}});
function einddoelBewerk(){modal('Einddoel van de opleiding',`<p class="opl-sub">Het einddoel is waar ${esc(BN())} samen met jou naartoe werkt. Alle plannen, toetsen en opdrachten worden hierop afgestemd.</p>
  <textarea class="in" id="edTxt" rows="4" aria-label="Einddoel">${esc(einddoelTekst())}</textarea>
  <label class="opl-sub">Beheersen tot niveau van Bloom<br><select class="in" id="edNiv">${BL.map((b,i)=>`<option value="${i+1}" ${S.opl.doelniveau===i+1?'selected':''}>${i+1} · ${b.n}</option>`).join('')}</select></label>
  <div class="row"><button class="btn sm" id="edOk">Opslaan</button>${nkBtn('einddoel','Samen met Nikita formuleren')}</div>`);
  $('#edOk').onclick=()=>{const t=$('#edTxt').value.trim().slice(0,600);S.opl.einddoel=t;S.opl.doelniveau=+$('#edNiv').value||3;save();closeModal();refreshAll()}}
/* ================= Voorspellen =================
   Rekenmodellen in de app (controleerbaar, ook zonder internet); Nikita krijgt de uitkomsten mee
   om uit te leggen en er een plan van te maken.
   - Vergeetcurve: FSRS-stabiliteit per kaart → kans dat je het op een datum nog weet.
   - Tempo: leertijd per week (recent zwaarder) en minuten per Bloom-stap (geleerd uit jouw gegevens).
   - Aankomst op het doelniveau per vak, met onzekerheidswaaier.
   - Kans op een voldoende per summatieve toets (dekking, onthouden, formatieve uitslag), met marge.
   - Controle achteraf: na een echte uitslag wordt gekeken of de voorspelling klopte; het model stelt zich bij. */
if(!S.vs)S.vs={log:{},bias:0,checks:[]};
let VS_WHATIF=null;
const vsSom=(a,b)=>{let s=0;for(let i=a;i<b;i++)s+=mins(addDays(new Date(),-i));return s};
function vsTempo(){const r14=vsSom(0,14),p14=vsSom(14,28),totaal=Object.values(S.log||{}).reduce((a,x)=>a+(+x||0),0);
  const ewma=.65*(r14/2)+.35*(p14/2);const gepland=+S.profile.week||150;const echt=ewma>=15;
  const stappen=Object.keys(S.bloom||{}).reduce((a,t)=>a+topicNiveau(t)+1,0);
  const mps=stappen>=3&&totaal>=30?Math.max(8,Math.min(90,totaal/stappen)):30;
  return{perWeek:VS_WHATIF!=null?VS_WHATIF:echt?ewma:gepland,echt:Math.round(ewma),gepland,bron:VS_WHATIF!=null?'wat-als':echt?'gemeten':'gepland',mps,mpsZeker:stappen>=10,r14,p14,totaal}}
function vsRet(c,datum){if(!c.st||!c.last)return null;const t=Math.max(0,(parse(datum)-c.last)/DAY);return fR(t,c.st)}
const vsKaarten=id=>S.cards.filter(c=>vakOfCard(c)===id&&c.st&&c.last);
const vsSum=id=>oplPlan().toetsen.find(t=>t.vak===id&&t.soort==='summatief');
const vsForm=id=>{const P=oplPlan();for(const t of P.toetsen.filter(t=>t.vak===id&&t.soort==='formatief')){const u=oplUit(t.id);if(u){const s=String(u.score||'').replace(',','.'),n=parseFloat(s);if(/%/.test(s)&&n>=0)return Math.min(1,n/100);if(n>=0&&n<=10)return n/10;if(typeof u.behaald==='boolean')return u.behaald?.7:.4}}
  const ai=Object.values(S.aiToetsen||{}).filter(t=>t.vak===id&&t.uitslag).sort((a,b)=>b.t-a.t)[0];return ai?ai.uitslag.pct/100:null};
/* per vak: stand, aankomst op doelniveau, leertijd, kans op de summatieve toets */
function vsVak(id){const T=vakPad(id),doel=S.opl.doelniveau,n=Math.max(1,T.length),nv=T.map(topicNiveau),tp=vsTempo(),P=oplPlan();
  const nodig=n*doel,gehaald=nv.reduce((a,x)=>a+Math.min(doel,x+1),0),rest=nodig-gehaald,nu=new Date();nu.setHours(0,0,0,0);
  const blok=P.blokken.find(b=>b.vak===id),start=blok&&parse(blok.start)>nu?parse(blok.start):nu;
  const stapPerWeek=tp.perWeek/tp.mps,rel=(tp.mpsZeker?.2:.4)+(tp.bron==='gepland'?.15:0);
  const eta=f=>rest<=0?nu:stapPerWeek*f<=0?null:addDays(start,Math.ceil(rest/(stapPerWeek*f)*7));
  const dekking=(d,f=1)=>{const w=Math.max(0,(parse(d)-start)/DAY/7);return Math.min(1,(gehaald+stapPerWeek*f*w)/nodig)};
  const sum=vsSum(id),D=sum?sum.datum:P.eind;
  const kaarten=vsKaarten(id),rD=kaarten.length?kaarten.reduce((a,c)=>a+vsRet(c,D),0)/kaarten.length:null,rN=kaarten.length?kaarten.reduce((a,c)=>a+vsRet(c,ymd(nu)),0)/kaarten.length:null;
  const act=Math.min(1,tp.perWeek/Math.max(30,tp.gepland));const C=dekking(D);
  const R=rD==null?C*.8:rD+(rN-rD)*act*.8,F=vsForm(id);
  const ev=S.beh.filter(e=>T.includes(e.topic)).length,genoeg=ev>=3||F!=null||kaarten.length>=3;
  const base=F!=null?.45*C+.25*R+.3*F:.6*C+.4*R;
  const kans=genoeg?Math.max(.02,Math.min(.98,1/(1+Math.exp(-9*(base-.55)))+(S.vs.bias||0))):null;
  const marge=Math.max(.06,.3-(ev+(F!=null?5:0))*.01);
  const wkTot=Math.max(0,(parse(D)-start)/DAY/7),beschikbaar=Math.round(tp.perWeek*wkTot),nodigMin=Math.round(rest*tp.mps);
  return{id,naam:vakNaam(id),doel,nodig,gehaald,rest,dekNu:gehaald/nodig,start,eta:eta(1),etaVroeg:eta(1+rel),etaLaat:eta(Math.max(.2,1-rel)),dekking,rel,
    sum,D,C,R,F,rN,kans,marge,genoeg,factoren:[['Dekking op de toetsdag',C],['Onthouden op de toetsdag',R],...(F!=null?[['Formatieve uitslag',F]]:[])],beschikbaar,nodigMin,tekort:nodigMin-beschikbaar,tp,blok}}
/* onderwerpen die vóór de toets dreigen weg te zakken */
function vsWegzakkers(max=6){const out=[];S.vakken.forEach(v=>{const sum=vsSum(v.id),D=sum&&sum.datum>=ymd(new Date())?sum.datum:ymd(addDays(new Date(),14));const per={};
  vsKaarten(v.id).forEach(c=>{(per[c.topic]=per[c.topic]||[]).push(c)});
  Object.entries(per).forEach(([t,cs])=>{const rD=cs.reduce((a,c)=>a+vsRet(c,D),0)/cs.length,rN=cs.reduce((a,c)=>a+vsRet(c,ymd(new Date())),0)/cs.length;if(rD<.7)out.push({topic:t,vak:v.id,rD,rN,D,toets:!!sum})})});
  return out.sort((a,b)=>a.rD-b.rD).slice(0,max)}
/* signalen */
function vsSignalen(){const s=[],tp=vsTempo(),dagen=Object.keys(S.log||{}).filter(k=>S.log[k]>0).sort(),laatst=dagen.at(-1);
  if(laatst){const d=Math.round((parse(ymd(new Date()))-parse(laatst))/DAY);if(d>=4)s.push(['bad',`Je hebt ${d} dagen niet geleerd. Na een week zonder herhalen zakt veel weg.`])}
  if(tp.p14>=30&&tp.r14<tp.p14*.5)s.push(['warn',`Je leertijd daalt: ${tp.r14} minuten in de laatste twee weken, tegen ${tp.p14} in de twee weken daarvoor.`]);
  const c3=S.stats.cal[3];if(c3&&c3[1]>=5&&c3[0]/c3[1]<.6)s.push(['warn',`Als je "heel zeker" bent, klopt je antwoord maar ${Math.round(c3[0]/c3[1]*100)}% van de keren. Je overschat jezelf; herhaal ook wat makkelijk voelt.`]);
  S.vakken.forEach(v=>{const x=vsVak(v.id);if(!x.sum||x.rest<=0)return;
    if(!x.eta)s.push(['bad',`${x.naam}: zonder leertijd haal je het doelniveau niet.`]);
    else if(ymd(x.eta)>x.D)s.push(['bad',`${x.naam}: op dit tempo haal je het doelniveau ${Math.round((x.eta-parse(x.D))/DAY)} dagen na de eindtoets.`]);
    if(x.tekort>30&&x.D>=ymd(new Date()))s.push(['warn',`${x.naam}: je hebt tot de eindtoets ongeveer ${uur(x.nodigMin)} nodig en bij dit tempo ${uur(x.beschikbaar)} beschikbaar.`])});
  const w=vsWegzakkers(20).filter(x=>x.toets).length;if(w)s.push(['warn',`${w} ${w===1?'onderwerp dreigt':'onderwerpen dreigen'} vóór de toets weg te zakken.`]);
  return s}
const uur=m=>m<60?`${Math.max(0,Math.round(m))} min`:`${Math.round(m/60*10)/10} uur`.replace('.',',');
const pctS=x=>Math.round(x*100)+'%';
const kansKl=k=>k==null?'':k>=.75?'ok':k>=.5?'mid':'laag';
/* controle achteraf: laatste voorspelling vóór de toets bewaren, na de uitslag vergelijken en bijstellen */
function vsControle(){const P=oplPlan(),nuK=ymd(new Date());let ch=false;
  P.toetsen.filter(t=>t.soort==='summatief').forEach(t=>{const u=oplUit(t.id);
    if(!u&&t.datum>=nuK){const x=vsVak(t.vak);if(x.kans!=null&&(!S.vs.log[t.id]||S.vs.log[t.id].d!==nuK)){S.vs.log[t.id]={d:nuK,kans:Math.round(x.kans*100)/100};ch=true}}
    if(u&&typeof u.behaald==='boolean'&&S.vs.log[t.id]&&!S.vs.checks.some(c=>c.id===t.id)){S.vs.checks.push({id:t.id,kans:S.vs.log[t.id].kans,uit:u.behaald?1:0,d:nuK});ch=true;
      const cs=S.vs.checks;S.vs.bias=Math.max(-.15,Math.min(.15,.6*cs.reduce((a,c)=>a+(c.uit-c.kans),0)/(cs.length+4)))}});
  if(ch)save()}
function vsBetrouwbaar(){const cs=S.vs.checks||[];return{n:cs.length,goed:cs.filter(c=>(c.kans>=.5)===(c.uit===1)).length}}
/* Bloom-dekking per vak in de tijd, teruggerekend uit je activiteiten */
function vsHistorie(id){const T=vakPad(id),doel=S.opl.doelniveau,nodig=Math.max(1,T.length*doel),lv={},pts=[];
  const niv=e=>e.bloom?BL.findIndex(b=>b.k===e.bloom):e.src==='spel'||e.src==='radio'?2:0;
  S.beh.filter(e=>T.includes(e.topic)&&!e.skip&&(e.v||0)>=.6).sort((a,b)=>a.t-b.t).forEach(e=>{const i=niv(e);if(i>(lv[e.topic]??-1)){lv[e.topic]=i;pts.push([e.t,Object.values(lv).reduce((a,x)=>a+Math.min(doel,x+1),0)/nodig])}});
  return pts}
/* ---------- Vooruitblik-kaart ---------- */
function vsGrafiek(x,W){const H=176,L=40,R=12,T=14,B=26,P=oplPlan(),nu=new Date();nu.setHours(0,0,0,0);
  const x0=parse(P.start),eindKand=[parse(P.eind),x.etaLaat||x.eta||parse(P.eind),parse(x.D)].filter(Boolean),x1=addDays(new Date(Math.max(...eindKand.map(d=>+d))),7);
  const xs=d=>L+(W-L-R)*Math.min(1,Math.max(0,(d-x0)/(x1-x0))),ys=v=>T+(H-T-B)*(1-Math.min(1,Math.max(0,v)));
  let s=`<svg viewBox="0 0 ${W} ${H}" class="vs-svg" role="img" aria-label="${esc(x.naam)}: nu ${pctS(x.dekNu)} van het doelniveau${x.eta?', verwacht op '+fmtD(ymd(x.eta)):''}">`;
  [0,.5,1].forEach(v=>{s+=`<line x1="${L}" x2="${W-R}" y1="${ys(v)}" y2="${ys(v)}" class="vs-grid"/><text x="${L-6}" y="${ys(v)+4}" text-anchor="end" class="vs-as">${v*100}%</text>`});
  for(let d=new Date(x0.getFullYear(),x0.getMonth()+1,1);d<x1;d=new Date(d.getFullYear(),d.getMonth()+1,1))s+=`<text x="${xs(d)}" y="${H-8}" text-anchor="middle" class="vs-as">${MAAND[d.getMonth()]}</text>`;
  s+=`<text x="${L+4}" y="${ys(1)-4}" text-anchor="start" class="vs-doel">doelniveau ${x.doel} · ${BL[x.doel-1].n.toLowerCase()}</text>`;
  if(x.sum){const xd=xs(parse(x.D));s+=`<line x1="${xd}" x2="${xd}" y1="${T}" y2="${H-B}" class="vs-toets"/><text x="${xd-4}" y="${T+10}" text-anchor="end" class="vs-tl">eindtoets</text>`}
  // waaier en verwachte lijn
  if(x.rest>0&&x.eta){const pv=(d,f)=>{const w=Math.max(0,(d-x.start)/DAY/7);return Math.min(1,(x.gehaald+x.tp.perWeek/x.tp.mps*f*w)/x.nodig)};
    const stp=[];for(let d=new Date(x.start);d<=x1;d=addDays(d,3))stp.push(d);stp.push(x1);
    s+=`<polygon class="vs-waaier" points="${stp.map(d=>`${xs(d)},${ys(pv(d,1+x.rel))}`).join(' ')} ${stp.slice().reverse().map(d=>`${xs(d)},${ys(pv(d,Math.max(.2,1-x.rel)))}`).join(' ')}"/>`;
    s+=`<polyline class="vs-prog" points="${xs(nu)},${ys(x.dekNu)} ${xs(x.start)},${ys(x.dekNu)} ${stp.map(d=>`${xs(d)},${ys(pv(d,1))}`).join(' ')}"/>`;
    s+=`<circle cx="${xs(x.eta)}" cy="${ys(1)}" r="5" class="vs-eta ${x.sum&&ymd(x.eta)>x.D?'laat':''}"><title>Verwacht: ${fmtD(ymd(x.eta))}</title></circle>`}
  // werkelijke lijn
  const h=vsHistorie(x.id),pts=[[+x0,0],...h.filter(p=>p[0]>=+x0),[+nu,x.dekNu]];
  s+=`<polyline class="vs-echt" points="${pts.map(p=>`${xs(new Date(p[0]))},${ys(p[1])}`).join(' ')}"/>`;
  s+=`<line x1="${xs(nu)}" x2="${xs(nu)}" y1="${T}" y2="${H-B}" class="vs-nu"/><circle cx="${xs(nu)}" cy="${ys(x.dekNu)}" r="4" class="vs-nupt"/>`;
  return s+'</svg>'}
function renderVooruitblik(){const el=$('#vsVG');if(!el)return;vsControle();
  const tp=vsTempo(),V=S.vakken.map(v=>vsVak(v.id)),W=Math.max(300,Math.round(((el.clientWidth||1100)-60)/(innerWidth>900&&V.length>1?2:1))-30);
  const wz=vsWegzakkers(),sg=vsSignalen(),bt=vsBetrouwbaar();
  const vakHtml=x=>{const late=x.sum&&x.eta&&ymd(x.eta)>x.D,dagen=x.eta&&x.sum?Math.round((x.eta-parse(x.D))/DAY):0;
    const zin=x.rest<=0?`<b>Doelniveau bereikt.</b> Blijf herhalen zodat het blijft hangen.`:!x.eta?`<b>Geen leertijd</b>: zonder leren kom je niet verder.`:
      `Op dit tempo haal je doelniveau ${x.doel} rond <b>${fmtD(ymd(x.eta))}</b>${x.sum?late?`, <span class="vs-laat">${dagen} dagen na de eindtoets</span>`:`, <span class="vs-optijd">${-dagen} dagen vóór de eindtoets</span>`:''}. <span class="muted">Marge: ${x.etaVroeg?fmtD(ymd(x.etaVroeg)):'?'} – ${x.etaLaat?fmtD(ymd(x.etaLaat)):'?'}.</span>`;
    return`<div class="vs-vak"><div class="vs-vk"><div><h5>${esc(x.naam)}</h5><span class="muted">nu ${pctS(x.dekNu)} van het doelniveau · ${x.rest} ${x.rest===1?'stap':'stappen'} te gaan</span></div>
      ${x.sum?`<div class="vs-kans ${kansKl(x.kans)}" title="Kans op een voldoende voor de eindtoets"><b>${x.kans==null?'–':pctS(x.kans)}</b><span>${x.kans==null?'te weinig gegevens':'kans op voldoende · ±'+pctS(x.marge)}</span></div>`:''}</div>
      ${vsGrafiek(x,W)}<p class="vs-zin">${zin}</p>
      ${x.sum&&x.rest>0&&x.D>=ymd(new Date())?`<p class="vs-tijd">Leertijd tot de eindtoets: <b>${uur(x.nodigMin)}</b> nodig, <b>${uur(x.beschikbaar)}</b> beschikbaar${x.tekort>0?` · <span class="vs-laat">tekort ${uur(x.tekort)}</span>`:' · <span class="vs-optijd">genoeg</span>'}</p>`:''}</div>`};
  el.innerHTML=`<div class="vs-kop"><h4><span>Vooruitblik${IB('Voorspellingen op basis van jouw gegevens: je leertijd (de laatste twee weken tellen zwaarder), hoeveel minuten je gemiddeld per stap op de taxonomie van Bloom nodig hebt, en de vergeetcurve van je oefenkaarten (FSRS). De waaier laat de onzekerheid zien: hoe meer je leert, hoe smaller hij wordt. Na elke echte uitslag controleert de app of de voorspelling klopte en stelt zich bij.')}</span></h4>${nkBtn('prognose','Bespreek met Nikita')}</div>
    <div class="vs-wat"><label for="vsMin">Wat als je per week</label><input type="range" id="vsMin" min="0" max="600" step="15" value="${Math.round(tp.perWeek)}" aria-valuetext="${Math.round(tp.perWeek)} minuten per week"><b id="vsMinV">${Math.round(tp.perWeek)} min</b><span>leert?</span><span class="muted">${tp.bron==='wat-als'?`Nu: ${tp.echt>=15?tp.echt+' min per week gemeten':tp.gepland+' min per week gepland'}.`:tp.bron==='gemeten'?'Gemeten in de laatste weken. Schuif om te zien wat meer of minder leren oplevert.':'Je geplande leertijd (nog te weinig gemeten). Schuif om te zien wat het oplevert.'}</span>${VS_WHATIF!=null?'<button class="act" id="vsReset">Terug naar nu</button>':''}</div>
    <div class="vs-grid2">${V.map(vakHtml).join('')}</div>
    <div class="vs-onder"><div><h5>Dreigt weg te zakken vóór de toets</h5>${wz.length?wz.map(w=>`<div class="vs-wz"><span>${esc(w.topic)} <small class="muted">${esc(vakNaam(w.vak))}</small></span><div class="bb" title="Nu ${pctS(w.rN)}, op ${fmtD(w.D)} ${pctS(w.rD)}"><i style="width:${Math.round(w.rN*100)}%" class="nu"></i><i style="width:${Math.round(w.rD*100)}%"></i></div><b>${pctS(w.rD)}</b><button class="act" data-vs-plan="${esc(w.topic)}|${w.vak}">Inplannen</button></div>`).join(''):'<p class="opl-sub">Niets dat dreigt weg te zakken. Zodra je oefenkaarten herhaalt, voorspelt de app per onderwerp hoeveel je op de toetsdag nog weet.</p>'}</div>
      <div><h5>Signalen</h5>${sg.length?sg.map(([k,t])=>`<p class="vs-sg ${k}">${esc(t)}</p>`).join(''):'<p class="opl-sub">Geen waarschuwingen. Goed bezig.</p>'}
      <p class="opl-sub vs-bt">${bt.n?`Betrouwbaarheid: ${bt.goed} van ${bt.n} voorspellingen klopten${S.vs.bias?` · model bijgesteld met ${S.vs.bias>0?'+':''}${Math.round(S.vs.bias*100)} procentpunt`:''}.`:'Na de eerste echte uitslag laat de app zien of de voorspelling klopte.'}</p></div></div>`;
}
$('#vsVG')&&$('#vsVG').addEventListener('input',e=>{if(e.target.id!=='vsMin')return;VS_WHATIF=+e.target.value;$('#vsMinV').textContent=VS_WHATIF+' min';clearTimeout(renderVooruitblik.t);renderVooruitblik.t=setTimeout(()=>{const f=document.activeElement===e.target;renderVooruitblik();renderOpl();if(f)$('#vsMin').focus()},120)});
$('#vsVG')&&$('#vsVG').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.id==='vsReset'){VS_WHATIF=null;renderVooruitblik();renderOpl();return}
  if(b.dataset.vsPlan){const[t,v]=b.dataset.vsPlan.split('|'),d=ymd(addDays(new Date(),1));S.agenda.push({id:'e'+now(),date:d,time:S.profile.tijd,kind:'Herhalen',title:`Herhalen: ${t} (${vakNaam(v)})`,done:false});save();refreshAll();agToast(`Ingepland: ${t}, morgen om ${S.profile.tijd}.`)}});
/* samenvatting voor Nikita */
function vsVoorNikita(){const V=S.vakken.map(v=>vsVak(v.id));return{uitleg:'Berekend door de app (niet zelf verzinnen of wijzigen): kans op voldoende voor de eindtoets per vak, verwachte datum doelniveau, leertijd nodig en beschikbaar.',
  leertijd_per_week:Math.round(V[0]?V[0].tp.perWeek:0)+' min ('+(V[0]?V[0].tp.bron:'')+')',minuten_per_bloomstap:Math.round(V[0]?V[0].tp.mps:30),
  per_vak:V.map(x=>({vak:x.naam,nu:pctS(x.dekNu)+' van doelniveau',kans_eindtoets:x.kans==null?'te weinig gegevens':pctS(x.kans)+' ±'+pctS(x.marge),eindtoets:x.sum?x.D:null,verwacht_doelniveau:x.rest<=0?'bereikt':x.eta?ymd(x.eta):'niet zonder leertijd',nodig_tot_toets:uur(x.nodigMin),beschikbaar_tot_toets:uur(x.beschikbaar),factoren:Object.fromEntries(x.factoren.map(([k,v])=>[k,pctS(v)]))})),
  dreigt_weg_te_zakken:vsWegzakkers().map(w=>`${w.topic} (${vakNaam(w.vak)}): nu ${pctS(w.rN)}, op ${w.D} ${pctS(w.rD)}`),signalen:vsSignalen().map(s=>s[1]),betrouwbaarheid:vsBetrouwbaar(),wat_als_een_uur_per_week_extra:V.map(x=>{const y=vsWatAls(x.id,Math.round(x.tp.perWeek)+60);return{vak:x.naam,kans_eindtoets:y.kans==null?null:pctS(y.kans),verwacht_doelniveau:y.rest<=0?'bereikt':y.eta?ymd(y.eta):null}})}}
function vsWatAls(id,min){const o=VS_WHATIF;VS_WHATIF=min;const x=vsVak(id);VS_WHATIF=o;return x}
/* ================= Zakmodus (telefoon) =================
   Op een telefoon (klein scherm + aanraken) is de app een hulpmiddel: overzicht bekijken, vastleggen,
   opnemen en met Nikita praten. Echt werken gebeurt op laptop, pc of tablet. "Volledige app" blijft bereikbaar. */
const ZK={get:()=>{try{return JSON.parse(localStorage.getItem('aid-zak')||'{}')}catch(e){return{}}},set:o=>{try{localStorage.setItem('aid-zak',JSON.stringify(o))}catch(e){}}};
(function(){const m=location.hash.match(/koppel=([a-f0-9]{32,64})(?:&n=([^&]*))?/);if(m){const z=ZK.get();z.sleutel=m[1];z.naam=decodeURIComponent(m[2]||'');z.sinds=Date.now();ZK.set(z);history.replaceState(null,'',location.pathname+location.search);window.ZAK_NIEUW=1}})();
const ISTEL=()=>matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<=520&&Math.min(innerWidth,innerHeight)<=520;
window.ISZAK=(ISTEL()||/[?&]zak=1/.test(location.search))&&!/[?&]volledig=1/.test(location.search)&&(()=>{try{return localStorage.getItem('aid-volledig')!=='1'}catch(e){return true}})();
let ZT='overzicht',ZSAM=null,ZREC=null,ZBEZIG=false;
const zSleutel=()=>ZK.get().sleutel||'';
const zIc={ov:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 3v18h18"/><path d="m7 14 4-4 4 4 5-6"/></svg>',
  vast:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 7h3l2-3h6l2 3h3v13H4z"/><circle cx="12" cy="13" r="4"/></svg>',
  op:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
  nk:NK_IC};
function zakStart(){if(!window.ISZAK)return;document.body.classList.add('zakmodus');let z=$('#zak');if(!z){z=document.createElement('div');z.id='zak';document.body.append(z)}
  z.innerHTML=`<header class="zk-kop"><img src="assets/icoon-192.png" alt="" width="34" height="34"><div><b>A.I.D, Agent</b><small id="zkStat"></small></div><button class="icobtn" id="zkMenu" aria-label="Menu" aria-expanded="false"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg></button>
    <div class="zk-dd" id="zkDd" hidden><button data-zk="thema">Licht of donker</button><button data-zk="volledig">Volledige app openen</button>${zSleutel()?'<button data-zk="ontkoppel">Ontkoppelen</button>':''}</div></header>
    <main class="zk-main" id="zkMain"></main>
    <nav class="zk-nav" aria-label="Zakmodus">${[['overzicht','Overzicht',zIc.ov],['vastleggen','Vastleggen',zIc.vast],['opnemen','Opnemen',zIc.op],['nikita',BN(),zIc.nk],['groep','Groep','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 20h5v-1a4 4 0 0 0-5-3.9"/><path d="M9 20H2v-1a5 5 0 0 1 10 0v1z"/><circle cx="7" cy="8" r="3.5"/><circle cx="17" cy="9" r="2.8"/></svg>']].map(([k,l,i])=>`<button data-zt="${k}" class="${ZT===k?'on':''}" aria-current="${ZT===k?'page':'false'}">${i}<span>${esc(l)}</span>${k==='groep'?'<b class="gc-badge" hidden>0</b>':''}</button>`).join('')}</nav>`;
  zStat();zRender();zWachtrij();if(window.ZAK_NIEUW){window.ZAK_NIEUW=0;agToast('Je telefoon is gekoppeld met je laptop.')}}
function zStat(){const s=$('#zkStat');if(s)s.innerHTML=zSleutel()?`<i class="dot ok"></i>gekoppeld${ZK.get().naam?' · '+esc(ZK.get().naam):''}`:'<i class="dot"></i>niet gekoppeld'}
function zRender(){const m=$('#zkMain');if(!m)return;$$('.zk-nav button').forEach(b=>{b.classList.toggle('on',b.dataset.zt===ZT);b.setAttribute('aria-current',b.dataset.zt===ZT?'page':'false')});
  if(!zSleutel()&&ZT!=='nikita'&&ZT!=='groep'){m.innerHTML=`<section class="zk-kaart zk-koppel"><h2>Koppel met je laptop</h2><ol><li>Open A.I.D, Agent op je laptop, pc of tablet.</li><li>Ga naar <b>Instellingen › Telefoon koppelen</b>.</li><li>Scan de QR-code met de camera van deze telefoon.</li></ol><p class="opl-sub">Daarna zie je hier je overzicht, en komt alles wat je vastlegt of opneemt op je laptop binnen.</p></section>`;return}
  ({overzicht:zOverzicht,vastleggen:zVastleggen,opnemen:zOpnemen,nikita:zNikita,groep:m=>{m.innerHTML='';GC.ongelezen=0;gcRender(true)}})[ZT](m)}
async function zFetch(pad,opt={}){const r=await fetch(KP_URL()+pad,{...opt,headers:{'X-Koppel':zSleutel(),...(opt.headers||{})}});if(!r.ok){let f='';try{f=(await r.json()).fout}catch(e){}throw new Error(f||'serverfout '+r.status)}return r}
/* ---- Overzicht (alleen lezen) ---- */
async function zOverzicht(m,herlaad){if(!ZSAM){try{ZSAM=JSON.parse(localStorage.getItem('aid-zak-sam')||'null')}catch(e){}}
  zOvRender(m);if(ZSAM&&!herlaad&&Date.now()-(ZSAM._opgehaald||0)<60000)return;
  try{const d=await (await zFetch('/v1/koppel/samenvatting')).json();if(d&&d.v){d._opgehaald=Date.now();ZSAM=d;try{localStorage.setItem('aid-zak-sam',JSON.stringify(d))}catch(e){}}}catch(e){if(!ZSAM)m.innerHTML=`<section class="zk-kaart"><p class="opl-sub">Het overzicht kon niet worden opgehaald (${esc(e.message)}). Zonder verbinding zie je hier het laatst opgehaalde overzicht.</p></section>`;return}
  if(ZT==='overzicht')zOvRender($('#zkMain'))}
function zOvRender(m){const d=ZSAM;if(!d||!d.v){m.innerHTML=`<section class="zk-kaart"><p class="opl-sub">Overzicht ophalen…</p></section>`;return}
  const dg=x=>Math.round((parse(x)-parse(ymd(new Date())))/DAY),kk=k=>k==null?'':k>=75?'ok':k>=50?'mid':'laag';
  m.innerHTML=`<section class="zk-kaart zk-held"><div><span class="oh-eb">Opleiding</span><h2>Verbindingsdienst</h2><p class="opl-sub">Week ${d.opleiding.week} van ${d.opleiding.weken} · ${d.opleiding.verstreken}% verstreken</p></div><div class="oh-ring zk-ring" style="--p:${d.opleiding.verstreken}"><div><b>${d.opleiding.week}</b><small>van ${d.opleiding.weken}</small></div></div></section>
    ${d.volgende?`<section class="zk-kaart"><span class="zk-lbl">Volgend meetmoment</span><h3>${esc(d.volgende.naam)}${d.volgende.vak?` · ${esc(d.volgende.vak)}`:''}</h3><p class="opl-sub">${fmtDay(d.volgende.datum)} · ${dg(d.volgende.datum)===0?'vandaag':'over '+dg(d.volgende.datum)+' dagen'}</p>${d.volgende.kans!=null?`<p class="zk-kans ${kk(d.volgende.kans)}"><b>${d.volgende.kans}%</b> kans op een voldoende</p>`:''}</section>`:''}
    <section class="zk-kaart"><span class="zk-lbl">Per vak</span>${d.vakken.map(v=>`<div class="zk-vak"><div><b>${esc(v.naam)}</b><span class="opl-sub">Beheerst tot ${esc(v.beheerst_tot)} · ${v.nu}% van het doelniveau</span><span class="opl-sub">${v.eta==='bereikt'?'Doelniveau bereikt':v.eta?`Doelniveau verwacht ${fmtDay(v.eta).toLowerCase()}${v.laat?' <span class="vs-laat">(na de eindtoets)</span>':''}`:''}</span></div>${v.kans!=null?`<span class="zk-kans ${kk(v.kans)}"><b>${v.kans}%</b></span>`:''}</div>`).join('')}</section>
    ${d.wegzakkers.length?`<section class="zk-kaart"><span class="zk-lbl">Dreigt weg te zakken</span>${d.wegzakkers.map(w=>`<div class="zk-wz"><span>${esc(w.topic)}</span><b>${w.toets}%</b></div>`).join('')}<p class="opl-sub">Herhaal deze onderwerpen op je laptop of vraag ${esc(d.bn)} om een plan.</p></section>`:''}
    <section class="zk-kaart"><span class="zk-lbl">Agenda</span>${d.agenda.length?d.agenda.map(a=>`<div class="zk-ag"><span>${fmtDay(a.datum)} ${esc(a.tijd)}</span><b>${esc(a.titel)}</b></div>`).join(''):'<p class="opl-sub">Niets gepland.</p>'}</section>
    ${d.signalen.length?`<section class="zk-kaart"><span class="zk-lbl">Signalen</span>${d.signalen.map(s=>`<p class="vs-sg ${s.k}">${esc(s.t)}</p>`).join('')}</section>`:''}
    ${d.coach?`<section class="zk-kaart"><span class="zk-lbl">Coachplan van ${esc(d.bn)}</span><div class="coach-t">${mdChat(d.coach)}</div></section>`:''}
    <p class="opl-sub zk-voet">Bijgewerkt ${d.t?fmtDT(d.t):'–'} vanaf je laptop. <button class="act" data-zk="ververs">Vernieuwen</button></p>`}
/* ---- Vastleggen ---- */
let ZFILE=null;
function zVastleggen(m){m.innerHTML=`<section class="zk-kaart"><h2>Vastleggen</h2><p class="opl-sub">Een foto van een schema, whiteboard of aantekening, of een bestand. Het komt binnen op je laptop.</p>
    <div class="zk-knoppen"><label class="zk-groot"><input type="file" accept="image/*" capture="environment" data-zf hidden>${zIc.vast}<span>Foto maken</span></label><label class="zk-groot ghost"><input type="file" accept="image/*,.pdf,.docx,.txt,.md" data-zf hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4"/></svg><span>Foto of bestand kiezen</span></label></div>
    <div id="zkF"></div></section>${zVerstuurdHtml()}`}
function zFormulier(f){ZFILE=f;const isImg=/^image\//.test(f.type);$('#zkF').innerHTML=`<div class="zk-form">${isImg?`<img class="kp-img" alt="Voorbeeld" src="${URL.createObjectURL(f)}">`:`<p><span class="pill ac">${esc(f.name)}</span> <span class="muted">${Math.round(f.size/1024)} kB</span></p>`}
  <label>Titel<input class="in" id="zkT" value="${esc(isImg?'Foto '+fmtDT(Date.now()):f.name.replace(/\.[^.]+$/,''))}" maxlength="120"></label>
  <label>Toelichting (optioneel)<textarea class="in" id="zkN" rows="2" maxlength="2000" placeholder="Wat laat dit zien?"></textarea></label>
  <fieldset class="zk-best"><legend>Waarvoor?</legend><label><input type="radio" name="zkB" value="portfolio" checked> Portfolio (bewijs)</label>${isImg?'':'<label><input type="radio" name="zkB" value="lesstof"> Lesstof</label>'}<label><input type="radio" name="zkB" value="vragen"> Later kiezen op laptop</label></fieldset>
  <button class="btn zk-verstuur" id="zkSend">Naar je laptop sturen</button></div>`;
  $('#zkSend').onclick=async()=>{const best=(document.querySelector('[name=zkB]:checked')||{}).value||'vragen';let blob=f,mime=f.type||'application/octet-stream',naam=$('#zkT').value.trim()||f.name;
    if(isImg){try{blob=await zVerklein(f);mime='image/jpeg'}catch(e){}}
    await zVerstuur({soort:isImg?'foto':'bestand',naam:isImg?naam:(/\.[a-z0-9]{2,4}$/i.test(naam)?naam:naam+(f.name.match(/\.[a-z0-9]{2,4}$/i)||[''])[0]),notitie:$('#zkN').value.trim(),bestemming:best},blob,mime);ZFILE=null;zRender();if(ZDEEL.length)setTimeout(()=>zFormulier(ZDEEL.shift()),300)}}
async function zVerklein(f){const img=await createImageBitmap(f),s=Math.min(1,1800/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);c.getContext('2d').drawImage(img,0,0,c.width,c.height);return await new Promise(r=>c.toBlob(r,'image/jpeg',.82))}
/* wachtrij: wat niet direct verstuurd kan worden blijft op de telefoon en gaat later alsnog */
const zWL=()=>{try{return JSON.parse(localStorage.getItem('aid-zak-wacht')||'[]')}catch(e){return[]}},zWS=l=>{try{localStorage.setItem('aid-zak-wacht',JSON.stringify(l))}catch(e){}};
const zVL=()=>{try{return JSON.parse(localStorage.getItem('aid-zak-verstuurd')||'[]')}catch(e){return[]}};
async function zVerstuur(meta,blob,mime){const id='w'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);try{await IDB.put('zak:'+id,blob)}catch(e){}const L=zWL();L.push({id,meta,mime,t:Date.now()});zWS(L);await zWachtrij(true)}
async function zWachtrij(melden){if(ZBEZIG||!zSleutel())return;ZBEZIG=true;let ok=0,fout='';
  for(const w of zWL()){try{const blob=await IDB.get('zak:'+w.id);if(!blob){zWS(zWL().filter(x=>x.id!==w.id));continue}
      await zFetch('/v1/koppel/inbox',{method:'POST',headers:{'Content-Type':w.mime,'X-Meta':encodeURIComponent(JSON.stringify(w.meta))},body:blob});
      zWS(zWL().filter(x=>x.id!==w.id));try{await IDB.del('zak:'+w.id)}catch(e){}const V=zVL();V.unshift({naam:w.meta.naam,soort:w.meta.soort,t:Date.now()});try{localStorage.setItem('aid-zak-verstuurd',JSON.stringify(V.slice(0,8)))}catch(e){}ok++}
    catch(e){fout=e.message;break}}
  ZBEZIG=false;if(melden)agToast(fout?`Nog niet verstuurd (${fout}). Het gaat vanzelf zodra er verbinding is.`:ok?'Verstuurd naar je laptop.':'');if(ZT==='vastleggen'||ZT==='opnemen'){const v=$('#zkV');if(v)v.outerHTML=zVerstuurdHtml()}}
function zVerstuurdHtml(){const W=zWL(),V=zVL();if(!W.length&&!V.length)return'<div id="zkV"></div>';
  return`<section class="zk-kaart" id="zkV"><span class="zk-lbl">Verstuurd</span>${W.map(w=>`<div class="zk-ag"><span>wacht op verbinding</span><b>${esc(w.meta.naam||'')}</b></div>`).join('')}${V.map(v=>`<div class="zk-ag"><span>${fmtDT(v.t)}</span><b>${esc(v.naam||'')}</b></div>`).join('')}</section>`}
addEventListener('online',()=>zWachtrij(true));
/* ---- Opnemen (spraak naar tekst via de server) ---- */
function zOpnemen(m){const r=ZREC;m.innerHTML=`<section class="zk-kaart zk-op"><h2>Opnemen</h2><p class="opl-sub">Neem een les, uitleg of je eigen samenvatting op. De opname wordt omgezet naar tekst en komt binnen op je laptop.</p>
    <button class="zk-rec ${r&&r.mr?'aan':''}" id="zkRec" aria-pressed="${!!(r&&r.mr)}" aria-label="${r&&r.mr?'Opname stoppen':'Opname starten'}"><span></span></button><p class="zk-tijd" id="zkTijd">${r&&r.mr?'0:00':'Tik om te beginnen'}</p><div id="zkOpRes"></div></section>${zVerstuurdHtml()}`;
  $('#zkRec').onclick=()=>ZREC&&ZREC.mr?zStop():zRec()}
async function zRec(){let st;try{st=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){agToast('Geen toegang tot de microfoon. Sta de microfoon toe in je browser.');return}
  const mt=['audio/webm;codecs=opus','audio/mp4','audio/webm'].find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported(t))||'';const mr=new MediaRecorder(st,mt?{mimeType:mt,audioBitsPerSecond:32000}:{}),delen=[];
  ZREC={mr,st,delen,t0:Date.now(),mime:mr.mimeType||mt||'audio/webm'};mr.ondataavailable=e=>{if(e.data.size)delen.push(e.data)};mr.start(1000);zRender();
  ZREC.iv=setInterval(()=>{const s=Math.round((Date.now()-ZREC.t0)/1000),el=$('#zkTijd');if(el)el.textContent=`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')} · tik om te stoppen`;if(s>=900)zStop()},500)}
async function zStop(){const r=ZREC;if(!r||!r.mr)return;clearInterval(r.iv);await new Promise(res=>{r.mr.onstop=res;r.mr.stop()});r.st.getTracks().forEach(t=>t.stop());const blob=new Blob(r.delen,{type:r.mime.split(';')[0]});ZREC={blob};zRender();
  const res=$('#zkOpRes');res.innerHTML=`<audio controls src="${URL.createObjectURL(blob)}"></audio><p class="opl-sub zk-bezig">Omzetten naar tekst…</p>`;let tekst='';
  try{const d=await (await zFetch('/v1/koppel/spraak',{method:'POST',headers:{'Content-Type':blob.type},body:blob})).json();tekst=d.tekst||''}catch(e){agToast('Omzetten naar tekst lukte niet: '+e.message)}
  res.innerHTML=`<audio controls src="${URL.createObjectURL(blob)}"></audio><div class="zk-form"><label>Titel<input class="in" id="zkOT" value="Opname ${esc(fmtDT(Date.now()))}" maxlength="120"></label>
    <label>Uitgeschreven tekst (pas aan waar nodig)<textarea class="in" id="zkOX" rows="6">${esc(tekst)}</textarea></label>
    <fieldset class="zk-best"><legend>Waarvoor?</legend><label><input type="radio" name="zkOB" value="lesstof" checked> Lesstof</label><label><input type="radio" name="zkOB" value="portfolio"> Portfolio (bewijs)</label><label><input type="radio" name="zkOB" value="vragen"> Later kiezen op laptop</label></fieldset>
    <div class="row"><button class="btn zk-verstuur" id="zkOS">Naar je laptop sturen</button><button class="act" id="zkOW">Weggooien</button></div></div>`;
  $('#zkOW').onclick=()=>{ZREC=null;zRender()};
  $('#zkOS').onclick=async()=>{await zVerstuur({soort:'audio',naam:$('#zkOT').value.trim()||'Opname',tekst:$('#zkOX').value.trim(),bestemming:(document.querySelector('[name=zkOB]:checked')||{}).value||'vragen'},blob,blob.type||'audio/webm');ZREC=null;zRender()}}
/* ---- Nikita: praten (ingedrukt houden) of typen ---- */
const zCL=()=>{try{return JSON.parse(localStorage.getItem('aid-zak-chat')||'[]')}catch(e){return[]}},zCS=l=>{try{localStorage.setItem('aid-zak-chat',JSON.stringify(l.slice(-30)))}catch(e){}};
let ZCH=null,ZPR=null;
function zNikita(m){const L=zCL();m.innerHTML=`<section class="zk-chat"><div class="zk-msgs" id="zkMsgs" aria-live="polite">${L.length?'':`<div class="msg bot"><div class="bubble"><span class="cgreet">${CHAT_GROET}</span></div></div>`}${L.map(zMsg).join('')}</div>
    <div class="zk-in"><button class="zk-praat" id="zkPraat" aria-label="Ingedrukt houden om te praten">${zIc.op}<span>Houd vast en praat</span></button>
    <p class="zk-alleentekst">Jij mag praten; ${esc(BN())} antwoordt altijd in tekst.</p><div class="zk-typ"><textarea class="in" id="zkInp" rows="1" placeholder="Of typ je vraag…" aria-label="Vraag aan ${esc(BN())}"></textarea><button class="btn" id="zkSendC" aria-label="Versturen">➤</button></div></div></section>`;
  const box=$('#zkMsgs');box.scrollTop=box.scrollHeight;$('#zkSendC').onclick=()=>zVraag($('#zkInp').value);
  const p=$('#zkPraat');const start=e=>{e.preventDefault();zPraatStart()},stop=e=>{e.preventDefault();zPraatStop()};
  p.addEventListener('pointerdown',start);p.addEventListener('pointerup',stop);p.addEventListener('pointerleave',()=>ZPR&&zPraatStop());p.addEventListener('contextmenu',e=>e.preventDefault());
  p.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!ZPR){e.preventDefault();zPraatStart()}});p.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();zPraatStop()}})}
function zMsg(x,i){if(x.role==='user')return`<div class="msg user"><div class="bubble">${esc(x.content)}</div></div>`;const A=chatActies(x.content)||[];
  return`<div class="msg bot"><div class="bubble">${mdChat(zonderActies(x.content))}${A.map((a,ai)=>{const D=CHAT_ACTIES[a.actie];const st=(x.st||{})[ai];return`<div class="cact"><div class="cact-t">${D.tekst(a)}</div><div class="cact-b">${st?`<span class="pill ok">${st}</span>`:`<button class="btn sm" data-zka="${i}:${ai}">Naar laptop sturen</button>`}</div></div>`}).join('')}</div></div>`}
async function zPraatStart(){if(ZPR||ZCH)return;let st;try{st=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){agToast('Geen toegang tot de microfoon.');return}
  const mt=['audio/webm;codecs=opus','audio/mp4','audio/webm'].find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported(t))||'';const mr=new MediaRecorder(st,mt?{mimeType:mt}:{}),d=[];mr.ondataavailable=e=>{if(e.data.size)d.push(e.data)};mr.start(250);
  ZPR={mr,st,d,t0:Date.now(),mime:mr.mimeType||mt||'audio/webm'};const p=$('#zkPraat');p.classList.add('aan');p.querySelector('span').textContent='Ik luister… laat los om te versturen'}
async function zPraatStop(){const r=ZPR;if(!r)return;ZPR=null;const p=$('#zkPraat');if(p){p.classList.remove('aan');p.querySelector('span').textContent='Even omzetten…'}
  await new Promise(res=>{r.mr.onstop=res;r.mr.stop()});r.st.getTracks().forEach(t=>t.stop());
  if(Date.now()-r.t0<600){if(p)p.querySelector('span').textContent='Houd vast en praat';return}
  const blob=new Blob(r.d,{type:r.mime.split(';')[0]});let tekst='';
  try{tekst=(await (await zFetch('/v1/koppel/spraak',{method:'POST',headers:{'Content-Type':blob.type},body:blob})).json()).tekst||''}catch(e){agToast('Ik kon je niet verstaan: '+e.message)}
  if(p)p.querySelector('span').textContent='Houd vast en praat';if(tekst)zVraag(tekst)}
async function zVraag(t){t=String(t||'').trim();if(!t||ZCH)return;const L=zCL();L.push({role:'user',content:t.slice(0,4000)});zCS(L);const inp=$('#zkInp');if(inp)inp.value='';zNikita($('#zkMain'));
  const box=$('#zkMsgs');box.insertAdjacentHTML('beforeend',`<div class="msg bot"><div class="bubble" id="zkLive"><span class="typing" role="status" aria-label="Aan het typen"><i></i><i></i><i></i></span></div></div>`);box.scrollTop=box.scrollHeight;
  const ctx=Object.assign({},(ZSAM&&ZSAM.chat)||{},{apparaat:'telefoon (Zakmodus)',let_op:'De lerende gebruikt de telefoon. Acties die je klaarzet worden naar de laptop gestuurd en daar bevestigd. Houd antwoorden kort en goed leesbaar op een klein scherm.'});
  let out='';ZCH=new AbortController();
  try{const c=agCfg();const r=await fetch(c.url.replace(/\/$/,'')+'/v1/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:c.code,leerling:S.agentId,naam:BN(),context:ctx,berichten:L.slice(-16).map(x=>({role:x.role,content:zonderActies(x.content)}))}),signal:ZCH.signal});
    if(!r.ok){let f='';try{f=(await r.json()).fout}catch(e){}throw new Error(f||'serverfout '+r.status)}
    const rd=r.body.getReader(),dec=new TextDecoder();for(;;){const{done,value}=await rd.read();if(done)break;out+=dec.decode(value,{stream:true});const el=$('#zkLive');if(el){el.innerHTML=mdChat(zonderActies(out));box.scrollTop=box.scrollHeight}}}
  catch(e){out='Er ging iets mis: '+(e.message||'geen verbinding')+'.'}
  ZCH=null;const L2=zCL();L2.push({role:'assistant',content:out});zCS(L2);if(ZT==='nikita')zNikita($('#zkMain'))}
document.addEventListener('click',async e=>{if(!window.ISZAK)return;const b=e.target.closest('[data-zt],[data-zk],[data-zka],#zkMenu');if(!b)return;
  if(b.id==='zkMenu'){const d=$('#zkDd');d.hidden=!d.hidden;b.setAttribute('aria-expanded',String(!d.hidden));return}
  if(b.dataset.zt){ZT=b.dataset.zt;$('#zkDd').hidden=true;zRender();window.scrollTo(0,0);return}
  if(b.dataset.zka){const[i,ai]=b.dataset.zka.split(':').map(Number),L=zCL(),x=L[i],a=(chatActies(x.content)||[])[ai];if(!a)return;b.disabled=true;
    try{await zVerstuur({soort:'actie',naam:CHAT_ACTIES[a.actie].tekst(a).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim().slice(0,110),bestemming:'vragen'},new Blob([JSON.stringify(a)],{type:'application/json'}),'application/json');x.st=x.st||{};x.st[ai]='Naar laptop gestuurd';zCS(L);zNikita($('#zkMain'))}catch(er){b.disabled=false}return}
  const k=b.dataset.zk;$('#zkDd')&&($('#zkDd').hidden=true);
  if(k==='ververs')return zOverzicht($('#zkMain'),true);
  if(k==='thema')return $('#themaBtn').click();
  if(k==='volledig'){try{localStorage.setItem('aid-volledig','1')}catch(er){}location.reload();return}
  if(k==='ontkoppel'){if(confirm('Deze telefoon ontkoppelen?')){ZK.set({});localStorage.removeItem('aid-zak-sam');ZSAM=null;zakStart()}}});
document.addEventListener('change',e=>{if(window.ISZAK&&e.target.matches('[data-zf]')&&e.target.files[0]){zFormulier(e.target.files[0]);e.target.value=''}});
/* ================= Telefoon koppelen (laptop-kant) =================
   Laptop maakt een geheime sleutel en toont die als QR-code. De telefoon bewaart de sleutel.
   Telefoon → laptop: vastgelegde foto's, bestanden, opnames en klaargezette acties via een inbox op de server.
   Laptop → telefoon: een samenvatting (overzicht + context voor Nikita). */
const KP_URL=()=>agCfg().url.replace(/\/$/,'');
const kpHex=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(x=>x.toString(16).padStart(2,'0')).join('');
async function kpFetch(pad,sleutel,opt={}){const r=await fetch(KP_URL()+pad,{...opt,headers:{'X-Koppel':sleutel,...(opt.headers||{})}});if(!r.ok){let f='';try{f=(await r.json()).fout}catch(e){}throw new Error(f||'serverfout '+r.status)}return r}
let KP_ITEMS=[],KP_GEZIEN=new Set(),KP_TIMER=null,KP_STUUR=null;
const kpGekoppeld=()=>!!(S.koppel&&S.koppel.sleutel);
async function kpQR(){if(!kpGekoppeld()){S.koppel={sleutel:kpHex(16),sinds:now(),h:'',laatst:0};save()}
  const link=`${location.origin}${location.pathname}#koppel=${S.koppel.sleutel}&n=${encodeURIComponent(S.profile.naam||'')}`;
  modal('Telefoon koppelen',`<div class="kp-qr"><div id="kpQrImg" class="kp-qrimg" aria-label="QR-code om je telefoon te koppelen">QR-code laden…</div>
    <ol class="kp-stap"><li>Open de <b>camera</b> van je telefoon en richt hem op deze code.</li><li>Tik op de link die verschijnt. A.I.D, Agent opent in de <b>Zakmodus</b>.</li><li>Tip: kies in Chrome <b>⋮ › Toevoegen aan startscherm</b>; dan staat de app met het feniks-icoon op je telefoon.</li></ol>
    <p class="opl-sub">Op je telefoon kun je daarna je overzicht bekijken, foto's en bestanden vastleggen, opnemen en met ${esc(BN())} praten. Alles wat je vastlegt komt hier binnen onder <b>Van je telefoon</b>.</p>
    <p class="opl-sub kp-priv">De code is een geheime sleutel: deel hem niet. Vastgelegde items staan tijdelijk op de server en worden verwijderd zodra je ze hier hebt verwerkt (uiterlijk na 21 dagen).</p></div>`);
  kpStuur(true);
  try{await loadScript('https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js');const q=qrcode(0,'M');q.addData(link);q.make();const el=$('#kpQrImg');if(el)el.innerHTML=q.createSvgTag({cellSize:5,margin:3,scalable:true})}
  catch(e){const el=$('#kpQrImg');if(el)el.innerHTML=`<p class="opl-sub">De QR-code kon niet worden geladen. Open deze link op je telefoon:</p><code class="kp-link">${esc(link)}</code>`}
  renderKoppelInst()}
async function kpOntkoppel(){if(!kpGekoppeld())return;if(!confirm('Telefoon ontkoppelen? De telefoon kan daarna niets meer versturen of bekijken, en wat nog op de server staat wordt verwijderd.'))return;
  try{await kpFetch('/v1/koppel',S.koppel.sleutel,{method:'DELETE'})}catch(e){}S.koppel=null;KP_ITEMS=[];save();renderKoppelInst();kpChip()}
/* samenvatting voor de telefoon (alleen lezen) en context voor Nikita op de telefoon */
function kpSamenvatting(){const P=oplPlan(),nuK=ymd(new Date()),pts=oplPunten(P),vlg=pts.find(x=>x.datum>=nuK&&!oplUit(x.id)&&!S.opl.gedaan[x.id]);
  const ps=parse(P.start),pe=parse(P.eind),weken=Math.max(1,Math.ceil(((pe-ps)/DAY+1)/7));
  const V=S.vakken.map(v=>{const x=vsVak(v.id),b=bloomVak(v.id);return{naam:v.naam,actief:v.id===S.vak,beheerst_tot:blNaam(b.tot),waar:b.cur?`Onderwerp ${b.cur.i+1} van ${b.n}: ${b.cur.topic}`:'',nu:Math.round(x.dekNu*100),kans:x.kans==null?null:Math.round(x.kans*100),marge:Math.round(x.marge*100),eindtoets:x.sum?x.D:null,eta:x.rest<=0?'bereikt':x.eta?ymd(x.eta):null,laat:!!(x.sum&&x.eta&&ymd(x.eta)>x.D)}});
  let ctx={};try{ctx=chatContext()}catch(e){}
  return{v:1,naam:S.profile.naam||'',bn:BN(),opleiding:{start:P.start,eind:P.eind,weken,week:oplWeek(P,nuK),verstreken:Math.round(Math.min(1,Math.max(0,(parse(nuK)-ps)/Math.max(1,pe-ps)))*100)},einddoel:einddoelTekst(),
    volgende:vlg?{naam:vlg.naam,soort:vlg.soort,vak:vakNaam(vlg.vak),datum:vlg.datum,kans:vlg.soort==='summatief'?(V.find(v=>v.naam===vakNaam(vlg.vak))||{}).kans:null}:null,
    vakken:V,wegzakkers:vsWegzakkers(5).map(w=>({topic:w.topic,vak:vakNaam(w.vak),nu:Math.round(w.rN*100),toets:Math.round(w.rD*100)})),
    agenda:S.agenda.filter(e=>e.date>=nuK&&!e.done).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).slice(0,8).map(e=>({datum:e.date,tijd:e.time,soort:e.kind,titel:e.title})),
    signalen:vsSignalen().slice(0,5).map(s=>({k:s[0],t:s[1]})),uitslagen:pts.filter(x=>oplUit(x.id)).slice(-4).map(x=>({naam:x.naam,vak:vakNaam(x.vak),score:oplUit(x.id).score,behaald:oplUit(x.id).behaald})),
    coach:S.coach&&S.coach.tekst?zonderActies(S.coach.tekst).slice(0,2500):'',chat:ctx}}
function kpStuur(nu){if(!kpGekoppeld())return;clearTimeout(KP_STUUR);
  const doe=async()=>{let d;try{d=kpSamenvatting()}catch(e){return}const s=JSON.stringify(d),h=String(s.length)+':'+s.split('').reduce((a,c)=>(a*31+c.charCodeAt(0))|0,0);
    if(h===S.koppel.h&&!nu)return;if(!nu&&now()-(S.koppel.laatst||0)<180000){KP_STUUR=setTimeout(doe,180000-(now()-(S.koppel.laatst||0)));return}
    d.t=now();try{await kpFetch('/v1/koppel/samenvatting',S.koppel.sleutel,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)});S.koppel.h=h;S.koppel.laatst=now();save()}catch(e){}};
  if(nu)doe();else KP_STUUR=setTimeout(doe,4000)}
/* inbox ophalen */
async function kpHaal(){if(!kpGekoppeld()||document.hidden)return;try{const r=await kpFetch('/v1/koppel/inbox',S.koppel.sleutel);const d=await r.json();KP_ITEMS=d.items||[];
  const nieuw=KP_ITEMS.filter(x=>!KP_GEZIEN.has(x.id));nieuw.forEach(x=>KP_GEZIEN.add(x.id));if(nieuw.length)agToast(`${nieuw.length} ${nieuw.length===1?'nieuw item':'nieuwe items'} van je telefoon. Klik op het telefoon-icoon bovenin.`);kpChip();const ib=$('#kpIn2');if(ib)ib.textContent=`Van je telefoon (${KP_ITEMS.length})`}catch(e){}}
function kpChip(){const b=$('#kpChip');if(!b)return;const n=KP_ITEMS.length;b.hidden=!kpGekoppeld();b.querySelector('b').textContent=n;b.classList.toggle('nieuw',n>0);b.setAttribute('aria-label',`Van je telefoon: ${n} ${n===1?'item':'items'}`)}
const KP_SOORT={foto:'Foto',bestand:'Bestand',audio:'Opname',tekst:'Tekst',actie:`Klaargezet door Nikita`};
async function kpInbox(){await kpHaal();
  modal('Van je telefoon',`<div class="kp-in" id="kpIn">${KP_ITEMS.length?'':`<p class="opl-sub">Er staat niets klaar. Leg op je telefoon iets vast in de Zakmodus; het verschijnt hier.</p>`}</div>`);
  const box=$('#kpIn');for(const it of KP_ITEMS.slice().reverse()){const d=document.createElement('div');d.className='kp-it';d.dataset.id=it.id;box.append(d);kpItemHtml(it,d)}}
async function kpBlob(it){const r=await kpFetch('/v1/koppel/item?id='+it.id,S.koppel.sleutel);return await r.blob()}
async function kpItemHtml(it,d){const best=it.bestemming==='portfolio'?'Bestemd voor je portfolio':it.bestemming==='lesstof'?'Bestemd voor je lesstof':'';
  let voorbeeld='',actie=null;
  if(it.soort==='actie'){try{actie=JSON.parse(await (await kpBlob(it)).text())}catch(e){}}
  else if(it.soort==='foto'){try{voorbeeld=`<img class="kp-img" alt="${esc(it.naam||'Foto van je telefoon')}" src="${URL.createObjectURL(await kpBlob(it))}">`}catch(e){voorbeeld='<p class="muted">Voorbeeld kon niet worden geladen.</p>'}}
  else if(it.soort==='audio'){try{voorbeeld=`<audio controls src="${URL.createObjectURL(await kpBlob(it))}"></audio>`}catch(e){}}
  const A=actie&&CHAT_ACTIES[actie.actie],ok=A&&A.ok(actie);
  const kanLes=it.soort==='audio'||it.soort==='tekst'||(it.soort==='bestand'&&/\.(pdf|docx|txt|md)$/i.test(it.naam||''));
  d.innerHTML=`<div class="kp-ik"><span class="pill ${it.soort==='actie'?'pu':'ac'}">${KP_SOORT[it.soort]||'Item'}</span><b>${esc(it.naam||'')}</b><span class="muted">${fmtDT(it.t)}${best?' · '+best:''}</span></div>
    ${voorbeeld}${it.notitie?`<p>${esc(it.notitie)}</p>`:''}${it.tekst?`<div class="kp-tekst"><span class="muted">Uitgeschreven tekst</span><p>${esc(it.tekst).replace(/\n/g,'<br>')}</p></div>`:''}
    ${A?`<div class="cact"><div class="cact-t">${A.tekst(actie)}</div>${ok?'':`<div class="cact-f">${esc(A.weiger||'Deze wijziging kan niet worden uitgevoerd.')}</div>`}</div>`:''}
    <div class="row kp-ib">${A?(ok?`<button class="btn sm" data-kp="doe">Uitvoeren</button>`:''):`${it.soort!=='tekst'||it.tekst?`<button class="btn sm" data-kp="pf">In portfolio</button>`:''}${kanLes?`<button class="btn ghost sm" data-kp="ls">In lesstof</button>`:''}`}<button class="act" data-kp="weg">${A?'Niet doen':'Verwijderen'}</button></div>`;
  d._it=it;d._actie=actie}
async function kpVerwerk(d,wat){const it=d._it;d.querySelectorAll('button').forEach(b=>b.disabled=true);
  try{if(wat==='doe'){const A=CHAT_ACTIES[d._actie.actie];if(A&&A.ok(d._actie)){A.doe(d._actie);save();refreshAll()}}
    else if(wat==='pf'){const titel=it.naam||KP_SOORT[it.soort];let blob=null;if(it.soort!=='tekst')blob=await kpBlob(it);
      const tekst=[it.notitie,it.tekst?'Uitgeschreven tekst:\n'+it.tekst:''].filter(Boolean).join('\n\n')+'\n\n(Vastgelegd met de telefoon.)';
      let fh='';if(blob){try{fh=sha256(new Uint8Array(await blob.arrayBuffer()))}catch(e){}}
      const ext=blob?(it.mime.includes('jpeg')?'.jpg':it.mime.includes('png')?'.png':it.mime.includes('pdf')?'.pdf':it.mime.includes('webm')?'.webm':it.mime.includes('mp4')||it.mime.includes('m4a')?'.m4a':''):'';
      const naam=blob?((it.naam||'telefoon')+(/\.[a-z0-9]{2,4}$/i.test(it.naam||'')?'':ext)):'';
      const en=pf(blob?'bewijs':'notitie',titel,tekst,blob?{file:{name:naam,size:blob.size},fileHash:fh}:{},'lerende');if(blob){try{await IDB.put(en.id,blob)}catch(e){}}refreshAll()}
    else if(wat==='ls'){let tekst=it.tekst||'';if(!tekst&&it.soort==='bestand'){const b=await kpBlob(it);tekst=await readFile(new File([b],it.naam||'bestand',{type:it.mime}))}
      if(!tekst&&it.soort==='tekst')tekst=await (await kpBlob(it)).text();addSource(it.naam||'Van je telefoon','telefoon',[it.notitie,tekst].filter(Boolean).join('\n\n'));save();refreshAll()}
    await kpFetch('/v1/koppel/item?id='+it.id,S.koppel.sleutel,{method:'DELETE'});KP_ITEMS=KP_ITEMS.filter(x=>x.id!==it.id);kpChip();
    d.innerHTML=`<p class="opl-sub">${wat==='weg'?'Verwijderd.':wat==='doe'?'Uitgevoerd.':wat==='pf'?'Toegevoegd aan je portfolio.':'Toegevoegd aan je lesstof.'}</p>`;d.classList.add('klaar')}
  catch(e){d.querySelectorAll('button').forEach(b=>b.disabled=false);agToast('Dit lukte niet: '+(e.message||'onbekende fout'))}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-kp]');if(!b)return;const d=b.closest('.kp-it');if(d)kpVerwerk(d,b.dataset.kp)});
function renderKoppelInst(){const el=$('#kpInst');if(!el)return;
  el.innerHTML=`<h4><span>Telefoon${IB('Gebruik je telefoon als hulpmiddel: je overzicht bekijken, foto\'s en bestanden vastleggen, opnemen en met '+BN()+' praten. Echt werken doe je op laptop, pc of tablet.')}</span>${kpGekoppeld()?'<span class="pill ok">gekoppeld</span>':''}</h4>
  ${kpGekoppeld()?`<p class="opl-sub">Gekoppeld sinds ${fmtDT(S.koppel.sinds)}. ${S.koppel.laatst?'Overzicht bijgewerkt '+fmtDT(S.koppel.laatst)+'.':''}</p><div class="row" style="margin-top:8px"><button class="btn sm" id="kpIn2">Van je telefoon (${KP_ITEMS.length})</button><button class="btn ghost sm" id="kpQr2">QR-code opnieuw tonen</button><button class="act" id="kpUit">Ontkoppelen</button></div>`
  :`<p class="opl-sub">Koppel je telefoon met een QR-code. Daarna kun je onderweg je overzicht bekijken, vastleggen, opnemen en met ${esc(BN())} praten.</p><div class="row" style="margin-top:8px"><button class="btn sm" id="kpQr2">Telefoon koppelen</button></div>`}`;
  if(ISTEL())el.insertAdjacentHTML('beforeend','<div class="row" style="margin-top:8px"><button class="btn ghost sm" id="kpZak">Terug naar de Zakmodus</button></div>');
  const z=$('#kpZak');if(z)z.onclick=()=>{try{localStorage.removeItem('aid-volledig')}catch(e){}location.reload()};
  const q=$('#kpQr2');if(q)q.onclick=kpQR;const u=$('#kpUit');if(u)u.onclick=kpOntkoppel;const i=$('#kpIn2');if(i)i.onclick=kpInbox}
if(!window.ISZAK){$('#kpChip')&&($('#kpChip').onclick=kpInbox);setInterval(()=>{kpHaal()},60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)kpHaal();else if(kpGekoppeld())kpStuur(true)});setTimeout(()=>{kpHaal();kpStuur()},2500)}
/* ================= Producten: een map met alles wat je hebt gemaakt en geleerd =================
   Alle producten als gewone bestanden (Markdown, CSV, PDF, foto's, opnames) plus de volledige back-up.
   In Chrome en Edge kies je één keer een map; daarna houdt de app die automatisch bij (File System Access API).
   In andere browsers download je alles als ZIP. */
const PR_HANDLE_KEY='prod:map:'+(typeof PROF!=='undefined'?PROF.active:'');
let PR_MAP=null,PR_BEZIG=false,PR_T=null,PR_LIJST=null,PR_PERM='geen',PR_SEL='';
const prKan=()=>'showDirectoryPicker' in window;
const prNaam=s=>String(s||'naamloos').replace(/[\\/:*?"<>|\u0000-\u001f]+/g,' ').replace(/\s+/g,' ').trim().slice(0,80)||'naamloos';
const prDatum=t=>ymd(new Date(t));
const prExt=(mime,naam)=>{const m=String(naam||'').match(/\.[a-z0-9]{2,5}$/i);if(m)return m[0].toLowerCase();return/pdf/.test(mime)?'.pdf':/jpeg/.test(mime)?'.jpg':/png/.test(mime)?'.png':/webm/.test(mime)?'.webm':/mp4|m4a/.test(mime)?'.m4a':''};
const csvC=v=>`"${String(v??'').replace(/"/g,'""')}"`;
/* indeling: 00 Opleiding · 01, 02 … per module (vak) in de volgorde van de opleiding, met daarin per week een map
   met datums · 99 Back-up. Producten staan in de module van hun vak en in de week van hun datum. */
const pr2=n=>String(n).padStart(2,'0');
function prModules(){const P=oplPlan();return P.blokken.map((b,i)=>({vak:b.vak,start:b.start,eind:b.eind,map:`${pr2(i+1)} ${prNaam(b.naam)} · week ${b.wk0}–${b.wk0+b.weken-1} (${fmtD(b.start)} – ${fmtD(b.eind)})`}))}
function prWeek(datum){const P=oplPlan(),w=oplWeek(P,datum);if(w<1)return'Week 00 · vóór de start';const ma=addDays(parse(P.start),(w-1)*7),zo=addDays(ma,6);
  return`Week ${pr2(w)} · ${ma.getDate()} ${MAAND[ma.getMonth()]}${ma.getFullYear()!==zo.getFullYear()?' '+ma.getFullYear():''} – ${zo.getDate()} ${MAAND[zo.getMonth()]} ${zo.getFullYear()}`}
function prModule(vak,datum){const M=prModules();if(!M.length)return{map:'01 Opleiding'};const v=M.find(m=>m.vak===vak);if(v)return v;
  const d=datum||ymd(new Date());return M.find(m=>d>=m.start&&d<=ymd(addDays(parse(m.eind),2)))||(d<M[0].start?M[0]:M.at(-1))}
const prVakVanTopic=t=>{if(!t)return null;const v=S.vakken.find(x=>x.naam===t);if(v)return v.id;const c=S.cards.find(c=>c.topic===t);return c?vakOfCard(c):null};
const prIn=(vak,datum,naam)=>`${prModule(vak,datum).map}/${prWeek(datum)}/${naam}`;
async function prBouw(){const F=[],add=(pad,inh,t)=>F.push({pad,...inh,t:t||now()});const P=oplPlan(),pts=oplPunten(P),O='00 Opleiding';
  const V=S.vakken.map(v=>({v,b:bloomVak(v.id),x:vsVak(v.id)}));
  add(`${O}/Overzicht.md`,{tekst:`# A.I.D, Agent — Opleiding Verbindingsdienst\n\nLerende: ${S.profile.naam||'–'}  \nInstructeur: ${BN()}  \nBijgewerkt: ${new Date().toLocaleString('nl-NL')}\n\n## Einddoel\n${einddoelTekst()}\n\n## Looptijd en modules\n${fmtD(P.start)} tot en met ${fmtD(P.eind)}\n\n${prModules().map(m=>`- ${m.map}`).join('\n')}\n\n## Stand per vak\n${V.map(({v,b,x})=>`### ${v.naam}\n- Beheerst tot: ${blNaam(b.tot)} (taxonomie van Bloom)\n- Per niveau: ${BL.map((l,i)=>`${l.n} ${Math.round(b.pct[i]*100)}%`).join(', ')}\n- Nu ${Math.round(x.dekNu*100)}% van het doelniveau\n- Kans op een voldoende voor de eindtoets: ${x.kans==null?'nog te weinig gegevens':Math.round(x.kans*100)+'% (± '+Math.round(x.marge*100)+'%)'}\n- Doelniveau verwacht: ${x.rest<=0?'bereikt':x.eta?fmtD(ymd(x.eta)):'–'}`).join('\n\n')}\n`});
  add(`${O}/Leerdoelen en planning.md`,{tekst:`# Leerdoelen en planning\n\n## Leerdoelen\n${(S.goals||[]).map(g=>`- ${g.t}${g.d?' (deadline '+g.d+')':''} — ${g.p||0}%`).join('\n')||'–'}\n\n## Agenda\n${(S.agenda||[]).slice().sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).map(e=>`- ${e.date} ${e.time} · ${e.kind}: ${e.title}${e.done?' (gedaan)':''}`).join('\n')||'–'}\n`});
  if(S.coach&&S.coach.tekst)add(`${O}/Coachplan.md`,{tekst:`# Coachplan van ${BN()}\n\n${new Date(S.coach.t).toLocaleString('nl-NL')}\n\n${zonderActies(S.coach.tekst)}\n`},S.coach.t);
  add(`${O}/LEESMIJ.txt`,{tekst:`Deze map wordt bijgehouden door A.I.D, Agent.\n\nIndeling volgt de opleiding:\n- 00 Opleiding: overzicht, einddoel, stand per vak, leerdoelen, planning en coachplan.\n- 01, 02 …: één map per module (vak) met de weken en datums. In elke week staan de producten van die week op datum: portfolio met bewijsstukken, reflecties, toetsen en uitslagen, lesstof en gesprekken. In de module zelf staan ook de oefenkaarten en het toetsplan met uitslagen.\n- 99 Back-up: een volledige back-up. Die zet je terug via Instellingen › Back-up terugzetten.\n\nPas bestanden hier niet aan: de app werkt ze bij. Je portfolio is verzegeld; de originele, verzegelde versie staat in de app.\n`});
  // per module: toetsplan en oefenkaarten
  prModules().forEach(m=>{const T=pts.filter(t=>t.vak===m.vak);
    add(`${m.map}/Toetsplan en uitslagen.md`,{tekst:`# Toetsplan en uitslagen — ${vakNaam(m.vak)}\n\n| Week | Datum | Soort | Toets | Uitslag | Opmerking |\n|---|---|---|---|---|---|\n${T.map(t=>{const u=oplUit(t.id)||{};return`| ${oplWeek(P,t.datum)} | ${t.datum} | ${oplSoortNaam(t.soort)} | ${t.naam} | ${u.score||''}${u.behaald===true?' behaald':u.behaald===false?' niet behaald':''} | ${(u.opm||'').replace(/\|/g,'/')} |`}).join('\n')}\n`});
    const C=vakCards(m.vak);add(`${m.map}/Oefenkaarten.csv`,{tekst:'﻿'+[['Onderwerp','Vraag','Antwoord','Voorbeeld','Herhaalbak','Keer gezien'].map(csvC).join(';'),...C.map(c=>[c.topic,c.q,c.a,c.ex||'',c.box,c.seen||0].map(csvC).join(';'))].join('\n')})});
  // portfolio
  for(const e of S.portfolio){const d=prDatum(e.t),vak=prVakVanTopic(e.topic),basis=prIn(vak,d,`${d} Portfolio – ${prNaam(e.titel)}`);
    add(basis+'.md',{tekst:`# ${e.titel}\n\nSoort: ${(PFT[e.type]||['',''])[1]}  \nDatum: ${new Date(e.t).toLocaleString('nl-NL')}  \nDoor: ${e.bron==='lerende'?'de lerende':e.bron}${e.topic?`  \nOnderwerp: ${e.topic}`:''}${e.bloom?`  \nDenkniveau: ${e.bloom}`:''}\n\n${e.tekst||''}\n\n---\nVerzegeld (SHA-256): ${e.hash||e.seal||''}\n`},e.t);
    if(e.file){try{const b=await IDB.get(e.id);if(b)add(basis+prExt(b.type,e.file.name),{blob:b},e.t)}catch(er){}}}
  // reflecties
  (S.refl||[]).forEach(r=>add(prIn(prVakVanTopic(r.topic),r.d,`${r.d} Reflectie – ${prNaam(r.topic||'algemeen')}.md`),{tekst:`# Reflectie${r.topic?': '+r.topic:''}\n\n${r.d}\n\n${RQ.map((q,j)=>`**${q}**\n${(r.a||[])[j]||'–'}`).join('\n\n')}\n`}));
  // uitslagen per meetmoment, in de week van de toets
  pts.filter(t=>oplUit(t.id)&&t.soort!=='agenda').forEach(t=>{const u=oplUit(t.id);add(prIn(t.vak,t.datum,`${t.datum} Toets – ${oplSoortNaam(t.soort)} – ${prNaam(t.naam)}.md`),{tekst:`# ${t.naam}${t.vak?' — '+vakNaam(t.vak):''}\n\nSoort: ${oplSoortNaam(t.soort)}  \nDatum: ${t.datum} (week ${oplWeek(P,t.datum)})  \nUitslag: ${u.score||'–'}${u.behaald===true?' (behaald)':u.behaald===false?' (niet behaald)':''}  \nIngevoerd: ${u.datum||''}\n\n${u.opm||''}\n${S.vs.log&&S.vs.log[t.id]?`\nVoorspelde kans op een voldoende: ${Math.round(S.vs.log[t.id].kans*100)}%\n`:''}`})});
  // formatieve toetsen van Nikita
  Object.values(S.aiToetsen||{}).forEach(T=>{const d=prDatum(T.t);add(prIn(T.vak,d,`${d} Toets – ${prNaam(T.titel)}.md`),{tekst:`# ${T.titel}\n\nVak: ${vakNaam(T.vak)}  \n${T.uitslag?`Uitslag: ${T.uitslag.pct}% (${T.uitslag.goed} goed, ${T.uitslag.deels} deels, ${T.uitslag.fout} fout)`:'Nog niet gemaakt'}\n\n${T.vragen.map((v,i)=>{const r=T.uitslag&&T.uitslag.per[i]||{};return`## ${i+1}. ${v.onderwerp} (${(BL.find(b=>b.k===v.niveau)||{}).n||''})\n${v.vraag}\n\n**Jouw antwoord:** ${T.antwoorden[i]||'–'}\n\n**Modelantwoord:** ${v.antwoord}${r.s?`\n\n**Oordeel:** ${r.s}${r.fb?' — '+r.fb:''}`:''}`}).join('\n\n')}\n`},T.t)});
  // lesstof (eigen toegevoegde stof), in de week waarin hij is toegevoegd
  for(const s of S.sources){if(/^seed/.test(s.id))continue;let t=s.text;if(!t){try{t=await IDB.get(srcKey(s.id))}catch(er){}}const d=s.added||ymd(new Date());if(t)add(prIn(s.vak||null,d,`${d} Lesstof – ${prNaam(s.name)}.txt`),{tekst:t})}
  // gesprekken met Nikita
  (S.chats||[]).forEach(c=>{const M=(c.msgs||[]).filter(m=>m.content&&!m.img);if(M.length<2)return;const d=prDatum(c.t||(M[1]&&M[1].t)||now());add(prIn(null,d,`${d} Gesprek – ${prNaam((M.find(m=>m.role==='user')||{}).content||'gesprek').slice(0,50)}.md`),{tekst:`# Gesprek met ${BN()}\n\n`+M.map(m=>`**${m.role==='user'?'Jij':BN()}:** ${zonderActies(m.content)}`).join('\n\n')+'\n'},c.t)});
  if(S.evaluaties&&S.evaluaties.length||S.gebruik)add(`${O}/Evaluatie en gebruik.md`,{tekst:`# Evaluatie en gebruik\n\n## Evaluaties\n${(S.evaluaties||[]).map(e=>`### ${e.d} (na ${e.dagen} leerdagen)\n${EV_VRAGEN.map(([k,v])=>`- ${v}: ${e.scores[k]}/5`).join('\n')}\n- Nuttigst: ${e.best||'–'}\n- Verbeteren: ${e.beter||'–'}`).join('\n\n')||'Nog geen evaluaties.'}\n\n## Gebruik per onderdeel (sinds ${(S.gebruik||{}).sinds||'–'})\n${Object.entries((S.gebruik||{}).schermen||{}).sort((a,b)=>b[1]-a[1]).map(([k,n])=>`- ${TITLES[k]||k}: ${n}×`).join('\n')||'–'}\n\n## Nikita-knoppen\n${Object.entries((S.gebruik||{}).acties||{}).sort((a,b)=>b[1]-a[1]).map(([k,n])=>`- ${k.replace('nikita:','')}: ${n}×`).join('\n')||'–'}\n`});
  add('99 Back-up/aid-backup-laatste.json',{blob:await backupBlob(false)});
  const gezien={};F.forEach(f=>{const k=f.pad.toLowerCase();if(gezien[k]){gezien[k]++;f.pad=f.pad.replace(/(\.[a-z0-9]+)$/i,` (${gezien[k]})$1`)}else gezien[k]=1});
  return F}
const prSig=f=>f.blob?`b${f.blob.size}:${f.blob.type}`:`t${f.tekst.length}:${[...f.tekst].reduce((a,c)=>(a*31+c.charCodeAt(0))|0,7)}`;
/* map kiezen, toestemming en schrijven */
async function prKies(){try{const h=await showDirectoryPicker({id:'aid-producten',mode:'readwrite',startIn:'documents'});const sub=await h.getDirectoryHandle('A.I.D, Agent – Producten',{create:true});
    PR_MAP=sub;try{await IDB.put(PR_HANDLE_KEY,sub)}catch(e){}S.prod=S.prod||{};S.prod.map=h.name;S.prod.sig={};save();PR_PERM='granted';await prSync(true)}catch(e){if(e&&e.name!=='AbortError')agToast('De map kon niet worden gekozen: '+e.message)}renderProducten()}
async function prLaad(){if(!prKan())return;try{PR_MAP=await IDB.get(PR_HANDLE_KEY)}catch(e){}if(PR_MAP){try{PR_PERM=await PR_MAP.queryPermission({mode:'readwrite'})}catch(e){PR_PERM='prompt'}}}
async function prToestemming(){if(!PR_MAP)return false;try{PR_PERM=await PR_MAP.requestPermission({mode:'readwrite'})}catch(e){PR_PERM='denied'}renderProducten();return PR_PERM==='granted'}
async function prSchrijf(dir,pad,inh){const delen=pad.split('/');let d=dir;for(const p of delen.slice(0,-1))d=await d.getDirectoryHandle(p,{create:true});const fh=await d.getFileHandle(delen.at(-1),{create:true}),w=await fh.createWritable();await w.write(inh.blob||new Blob([inh.tekst],{type:'text/plain;charset=utf-8'}));await w.close()}
async function prVerwijder(dir,pad){const delen=pad.split('/'),ketting=[dir];try{let d=dir;for(const p of delen.slice(0,-1)){d=await d.getDirectoryHandle(p);ketting.push(d)}await d.removeEntry(delen.at(-1))}catch(e){return}
  for(let i=ketting.length-1;i>0;i--){try{await ketting[i-1].removeEntry(delen[i-1])}catch(e){break}}}
async function prSync(volledig){if(PR_BEZIG||!PR_MAP||PR_PERM!=='granted')return;PR_BEZIG=true;renderProducten();let n=0,fout='';
  try{const F=await prBouw();PR_LIJST=F;S.prod=S.prod||{};const sig=S.prod.sig||{};
    for(const f of F){const s=prSig(f);if(!volledig&&sig[f.pad]===s)continue;try{await prSchrijf(PR_MAP,f.pad,f);sig[f.pad]=s;n++}catch(e){fout=e.message;if(e.name==='NotAllowedError'){PR_PERM='prompt';break}}}
    const nu=new Set(F.map(f=>f.pad));for(const pad of Object.keys(sig))if(!nu.has(pad)){await prVerwijder(PR_MAP,pad);delete sig[pad]}
    S.prod.sig=sig;S.prod.laatst=now();S.prod.aantal=F.length;save()}catch(e){fout=e.message}
  PR_BEZIG=false;renderProducten();if(volledig)agToast(fout?'Bijwerken deels mislukt: '+fout:`Map bijgewerkt: ${n} ${n===1?'bestand':'bestanden'} geschreven.`)}
function prAuto(){clearTimeout(PR_T);if(PR_MAP&&PR_PERM==='granted'&&(S.prod||{}).auto!==false)PR_T=setTimeout(()=>prSync(false),8000)}
async function prZip(){const b=$('#prZip');if(b){b.disabled=true;b.textContent='ZIP maken…'}
  try{await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js');const z=new JSZip(),F=await prBouw();PR_LIJST=F;F.forEach(f=>z.file(f.pad,f.blob||f.tekst,{date:new Date(f.t)}));
    const blob=await z.generateAsync({type:'blob',compression:'DEFLATE'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`A.I.D Agent producten${S.profile.naam?' '+prNaam(S.profile.naam):''} ${ymd(new Date())}.zip`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
  catch(e){agToast('De ZIP kon niet worden gemaakt: '+e.message)}renderProducten()}
/* tab Producten */
const PR_UITLEG={'00 Opleiding':'Overzicht, einddoel, stand per vak, leerdoelen, planning en coachplan','99 Back-up':'Volledige back-up om terug te zetten'};
async function renderProducten(){const el=$('#prBody');if(!el)return;if(!PR_LIJST&&!el.dataset.laden){el.dataset.laden=1;try{PR_LIJST=await prBouw()}catch(e){PR_LIJST=[]}delete el.dataset.laden}
  const L=PR_LIJST||[],P=S.prod||{},per={};L.forEach(f=>{const m=f.pad.split('/')[0];(per[m]=per[m]||[]).push(f)});const mappen=Object.keys(per).sort();if(!per[PR_SEL]){const nu=prModule(null,ymd(new Date())).map;PR_SEL=per[nu]?nu:mappen.find(m=>/^0[1-9]/.test(m))||mappen[0]||''}
  const status=!prKan()?`<span class="pill warn">Deze browser kan geen map bijhouden</span><p class="opl-sub">Gebruik Chrome of Edge op je laptop of pc om een map automatisch bij te houden. Hier kun je alles als ZIP downloaden.</p>`
    :!PR_MAP?`<span class="pill warn">Nog geen map gekozen</span><p class="opl-sub">Kies één keer een map, bijvoorbeeld in Documenten of in je OneDrive. De app maakt daarin de map <b>A.I.D, Agent – Producten</b> en houdt die automatisch bij.</p>`
    :PR_PERM!=='granted'?`<span class="pill warn">Map ${esc(P.map||'')} wacht op toestemming</span><p class="opl-sub">Je browser vraagt na het opnieuw openen om toestemming. Kies bij de vraag <b>Toestaan bij elk bezoek</b>, dan hoeft dit niet meer.</p>`
    :`<span class="pill ok">${PR_BEZIG?'Bezig met bijwerken…':'Bijgehouden'}</span><p class="opl-sub">Map <b>${esc(P.map||'')} › A.I.D, Agent – Producten</b> · ${P.aantal||L.length} bestanden${P.laatst?' · laatst bijgewerkt '+fmtDT(P.laatst):''}. Elke wijziging komt er binnen enkele seconden in.</p>`;
  const sel=PR_SEL,F=(per[sel]||[]),groep={};F.forEach(f=>{const d=f.pad.split('/');const g=d.length>2?d[1]:'';(groep[g]=groep[g]||[]).push(f)});
  const gNamen=Object.keys(groep).sort((a,b)=>a===''?-1:b===''?1:a.localeCompare(b));
  const fRij=f=>`<button class="pr-f" data-prf="${esc(f.pad)}"><span class="pr-fi ${f.blob?'b':'t'}">${esc((f.pad.match(/\.([a-z0-9]+)$/i)||['',''])[1].toUpperCase())}</span><span class="pr-fn">${esc(f.pad.split('/').pop())}</span><span class="muted">${f.blob?Math.max(1,Math.round(f.blob.size/1024))+' kB':Math.max(1,Math.round(new Blob([f.tekst]).size/1024))+' kB'}</span></button>`;
  el.innerHTML=`<div class="card pr-kop"><div class="pr-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg></div>
      <div class="pr-st"><h3>Producten${IB('Een map met alles wat je hebt gemaakt en geleerd: je portfolio met bewijsstukken, reflecties, toetsen en uitslagen, lesstof, oefenkaarten, leerdoelen en planning, het coachplan, je gesprekken en een volledige back-up. De map wordt automatisch bijgehouden, zodat je altijd een actuele kopie buiten de browser hebt.')}</h3>${status}</div>
      <div class="pr-kn">${prKan()?(!PR_MAP?`<button class="btn sm" id="prKies">Map kiezen</button>`:PR_PERM!=='granted'?`<button class="btn sm" id="prPerm">Toestemming geven</button><button class="act" id="prKies">Andere map</button>`:`<button class="btn sm" id="prNu" ${PR_BEZIG?'disabled':''}>Nu bijwerken</button><button class="act" id="prKies">Andere map</button>`):''}<button class="btn ghost sm" id="prZip">Download als ZIP</button>
      ${PR_MAP&&prKan()?`<label class="pr-auto"><input type="checkbox" id="prAutoCb" ${P.auto!==false?'checked':''}> Automatisch bijhouden</label>`:''}</div></div>
    <div class="pr-ex"><nav class="pr-mappen" aria-label="Modules">${mappen.map(m=>{const w=new Set(per[m].map(f=>f.pad.split('/')).filter(d=>d.length>2).map(d=>d[1])).size;const[nr,...rest]=m.split(' ');const naam=rest.join(' ').split(' · ')[0],sub=(m.match(/ · (.*)$/)||['',PR_UITLEG[m]||''])[1];
        return`<button class="${m===sel?'on':''}" data-prm="${esc(m)}" title="${esc(m)}"><span class="pr-nr">${esc(nr)}</span><span class="pr-mn"><b>${esc(naam)}</b><small>${esc(sub)}</small></span><span class="pr-tel">${per[m].length}${w?`<small>${w} wk</small>`:''}</span></button>`}).join('')}</nav>
      <div class="pr-best"><div class="pr-pad">A.I.D, Agent – Producten › ${esc(sel)}</div>${F.length?gNamen.map(g=>`${g?`<div class="pr-wk"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>${esc(g)}<span class="muted">${groep[g].length}</span></div>`:''}${groep[g].slice().sort((a,b)=>a.pad.localeCompare(b.pad)).map(fRij).join('')}`).join(''):`<p class="opl-sub pr-leeg">Nog leeg.</p>`}</div></div>`;
  const q=(id,f)=>{const b=$(id);if(b)b.onclick=f};q('#prKies',prKies);q('#prPerm',async()=>{if(await prToestemming())prSync(true)});q('#prNu',()=>prSync(true));q('#prZip',prZip);
  const cb=$('#prAutoCb');if(cb)cb.onchange=()=>{S.prod.auto=cb.checked;save();if(cb.checked)prSync(false)}}
document.addEventListener('click',e=>{const m=e.target.closest('[data-prm]');if(m){PR_SEL=m.dataset.prm;renderProducten();return}
  const f=e.target.closest('[data-prf]');if(!f)return;const x=(PR_LIJST||[]).find(y=>y.pad===f.dataset.prf);if(!x)return;
  if(x.blob){const u=URL.createObjectURL(x.blob);if(/^image\//.test(x.blob.type))modal(x.pad.split('/').pop(),`<img class="kp-img" style="max-height:70vh" src="${u}" alt="">`);else if(/^audio\//.test(x.blob.type))modal(x.pad.split('/').pop(),`<audio controls src="${u}"></audio>`);else window.open(u,'_blank');return}
  modal(x.pad.split('/').pop(),/\.md$/.test(x.pad)?`<div class="pr-md">${mdChat(x.tekst)}</div>`:`<pre class="pr-pre">${esc(x.tekst.slice(0,60000))}</pre>`)});
prLaad().then(()=>{renderProducten();if(PR_MAP&&PR_PERM==='granted')prSync(false)});
/* ---------- openingspagina: echte laadstappen, minimaal 1,5 seconde ---------- */
const OPEN={stap(i,st,tekst){const li=document.querySelector(`#spStappen [data-sp="${i}"]`);if(li){li.className=st;if(tekst)li.textContent=tekst}const t=document.getElementById('spSt');if(t&&st==='bezig')t.textContent=li?li.textContent+'…':''},
  doel(v){window.SP_DOEL=Math.max(window.SP_DOEL||0,v);const r=document.getElementById('spRing');if(r)r.style.strokeDashoffset=String(352*(1-v/100))},
  async klaar(){const wacht=Math.max(0,1300-(performance.now()-(window.SP_T0||0)));await new Promise(r=>setTimeout(r,wacht));OPEN.doel(100);await new Promise(r=>setTimeout(r,200));clearInterval(window.SP_IV);
    const b=document.getElementById('spBar'),p=document.getElementById('spPct');if(b)b.style.width='100%';if(p)p.textContent='100%';const t=document.getElementById('spSt');if(t)t.textContent='Klaar';
    const el=document.getElementById('splash');if(!el)return;el.classList.add('weg');el.setAttribute('aria-busy','false');setTimeout(()=>el.remove(),500)}};
OPEN.stap(0,'klaar');OPEN.stap(1,'bezig');OPEN.doel(30);
/* ================= Agenda =================
   Weergaven: week (tijdraster), 4 weken en maand. Afspraken maken door op een vak te klikken, verslepen naar een
   andere dag of tijd, details bewerken. Post-its op een dag plakken of op het prikbord hangen. Toetsmomenten uit het
   toetsplan en het examen staan er automatisch in. */
if(!Array.isArray(S.postits))S.postits=[];
const AGV={view:(S.profile&&S.profile.agView)||'week',anker:new Date()};AGV.anker.setHours(0,0,0,0);
const AG_U0=7,AG_U1=23,AG_PX=46;
const AG_KL={Les:'var(--accent)',Herhalen:'var(--ok)',Toets:'var(--warn)',Deadline:'var(--bad)'};
const PI_KL={geel:'#ffe27a',roze:'#ffb8cc',groen:'#bdf0b4',blauw:'#b9ddff',oranje:'#ffd09e'};
const agDuur=e=>+e.duur||(e.kind==='Les'?(+S.profile.sessie||25):e.kind==='Herhalen'?15:e.kind==='Toets'?60:30);
const agMin=t=>{const[h,m]=String(t||'19:00').split(':').map(Number);return h*60+(m||0)};
const agTijd=m=>`${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`;
const isoWeek=d=>{const x=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));const n=x.getUTCDay()||7;x.setUTCDate(x.getUTCDate()+4-n);const j=new Date(Date.UTC(x.getUTCFullYear(),0,1));return Math.ceil(((x-j)/DAY+1)/7)};
const MAANDV=['januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december'];
const DAGV=['zondag','maandag','dinsdag','woensdag','donderdag','vrijdag','zaterdag'];
const piDraai=id=>((String(id).split('').reduce((a,c)=>a+c.charCodeAt(0),0)%7)-3)*.6;
function agMomenten(k){const out=[];try{oplPunten(oplPlan()).forEach(x=>{if(x.datum===k&&x.soort!=='agenda')out.push(x)})}catch(e){}return out}
function agBereik(){const v=AGV.view,a=AGV.anker;if(v==='week'){const m=maandagVan(a);return{start:m,dagen:7}}
  if(v==='4w'){const m=maandagVan(a);return{start:m,dagen:28}}
  const eerste=new Date(a.getFullYear(),a.getMonth(),1),m=maandagVan(eerste),laatste=new Date(a.getFullYear(),a.getMonth()+1,0),eind=addDays(maandagVan(laatste),6);return{start:m,dagen:Math.round((eind-m)/DAY)+1}}
function agTitel(){const{start,dagen}=agBereik(),eind=addDays(start,dagen-1),P=oplPlan();
  if(AGV.view==='maand')return[`${MAANDV[AGV.anker.getMonth()].replace(/^./,c=>c.toUpperCase())} ${AGV.anker.getFullYear()}`,`week ${isoWeek(start)}–${isoWeek(eind)}`];
  const tt=start.getMonth()===eind.getMonth()?`${start.getDate()} – ${eind.getDate()} ${MAANDV[eind.getMonth()]} ${eind.getFullYear()}`:`${start.getDate()} ${MAAND[start.getMonth()]} – ${eind.getDate()} ${MAAND[eind.getMonth()]} ${eind.getFullYear()}`;
  const ow=oplWeek(P,ymd(start));return[tt,`week ${isoWeek(start)}${AGV.view==='4w'?'–'+isoWeek(eind):''}${ow>=1?` · opleidingsweek ${ow}${AGV.view==='4w'?'–'+(ow+3):''}`:''}`]}
function renderWeek(){renderAgenda()}
function renderAgenda(){const el=$('#agMain');if(!el)return;const[t1,t2]=agTitel();$('#agTitel').textContent=t1;$('#agSub').textContent=t2;
  $$('#agViews button').forEach(b=>{const on=b.dataset.agv===AGV.view;b.classList.toggle('sel',on);b.setAttribute('aria-pressed',on)});
  el.className='ag-main ag-'+AGV.view;el.innerHTML=AGV.view==='week'?agWeekHtml():agRasterHtml();if(AGV.view==='week')agScrollNu();
  agZij()}
/* ---- week met tijdraster ---- */
function agWeekHtml(){const{start}=agBereik(),nuK=ymd(new Date()),P=oplPlan(),uren=[];for(let u=AG_U0;u<AG_U1;u++)uren.push(u);
  const dagen=[...Array(7)].map((_,i)=>addDays(start,i));
  let h=`<div class="agw-kop"><div class="agw-hoek">${oplWeek(P,ymd(start))>=1?`<b>Wk ${oplWeek(P,ymd(start))}</b><small>opleiding</small>`:''}</div>${dagen.map(d=>{const k=ymd(d);return`<button class="agw-dag ${k===nuK?'nu':''}" data-agdag="${k}" aria-label="${DAGV[d.getDay()]} ${d.getDate()} ${MAANDV[d.getMonth()]}"><span>${DAGEN[d.getDay()]}</span><b>${d.getDate()}</b></button>`}).join('')}</div>`;
  h+=`<div class="agw-hele"><div class="agw-hoek"><small>hele dag</small></div>${dagen.map(d=>{const k=ymd(d),M=agMomenten(k),Pi=S.postits.filter(p=>p.date===k),due=k>=nuK?agDue(d,k===nuK):0;
    return`<div class="agw-hc" data-drop="${k}">${M.map(x=>agMomentChip(x)).join('')}${due?`<span class="ag-due" title="Oefenkaarten om te herhalen">↻ ${due} herhalen</span>`:''}${Pi.map(p=>agPiHtml(p,'mini')).join('')}</div>`}).join('')}</div>`;
  h+=`<div class="agw-scroll" id="agScroll"><div class="agw-raster" style="--uh:${AG_PX}px"><div class="agw-uren">${uren.map(u=>`<span>${String(u).padStart(2,'0')}:00</span>`).join('')}</div>`;
  h+=dagen.map(d=>{const k=ymd(d),E=S.agenda.filter(e=>e.date===k).sort((a,b)=>agMin(a.time)-agMin(b.time));const kol=[];const pos=E.map(e=>{const s=agMin(e.time),en=s+agDuur(e);let c=kol.findIndex(x=>x<=s);if(c<0){c=kol.length;kol.push(en)}else kol[c]=en;return{e,s,en,c}});const nk=Math.max(1,kol.length);
    const nuLijn=k===nuK?(()=>{const n=new Date(),m=n.getHours()*60+n.getMinutes();return m>=AG_U0*60&&m<=AG_U1*60?`<div class="agw-nu" style="top:${(m-AG_U0*60)/60*AG_PX}px"></div>`:''})():'';
    return`<div class="agw-kol ${k===nuK?'nu':''} ${d.getDay()%6===0?'wkend':''}" data-kol="${k}">${uren.map(u=>`<div class="agw-slot" data-slot="${k}|${u}"></div>`).join('')}${nuLijn}
      ${pos.map(({e,s,en,c})=>{const top=Math.max(0,(s-AG_U0*60)/60*AG_PX),hg=Math.max(24,(en-s)/60*AG_PX-2);return`<button class="ag-ev ${e.done?'done':''} ${hg<40?'kort':''}" data-ev="${e.id}" style="top:${top}px;height:${hg}px;left:calc(${c/nk*100}% + 2px);width:calc(${100/nk}% - 4px);--k:${AG_KL[e.kind]||'var(--accent)'}"><b>${esc(e.title)}</b><small>${e.time}–${agTijd(en)} · ${e.kind}</small></button>`}).join('')}</div>`}).join('');
  return h+'</div></div>'}
function agScrollNu(){const s=$('#agScroll');if(!s)return;const n=new Date(),m=Math.max(AG_U0*60,Math.min(n.getHours()*60-90,(AG_U1-8)*60));const eerste=S.agenda.filter(e=>{const{start}=agBereik();return e.date>=ymd(start)&&e.date<=ymd(addDays(start,6))}).map(e=>agMin(e.time)).sort((a,b)=>a-b)[0];
  s.scrollTop=((eerste!=null?Math.min(eerste-60,m):m)-AG_U0*60)/60*AG_PX}
function agDue(d,vandaag){const eind=addDays(d,1).getTime();return vakCards().filter(c=>c.due<eind&&(vandaag||c.due>=d.getTime())).length}
const agMomentChip=x=>`<button class="ag-mom ${x.soort}" data-mom="${esc(x.id)}" title="${esc(oplSoortNaam(x.soort)+': '+x.naam+(x.vak&&x.soort!=='examen'?' · '+vakNaam(x.vak):''))}">${x.soort==='examen'?'★ ':''}${esc(oplSoortNaam(x.soort))}${x.vak&&x.soort!=='examen'?' · '+esc(vakNaam(x.vak)):''}</button>`;
/* ---- 4 weken en maand ---- */
function agRasterHtml(){const{start,dagen}=agBereik(),nuK=ymd(new Date()),P=oplPlan(),mnd=AGV.anker.getMonth(),max=AGV.view==='maand'?3:4;
  let h=`<div class="agr-kop"><span></span>${['ma','di','wo','do','vr','za','zo'].map(d=>`<span>${d}</span>`).join('')}</div><div class="agr-grid" style="--rijen:${dagen/7}">`;
  for(let w=0;w<dagen/7;w++){const ma=addDays(start,w*7),ow=oplWeek(P,ymd(ma));h+=`<div class="agr-wk"><b>${isoWeek(ma)}</b>${ow>=1&&ymd(ma)<=P.eind?`<small>O${ow}</small>`:''}</div>`;
    for(let i=0;i<7;i++){const d=addDays(ma,i),k=ymd(d),E=S.agenda.filter(e=>e.date===k).sort((a,b)=>a.time.localeCompare(b.time)),M=agMomenten(k),Pi=S.postits.filter(p=>p.date===k);
      const items=[...M.map(x=>agMomentChip(x)),...E.map(e=>`<button class="ag-chip ${e.done?'done':''}" data-ev="${e.id}" style="--k:${AG_KL[e.kind]||'var(--accent)'}"><i></i><span>${e.time}</span> ${esc(e.title)}</button>`)];
      const zicht=items.slice(0,max),rest=items.length-zicht.length;
      h+=`<div class="agr-dag ${k===nuK?'nu':''} ${AGV.view==='maand'&&d.getMonth()!==mnd?'buiten':''} ${i>4?'wkend':''}" data-drop="${k}" data-celdag="${k}"><div class="agr-dk"><button class="agr-nr" data-agdag="${k}" aria-label="${DAGV[d.getDay()]} ${d.getDate()} ${MAANDV[d.getMonth()]}">${d.getDate()===1?d.getDate()+' '+MAAND[d.getMonth()]:d.getDate()}</button></div>
        <div class="agr-items">${zicht.join('')}${rest>0?`<button class="ag-meer" data-agdag="${k}">+${rest} meer</button>`:''}</div>${Pi.length?`<div class="agr-pi">${Pi.slice(0,2).map(p=>agPiHtml(p,'mini')).join('')}${Pi.length>2?`<span class="ag-meer">+${Pi.length-2}</span>`:''}</div>`:''}</div>`}}
  return h+'</div>'}
/* ---- post-its ---- */
function agPiHtml(p,soort){return`<div class="ag-pi ${soort||''}" data-pi="${p.id}" role="button" tabindex="0" style="--pk:${PI_KL[p.kleur]||PI_KL.geel};--rot:${piDraai(p.id)}deg" aria-label="Post-it: ${esc(p.tekst||'leeg')}">${esc(p.tekst||'')}</div>`}
function agPiNieuw(datum){const p={id:'pi'+now().toString(36),tekst:'',kleur:'geel',date:datum||null,t:now()};S.postits.push(p);save();renderAgenda();agPiBewerk(p.id)}
function agPiBewerk(id){const p=S.postits.find(x=>x.id===id);if(!p)return;
  agPop(`<div class="agp-pi" style="--pk:${PI_KL[p.kleur]}"><textarea id="piT" rows="5" maxlength="400" placeholder="Schrijf je notitie…" aria-label="Tekst van de post-it">${esc(p.tekst)}</textarea></div>
    <div class="agp-kleur" role="radiogroup" aria-label="Kleur">${Object.entries(PI_KL).map(([k,c])=>`<button role="radio" aria-checked="${p.kleur===k}" aria-label="${k}" data-pik="${k}" style="background:${c}" class="${p.kleur===k?'on':''}"></button>`).join('')}</div>
    <label class="agp-l">Op dag<input class="in" type="date" id="piD" value="${p.date||''}"></label><p class="opl-sub" style="margin:0">Leeg laten = op het prikbord.</p>
    <div class="row"><button class="btn sm" id="piOk">Klaar</button><button class="act" id="piDel">Verwijderen</button></div>`,'Post-it');
  $('#piT').focus();$$('[data-pik]').forEach(b=>b.onclick=()=>{p.kleur=b.dataset.pik;$$('[data-pik]').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-checked',x===b)});$('.agp-pi').style.setProperty('--pk',PI_KL[p.kleur])});
  $('#piOk').onclick=()=>{p.tekst=$('#piT').value.trim();p.date=isYmd($('#piD').value)?$('#piD').value:null;if(!p.tekst)S.postits=S.postits.filter(x=>x.id!==p.id);save();agPopDicht();renderAgenda()};
  $('#piDel').onclick=()=>{S.postits=S.postits.filter(x=>x.id!==p.id);save();agPopDicht();renderAgenda()}}
/* ---- afspraak maken en bewerken ---- */
function agEvForm(e,nieuw){const soorten=['Les','Herhalen','Toets','Deadline'];
  agPop(`<input class="in agp-titel" id="evT1" value="${esc(e.title)}" placeholder="Titel van de afspraak" maxlength="120" aria-label="Titel">
    <div class="agp-rij"><label class="agp-l">Datum<input class="in" type="date" id="evD1" value="${e.date}"></label><label class="agp-l">Begin<input class="in" type="time" id="evS1" value="${e.time}" step="900"></label><label class="agp-l">Duur<select class="in" id="evU1">${[15,25,30,45,60,90,120].map(m=>`<option value="${m}" ${agDuur(e)===m?'selected':''}>${m<60?m+' min':m/60+' uur'}</option>`).join('')}</select></label></div>
    <div class="agp-soort" role="radiogroup" aria-label="Soort">${soorten.map(k=>`<button role="radio" aria-checked="${e.kind===k}" class="${e.kind===k?'on':''}" data-evk="${k}" style="--k:${AG_KL[k]}">${k}</button>`).join('')}</div>
    <textarea class="in" id="evN1" rows="2" maxlength="500" placeholder="Notitie (optioneel)" aria-label="Notitie">${esc(e.notitie||'')}</textarea>
    <div class="row"><button class="btn sm" id="evOk">${nieuw?'Toevoegen':'Opslaan'}</button>${nieuw?'':`${e.task&&S.tasks.some(t=>t.id===e.task)&&!e.done?'<button class="btn sm" id="evStart">Start opdracht</button>':''}<button class="btn ghost sm" id="evKlaar">${e.done?'Niet gedaan':'Afvinken'}</button><button class="act" id="evDel">Verwijderen</button>`}</div>`,nieuw?'Nieuwe afspraak':'Afspraak');
  let soort=e.kind;$$('[data-evk]').forEach(b=>b.onclick=()=>{soort=b.dataset.evk;$$('[data-evk]').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-checked',x===b)})});$('#evT1').focus();
  $('#evOk').onclick=()=>{const t=$('#evT1').value.trim();if(!t){$('#evT1').focus();return}const d=$('#evD1').value;if(!isYmd(d))return;
    Object.assign(e,{title:t,date:d,time:$('#evS1').value||'19:00',duur:+$('#evU1').value,kind:soort,notitie:$('#evN1').value.trim()});if(nieuw)S.agenda.push(e);save();agPopDicht();refreshAll()};
  const k=$('#evKlaar');if(k)k.onclick=()=>{e.done=!e.done;const t=S.tasks.find(x=>x.id===e.task);if(t)t.status=e.done?'done':'todo';save();agPopDicht();refreshAll()};
  const st=$('#evStart');if(st)st.onclick=()=>{agPopDicht();startTask(S.tasks.find(x=>x.id===e.task))};
  const dl=$('#evDel');if(dl)dl.onclick=()=>{S.agenda=S.agenda.filter(x=>x.id!==e.id);save();agPopDicht();refreshAll()}}
function agNieuw(datum,tijd){agEvForm({id:'e'+now(),date:datum||ymd(new Date()),time:tijd||S.profile.tijd||'19:00',kind:'Les',title:'',done:false},true)}
/* popover */
function agPop(html,titel){agPopDicht();const p=document.createElement('div');p.className='agp';p.id='agPop';p.setAttribute('role','dialog');p.setAttribute('aria-label',titel);
  p.innerHTML=`<div class="agp-k"><b>${esc(titel)}</b><button class="icobtn" id="agPopX" aria-label="Sluiten">✕</button></div>${html}`;document.body.append(p);
  const bg=document.createElement('div');bg.className='agp-bg';bg.id='agPopBg';document.body.append(bg);bg.onclick=agPopDicht;$('#agPopX').onclick=agPopDicht}
function agPopDicht(){['#agPop','#agPopBg'].forEach(s=>{const e=$(s);if(e)e.remove()})}
addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#agPop'))agPopDicht()});
/* ---- zijpaneel ---- */
let AG_MINI=null;
function agZij(){const z=$('#agZij');if(!z)return;const m0=AG_MINI||new Date(AGV.anker.getFullYear(),AGV.anker.getMonth(),1);AG_MINI=m0;const nuK=ymd(new Date()),st=maandagVan(m0),{start,dagen}=agBereik(),van=ymd(start),tot=ymd(addDays(start,dagen-1));
  let mini=`<div class="agm-k"><button class="icobtn" data-mini="-1" aria-label="Vorige maand">‹</button><b>${MAANDV[m0.getMonth()]} ${m0.getFullYear()}</b><button class="icobtn" data-mini="1" aria-label="Volgende maand">›</button></div><div class="agm-g">${['m','d','w','d','v','z','z'].map(x=>`<span class="agm-h">${x}</span>`).join('')}`;
  for(let i=0;i<42;i++){const d=addDays(st,i),k=ymd(d),heeft=S.agenda.some(e=>e.date===k)||agMomenten(k).length;mini+=`<button class="agm-d ${d.getMonth()!==m0.getMonth()?'buiten':''} ${k===nuK?'nu':''} ${k>=van&&k<=tot?'in':''}" data-agdag="${k}" aria-label="${d.getDate()} ${MAANDV[d.getMonth()]}">${d.getDate()}${heeft?'<i></i>':''}</button>`}
  mini+='</div>';
  const E=S.agenda.filter(e=>e.date===nuK).sort((a,b)=>a.time.localeCompare(b.time)),M=agMomenten(nuK),due=agDue(new Date(new Date().setHours(0,0,0,0)),true);
  const komend=S.agenda.filter(e=>e.date>nuK&&!e.done).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).slice(0,4);
  const bord=S.postits.filter(p=>!p.date);
  z.innerHTML=`<section class="ag-zk">${mini}</section>
    <section class="ag-zk"><h5>Vandaag</h5>${M.map(x=>`<div class="ag-vl"><span class="ag-mom ${x.soort}">${esc(oplSoortNaam(x.soort))}</span>${esc(x.naam)}</div>`).join('')}${E.length?E.map(e=>`<button class="ag-vl ${e.done?'done':''}" data-ev="${e.id}"><i style="background:${AG_KL[e.kind]}"></i><span>${e.time}</span>${esc(e.title)}</button>`).join(''):M.length?'':'<p class="opl-sub">Niets gepland vandaag.</p>'}${due?`<p class="ag-due">↻ ${due} kaarten om te herhalen</p>`:''}
      ${komend.length?`<h6>Binnenkort</h6>${komend.map(e=>`<button class="ag-vl" data-ev="${e.id}"><i style="background:${AG_KL[e.kind]}"></i><span>${fmtDay(e.date)}</span>${esc(e.title)}</button>`).join('')}`:''}</section>
    <section class="ag-zk ag-bord" data-drop="bord"><div class="ag-bk"><h5>Prikbord</h5><button class="act" id="agPiNieuw2">+ Post-it</button></div>${bord.length?`<div class="ag-bord-g">${bord.map(p=>agPiHtml(p,'groot')).join('')}</div>`:'<p class="opl-sub">Hang hier post-its op, of sleep ze naar een dag in de agenda.</p>'}</section>
    <section class="ag-zk ag-leg"><h5>Legenda</h5>${Object.entries(AG_KL).map(([k,c])=>`<span><i style="background:${c}"></i>${k}</span>`).join('')}<span><i class="mom-f"></i>Formatieve toets</span><span><i class="mom-s"></i>Summatieve toets</span></section>`;
  const b=$('#agPiNieuw2');if(b)b.onclick=()=>agPiNieuw(null)}
/* ---- slepen (muis en aanraken): afspraken naar een andere dag of tijd, post-its naar een dag of het prikbord ---- */
let AG_DR=null;
document.addEventListener('pointerdown',e=>{const v=$('#v-ag');if(!v||!v.classList.contains('show'))return;const it=e.target.closest('.ag-ev,.ag-chip,.ag-pi');if(!it||e.button>0)return;
  AG_DR={it,x:e.clientX,y:e.clientY,id:it.dataset.ev||it.dataset.pi,soort:it.dataset.pi?'pi':'ev',actief:false,pid:e.pointerId}});
document.addEventListener('pointermove',e=>{const D=AG_DR;if(!D)return;if(!D.actief){if(Math.hypot(e.clientX-D.x,e.clientY-D.y)<6)return;D.actief=true;D.geest=D.it.cloneNode(true);D.geest.classList.add('ag-geest');const r=D.it.getBoundingClientRect();D.dx=D.x-r.left;D.dy=D.y-r.top;D.geest.style.width=r.width+'px';D.geest.style.height=r.height+'px';document.body.append(D.geest);D.it.classList.add('ag-weg');document.body.classList.add('ag-sleept')}
  e.preventDefault();D.geest.style.left=(e.clientX-D.dx)+'px';D.geest.style.top=(e.clientY-D.dy)+'px';
  $$('.ag-doel').forEach(x=>x.classList.remove('ag-doel'));const t=agDoel(e.clientX,e.clientY,D.dy);if(t&&t.el)t.el.classList.add('ag-doel')},{passive:false});
document.addEventListener('pointerup',e=>{const D=AG_DR;AG_DR=null;if(!D)return;if(!D.actief){return}
  D.geest.remove();D.it.classList.remove('ag-weg');document.body.classList.remove('ag-sleept');$$('.ag-doel').forEach(x=>x.classList.remove('ag-doel'));D.gesleept=true;AG_KLIKWEG=Date.now();
  const t=agDoel(e.clientX,e.clientY,D.soort==='ev'&&D.it.classList.contains('ag-ev')?D.dy:0);if(!t)return;
  if(D.soort==='pi'){const p=S.postits.find(x=>x.id===D.id);if(!p)return;p.date=t.bord?null:t.datum||p.date;save();renderAgenda();return}
  const ev=S.agenda.find(x=>x.id===D.id);if(!ev||t.bord)return;if(t.datum)ev.date=t.datum;if(t.tijd!=null)ev.time=agTijd(t.tijd);save();refreshAll()});
let AG_KLIKWEG=0;
function agDoel(x,y,dy){const el=document.elementFromPoint(x,y);if(!el)return null;const bord=el.closest('[data-drop="bord"]');if(bord)return{bord:true,el:bord};
  const kol=el.closest('[data-kol]');if(kol){const r=kol.getBoundingClientRect(),m=AG_U0*60+Math.round(((y-(dy||0)-r.top)/AG_PX*60)/15)*15;return{datum:kol.dataset.kol,tijd:Math.max(AG_U0*60,Math.min(AG_U1*60-15,m)),el:kol}}
  const c=el.closest('[data-drop]');if(c)return{datum:c.dataset.drop,el:c};return null}
/* ---- klikken ---- */
document.addEventListener('click',e=>{const v=$('#v-ag');if(!v||!v.classList.contains('show'))return;if(Date.now()-AG_KLIKWEG<300){e.preventDefault();return}
  const ev=e.target.closest('[data-ev]');if(ev){const x=S.agenda.find(a=>a.id===ev.dataset.ev);if(x)agEvForm(x,false);return}
  const pi=e.target.closest('[data-pi]');if(pi){agPiBewerk(pi.dataset.pi);return}
  const mom=e.target.closest('[data-mom]');if(mom){OPL_SEL=mom.dataset.mom;go('vg');setTimeout(()=>{renderOpl();const d=$('#tlDet');if(d)d.scrollIntoView({block:'center'})},50);return}
  const dag=e.target.closest('[data-agdag]');if(dag){AGV.anker=parse(dag.dataset.agdag);if(AGV.view!=='week'&&!dag.classList.contains('agm-d')){AGV.view='week';S.profile.agView='week';save()}AG_MINI=null;renderAgenda();return}
  const mn=e.target.closest('[data-mini]');if(mn){AG_MINI=new Date(AG_MINI.getFullYear(),AG_MINI.getMonth()+(+mn.dataset.mini),1);agZij();return}
  const slot=e.target.closest('[data-slot]');if(slot){const[k,u]=slot.dataset.slot.split('|');const r=slot.getBoundingClientRect(),half=e.clientY-r.top>r.height/2?30:0;agNieuw(k,agTijd(+u*60+half));return}
  const cel=e.target.closest('[data-celdag]');if(cel&&!e.target.closest('button')){agNieuw(cel.dataset.celdag);return}
  const hc=e.target.closest('.agw-hc');if(hc&&!e.target.closest('button,.ag-pi')){agPiNieuw(hc.dataset.drop);return}});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('.ag-pi')){e.preventDefault();agPiBewerk(e.target.dataset.pi)}});
function agStap(r){const a=AGV.anker;AGV.anker=AGV.view==='maand'?new Date(a.getFullYear(),a.getMonth()+r,1):addDays(a,r*(AGV.view==='4w'?28:7));AG_MINI=null;renderAgenda()}
$('#agPrev').onclick=()=>agStap(-1);$('#agNext').onclick=()=>agStap(1);$('#agVandaag').onclick=()=>{AGV.anker=new Date();AGV.anker.setHours(0,0,0,0);AG_MINI=null;renderAgenda()};
$('#agViews').onclick=e=>{const b=e.target.closest('[data-agv]');if(!b)return;AGV.view=b.dataset.agv;S.profile.agView=AGV.view;save();renderAgenda()};
$('#agNieuw').onclick=()=>agNieuw(AGV.view==='week'&&ymd(AGV.anker)!==ymd(new Date())?ymd(maandagVan(AGV.anker)):ymd(new Date()));
$('#agPiNieuw').onclick=()=>agPiNieuw(null);
/* ================= Groepschat: iedereen die de app opent, chat met elkaar =================
   Realtime via een WebSocket naar de server (Cloudflare Durable Object). Alleen tekst. */
const GC={ws:null,berichten:[],online:[],verbonden:false,poging:0,ongelezen:0,typen:{},laatstTypen:0,ping:null};
const gcId=()=>String(S.agentId||'').replace(/[^a-z0-9]/gi,'').slice(0,24)||'anon';
const gcNaam=()=>{let n='';try{n=localStorage.getItem('aid-groep-naam')||''}catch(e){}return n||S.profile.naam||''};
const gcKleur=id=>{const h=[...String(id)].reduce((a,c)=>(a*31+c.charCodeAt(0))%360,7);return h};
const gcIni=n=>String(n||'?').split(/\s+/).filter(w=>/^\p{L}/u.test(w)).slice(0,2).map(x=>x[0]).join('').toUpperCase()||'?';
const gcLink=t=>esc(t).replace(/https?:\/\/[^\s<]+/g,u=>`<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`).replace(/\n/g,'<br>');
function gcVerbind(){if(GC.ws&&GC.ws.readyState<2)return;
  const u=agCfg().url.replace(/^http/,'ws').replace(/\/$/,'')+`/v1/groep/ws?naam=${encodeURIComponent(gcNaam()||'Meelezer')}&id=${gcId()}`;let ws;try{ws=new WebSocket(u)}catch(e){return gcOpnieuw()}GC.ws=ws;
  ws.onopen=()=>{GC.verbonden=true;GC.poging=0;clearInterval(GC.ping);GC.ping=setInterval(()=>{try{ws.send('{"t":"ping"}')}catch(e){}},45000);gcRender()};
  ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(er){return}
    if(m.t==='geschiedenis'){GC.berichten=m.berichten||[];gcRender(true)}
    else if(m.t==='bericht'){GC.berichten.push(m.bericht);if(GC.berichten.length>300)GC.berichten.shift();delete GC.typen[m.bericht.van];if(m.bericht.van!==gcId()&&!gcZichtbaar())GC.ongelezen++;gcRender(true)}
    else if(m.t==='weg'){GC.berichten=GC.berichten.filter(b=>b.id!==m.id);gcRender()}
    else if(m.t==='online'){GC.online=m.wie||[];gcRender()}
    else if(m.t==='typen'&&m.id!==gcId()){GC.typen[m.id]={naam:m.naam,t:Date.now()};gcTypRender();setTimeout(gcTypRender,4200)}
    else if(m.t==='fout')agToast(m.tekst)};
  ws.onclose=()=>{GC.verbonden=false;clearInterval(GC.ping);gcRender();gcOpnieuw()};ws.onerror=()=>{}}
function gcOpnieuw(){clearTimeout(GC.her);GC.her=setTimeout(gcVerbind,Math.min(30000,1500*2**GC.poging++))}
const gcZichtbaar=()=>!document.hidden&&(!!document.querySelector('#v-groep.show')||(window.ISZAK&&typeof ZT!=='undefined'&&ZT==='groep'));
function gcStuur(tekst){tekst=String(tekst||'').trim();if(!tekst)return false;if(!GC.ws||GC.ws.readyState!==1){agToast('Geen verbinding met de groepschat. Even geduld, hij verbindt opnieuw.');return false}
  GC.ws.send(JSON.stringify({t:'bericht',tekst:tekst.slice(0,1000)}));return true}
function gcBadge(){const n=GC.ongelezen;$$('[data-g="groep"] .gc-badge,[data-zt="groep"] .gc-badge').forEach(b=>{b.textContent=n>99?'99+':n;b.hidden=!n})}
function gcTypRender(){const nu=Date.now(),wie=Object.values(GC.typen).filter(x=>nu-x.t<4000).map(x=>x.naam);$$('.gc-typt').forEach(el=>el.textContent=wie.length?`${wie.slice(0,2).join(' en ')}${wie.length>2?' en anderen':''} ${wie.length===1?'typt':'typen'}…`:'')}
function gcLijst(){const ik=gcId();let h='',vorige='',vorigeVan='',vorigeT=0;
  for(const b of GC.berichten){const d=new Date(b.ts),dag=ymd(d);if(dag!==vorige){h+=`<div class="gc-dag"><span>${dag===ymd(new Date())?'Vandaag':dag===ymd(addDays(new Date(),-1))?'Gisteren':DAGV[d.getDay()]+' '+d.getDate()+' '+MAANDV[d.getMonth()]}</span></div>`;vorige=dag;vorigeVan=''}
    const eigen=b.van===ik,reeks=b.van===vorigeVan&&b.ts-vorigeT<300000;vorigeVan=b.van;vorigeT=b.ts;
    h+=`<div class="gc-m ${eigen?'eigen':''} ${reeks?'reeks':''}" data-gcm="${b.id}">${eigen?'':`<span class="gc-av" style="--c:${gcKleur(b.van)}" aria-hidden="true">${reeks?'':esc(gcIni(b.naam))}</span>`}
      <div class="gc-b">${!eigen&&!reeks?`<b class="gc-n" style="--gch:${gcKleur(b.van)}">${esc(b.naam)}</b>`:''}<div class="gc-t">${gcLink(b.tekst)}</div><span class="gc-tijd">${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}${eigen?`<button class="gc-weg" data-gcweg="${b.id}" aria-label="Bericht verwijderen" title="Verwijderen">✕</button>`:''}</span></div></div>`}
  return h||`<div class="gc-leeg"><b>Nog geen berichten</b><p>Zeg hallo tegen de andere lerenden. Iedereen die de app gebruikt, leest mee.</p></div>`}
function gcRender(naarOnder){gcBadge();const el=$('#gcBody'),zk=window.ISZAK&&typeof ZT!=='undefined'&&ZT==='groep'?$('#zkMain'):null;
  if(gcZichtbaar()){GC.ongelezen=0;gcBadge()}
  for(const doel of [el,zk].filter(Boolean)){const lijst=doel.querySelector('.gc-lijst');
    if(!doel.querySelector('.gc')){doel.innerHTML=gcSkelet(doel===zk)}
    const st=doel.querySelector('.gc-st');if(st)st.innerHTML=GC.verbonden?`<i class="dot ok"></i>${GC.online.length} online`:'<i class="dot"></i>verbinden…';
    const on=doel.querySelector('.gc-online');if(on)on.innerHTML=GC.online.map(o=>`<li><span class="gc-av" style="--c:${gcKleur(o.id)}">${esc(gcIni(o.naam))}</span>${esc(o.naam)}${o.id===gcId()?' <small>(jij)</small>':''}</li>`).join('')||'<li class="muted">Niemand online</li>';
    const L=doel.querySelector('.gc-lijst'),onder=L.scrollHeight-L.scrollTop-L.clientHeight<80;L.innerHTML=gcLijst();if(!lijst||(naarOnder&&onder))L.scrollTop=L.scrollHeight;
    const nm=doel.querySelector('.gc-naamvak');if(nm)nm.hidden=!!gcNaam();const inv=doel.querySelector('.gc-in');if(inv)inv.hidden=!gcNaam()}}
function gcSkelet(compact){return`<div class="gc ${compact?'compact':''}"><div class="gc-hoofd"><div class="gc-hk"><div><h3>Groepschat</h3><small class="gc-st"></small></div><button class="act" data-gcnaam>Naam: <b>${esc(gcNaam()||'kies')}</b></button></div>
    <p class="gc-let">Iedereen die A.I.D, Agent gebruikt, leest mee. Deel geen privégegevens. Berichten blijven 30 dagen bewaard; je eigen berichten kun je verwijderen.</p>
    <div class="gc-lijst" role="log" aria-live="polite" aria-label="Berichten"></div><div class="gc-typt" aria-live="polite"></div>
    <form class="gc-naamvak" data-gcnaamform hidden><label>Hoe heet je in de groepschat?<input class="in" name="n" maxlength="30" placeholder="Bijv. je voornaam" autocomplete="nickname"></label><button class="btn sm">Meedoen</button></form>
    <form class="gc-in" data-gcform><textarea class="in" name="t" rows="1" maxlength="1000" placeholder="Bericht aan de groep…" aria-label="Bericht aan de groep"></textarea><button class="btn" aria-label="Versturen">➤</button></form></div>
    ${compact?'':'<aside class="gc-zij"><h5>Online</h5><ul class="gc-online"></ul></aside>'}</div>`}
document.addEventListener('submit',e=>{const f=e.target;if(f.matches('[data-gcform]')){e.preventDefault();if(gcStuur(f.t.value)){f.t.value='';f.t.style.height=''}}
  if(f.matches('[data-gcnaamform]')){e.preventDefault();const n=f.n.value.trim().slice(0,30);if(!n)return f.n.focus();try{localStorage.setItem('aid-groep-naam',n)}catch(er){}if(GC.ws&&GC.ws.readyState===1)GC.ws.send(JSON.stringify({t:'naam',naam:n}));else gcVerbind();$$('.gc').forEach(g=>g.parentElement.innerHTML='');gcRender(true);setTimeout(()=>{const t=$('.gc-in textarea');if(t)t.focus()},50)}});
document.addEventListener('keydown',e=>{const t=e.target;if(!t.matches||!t.matches('.gc-in textarea'))return;if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();t.form.requestSubmit();return}
  if(Date.now()-GC.laatstTypen>2500&&GC.ws&&GC.ws.readyState===1){GC.laatstTypen=Date.now();GC.ws.send('{"t":"typen"}')}});
document.addEventListener('input',e=>{if(e.target.matches&&e.target.matches('.gc-in textarea')){const t=e.target;t.style.height='';t.style.height=Math.min(140,t.scrollHeight)+'px'}});
document.addEventListener('click',e=>{const w=e.target.closest('[data-gcweg]');if(w){if(confirm('Dit bericht verwijderen voor iedereen?')&&GC.ws&&GC.ws.readyState===1)GC.ws.send(JSON.stringify({t:'verwijder',id:w.dataset.gcweg}));return}
  if(e.target.closest('[data-gcnaam]')){const n=prompt('Je naam in de groepschat:',gcNaam());if(n&&n.trim()){try{localStorage.setItem('aid-groep-naam',n.trim().slice(0,30))}catch(er){}if(GC.ws&&GC.ws.readyState===1)GC.ws.send(JSON.stringify({t:'naam',naam:n.trim().slice(0,30)}));else gcVerbind();$$('.gc').forEach(g=>g.parentElement.innerHTML='');gcRender(true)}}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(!GC.ws||GC.ws.readyState>1)gcVerbind();if(gcZichtbaar()){GC.ongelezen=0;gcBadge()}}});
setTimeout(gcVerbind,3000);
/* ================= Evaluatie en gebruik (testpanel) =================
   Gebruik wordt lokaal en anoniem geteld per onderdeel. Na 5 actieve leerdagen, en daarna elke 14 dagen,
   vraagt Voortgang om een korte evaluatie (ook altijd te openen via Instellingen). Alles staat in de
   back-up en in de Producten-map, zodat de begeleider de resultaten kan verzamelen. */
if(!S.gebruik)S.gebruik={schermen:{},acties:{},sinds:ymd(new Date())};
if(!Array.isArray(S.evaluaties))S.evaluaties=[];
const gebruikTel=(soort,naam)=>{if(!naam)return;const g=S.gebruik[soort]||(S.gebruik[soort]={});g[naam]=(g[naam]||0)+1};
const EV_VRAGEN=[['duidelijk','De app is duidelijk en overzichtelijk'],['nikita','Nikita helpt me echt verder'],['vooruitblik','De vooruitblik en de tijdlijn helpen me plannen'],['oefenen','Oefenen en opdrachten passen bij mijn niveau'],['motivatie','Ik ben gemotiveerder om te leren dan zonder de app']];
const actieveDagen=()=>Object.keys(S.log||{}).filter(k=>S.log[k]>0).length;
function evalNodig(){if(!S.evaluaties.length)return actieveDagen()>=5;const l=S.evaluaties.at(-1);return(parse(ymd(new Date()))-parse(l.d))/DAY>=14&&actieveDagen()>=5}
function evalHtml(inline){return`<form class="ev-form" data-evform>${inline?`<div class="ev-k"><div><h4 class="coach-h">Hoe bevalt A.I.D, Agent?</h4><p class="opl-sub">Twee minuten, helpt om de app beter te maken. Je antwoorden blijven op dit apparaat en komen in je back-up.</p></div><button type="button" class="act" data-evlater>Later</button></div>`:''}
  ${EV_VRAGEN.map(([k,v])=>`<fieldset class="ev-v"><legend>${v}</legend><div class="ev-schaal" role="radiogroup">${[1,2,3,4,5].map(n=>`<label><input type="radio" name="${k}" value="${n}" required><span>${n}</span></label>`).join('')}</div><div class="ev-uiteind"><span>helemaal oneens</span><span>helemaal eens</span></div></fieldset>`).join('')}
  <label class="ev-open">Wat vind je het nuttigst?<textarea class="in" name="best" rows="2" maxlength="600"></textarea></label>
  <label class="ev-open">Wat zou je verbeteren of weglaten?<textarea class="in" name="beter" rows="2" maxlength="600"></textarea></label>
  <div class="row"><button class="btn sm" type="submit">Versturen</button></div></form>`}
function renderEval(){const el=$('#evalVG');if(!el)return;const nodig=evalNodig()&&!(S.gebruik.later&&now()-S.gebruik.later<3*DAY);el.hidden=!nodig;if(nodig&&!el.querySelector('form'))el.innerHTML=evalHtml(true)}
function evalOpslaan(f){const d={d:ymd(new Date()),scores:Object.fromEntries(EV_VRAGEN.map(([k])=>[k,+((f.querySelector(`[name="${k}"]:checked`)||{}).value||0)])),best:f.best.value.trim(),beter:f.beter.value.trim(),dagen:actieveDagen(),gebruik:JSON.parse(JSON.stringify(S.gebruik))};
  if(EV_VRAGEN.some(([k])=>!d.scores[k]))return agToast('Kies bij elke stelling een cijfer van 1 tot 5.');S.evaluaties.push(d);save();closeModal();const el=$('#evalVG');if(el){el.innerHTML='';el.hidden=true}agToast('Dank je wel! Je evaluatie is bewaard.');refreshAll()}
document.addEventListener('submit',e=>{const f=e.target.closest('[data-evform]');if(!f)return;e.preventDefault();evalOpslaan(f)});
document.addEventListener('click',e=>{if(e.target.closest('[data-evlater]')){S.gebruik.later=now();save();renderEval()}if(e.target.closest('#evalOpen'))modal('Evaluatie',evalHtml(false))});
/* ---------- offline, installeren, blijvende opslag en gedeelde bestanden ---------- */
if('serviceWorker' in navigator&&location.protocol==='https:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
if(navigator.storage&&navigator.storage.persist)navigator.storage.persisted().then(p=>{if(!p)return navigator.storage.persist()}).catch(()=>{});
let ZDEEL=[];
async function zGedeeld(){if(!/[?&]gedeeld=1/.test(location.search)||!('caches' in window))return;history.replaceState(null,'',location.pathname);
  try{const c=await caches.open('aid-gedeeld'),ks=await c.keys(),F=[];
    for(const k of ks){const r=await c.match(k);if(!r)continue;const b=await r.blob();if(/\/tekst$/.test(k.url))F.push(new File([b],'Gedeelde tekst.txt',{type:'text/plain'}));else F.push(new File([b],decodeURIComponent(r.headers.get('X-Naam')||'bestand'),{type:b.type}));await c.delete(k)}
    if(!F.length)return;if(!window.ISZAK){agToast(`${F.length} gedeeld ${F.length===1?'bestand':'bestanden'} ontvangen. Leg ze vast via de Zakmodus op je telefoon of voeg ze toe via Lesstof of Portfolio.`);return}
    if(!zSleutel()){agToast('Koppel eerst je telefoon met je laptop (QR-code bij Instellingen op de laptop); deel het bestand daarna opnieuw.');return}
    ZT='vastleggen';zRender();ZDEEL=F.slice(1);zFormulier(F[0]);if(ZDEEL.length)agToast(`${F.length} bestanden gedeeld; je legt ze één voor één vast.`)}catch(e){}}
syncProfile();refreshAll();nextCard();deskInit();loadSourceTexts();document.body.append($('#chatWin'));go("vg");if(CW().open)chatToggle(true);setTimeout(agentSessieStart,1500);
OPEN.stap(1,'klaar');OPEN.stap(2,'bezig');OPEN.doel(55);
(async()=>{let ai='';try{const ctrl=new AbortController(),to=setTimeout(()=>ctrl.abort(),2600);const r=await fetch(agCfg().url.replace(/\/$/,'')+'/v1/status',{signal:ctrl.signal});clearTimeout(to);const d=await r.json();ai=r.ok&&d.ok?String(d.model||''):''}catch(e){}
  OPEN.stap(2,ai?'klaar':'fout',ai?`${BN()} (AI) verbonden · ${/deepseek/i.test(ai)?'DeepSeek':'Workers AI'}`:`${BN()} (AI) nu niet bereikbaar · de app werkt gewoon`);OPEN.doel(80);
  OPEN.stap(3,'bezig');try{if(typeof vsVak==='function')S.vakken.forEach(v=>vsVak(v.id))}catch(e){}OPEN.stap(3,'klaar');OPEN.doel(95);OPEN.klaar()})();
if(window.ISZAK){tourClose();zakStart();const h=location.hash.slice(1);if(['vastleggen','nikita','opnemen','groep','overzicht'].includes(h)){ZT=h;zRender();history.replaceState(null,'',location.pathname)}}
zGedeeld();
(function(){let t=null;try{t=JSON.parse(localStorage.getItem(TOUR_KEY))}catch(e){}if(!window.ISZAK&&(!t||!t.done))setTimeout(()=>{if(!window.ISZAK)tourStart(t&&t.step||0)},600)})();

$('#dicKnop').onclick=()=>{if(!LIVE||!LIVE.el||!document.contains(LIVE.el)||LIVE.el.disabled){liveWeg();return}const aan=$('#dot').classList.contains('rec');LIVE.el.click();if(!aan){const t=LIVE.el.closest('.box,.composer,.card');const v=t&&t.querySelector('textarea');if(v)v.focus()}};
