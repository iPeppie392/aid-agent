/* A.I.D, Agent — CCNA 1: Introduction to Networks (Cisco Networking Academy, CCNA v7)
   Opbouw volgens de NetAcad-cursus: 17 modules, per module een quiz (formatief), zes checkpoint-examens
   (module group exams), een oefen-eindexamen en een oefen-PTSA (Packet Tracer Skills Assessment),
   en tot slot het eindexamen en de PTSA (summatief). Dit bestand voegt toe:
   - het vak CCNA 1 met 47 onderwerpen en oefenkaarten (leerlijn, lessen met Nikita, oefenen);
   - alle toetsmomenten in de toetsmatrijs (volledig aan te passen via Toetsmatrijs beheren);
   - het overzicht CCNA 1 met modules, Packet Tracer-activiteiten en labs om af te vinken;
   - de Subnettrainer en de IOS-trainer.
   De officiële quizzen, examens en Packet Tracer-bestanden staan op netacad.com; uitslagen vul je in op Voortgang. */
(function () {
const CC = 'ccna1';
/* ---------- de 17 modules ---------- */
const CC_MODS = [
  {n:1,t:'Networking Today',nl:'Netwerken vandaag',doel:'Legt uit hoe netwerken zijn opgebouwd, welke soorten verbindingen er zijn en wat een betrouwbaar netwerk kenmerkt.',
   act:['PT 1.0.5 Logical and Physical Mode Exploration','PT 1.5.7 Network Representation','Lab 1.9.3 Research IT and Networking Job Opportunities']},
  {n:2,t:'Basic Switch and End Device Configuration',nl:'Basisconfiguratie switch en eindapparaten',doel:'Configureert een switch en eindapparaten met de basisinstellingen in Cisco IOS en test de verbinding.',
   act:['PT 2.3.7 Navigate the IOS','Lab 2.3.8 Navigate the IOS by Using Tera Term for Console Connectivity','PT 2.5.5 Configure Initial Switch Settings','PT 2.7.6 Implement Basic Connectivity','PT 2.9.1 Basic Switch and End Device Configuration','Lab 2.9.2 Basic Switch and End Device Configuration']},
  {n:3,t:'Protocols and Models',nl:'Protocollen en modellen',doel:'Legt uit hoe protocollen, standaarden en de OSI- en TCP/IP-modellen communicatie mogelijk maken.',
   act:['Class Activity 3.0.3 Design a Communications System','Lab 3.4.4 Research Networking Standards','PT 3.5.5 Investigate the TCP/IP and OSI Models in Action','Lab 3.7.9 Install Wireshark','Lab 3.7.10 Use Wireshark to View Network Traffic']},
  {n:4,t:'Physical Layer',nl:'Fysieke laag',doel:'Kiest de juiste bekabeling of draadloze verbinding en legt bandbreedte en doorvoer uit.',
   act:['PT 4.6.5 Connect a Wired and Wireless LAN','Lab 4.6.6 View Wired and Wireless NIC Information','PT 4.7.1 Physical Layer Exploration (Physical Mode)','PT 4.7.2 Connect the Physical Layer']},
  {n:5,t:'Number Systems',nl:'Talstelsels',doel:'Rekent vlot tussen binaire, decimale en hexadecimale getallen.',act:[]},
  {n:6,t:'Data Link Layer',nl:'Datalinklaag',doel:'Legt uit hoe de datalinklaag frames maakt en hoe apparaten het medium delen.',act:[]},
  {n:7,t:'Ethernet Switching',nl:'Ethernet-switching',doel:'Legt uit hoe een switch MAC-adressen leert en frames doorstuurt.',
   act:['Lab 7.1.6 Use Wireshark to Examine Ethernet Frames','Lab 7.2.7 View Network Device MAC Addresses','Lab 7.3.7 View the Switch MAC Address Table']},
  {n:8,t:'Network Layer',nl:'Netwerklaag',doel:'Legt uit hoe IPv4 en IPv6 pakketten adresseren en hoe hosts en routers routeren.',act:[]},
  {n:9,t:'Address Resolution',nl:'Adresresolutie',doel:'Legt uit hoe ARP en IPv6 Neighbor Discovery IP-adressen koppelen aan MAC-adressen.',
   act:['PT 9.1.3 Identify MAC and IP Addresses','PT 9.2.9 Examine the ARP Table','PT 9.3.4 IPv6 Neighbor Discovery']},
  {n:10,t:'Basic Router Configuration',nl:'Basisconfiguratie router',doel:'Configureert een router met basisinstellingen, interfaces en een standaardgateway.',
   act:['PT 10.1.4 Configure Initial Router Settings','PT 10.3.4 Connect a Router to a LAN','PT 10.3.5 Troubleshoot Default Gateway Issues','PT 10.4.3 Basic Device Configuration','Lab 10.4.4 Build a Switch and Router Network']},
  {n:11,t:'IPv4 Addressing',nl:'IPv4-adressering',doel:'Berekent en ontwerpt IPv4-adresplannen met subnetten en VLSM.',
   act:['PT 11.5.5 Subnet an IPv4 Network','Lab 11.6.6 Calculate IPv4 Subnets','PT 11.7.5 Subnetting Scenario','PT 11.9.3 VLSM Design and Implementation Practice','PT 11.10.1 Design and Implement a VLSM Addressing Scheme','Lab 11.10.2 Design and Implement a VLSM Addressing Scheme']},
  {n:12,t:'IPv6 Addressing',nl:'IPv6-adressering',doel:'Noteert, kent en configureert IPv6-adressen, ook dynamisch en in subnetten.',
   act:['PT 12.6.6 Configure IPv6 Addressing','Lab 12.7.4 Identify IPv6 Addresses','PT 12.9.1 Implement a Subnetted IPv6 Addressing Scheme','Lab 12.9.2 Configure IPv6 Addresses on Network Devices']},
  {n:13,t:'ICMP',nl:'ICMP',doel:'Gebruikt ICMP, ping en traceroute om verbindingen te testen en fouten te vinden.',
   act:['PT 13.2.6 Verify IPv4 and IPv6 Addressing','PT 13.2.7 Use Ping and Traceroute to Test Network Connectivity','PT 13.3.1 Use ICMP to Test and Correct Network Connectivity','Lab 13.3.2 Use Ping and Traceroute to Test Network Connectivity']},
  {n:14,t:'Transport Layer',nl:'Transportlaag',doel:'Vergelijkt TCP en UDP en legt poortnummers en betrouwbare verbindingen uit.',act:['PT 14.8.1 TCP and UDP Communications']},
  {n:15,t:'Application Layer',nl:'Applicatielaag',doel:'Legt uit hoe web, e-mail, DNS, DHCP en bestandsdeling werken.',act:['Lab 15.4.8 Observe DNS Resolution']},
  {n:16,t:'Network Security Fundamentals',nl:'Basis netwerkbeveiliging',doel:'Herkent bedreigingen en beveiligt netwerkapparaten, onder meer met sterke wachtwoorden en SSH.',
   act:['Lab 16.2.6 Research Network Security Threats','PT 16.4.6 Configure Secure Passwords and SSH','Lab 16.4.7 Configure Network Devices with SSH','PT 16.5.1 Secure Network Devices','Lab 16.5.2 Secure Network Devices']},
  {n:17,t:'Build a Small Network',nl:'Een klein netwerk bouwen',doel:'Ontwerpt, bouwt, test en verbetert een klein netwerk.',
   act:['Lab 17.4.6 Test Network Latency with Ping and Traceroute','PT 17.5.9 Interpret show Command Output','PT 17.7.7 Troubleshoot Connectivity Issues','Lab 17.8.1 Design and Build a Small Network','PT 17.8.2 Skills Integration Challenge','PT 17.8.3 Troubleshooting Challenge']}];
const CC_GROEPEN = [
  {id:'cc-g1',mods:[1,2,3],t:'Basic Network Connectivity and Communications',week:2},
  {id:'cc-g2',mods:[4,5,6,7],t:'Ethernet Concepts',week:4},
  {id:'cc-g3',mods:[8,9,10],t:'Communicating Between Networks',week:6},
  {id:'cc-g4',mods:[11,12,13],t:'IP Addressing',week:8},
  {id:'cc-g5',mods:[14,15],t:'Network Application Communications',week:9},
  {id:'cc-g6',mods:[16,17],t:'Building and Securing a Small Network',week:10}];
/* in welke week en op welke dag (0 = maandag) de quiz van elke module valt, bij een vak van 12 weken */
const CC_QUIZ = {1:[1,1],2:[1,3],3:[2,2],4:[3,1],5:[3,3],6:[4,1],7:[4,3],8:[5,1],9:[5,3],10:[6,2],11:[7,3],12:[8,1],13:[8,3],14:[9,1],15:[9,3],16:[10,1],17:[10,3]};

/* ---------- onderwerpen: [onderwerp, module, vraag, antwoord, voorbeeld, waarom het ertoe doet] ---------- */
const SEED_CC = [
 ['Netwerkonderdelen en topologieën',1,'Uit welke onderdelen bestaat een netwerk, en wat is het verschil tussen een LAN en een WAN?',
  'Eindapparaten (hosts) zoals pc’s, laptops, telefoons en servers zijn de bron of bestemming van berichten. Tussenliggende apparaten (switches, routers, access points en firewalls) verbinden de eindapparaten en sturen verkeer door. Media zijn koper, glasvezel en draadloos. Een LAN beslaat een klein gebied, zoals een gebouw, en wordt door één organisatie beheerd. Een WAN verbindt LAN’s over grote afstand, meestal via een provider. Een fysieke topologie laat zien waar apparaten en kabels zich bevinden; een logische topologie laat poorten en adressering zien.',
  'Op een kazerne verbindt een switch de pc’s in één gebouw (LAN); een router verbindt dat LAN via een provider met een andere locatie (WAN).','Wie de onderdelen en topologieën kent, kan elk netwerkschema lezen en weet waar hij moet zoeken als iets niet werkt.'],
 ['Internetverbindingen',1,'Hoe sluit je een thuis- of klein kantoor aan op internet, en hoe doen bedrijven dat?',
  'Thuis en kleine kantoren gebruiken meestal kabel (via de coaxkabel van de tv-provider), DSL (via de telefoonlijn), mobiel internet (4G/5G) of satelliet. Bedrijven gebruiken daarnaast zakelijke verbindingen zoals vaste huurlijnen (leased lines), Metro Ethernet en zakelijke DSL, met meer bandbreedte en garanties. Een convergent netwerk vervoert data, spraak en video over één infrastructuur.',
  'Een klein kantoor heeft glasvezel of kabel als hoofdverbinding en 4G als reserve; een bedrijf koppelt zijn locaties met Metro Ethernet.','De keuze van de verbinding bepaalt snelheid, kosten en betrouwbaarheid van alles wat erachter zit.'],
 ['Betrouwbare netwerken en trends',1,'Welke vier kenmerken heeft een betrouwbaar netwerk, en welke trends veranderen netwerken?',
  'Een betrouwbaar netwerk is fouttolerant (meerdere paden, packet switching), schaalbaar (kan groeien zonder de bestaande gebruikers te hinderen), biedt Quality of Service (voorrang voor spraak en video) en is veilig (vertrouwelijkheid, integriteit en beschikbaarheid: CIA). Belangrijke trends zijn BYOD (eigen apparaten), online samenwerken, video, cloud computing (public, private, hybrid en community), netwerken via het stroomnet (powerline) en draadloos breedband.',
  'Valt in een fouttolerant netwerk één verbinding uit, dan kiezen de pakketten automatisch een andere route.','Deze vier kenmerken zijn de meetlat voor elk netwerkontwerp dat je later maakt.'],
 ['Cisco IOS: toegang en modi',2,'Hoe krijg je toegang tot een Cisco-apparaat, en welke opdrachtmodi kent IOS?',
  'Toegang gaat via de console (een kabel direct aan het apparaat, ook zonder netwerk), via SSH (versleuteld over het netwerk) of via Telnet (onversleuteld, niet meer gebruiken). De modi: user EXEC (prompt Switch>, alleen bekijken), privileged EXEC (Switch#, via enable), global configuration (Switch(config)#, via configure terminal) en submodi zoals line (Switch(config-line)#) en interface (Switch(config-if)#). Met exit ga je één niveau terug, met end of Ctrl+Z direct naar privileged EXEC. Het vraagteken (?) geeft hulp, Tab maakt een opdracht af en opdrachten mag je afkorten zolang ze eenduidig zijn.',
  'Switch> enable → Switch# configure terminal → Switch(config)# interface vlan 1 → Switch(config-if)#','Zonder de modi te kennen kun je geen enkel Cisco-apparaat configureren.'],
 ['Basisconfiguratie van een switch',2,'Welke basisinstellingen geef je een nieuwe switch, en hoe sla je ze op?',
  'Je geeft het apparaat een naam (hostname), beveiligt de privileged EXEC-modus met enable secret, beveiligt de console (line console 0, password, login) en de virtuele lijnen (line vty 0 15, password, login), versleutelt de wachtwoorden in de configuratie met service password-encryption en zet een waarschuwing met banner motd. De actieve configuratie (running-config) staat in RAM en verdwijnt bij een herstart; met copy running-config startup-config sla je hem op in NVRAM.',
  'hostname S1 · enable secret class · line console 0 · password cisco · login · service password-encryption · banner motd #Alleen bevoegd personeel# · copy running-config startup-config','Een niet-beveiligde switch is een open deur; en een niet-opgeslagen configuratie ben je na een stroomstoring kwijt.'],
 ['IP-adressen op switch en eindapparaten',2,'Hoe geef je een switch een IP-adres voor beheer, en hoe krijgt een eindapparaat zijn adres?',
  'Een switch krijgt een beheeradres op een virtuele interface (SVI): interface vlan 1, ip address 192.168.1.2 255.255.255.0 en no shutdown. Om vanuit een ander netwerk beheerd te worden, krijgt de switch een standaardgateway: ip default-gateway 192.168.1.1. Een eindapparaat krijgt een IP-adres, subnetmasker, standaardgateway en DNS-server statisch (handmatig) of automatisch via DHCP. Controleren doe je met ipconfig (Windows), show ip interface brief (IOS) en ping.',
  'Een pc met 192.168.1.10/24 en gateway 192.168.1.1 kan de switch op 192.168.1.2 pingen.','Zonder adressering is er geen beheer op afstand en geen communicatie tussen apparaten.'],
 ['Protocollen en standaarden',3,'Wat regelen protocollen, en welke organisaties maken de standaarden?',
  'Protocollen leggen afspraken vast over codering, opmaak en inkapseling, berichtgrootte, timing (flow control, time-outs, toegangsmethode) en afleveropties: unicast (één ontvanger), multicast (een groep) en broadcast (iedereen). Belangrijke organisaties: IEEE (Ethernet 802.3, wifi 802.11), IETF (RFC’s, de TCP/IP-protocollen), ISO (het OSI-model), ICANN en IANA (IP-adressen, domeinnamen en poortnummers), TIA/EIA (bekabeling) en ITU-T (telecommunicatie).',
  'Een webpagina gebruikt HTTP (applicatie), TCP (transport), IP (netwerk) en Ethernet (netwerktoegang) tegelijk: een protocolsuite.','Open standaarden zorgen dat apparaten van verschillende fabrikanten met elkaar samenwerken.'],
 ['OSI- en TCP/IP-model',3,'Welke lagen hebben het OSI-model en het TCP/IP-model, en hoe horen ze bij elkaar?',
  'OSI heeft zeven lagen: 7 applicatie, 6 presentatie, 5 sessie, 4 transport, 3 netwerk, 2 datalink en 1 fysiek. Het TCP/IP-model heeft vier lagen: applicatie (OSI 5 tot en met 7), transport (OSI 4), internet (OSI 3) en netwerktoegang (OSI 1 en 2). Het OSI-model gebruik je vooral om over netwerken te praten en fouten te zoeken; TCP/IP is wat in de praktijk draait.',
  'Een kabelprobleem is een laag 1-probleem, een verkeerd IP-adres een laag 3-probleem en een webserver die niet antwoordt een laag 7-probleem.','Met het lagenmodel zoek je storingen gestructureerd in plaats van op goed geluk.'],
 ['Encapsulatie en PDU’s',3,'Wat gebeurt er bij encapsulatie, en welke PDU hoort bij elke laag?',
  'Bij het verzenden voegt elke laag zijn eigen kop (header) toe: data (applicatie), segment (transport, met poortnummers), pakket (netwerk, met IP-adressen), frame (datalink, met MAC-adressen en een FCS) en bits (fysiek). De ontvanger pakt in omgekeerde volgorde uit (de-encapsulatie). IP-adressen blijven van begin tot eind gelijk; MAC-adressen gelden per verbinding en veranderen bij elke router.',
  'Een pc stuurt een pakket naar een server in een ander netwerk: het bestemmings-MAC-adres in het frame is dat van de standaardgateway, het bestemmings-IP-adres dat van de server.','Wie encapsulatie begrijpt, kan een Wireshark-opname lezen en ziet waar een bericht strandt.'],
 ['Fysieke laag en bekabeling',4,'Welke soorten media zijn er, en wanneer gebruik je welke?',
  'Koper: UTP (twisted pair, Cat5e/Cat6, RJ-45, maximaal 100 meter); het twisten van de draden vermindert overspraak. STP is afgeschermd tegen storing (EMI/RFI), coax wordt gebruikt voor kabel-tv en internet. Een straight-through-kabel verbindt ongelijke apparaten (pc–switch); een crossover-kabel verbond vroeger gelijke apparaten (switch–switch); auto-MDIX lost dat tegenwoordig zelf op. Glasvezel: single-mode (laser, kleine kern, tientallen kilometers) en multimode (led, grotere kern, korter en goedkoper); ongevoelig voor storing. Draadloos: wifi (802.11), Bluetooth (802.15) en WiMAX (802.16).',
  'Tussen twee gebouwen op 400 meter afstand leg je glasvezel, binnen het gebouw UTP Cat6.','De verkeerde kabel of een te lange kabel geeft storingen die op de hogere lagen lastig te vinden zijn.'],
 ['Bandbreedte en doorvoer',4,'Wat is het verschil tussen bandbreedte, doorvoer en goodput?',
  'Bandbreedte is de capaciteit van een verbinding, uitgedrukt in bits per seconde (kbps, Mbps, Gbps). Doorvoer (throughput) is wat er werkelijk wordt overgedragen, gemeten over een periode; die is lager door verkeer, fouten en vertraging. Goodput is de bruikbare data zonder de overhead van headers en herhalingen. Latentie is de vertraging van verzenden tot aankomst.',
  'Een verbinding van 1 Gbps haalt bij een bestandsoverdracht misschien 800 Mbps doorvoer en 750 Mbps goodput.','Gebruikers klagen over “traag”; met deze begrippen kun je meten en uitleggen waar dat aan ligt.'],
 ['Binaire getallen',5,'Hoe reken je een IPv4-octet om van binair naar decimaal en terug?',
  'Een IPv4-adres bestaat uit 32 bits in vier octetten van 8 bits. Elk bit heeft een plaatswaarde: 128, 64, 32, 16, 8, 4, 2, 1. Van binair naar decimaal tel je de waarden op van de bits die 1 zijn. Van decimaal naar binair trek je steeds de grootst mogelijke plaatswaarde af en zet je daar een 1.',
  '11000000 = 128 + 64 = 192. En 168 = 128 + 32 + 8 = 10101000.','Subnetten, maskers en adresberekeningen zijn onmogelijk zonder vlot binair te rekenen.'],
 ['Hexadecimale getallen',5,'Hoe werkt het hexadecimale talstelsel, en waar kom je het tegen?',
  'Hexadecimaal heeft zestien tekens: 0 tot en met 9 en A (10) tot en met F (15). Eén hex-teken staat voor precies 4 bits, dus twee hex-tekens vormen een byte. Je komt het tegen in IPv6-adressen (128 bits, 32 hex-tekens) en MAC-adressen (48 bits, 12 hex-tekens). Omrekenen gaat het makkelijkst via binair, per groep van 4 bits.',
  'A8 hexadecimaal = 1010 1000 binair = 168 decimaal.','IPv6 en MAC-adressen lezen en controleren vraagt om vlot hexadecimaal.'],
 ['Datalinklaag en mediatoegang',6,'Wat doet de datalinklaag, en hoe delen apparaten het medium?',
  'De datalinklaag bereidt pakketten voor op het medium (framing), adresseert met MAC-adressen en controleert fouten. Hij bestaat uit twee sublagen: LLC (802.2, geeft het netwerkprotocol aan) en MAC (adressering en mediatoegang). Topologieën: in WAN’s point-to-point, hub-and-spoke en mesh; in LAN’s ster en uitgebreide ster (vroeger bus en ring). Half-duplex: om de beurt; full-duplex: tegelijk zenden en ontvangen. Bij gedeelde media regelt een toegangsmethode wie mag zenden: CSMA/CD bij oud Ethernet met hubs, CSMA/CA bij wifi.',
  'Een switchpoort in full-duplex heeft geen botsingen; een wifi-netwerk gebruikt CSMA/CA om ze te voorkomen.','De datalinklaag verklaart waarom een verkeerde duplex-instelling of een overvol wifi-netwerk traag wordt.'],
 ['Het Ethernet-frame',6,'Uit welke velden bestaat een Ethernet-frame, en hoe groot mag het zijn?',
  'Een Ethernet-frame bevat: preamble en SFD (8 bytes, synchronisatie), bestemmings-MAC-adres (6 bytes), bron-MAC-adres (6 bytes), EtherType (2 bytes, bijvoorbeeld 0x0800 voor IPv4 en 0x86DD voor IPv6), de data (46 tot 1500 bytes) en de FCS (4 bytes, een CRC-controle op fouten). Een frame is minimaal 64 en maximaal 1518 bytes (zonder preamble). Kleinere frames (runts) en te grote frames worden weggegooid.',
  'Een frame met een foute FCS wordt door de ontvangende switch weggegooid; het hogere protocol moet het dan opnieuw versturen.','Met de framevelden lees je een Wireshark-opname en begrijp je foutmeldingen in show interfaces.'],
 ['MAC-adressen',7,'Hoe is een MAC-adres opgebouwd, en welke soorten zijn er?',
  'Een MAC-adres is 48 bits, geschreven als 12 hexadecimale tekens. De eerste 24 bits zijn de OUI (fabrikantcode, uitgegeven door de IEEE), de laatste 24 bits zijn uniek per netwerkkaart. Soorten: unicast (één ontvanger), broadcast (FF-FF-FF-FF-FF-FF, iedereen in het LAN) en multicast (01-00-5E-… voor IPv4 en 33-33-… voor IPv6).',
  '00-60-2F-3A-07-BC: 00-60-2F is de fabrikant, 3A-07-BC het unieke deel.','MAC-adressen zijn de basis van alles wat een switch doet.'],
 ['MAC-adrestabel en switching',7,'Hoe leert een switch MAC-adressen, en wat doet hij met een frame?',
  'Een switch leert het bron-MAC-adres van elk binnenkomend frame en noteert dat met de poort in zijn MAC-adrestabel (standaard 5 minuten bewaard). Daarna kijkt hij naar het bestemmings-MAC-adres: staat dat in de tabel, dan stuurt hij het frame alleen naar die poort (forward); staat het er niet in, of is het een broadcast of multicast, dan stuurt hij het naar alle poorten behalve de binnenkomende (flood). Hoort de bestemming bij dezelfde poort als de bron, dan gooit hij het frame weg (filter). Bekijken doe je met show mac address-table.',
  'PC1 stuurt een frame naar PC3, die nog niet in de tabel staat: de switch floodt; het antwoord van PC3 leert hem waar PC3 zit.','Zo begrijp je waarom een switch efficiënter is dan een hub, en hoe je een apparaat terugvindt op een poort.'],
 ['Switchmethoden, duplex en auto-MDIX',7,'Welke manieren van doorsturen heeft een switch, en wat zijn duplex en auto-MDIX?',
  'Store-and-forward ontvangt het hele frame, controleert de FCS en stuurt alleen foutloze frames door; dit is nodig voor QoS. Cut-through begint al door te sturen na het bestemmingsadres (fast-forward) of na de eerste 64 bytes (fragment-free): sneller, maar fouten gaan mee. Snelheid en duplex worden meestal automatisch afgesproken (autonegotiation); een duplex mismatch (de ene kant full, de andere half) geeft botsingen en een trage verbinding. Auto-MDIX (mdix auto) herkent zelf of een kabel straight-through of crossover is.',
  'Een server is traag bereikbaar; show interfaces laat late collisions zien: de ene kant staat vast op half-duplex.','Duplex mismatch is een van de klassieke storingen die je in de praktijk tegenkomt.'],
 ['Netwerklaag en het IPv4-pakket',8,'Wat doet de netwerklaag, en welke velden in de IPv4-header moet je kennen?',
  'De netwerklaag adresseert eindapparaten, kapselt in, routeert en pakt weer uit. IP is verbindingsloos, best effort (geen garantie op aflevering) en onafhankelijk van het medium. Belangrijke velden in de IPv4-header: versie, Differentiated Services (DSCP voor QoS), TTL (time to live: elke router verlaagt die met 1; bij 0 wordt het pakket weggegooid en volgt een ICMP-bericht), protocol (1 = ICMP, 6 = TCP, 17 = UDP), bron- en bestemmingsadres.',
  'Een pakket met TTL 64 kan maximaal 64 routers passeren; zo blijft een pakket in een routeerlus niet eeuwig rondgaan.','De IPv4-header verklaart het gedrag van traceroute, QoS en routeerlussen.'],
 ['Het IPv6-pakket',8,'Waarom is IPv6 nodig, en hoe ziet de IPv6-header eruit?',
  'IPv4 heeft te weinig adressen (ongeveer 4,3 miljard), NAT breekt de directe verbinding tussen hosts en het geheel wordt complex. IPv6 heeft 128-bits adressen en een eenvoudigere, vaste header van 40 bytes met de velden versie, traffic class, flow label, payload length, next header, hop limit (vergelijkbaar met TTL), bron- en bestemmingsadres. Routers fragmenteren in IPv6 niet; dat doet de verzender zelf.',
  'Een IPv6-pakket met hop limit 1 komt niet verder dan de eerste router: zo blijft bijvoorbeeld Neighbor Discovery binnen het eigen netwerk.','IPv6 is de toekomst van elk netwerk; de header leren lezen hoort bij de basis.'],
 ['Routering en de routetabel',8,'Hoe beslist een host waar een pakket heen gaat, en wat staat er in de routetabel van een router?',
  'Een host kijkt of de bestemming in zijn eigen netwerk ligt: zo ja, dan stuurt hij direct; zo nee, dan via de standaardgateway. Een router heeft een routetabel met direct verbonden netwerken (C) en het adres van de eigen interface (L), netwerken op afstand die statisch zijn ingesteld (S) of via een routeringsprotocol zijn geleerd (O voor OSPF, D voor EIGRP, R voor RIP), en eventueel een standaardroute 0.0.0.0/0 (S*). De router kiest de route met de langste overeenkomst (longest match). Bekijken doe je met show ip route of netstat -r / route print op een pc.',
  'Voor 10.1.1.5 kiest de router de route 10.1.1.0/24 boven 10.0.0.0/8, omdat /24 een langere overeenkomst is.','Routering is het hart van communicatie tussen netwerken; de routetabel lezen is een kernvaardigheid.'],
 ['ARP',9,'Hoe vindt een IPv4-host het MAC-adres bij een IP-adres?',
  'Met ARP (Address Resolution Protocol). De host kijkt eerst in zijn ARP-tabel (cache). Staat het adres er niet in, dan stuurt hij een ARP-request als broadcast in het LAN: “wie heeft dit IP-adres?”. De eigenaar antwoordt met een ARP-reply (unicast) met zijn MAC-adres. Ligt de bestemming in een ander netwerk, dan vraagt de host het MAC-adres van de standaardgateway. Bekijken doe je met arp -a op een pc en show ip arp op een router. Risico’s: veel broadcasts en ARP-spoofing (een aanvaller doet zich voor als de gateway).',
  'Na een ping naar 192.168.1.1 staat in arp -a het MAC-adres van de router.','Zonder ARP komt geen enkel IPv4-pakket aan; het verklaart ook waarom de eerste ping soms mislukt.'],
 ['IPv6 Neighbor Discovery',9,'Hoe lossen IPv6-apparaten adressen op zonder ARP?',
  'IPv6 gebruikt Neighbor Discovery (ND), met ICMPv6-berichten. Neighbor Solicitation (NS) en Neighbor Advertisement (NA) koppelen een IPv6-adres aan een MAC-adres en worden ook gebruikt om dubbele adressen te ontdekken (DAD). Router Solicitation (RS) en Router Advertisement (RA) gaan tussen host en router: zo leert een host de prefix en de gateway. In plaats van broadcasts gebruikt ND multicast (solicited-node multicast).',
  'Een pc vraagt met een RS naar ff02::2 (alle routers) om informatie; de router antwoordt met een RA met de prefix 2001:db8:acad:1::/64.','ND is in IPv6 net zo onmisbaar als ARP in IPv4.'],
 ['Basisconfiguratie van een router',10,'Welke stappen horen bij de basisconfiguratie van een router?',
  'Dezelfde basis als een switch (hostname, enable secret, console- en vty-wachtwoorden, service password-encryption, banner motd), plus de interfaces: interface g0/0/0, description, ip address met masker, ipv6 address met prefixlengte en no shutdown (routerinterfaces staan standaard uit). Voor IPv6-routering zet je ipv6 unicast-routing aan. Controleren: show ip interface brief, show ipv6 interface brief, show ip route, show interfaces en show running-config. Opslaan met copy running-config startup-config.',
  'interface g0/0/0 · description Link naar LAN · ip address 192.168.10.1 255.255.255.0 · ipv6 address 2001:db8:acad:10::1/64 · no shutdown','De router is de poort naar andere netwerken; een fout in zijn basisconfiguratie raakt iedereen.'],
 ['Standaardgateway',10,'Wat is de standaardgateway, en wat gebeurt er als die ontbreekt of fout is?',
  'De standaardgateway is het adres van de routerinterface in het eigen netwerk. Een host stuurt alles wat niet in het eigen netwerk ligt naar de gateway. Zonder (juiste) gateway kan een host wel apparaten in het eigen netwerk bereiken, maar niets daarbuiten. Een switch heeft een gateway nodig (ip default-gateway) om vanuit een ander netwerk te worden beheerd.',
  'Een pc kan de printer naast zich pingen maar geen enkele website bereiken: ipconfig toont een gateway uit een ander subnet.','Een ontbrekende of verkeerde gateway is een van de meest voorkomende storingen.'],
 ['IPv4-adresstructuur en subnetmasker',11,'Hoe bepaal je met het subnetmasker het netwerkadres, de hosts en het broadcastadres?',
  'Een IPv4-adres bestaat uit een netwerkdeel en een hostdeel; het subnetmasker of de prefixlengte (/24 = 255.255.255.0) geeft aan waar de grens ligt. Het netwerkadres krijg je met een logische AND van adres en masker (alle hostbits 0). Het broadcastadres heeft alle hostbits 1. De bruikbare hosts liggen daartussen: het eerste is netwerkadres + 1, het laatste broadcastadres − 1. Aantal bruikbare hosts: 2^(hostbits) − 2.',
  '192.168.10.77/26: blokgrootte 64, dus netwerk 192.168.10.64, broadcast 192.168.10.127, hosts .65 tot en met .126 (62 hosts).','Dit is de rekenvaardigheid waar de hele CCNA op leunt.'],
 ['Soorten IPv4-adressen',11,'Welke soorten IPv4-adressen zijn er, en welke reeksen zijn privé of bijzonder?',
  'Unicast (één ontvanger), broadcast (alle hosts in het netwerk; 255.255.255.255 is de beperkte broadcast) en multicast (224.0.0.0 tot en met 239.255.255.255). Privéadressen (RFC 1918): 10.0.0.0/8, 172.16.0.0/12 en 192.168.0.0/16; die worden niet op internet gerouteerd en gaan via NAT naar buiten. Bijzonder: loopback 127.0.0.0/8 (127.0.0.1) en link-local 169.254.0.0/16 (APIPA, als DHCP faalt). De oude klassen A, B en C bestaan nog als begrip, maar netwerken gebruiken tegenwoordig classless adressering. IANA en de regionale registers (RIR’s) verdelen de publieke adressen.',
  'Een pc met 169.254.12.7 heeft geen antwoord gekregen van de DHCP-server.','Aan het adres alleen zie je vaak al wat er mis is.'],
 ['Subnetten maken',11,'Hoe verdeel je een netwerk in subnetten?',
  'Je leent bits van het hostdeel. Met n geleende bits maak je 2^n subnetten; met h overgebleven hostbits heeft elk subnet 2^h − 2 bruikbare hosts. De blokgrootte (het “magische getal”) is 256 min de waarde van het masker in het octet waar de grens ligt; de subnetten beginnen bij veelvouden daarvan. Subnetten kan op en buiten de octetgrens (/8, /16, /24 en alles daartussen).',
  '192.168.1.0/24 naar /26: 2 bits lenen geeft 4 subnetten met 62 hosts: .0, .64, .128 en .192.','Subnetten bepaalt hoe groot elk netwerk is, hoe veilig het is en hoe efficiënt je adressen gebruikt.'],
 ['VLSM',11,'Wat is VLSM, en hoe ontwerp je een adresplan met VLSM?',
  'VLSM (Variable Length Subnet Masking) gebruikt per subnet een eigen maskergrootte, zodat je niet voor elk subnet even veel adressen verspilt. Werkwijze: zet de subnetten op volgorde van groot naar klein, geef het grootste subnet als eerste een blok dat net groot genoeg is, ga verder vanaf het volgende vrije adres, en gebruik voor point-to-point-verbindingen tussen routers een /30 (2 hosts).',
  'Uit 192.168.20.0/24: LAN A (100 hosts) /25 = .0; LAN B (50 hosts) /26 = .128; LAN C (20 hosts) /27 = .192; verbinding R1–R2 /30 = .224.','In elk echt netwerk zijn subnetten verschillend groot; VLSM is de standaard werkwijze.'],
 ['IPv6-adressen noteren',12,'Hoe schrijf je een IPv6-adres, en hoe kort je het in?',
  'Een IPv6-adres is 128 bits, geschreven als acht groepen (hextets) van vier hexadecimale tekens, gescheiden door dubbele punten. Regel 1: voorloopnullen in een hextet mag je weglaten. Regel 2: één aaneengesloten reeks hextets met alleen nullen mag je vervangen door :: (maar maar één keer per adres). IPv4 en IPv6 bestaan naast elkaar via dual stack, tunneling en vertaling (NAT64).',
  '2001:0db8:0000:1111:0000:0000:0000:0200 wordt 2001:db8:0:1111::200.','Je komt IPv6-adressen overal tegen; inkorten en terugschrijven moet foutloos gaan.'],
 ['IPv6-adrestypen',12,'Welke soorten IPv6-adressen zijn er?',
  'Unicast: global unicast (GUA, 2000::/3, wereldwijd routeerbaar; opbouw: global routing prefix, subnet-ID en interface-ID, meestal een /64), link-local (fe80::/10, verplicht op elke IPv6-interface, niet gerouteerd, gebruikt als next hop en gateway) en unique local (fc00::/7, vergelijkbaar met privéadressen). Bijzonder: loopback ::1 en unspecified ::. Multicast begint met ff00::/8 (ff02::1 alle nodes, ff02::2 alle routers). IPv6 kent geen broadcast; wel anycast.',
  'fe80::1 als gateway op elke router-interface maakt de configuratie van hosts overzichtelijk.','Het adrestype bepaalt waar een adres werkt en hoe het verkeer zich gedraagt.'],
 ['SLAAC en DHCPv6',12,'Hoe krijgt een IPv6-host automatisch een adres?',
  'De router stuurt Router Advertisements (RA) met de prefix en vlaggen die aangeven hoe hosts hun adres krijgen: alleen SLAAC (de host maakt zelf zijn adres uit de prefix), SLAAC met stateless DHCPv6 (adres via SLAAC, extra gegevens zoals DNS via DHCPv6) of stateful DHCPv6 (adres en alles van de DHCPv6-server). De interface-ID maakt de host met EUI-64 (MAC-adres in tweeën, FFFE ertussen, zevende bit omdraaien) of willekeurig. Met DAD controleert hij of het adres al bestaat.',
  'MAC 00-60-2F-3A-07-BC wordt via EUI-64 de interface-ID 0260:2fff:fe3a:07bc.','Automatische adressering bespaart werk, maar je moet weten welke methode er actief is om fouten te vinden.'],
 ['IPv6-subnetten',12,'Hoe maak je subnetten in IPv6?',
  'Een organisatie krijgt meestal een /48. Het deel tussen /48 en /64 is het subnet-ID (16 bits): genoeg voor 65.536 subnetten van /64. Je telt eenvoudig door in het subnet-ID, bijvoorbeeld per locatie of per VLAN. De interface-ID (64 bits) houd je per subnet vrij; hosts tellen is bij IPv6 geen probleem.',
  'Uit 2001:db8:acad::/48 maak je 2001:db8:acad:1::/64, 2001:db8:acad:2::/64, enzovoort.','IPv6-subnetten zijn eenvoudiger dan IPv4; met een vaste werkwijze maak je ze foutloos.'],
 ['ICMP-berichten',13,'Welke ICMP-berichten zijn belangrijk, en wat betekenen ze?',
  'ICMP meldt fouten en geeft informatie over IP-verkeer. Belangrijk: echo request en echo reply (ping), destination unreachable (met codes zoals netwerk, host, protocol of poort onbereikbaar) en time exceeded (TTL of hop limit is 0 geworden). ICMPv6 heeft daarnaast de Neighbor Discovery-berichten RS, RA, NS en NA.',
  'Een router zonder route naar het doel stuurt “destination unreachable, net unreachable” terug.','ICMP-berichten vertellen je precies waar en waarom verkeer niet aankomt.'],
 ['Ping en traceroute',13,'Hoe gebruik je ping en traceroute om een verbinding te testen?',
  'Test van binnen naar buiten: ping 127.0.0.1 (loopback, de eigen TCP/IP-stack), ping de standaardgateway, ping een host op afstand. Traceroute (tracert in Windows) toont alle routers op de weg naar het doel, doordat hij de TTL steeds met 1 verhoogt en de routers time exceeded terugsturen. In IOS betekent bij ping ! een antwoord, . een time-out en U een destination unreachable.',
  'De ping naar de gateway lukt, de ping naar de server niet; traceroute stopt bij de tweede router: daar zit het probleem.','Met deze twee hulpmiddelen vind je de meeste verbindingsproblemen binnen een paar minuten.'],
 ['TCP en UDP',14,'Wat doet de transportlaag, en wanneer kies je TCP of UDP?',
  'De transportlaag houdt gesprekken bij, deelt data op in segmenten en zet ze weer in elkaar, en wijst met poortnummers de juiste applicatie aan (multiplexing). TCP is verbindingsgericht en betrouwbaar: volgnummers, bevestigingen (ACK), herhaling bij verlies, de juiste volgorde en flow control; de header is minimaal 20 bytes. UDP is verbindingsloos en best effort met een header van 8 bytes: weinig vertraging, maar geen garanties. TCP voor web, e-mail en bestanden; UDP voor spraak, video, DNS, DHCP en TFTP.',
  'Bij een videogesprek is een verloren pakket minder erg dan vertraging, dus UDP; bij het downloaden van een bestand moet alles kloppen, dus TCP.','De keuze tussen TCP en UDP verklaart het gedrag van vrijwel elke applicatie in het netwerk.'],
 ['Poortnummers en sockets',14,'Welke poortnummers moet je kennen, en wat is een socket?',
  'Bekende poorten (0–1023): FTP 20/21, SSH 22, Telnet 23, SMTP 25, DNS 53, DHCP 67/68, TFTP 69, HTTP 80, POP3 110, IMAP 143, SNMP 161 en HTTPS 443. Geregistreerde poorten: 1024–49151. Dynamische of privépoorten: 49152–65535 (tijdelijke bronpoorten van clients). Een socket is de combinatie van IP-adres en poortnummer; een verbinding wordt aangeduid met het socketpaar van client en server. Met netstat zie je de actieve verbindingen.',
  'Een browser op 192.168.1.5:50123 maakt verbinding met een webserver op 203.0.113.10:443.','Poortnummers zijn nodig voor firewallregels, ACL’s en het lezen van verkeer.'],
 ['TCP-verbindingen en betrouwbaarheid',14,'Hoe bouwt TCP een verbinding op en af, en hoe regelt TCP de snelheid?',
  'Opbouw met de three-way handshake: SYN, SYN-ACK, ACK. Afbouw met FIN en ACK van beide kanten. De controlebits zijn URG, ACK, PSH, RST, SYN en FIN. Met volgnummers en bevestigingen ontdekt TCP verloren segmenten en verstuurt die opnieuw. De window size geeft aan hoeveel data er onbevestigd onderweg mag zijn (sliding window, flow control); bij verlies vertraagt TCP om opstopping te voorkomen (congestion avoidance).',
  'Een client stuurt SYN, de server antwoordt met SYN-ACK, de client bevestigt met ACK: de verbinding staat.','De handshake herkennen helpt bij het lezen van Wireshark en bij het begrijpen van aanvallen zoals SYN-floods.'],
 ['Applicatielaagprotocollen voor web en e-mail',15,'Hoe werken web en e-mail op de applicatielaag?',
  'De applicatielaag levert de diensten aan de gebruiker; presentatie (opmaak, versleuteling, compressie) en sessie (dialoogbeheer) horen er in TCP/IP bij. Er zijn client-servermodellen en peer-to-peer (P2P). Web: HTTP (poort 80) en HTTPS (443, versleuteld), met berichten zoals GET, POST en PUT. E-mail: SMTP (25) verstuurt, POP3 (110) haalt op en verwijdert meestal van de server, IMAP (143) laat de mail op de server staan en synchroniseert.',
  'Wie op telefoon en laptop dezelfde mailbox wil, gebruikt IMAP.','Weten welk protocol en welke poort een dienst gebruikt is nodig om hem te laten werken én te beveiligen.'],
 ['DNS, DHCP en bestandsdeling',15,'Wat doen DNS en DHCP, en welke protocollen delen bestanden?',
  'DNS vertaalt namen naar IP-adressen, hiërarchisch (root, topleveldomein, domein), met records zoals A (IPv4), AAAA (IPv6), NS en MX (mailserver); testen met nslookup. DHCP geeft hosts automatisch een adres via DORA: Discover, Offer, Request, Acknowledge, met een lease van beperkte duur. Bestanden delen gebeurt met FTP (poort 21 voor besturing, 20 voor data) en SMB (Windows-bestands- en printerdeling).',
  'De ping naar 8.8.8.8 lukt, de ping naar www.cisco.com niet: het probleem zit bij DNS.','DNS en DHCP zijn onzichtbaar tot ze stoppen; dan werkt er niets meer.'],
 ['Bedreigingen en aanvallen',16,'Welke bedreigingen en aanvallen moet je herkennen?',
  'Bedreigingen: diefstal van informatie, verlies of manipulatie van data, identiteitsdiefstal en verstoring van de dienstverlening. Kwetsbaarheden zitten in de techniek, de configuratie en het beleid; ook fysieke beveiliging telt. Malware: virussen (verspreiden zich via een gastbestand en een handeling van de gebruiker), wormen (verspreiden zich zelfstandig) en trojaanse paarden (doen zich voor als iets nuttigs). Aanvallen: verkenning (ping sweeps, poortscans), toegang (wachtwoorden kraken, trust exploitation, port redirection, man-in-the-middle) en Denial of Service (DoS en DDoS).',
  'Een poortscan in de logbestanden is vaak de verkenning vóór een echte aanval.','Een netwerk beveiligen begint bij weten waartegen je het beveiligt.'],
 ['Beveiligingsmaatregelen',16,'Welke maatregelen beschermen een netwerk?',
  'Defense in depth: meerdere lagen beveiliging. Maak back-ups, installeer updates en patches, gebruik AAA (Authentication: wie ben je, Authorization: wat mag je, Accounting: wat heb je gedaan), firewalls (filteren op pakketten, applicaties en URL’s, met stateful packet inspection) en endpoint security (antivirus en hostfirewall op elk apparaat). Fysieke toegang tot apparatuur hoort op slot.',
  'Een firewall laat alleen antwoorden toe op verkeer dat van binnen is gestart (stateful packet inspection).','Geen enkele maatregel is genoeg; de combinatie maakt het netwerk veilig.'],
 ['Apparaten beveiligen',16,'Hoe beveilig je een Cisco-apparaat en zet je SSH aan?',
  'Gebruik sterke wachtwoorden en versleutel ze (service password-encryption), stel een minimumlengte in (security passwords min-length 8), blokkeer na mislukte pogingen (login block-for 120 attempts 3 within 60) en log inactieve sessies uit (exec-timeout 5 0). SSH: hostname instellen, ip domain-name, crypto key generate rsa (modulus 2048), username admin secret …, line vty 0 15, transport input ssh, login local, en ip ssh version 2. Zet ongebruikte poorten en diensten uit (shutdown).',
  'Na transport input ssh weigert de router Telnet en accepteert hij alleen versleutelde SSH-sessies.','Elke router en switch die je oplevert, hoort zo beveiligd te zijn: het is ook een onderdeel van de PTSA.'],
 ['Een klein netwerk ontwerpen',17,'Waar let je op bij het ontwerp van een klein netwerk?',
  'Kies apparatuur op kosten, snelheid en type poorten, uitbreidbaarheid en besturingssysteemfuncties. Maak een adresplan: vaste adressen voor routers, switches, servers en printers; DHCP voor gewone hosts; en documenteer alles. Bouw redundantie in (apparaten, verbindingen, stroom). Geef verkeer prioriteit met QoS: spraak boven video boven gewone data. Ken de applicaties en protocollen die het netwerk gebruikt. Plan voor groei: documentatie, inventaris, budget en verkeersanalyse.',
  'Een klein kantoor: één router, één switch, een access point, vaste adressen .1–.20 voor apparatuur en DHCP vanaf .100 voor gebruikers.','Een goed ontwerp voorkomt de problemen die je anders later moet oplossen.'],
 ['Netwerkprestaties verifiëren',17,'Met welke opdrachten controleer je de werking en prestaties van een netwerk?',
  'Ping (ook extended ping) en traceroute voor bereikbaarheid en vertraging. In IOS: show running-config, show interfaces (fouten, duplex, belasting), show ip interface brief, show version, show ip route, show arp, show protocols en show cdp neighbors (welke Cisco-apparaten zijn aangesloten). Op een pc: ipconfig /all en arp -a. Leg een baseline vast van normale waarden om afwijkingen te herkennen. Met debug en terminal monitor zie je wat er live gebeurt (voorzichtig gebruiken).',
  'show interfaces laat oplopende CRC-fouten zien op één poort: de kabel is waarschijnlijk beschadigd.','Wie zijn netwerk meet, ziet problemen aankomen voordat gebruikers klagen.'],
 ['Probleemoplossing',17,'Hoe pak je een netwerkstoring gestructureerd aan?',
  'Volg een vaste werkwijze: probleem vaststellen, een waarschijnlijke oorzaak bedenken, die theorie testen, een plan maken en uitvoeren, de oplossing controleren en alles documenteren. Aanpakken: bottom-up (van de fysieke laag omhoog), top-down (van de applicatie omlaag) en verdeel-en-heers (beginnen in het midden, bijvoorbeeld met een ping). Veelvoorkomende oorzaken: duplex mismatch, verkeerde IP-adressen of maskers, een ontbrekende standaardgateway, DNS-problemen en een DHCP-server die niet antwoordt (APIPA 169.254.x.x).',
  'De ping naar het IP-adres lukt, de naam niet: met verdeel-en-heers ben je na twee stappen bij DNS.','Gestructureerd zoeken bespaart tijd en voorkomt dat je werkende onderdelen “repareert”.']];
const CC_TOPICS = SEED_CC.map((x) => x[0]);
const ccMod = (n) => CC_MODS.find((m) => m.n === n);
const ccTopicsVan = (n) => SEED_CC.filter((x) => x[1] === n).map((x) => x[0]);

/* ---------- toevoegen aan het profiel (één keer; bestaande voortgang blijft) ---------- */
const SEEDSRC_CC = { id: 'seed-ccna1', name: 'CCNA 1: Introduction to Networks (lesmodule)', type: 'INFO', added: ymd(new Date()), chars: 0, vak: CC };
// CCNA 1 is een gewoon vak: het wordt één keer klaargezet en is daarna te hernoemen of te verwijderen.
// Een verwijderd vak komt niet stiekem terug; via Vakken > Nieuw vak is het opnieuw toe te voegen.
const ccIs = () => S.vakken.some((v) => v.id === CC);
let nieuw = false;
function ccKaarten() {
  if (!S.sources.some((x) => x.id === SEEDSRC_CC.id)) S.sources.push({ ...SEEDSRC_CC });
  SEED_CC.forEach((sd, i) => {
    const c = S.cards.find((c) => c.src === SEEDSRC_CC.id && c.topic === sd[0]);
    if (!c) S.cards.push({ id: 'cc' + i + '_' + now().toString(36), src: SEEDSRC_CC.id, vak: CC, topic: sd[0], q: sd[2], a: sd[3], ex: sd[4], box: 1, due: 0, seen: 0 });
    else Object.assign(c, { q: sd[2], a: sd[3], ex: sd[4] });
  });
  if (!S.opl.weken[CC]) S.opl.weken[CC] = 12;
  S.ccna = S.ccna || { af: {}, sub: { goed: 0, totaal: 0, per: {} }, cli: { klaar: {} } };
}
S.ccna = S.ccna || { af: {}, sub: { goed: 0, totaal: 0, per: {} }, cli: { klaar: {} } };
if (!S.ccna.geplaatst) { if (!ccIs()) { S.vakken.push({ id: CC, naam: 'CCNA 1: Introduction to Networks' }); nieuw = true; } S.ccna.geplaatst = ymd(new Date()); }
if (ccIs()) ccKaarten();
SEED_CC.forEach((sd) => { VELD[sd[0]] = sd[5]; });

/* ---------- toetsmomenten (toetsmatrijs) ---------- */
// Bloom-profiel per module voor 10 vragen: [onthouden, begrijpen, toepassen, analyseren, evalueren, creëren]
const CC_PROF = { 1: [4, 4, 2, 0, 0, 0], 2: [2, 3, 4, 1, 0, 0], 3: [4, 4, 2, 0, 0, 0], 4: [3, 4, 2, 1, 0, 0], 5: [1, 2, 7, 0, 0, 0], 6: [3, 4, 2, 1, 0, 0], 7: [2, 4, 3, 1, 0, 0], 8: [2, 4, 3, 1, 0, 0], 9: [2, 4, 3, 1, 0, 0],
  10: [1, 3, 5, 1, 0, 0], 11: [1, 2, 5, 2, 0, 0], 12: [2, 3, 4, 1, 0, 0], 13: [1, 3, 3, 3, 0, 0], 14: [3, 4, 2, 1, 0, 0], 15: [3, 4, 2, 1, 0, 0], 16: [2, 3, 3, 1, 1, 0], 17: [1, 2, 3, 3, 1, 0] };
const BK = BL.map((b) => b.k);
const ccRij = (n, factor) => { const m = ccMod(n), p = CC_PROF[n].map((x) => Math.round(x * factor)); if (!p.some(Boolean)) p[1] = 1;
  return Object.assign({ onderwerp: `Module ${n} · ${m.t}`, leerdoel: m.doel, onderwerpen: ccTopicsVan(n) }, Object.fromEntries(BK.map((k, i) => [k, p[i]]))); };
const PTSA = [
  ['Adresplan maken (IPv4-subnetten en IPv6)', 'Maakt uit een gegeven adresblok een kloppend adresplan voor alle LAN’s en apparaten.', ['Subnetten maken', 'VLSM', 'IPv6-subnetten'], 'creeren'],
  ['Basisinstellingen router en switch', 'Stelt hostname, wachtwoorden, versleuteling en banner correct in.', ['Basisconfiguratie van een switch', 'Basisconfiguratie van een router'], 'toepassen'],
  ['Interfaces configureren (IPv4 en IPv6)', 'Configureert en activeert de interfaces en de SVI volgens het adresplan.', ['Basisconfiguratie van een router', 'IP-adressen op switch en eindapparaten'], 'toepassen'],
  ['Beveiligde beheertoegang met SSH', 'Zet SSH aan met lokale gebruikers en sluit Telnet uit.', ['Apparaten beveiligen'], 'toepassen'],
  ['Eindapparaten en standaardgateway', 'Configureert hosts en de standaardgateway van de switch.', ['Standaardgateway', 'IP-adressen op switch en eindapparaten'], 'toepassen'],
  ['Verbindingen testen en fouten oplossen', 'Test met ping en traceroute en lost fouten in de configuratie op.', ['Ping en traceroute', 'Probleemoplossing'], 'analyseren'],
  ['Configuratie opslaan en controleren', 'Controleert de configuratie met show-opdrachten en slaat haar op.', ['Netwerkprestaties verifiëren'], 'evalueren']];
const ptsaRij = ([o, l, ow, k]) => Object.assign({ onderwerp: o, leerdoel: l, onderwerpen: ow }, Object.fromEntries(BK.map((x) => [x, x === k ? 1 : 0])));
function ccToetsen() {
  const quiz = CC_MODS.map((m) => ({ id: 'cc-q' + m.n, naam: `Module ${m.n} Quiz · ${m.t}`, vak: CC, soort: 'formatief', stakes: 'laag', week: CC_QUIZ[m.n][0], dag: CC_QUIZ[m.n][1],
    vorm: 'Online quiz in NetAcad, meerkeuze en interactieve vragen', duur: '15–20 min', weging: '0', cesuur: 'Geen cijfer; streef naar 80% of hoger en herhaal tot je daar bent',
    feedback: 'Direct per vraag in NetAcad. Vul je score in op Voortgang; Nikita maakt bij een lage score een herstelplan.', matrijs: [ccRij(m.n, 1)] }));
  const groep = CC_GROEPEN.map((g) => ({ id: g.id, naam: `Checkpoint-examen modules ${g.mods[0]}–${g.mods.at(-1)} · ${g.t}`, vak: CC, soort: 'summatief', stakes: 'midden', week: g.week, dag: 4,
    vorm: 'Online examen in NetAcad (module group exam)', duur: '45–60 min', weging: '5%', cesuur: '70%',
    feedback: 'Score direct in NetAcad; de instructeur bespreekt de lastigste onderwerpen. Bij minder dan 70%: herstelplan en herkansing.', matrijs: g.mods.map((n) => ccRij(n, 1)) }));
  const alle = CC_MODS.map((m) => ccRij(m.n, 0.35));
  return [...quiz, ...groep,
    { id: 'cc-pf', naam: 'ITN Practice Final Exam (oefen-eindexamen)', vak: CC, soort: 'formatief', stakes: 'laag', week: 11, dag: 1, vorm: 'Online oefenexamen in NetAcad', duur: '60–90 min', weging: '0', cesuur: 'Geen cijfer; streef naar 80%',
      feedback: 'Per vraag in NetAcad; gebruik de uitslag om je laatste week te plannen.', matrijs: alle.map((r) => ({ ...r })) },
    { id: 'cc-pp', naam: 'ITN Practice PT Skills Assessment (oefen-PTSA)', vak: CC, soort: 'formatief', stakes: 'laag', week: 11, dag: 3, vorm: 'Packet Tracer-opdracht, automatisch beoordeeld', duur: '60–90 min', weging: '0', cesuur: 'Geen cijfer',
      feedback: 'Packet Tracer toont per onderdeel of het klopt; bespreek de fouten met je instructeur of Nikita.', matrijs: PTSA.map(ptsaRij) },
    { id: 'cc-fe', naam: 'ITN Final Exam (eindexamen CCNA 1)', vak: CC, soort: 'summatief', stakes: 'hoog', week: 12, dag: 2, vorm: 'Online eindexamen in NetAcad', duur: '90 min', weging: '40%', cesuur: '70%',
      feedback: 'Uitslag in NetAcad met de onderwerpen waar je punten liet liggen; herkansing volgens de afspraken van de academie.', matrijs: alle.map((r) => ({ ...r })) },
    { id: 'cc-fp', naam: 'ITN Final PT Skills Assessment (PTSA)', vak: CC, soort: 'summatief', stakes: 'hoog', week: 12, dag: 4, vorm: 'Packet Tracer-opdracht, automatisch beoordeeld', duur: '90 min', weging: '30%', cesuur: '70% van de punten',
      feedback: 'Score per onderdeel in Packet Tracer; nabespreking met de instructeur.', matrijs: PTSA.map(ptsaRij) }];
}
MX_MODERN[CC] = { toetsen: ccToetsen };
// bestaande matrijs: CCNA-toetsen één keer toevoegen (een verwijderde matrijs blijft verwijderd)
if (ccIs() && S.opl.matrijs && !S.opl.ccToegevoegd && !S.opl.matrijs.toetsen.some((t) => t.vak === CC)) {
  const n = mxNormaliseer({ ...S.opl.matrijs, toetsen: [...S.opl.matrijs.toetsen, ...ccToetsen()] }, true);
  if (n.m) { n.m.status = S.opl.matrijs.status === 'concept' ? 'concept' : 'vastgesteld'; S.opl.matrijs = n.m; }
}
S.opl.ccToegevoegd = S.opl.ccToegevoegd || ymd(new Date());
save();

/* ---------- vragen voor Nikita ---------- */
NK_VRAAG.ccmod = (n) => { const m = ccMod(+n); return `Ik werk aan CCNA 1, module ${m.n} (${m.t}). Leg in het kort uit waar deze module om draait, stel me daarna één vraag tegelijk over ${ccTopicsVan(m.n).join(', ')} en help me met hints als ik vastloop. Zet waar nodig oefenkaarten klaar.`; };
NK_VRAAG.ccpt = (a) => `Ik ga de oefening "${a}" uit CCNA 1 doen in Packet Tracer of in het lab. Leg uit wat ik moet kunnen voordat ik begin en geef me een stappenplan, zonder de oplossing voor te zeggen.`;

/* ---------- overzicht CCNA 1 ---------- */
const CC_OPEN = new Set();
const ccNiveau = (t) => topicNiveau(t);
function ccModStand(n) { const t = ccTopicsVan(n); const nv = t.map(ccNiveau); return { tot: t.length, beheerst: nv.filter((x) => x >= 2).length, pct: t.length ? nv.reduce((a, x) => a + Math.max(0, x + 1), 0) / (t.length * 6) : 0 }; }
function renderCC() {
  const el = $('#ccBody'); if (!el) return;
  const P = oplPlan(), pts = oplPunten(P).filter((x) => x.vak === CC), nuK = ymd(new Date());
  const alleAct = CC_MODS.flatMap((m) => m.act), af = alleAct.filter((a) => S.ccna.af[a]).length;
  const nvAll = CC_TOPICS.map(ccNiveau), beheerst = nvAll.filter((x) => x >= 2).length;
  const vlg = pts.find((x) => x.datum >= nuK && !oplUit(x.id));
  const blok = P.blokken.find((b) => b.vak === CC);
  const st = (x) => { const [k, t] = oplStatus(x, nuK); return `<span class="cc-st ${k}">${t}</span>`; };
  el.innerHTML = `<div class="card cc-kop"><div class="cc-kl"><div class="oh-eb">Cisco Networking Academy · CCNA v7</div><h3>CCNA 1: Introduction to Networks</h3>
      <p class="opl-sub">17 modules, ${CC_TOPICS.length} onderwerpen, ${alleAct.length} Packet Tracer-activiteiten en labs. Per module een quiz, zes checkpoint-examens, een oefen-eindexamen en oefen-PTSA, en tot slot het eindexamen (40%) en de PTSA (30%); de checkpoints tellen samen 30%. Weging en data pas je aan via Toetsmatrijs beheren.</p>
      ${blok ? `<p class="opl-sub">Gepland van ${fmtD(blok.start)} tot ${fmtD(blok.eind)} (${blok.weken} weken).</p>` : ''}
      <div class="row"><button class="btn sm" data-ccvak>${S.vak === CC ? 'Actief vak' : 'Maak CCNA 1 mijn actieve vak'}</button><button class="btn ghost sm" data-sub="sub">Subnettrainer</button><button class="btn ghost sm" data-sub="cli">IOS-trainer</button><button class="btn ghost sm" data-mxopen>Toetsmatrijs</button></div></div>
    <div class="cc-stats"><div><span>Onderwerpen op toepassen of hoger</span><b>${beheerst}<small> / ${CC_TOPICS.length}</small></b></div><div><span>Packet Tracer en labs</span><b>${af}<small> / ${alleAct.length}</small></b></div>
      <div><span>Toetsmomenten met uitslag</span><b>${pts.filter((x) => oplUit(x.id)).length}<small> / ${pts.length}</small></b></div><div><span>Subnettrainer</span><b>${S.ccna.sub.totaal ? Math.round((100 * S.ccna.sub.goed) / S.ccna.sub.totaal) + '%' : '–'}<small> ${S.ccna.sub.totaal ? 'goed van ' + S.ccna.sub.totaal : 'nog niet geoefend'}</small></b></div>
      ${vlg ? `<div><span>Volgend toetsmoment</span><b class="cc-vlg">${esc(vlg.naam)}</b><small>${fmtD(vlg.datum)}</small></div>` : ''}</div></div>
    <div class="cc-mods">${CC_MODS.map((m) => {
      const s = ccModStand(m.n), q = pts.find((x) => x.id === 'cc-q' + m.n), g = CC_GROEPEN.find((x) => x.mods.at(-1) === m.n), gp = g && pts.find((x) => x.id === g.id), afm = m.act.filter((a) => S.ccna.af[a]).length;
      return `<details class="card cc-mod" data-ccm="${m.n}"${CC_OPEN.has(m.n) ? ' open' : ''}><summary><span class="cc-n">${m.n}</span><span class="cc-t"><b>${esc(m.nl)}</b><small>${esc(m.t)}</small></span>
        <span class="cc-bar" title="Beheersing volgens Bloom" role="img" aria-label="Beheersing ${Math.round(s.pct * 100)}%"><i style="width:${Math.round(s.pct * 100)}%"></i></span>
        <span class="cc-meta">${m.act.length ? `${afm}/${m.act.length} oefeningen · ` : ''}${q ? st(q) : ''}</span></summary>
        <div class="cc-in"><p class="cc-doel"><b>Leerdoel</b> ${esc(m.doel)}</p>
          <div class="cc-tp">${ccTopicsVan(m.n).map((t) => { const n = ccNiveau(t); return `<span class="cc-chip" title="${n >= 0 ? 'Niveau ' + BLn(BL[n].k) : 'Nog niet geoefend'}"><i class="lv${Math.max(0, n + 1)}"></i>${esc(t)}</span>`; }).join('')}</div>
          ${m.act.length ? `<div class="cc-act"><b>Packet Tracer en labs</b>${m.act.map((a) => `<label><input type="checkbox" data-ccaf="${esc(a)}"${S.ccna.af[a] ? ' checked' : ''}> <span>${esc(a)}</span>${S.ccna.af[a] ? `<small class="muted">${fmtD(S.ccna.af[a])}</small>` : `<button class="act" type="button" data-nikita="ccpt" data-nk-arg="${esc(a)}">Hulp</button>`}</label>`).join('')}</div>` : `<p class="muted cc-geen">Deze module heeft geen Packet Tracer-activiteit of lab: oefen met de kaarten${m.n === 5 ? ' en de Subnettrainer (binair en hexadecimaal)' : ''}.</p>`}
          <div class="cc-toets">${[q, gp].filter(Boolean).map((x) => `<div><span>${esc(x.naam)}</span><small>${fmtD(x.datum)}</small>${st(x)}<button class="act" data-ccuit="${esc(x.id)}">${oplUit(x.id) ? 'Uitslag bekijken' : 'Uitslag invoeren'}</button></div>`).join('')}</div>
          <div class="row"><button class="btn sm" data-nikita="ccmod" data-nk-arg="${m.n}">Les met ${esc(BN())}</button>${q ? `<button class="btn ghost sm" data-nikita="toetsmaken" data-nk-arg="${q.id}">Oefenquiz door ${esc(BN())}</button>` : ''}${gp && !oplUit(gp.id) ? `<button class="btn ghost sm" data-nikita="voorbereiden" data-nk-arg="${gp.id}">Voorbereiden op checkpoint</button>` : ''}<button class="btn ghost sm" data-ccoef="${m.n}">Oefenkaarten</button>${m.n === 5 || m.n === 11 || m.n === 12 ? '<button class="btn ghost sm" data-sub="sub">Subnettrainer</button>' : ''}${[2, 10, 16, 17].includes(m.n) ? '<button class="btn ghost sm" data-sub="cli">IOS-trainer</button>' : ''}</div></div></details>`;
    }).join('')}</div>
    <div class="card cc-eind"><h4>Afsluiting</h4><div class="cc-toets">${pts.filter((x) => ['cc-pf', 'cc-pp', 'cc-fe', 'cc-fp'].includes(x.id)).map((x) => `<div><span>${esc(x.naam)}</span><small>${fmtD(x.datum)}</small>${st(x)}<button class="act" data-ccuit="${esc(x.id)}">${oplUit(x.id) ? 'Uitslag bekijken' : 'Uitslag invoeren'}</button></div>`).join('') || '<p class="muted">De afsluitende toetsen staan niet in de toetsmatrijs. Plaats ze via Toetsmatrijs beheren (moderne matrijs).</p>'}</div>
      <p class="opl-sub">De officiële quizzen, examens en Packet Tracer-bestanden staan in je NetAcad-cursus. Deze app plant ze, traint de stof en houdt je uitslagen bij.</p></div>`;
}
document.addEventListener('toggle', (e) => { const d = e.target; if (d.matches && d.matches('.cc-mod')) { const n = +d.dataset.ccm; if (d.open) CC_OPEN.add(n); else CC_OPEN.delete(n); } }, true);
document.addEventListener('change', (e) => { const c = e.target.closest('[data-ccaf]'); if (!c) return; const a = c.dataset.ccaf;
  if (c.checked) { S.ccna.af[a] = ymd(new Date()); const m = CC_MODS.find((m) => m.act.includes(a)); if (m) ccTopicsVan(m.n).forEach((t) => bl(t, 'toepassen', 0.6)); addMinutes(20); } else delete S.ccna.af[a];
  save(); renderCC(); });
document.addEventListener('click', (e) => { const b = e.target.closest('[data-ccvak],[data-ccuit],[data-ccoef]'); if (!b) return;
  if ('ccvak' in b.dataset) { setVak(CC); return renderCC(); }
  if (b.dataset.ccuit) { go('vg'); OPL_SEL = b.dataset.ccuit; OPL_EDIT = !oplUit(OPL_SEL); renderOpl(); const p = $(`#oplVG .tl-p[data-tl="${CSS.escape(OPL_SEL)}"]`); $('#oplVG .tl')?.scrollIntoView({ block: 'start' }); p && p.focus({ preventScroll: true }); return; }
  if (b.dataset.ccoef) { setVak(CC); go('oef'); const m = $('[data-m=mix]'); if (m) m.click(); }
});

/* ---------- Subnettrainer ---------- */
const SUB = { modus: 'bin', v: null, uitleg: '', reeks: 0 };
const SUB_MODI = [['bin', 'Binair en decimaal'], ['hex', 'Hexadecimaal'], ['mask', 'Masker en prefix'], ['net', 'Netwerk en broadcast'], ['subnet', 'Subnetten verdelen'], ['v6', 'IPv6 inkorten']];
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const ipS = (n) => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join('.');
const ipN = (s) => { const p = String(s).trim().split('.'); if (p.length !== 4 || p.some((x) => !/^\d{1,3}$/.test(x) || +x > 255)) return null; return p.reduce((a, x) => (a * 256) + +x, 0) >>> 0; };
const maskN = (pf) => pf === 0 ? 0 : (0xffffffff << (32 - pf)) >>> 0;
const bin8 = (n) => n.toString(2).padStart(8, '0');
function subNieuw() {
  const m = SUB.modus; let v;
  if (m === 'bin') { const n = rnd(0, 255); v = Math.random() < 0.5 ? { vraag: `Zet <b class="mono">${bin8(n)}</b> om naar decimaal.`, velden: [['Decimaal', String(n)]], uitleg: `${bin8(n).split('').map((b, i) => b === '1' ? 128 >> i : 0).filter(Boolean).join(' + ') || '0'} = ${n}` }
    : { vraag: `Zet <b class="mono">${n}</b> om naar binair (8 bits).`, velden: [['Binair', bin8(n)]], uitleg: `Trek steeds de grootste plaatswaarde af (128, 64, 32, 16, 8, 4, 2, 1): ${n} = ${bin8(n).split('').map((b, i) => b === '1' ? 128 >> i : 0).filter(Boolean).join(' + ') || '0'} → ${bin8(n)}` }; }
  else if (m === 'hex') { const n = rnd(0, 255), h = n.toString(16).toUpperCase().padStart(2, '0'); const k = rnd(0, 2);
    v = k === 0 ? { vraag: `Zet hexadecimaal <b class="mono">${h}</b> om naar decimaal.`, velden: [['Decimaal', String(n)]], uitleg: `${h[0]} = ${parseInt(h[0], 16)} × 16 en ${h[1]} = ${parseInt(h[1], 16)}: ${parseInt(h[0], 16) * 16} + ${parseInt(h[1], 16)} = ${n}` }
      : k === 1 ? { vraag: `Zet decimaal <b class="mono">${n}</b> om naar hexadecimaal.`, velden: [['Hexadecimaal', h]], uitleg: `${n} = ${Math.floor(n / 16)} × 16 + ${n % 16} → ${h}` }
        : { vraag: `Zet hexadecimaal <b class="mono">${h}</b> om naar binair (8 bits).`, velden: [['Binair', bin8(n)]], uitleg: `Elk hex-teken is 4 bits: ${h[0]} = ${parseInt(h[0], 16).toString(2).padStart(4, '0')}, ${h[1]} = ${parseInt(h[1], 16).toString(2).padStart(4, '0')}` }; }
  else if (m === 'mask') { const pf = rnd(8, 30), mk = ipS(maskN(pf)); v = Math.random() < 0.5 ? { vraag: `Welk subnetmasker hoort bij <b class="mono">/${pf}</b>?`, velden: [['Subnetmasker', mk]], uitleg: `${pf} enen gevolgd door ${32 - pf} nullen: ${[24, 16, 8, 0].map((s) => bin8((maskN(pf) >>> s) & 255)).join('.')} = ${mk}` }
    : { vraag: `Welke prefixlengte hoort bij <b class="mono">${mk}</b>?`, velden: [['Prefixlengte (zonder /)', String(pf)]], uitleg: `Tel de enen: ${[24, 16, 8, 0].map((s) => bin8((maskN(pf) >>> s) & 255)).join('.')} → /${pf}` }; }
  else if (m === 'net') { const pf = rnd(17, 30), o1 = [10, 172, 192, rnd(11, 126), rnd(128, 191), rnd(193, 223)][rnd(0, 5)], ip = (((o1 << 24) | (rnd(0, 255) << 16) | (rnd(0, 255) << 8) | rnd(0, 255)) >>> 0), mk = maskN(pf), nw = (ip & mk) >>> 0, bc = (nw | (~mk >>> 0)) >>> 0, hosts = 2 ** (32 - pf) - 2;
    const blk = 256 - ((mk >>> (8 * (3 - Math.floor((pf - 1) / 8)))) & 255), oc = Math.floor((pf - 1) / 8) + 1;
    v = { vraag: `Bereken voor <b class="mono">${ipS(ip)}/${pf}</b>:`, velden: [['Netwerkadres', ipS(nw)], ['Eerste bruikbare host', ipS(nw + 1)], ['Laatste bruikbare host', ipS(bc - 1)], ['Broadcastadres', ipS(bc)], ['Aantal bruikbare hosts', String(hosts)]],
      uitleg: `Masker ${ipS(mk)}. De grens ligt in het ${oc}e octet; blokgrootte 256 − ${256 - blk} = ${blk}. Het blok waar ${ipS(ip)} in valt begint bij ${ipS(nw)} en eindigt bij ${ipS(bc)}. Hosts: 2^${32 - pf} − 2 = ${hosts}.` }; }
  else if (m === 'subnet') { const base = ((192 << 24) | (168 << 16) | (rnd(0, 255) << 8)) >>> 0; const bits = rnd(1, 5), pf = 24 + bits, blk = 2 ** (8 - bits), k = rnd(2, Math.min(2 ** bits, 6));
    const wil = Math.random() < 0.5 ? { tekst: `minstens ${2 ** (bits - 1) + 1} subnetten`, } : { tekst: `subnetten met minstens ${Math.max(2, 2 ** (8 - bits - 1) - 1)} hosts, zo veel mogelijk subnetten` };
    v = { vraag: `Je verdeelt <b class="mono">${ipS(base)}/24</b> in ${wil.tekst}. Welke prefixlengte gebruik je, en wat is het netwerkadres van subnet ${k} (het eerste subnet is subnet 1)?`, velden: [['Prefixlengte (zonder /)', String(pf)], [`Netwerkadres subnet ${k}`, ipS(base + (k - 1) * blk)], ['Bruikbare hosts per subnet', String(blk - 2)]],
      uitleg: `${bits} bit${bits > 1 ? 's' : ''} lenen geeft 2^${bits} = ${2 ** bits} subnetten van ${blk} adressen (${blk - 2} hosts): /${pf}. Subnet ${k} begint bij ${(k - 1)} × ${blk} = ${(k - 1) * blk}: ${ipS(base + (k - 1) * blk)}.` }; }
  else { const h = Array.from({ length: 8 }, () => 0); const z0 = rnd(2, 5), zl = rnd(2, 3); h[0] = 0x2001; h[1] = 0xdb8; for (let i = 2; i < 8; i++) if (i < z0 || i >= z0 + zl) h[i] = Math.random() < 0.3 ? 0 : rnd(1, 0xffff) & (Math.random() < 0.5 ? 0xff : 0xffff);
    const vol = h.map((x) => x.toString(16).padStart(4, '0')).join(':'), kort = v6Kort(h);
    v = Math.random() < 0.6 ? { vraag: `Schrijf zo kort mogelijk: <b class="mono">${vol}</b>`, velden: [['Kortste notatie', kort]], uitleg: `Laat voorloopnullen weg en vervang de langste reeks nul-hextets één keer door ::. Resultaat: ${kort}` }
      : { vraag: `Schrijf voluit (32 hex-tekens, 8 groepen van 4): <b class="mono">${kort}</b>`, velden: [['Volledige notatie', vol]], uitleg: `Vul de :: aan met nul-hextets tot er 8 groepen zijn en zet voorloopnullen terug: ${vol}` }; }
  SUB.v = v; SUB.uitleg = '';
}
function v6Kort(h) { let best = [-1, 0], cur = [-1, 0]; h.forEach((x, i) => { if (x === 0) { if (cur[0] < 0) cur = [i, 1]; else cur[1]++; if (cur[1] > best[1]) best = [...cur]; } else cur = [-1, 0]; });
  const g = h.map((x) => x.toString(16)); if (best[1] < 2) return g.join(':'); const a = g.slice(0, best[0]).join(':'), b = g.slice(best[0] + best[1]).join(':'); return a + '::' + b; }
const subNorm = (s) => String(s).trim().toLowerCase().replace(/^\//, '').replace(/^0x/, '').replace(/\s+/g, '');
function subControleer(f) {
  const v = SUB.v; let goed = 0; const res = v.velden.map(([n, a], i) => { let u = subNorm(f.elements['v' + i].value), ok = u === subNorm(a);
    if (!ok && /binair/i.test(n)) ok = u.padStart(8, '0') === a; if (!ok && /^\d+$/.test(a)) ok = u !== '' && +u === +a; if (ok) goed++; return ok; });
  const alles = goed === v.velden.length; S.ccna.sub.totaal++; if (alles) { S.ccna.sub.goed++; SUB.reeks++; } else SUB.reeks = 0;
  const p = S.ccna.sub.per[SUB.modus] || (S.ccna.sub.per[SUB.modus] = { goed: 0, totaal: 0 }); p.totaal++; if (alles) p.goed++;
  const T = { bin: 'Binaire getallen', hex: 'Hexadecimale getallen', mask: 'IPv4-adresstructuur en subnetmasker', net: 'IPv4-adresstructuur en subnetmasker', subnet: 'Subnetten maken', v6: 'IPv6-adressen noteren' }[SUB.modus];
  if (p.totaal >= 5) bl(T, 'toepassen', p.goed / p.totaal);
  if (S.ccna.sub.totaal % 4 === 0) addMinutes(5); save();
  res.forEach((ok, i) => { const inp = f.elements['v' + i]; inp.classList.toggle('ok', ok); inp.classList.toggle('fout', !ok); inp.setAttribute('aria-invalid', ok ? 'false' : 'true'); });
  SUB.uitleg = `<div class="sub-uit ${alles ? 'ok' : 'fout'}" role="status"><b>${alles ? 'Goed!' : `${goed} van ${v.velden.length} goed.`}</b>${alles ? '' : ' Juist: ' + v.velden.map(([n, a]) => `${esc(n)} <span class="mono">${esc(a)}</span>`).join(' · ')}<p>${v.uitleg}</p></div>`;
  $('#subUit').innerHTML = SUB.uitleg; $('#subStand').innerHTML = subStand(); const nx = $('#subVolg'); if (nx) { nx.hidden = false; nx.focus(); }
}
const subStand = () => { const p = S.ccna.sub.per[SUB.modus]; return `${p ? `${p.goed} van ${p.totaal} goed in dit onderdeel` : 'Nog niet geoefend in dit onderdeel'}${SUB.reeks > 1 ? ` · reeks ${SUB.reeks}` : ''}`; };
function renderSub() {
  const el = $('#subBody'); if (!el) return; if (!SUB.v) subNieuw(); const v = SUB.v;
  el.innerHTML = `<div class="seg sub-modi" role="tablist" aria-label="Onderdeel">${SUB_MODI.map(([k, n]) => `<button class="act ${k === SUB.modus ? 'sel' : ''}" role="tab" aria-selected="${k === SUB.modus}" data-submodus="${k}">${n}</button>`).join('')}</div>
    <form class="sub-v" autocomplete="off" novalidate><p class="sub-q">${v.vraag}</p><div class="sub-velden">${v.velden.map(([n], i) => `<label>${esc(n)}<input class="in mono" name="v${i}" spellcheck="false" autocapitalize="off"${i === 0 ? ' autofocus' : ''}></label>`).join('')}</div>
      <div class="row"><button class="btn sm">Controleren</button><button class="btn ghost sm" type="button" id="subVolg" hidden>Volgende vraag</button><button class="btn ghost sm" type="button" id="subOver">Andere vraag</button><span class="muted" id="subStand">${subStand()}</span></div>
      <div id="subUit">${SUB.uitleg}</div></form>`;
  el.querySelector('input')?.focus();
}
document.addEventListener('submit', (e) => { const f = e.target.closest('.sub-v'); if (!f) return; e.preventDefault(); if (SUB.uitleg) { subNieuw(); return renderSub(); } subControleer(f); });
document.addEventListener('click', (e) => { const b = e.target.closest('[data-submodus],#subVolg,#subOver'); if (!b) return; if (b.dataset.submodus) SUB.modus = b.dataset.submodus; SUB.reeks = b.dataset.submodus ? 0 : SUB.reeks; subNieuw(); renderSub(); });

/* ---------- IOS-trainer ---------- */
// "conf*igure": vanaf "conf" mag je afkorten. "~…" is een vrije reguliere expressie. Overige woorden letterlijk.
const kw = (w) => { const i = w.indexOf('*'); if (i < 0) return w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); const a = w.slice(0, i), r = w.slice(i + 1); return a + r.split('').reduceRight((acc, ch) => `(?:${ch}${acc})?`, ''); };
const cmd = (p) => new RegExp('^\\s*' + p.split(' ').map((t) => t.startsWith('~') ? t.slice(1) : kw(t)).join('\\s+') + '\\s*$', 'i');
const IF_G = (n) => `~(?:g|gi|gig|giga|gigabit|gigabitethernet)\\s*${n.replace(/\//g, '\\/')}`;
const CLI = [
  { id: 'nav', naam: 'Navigeren in IOS', mod: 2, apparaat: 'Switch', stappen: [
    ['Ga van user EXEC naar privileged EXEC.', 'enable', cmd('en*able'), 'p'],
    ['Ga naar de global configuration-modus.', 'configure terminal', cmd('conf*igure t*erminal'), 'c'],
    ['Ga naar de configuratie van de consolelijn.', 'line console 0', cmd('li*ne con*sole 0'), 'l'],
    ['Ga één niveau terug.', 'exit', cmd('ex*it'), 'c'],
    ['Ga in één keer terug naar privileged EXEC.', 'end', cmd('end'), 'p'],
    ['Ga terug naar user EXEC.', 'disable', cmd('disa*ble'), 'u']] },
  { id: 'basis', naam: 'Basisconfiguratie switch S1', mod: 2, apparaat: 'Switch', stappen: [
    ['Ga naar privileged EXEC.', 'enable', cmd('en*able'), 'p'],
    ['Ga naar global configuration.', 'configure terminal', cmd('conf*igure t*erminal'), 'c'],
    ['Geef de switch de naam S1.', 'hostname S1', cmd('host*name S1'), 'c', 'S1'],
    ['Beveilig privileged EXEC met het versleutelde wachtwoord class.', 'enable secret class', cmd('ena*ble sec*ret class'), 'c'],
    ['Ga naar de consolelijn.', 'line console 0', cmd('li*ne con*sole 0'), 'l'],
    ['Stel het wachtwoord cisco in.', 'password cisco', cmd('pas*sword cisco'), 'l'],
    ['Laat de lijn om dat wachtwoord vragen.', 'login', cmd('login'), 'l'],
    ['Ga terug naar global configuration.', 'exit', cmd('ex*it'), 'c'],
    ['Versleutel alle wachtwoorden in de configuratie.', 'service password-encryption', cmd('serv*ice pass*word-encryption'), 'c'],
    ['Zet de waarschuwing “Alleen bevoegd personeel” als banner.', 'banner motd #Alleen bevoegd personeel#', /^\s*banner\s+motd\s+(\S)(.+)\1\s*$/i, 'c'],
    ['Ga terug naar privileged EXEC.', 'end', cmd('end'), 'p'],
    ['Sla de configuratie op in NVRAM.', 'copy running-config startup-config', /^\s*(copy\s+run(n(i(n(g(-(c(o(n(f(ig?)?)?)?)?)?)?)?)?)?)?\s+start(u(p(-(c(o(n(f(ig?)?)?)?)?)?)?)?)?|wr(i(te?)?)?(\s+mem(o(ry?)?)?)?)\s*$/i, 'p']] },
  { id: 'svi', naam: 'Beheeradres en standaardgateway', mod: 2, apparaat: 'S1', stappen: [
    ['Ga naar global configuration.', 'configure terminal', cmd('conf*igure t*erminal'), 'c'],
    ['Ga naar de virtuele interface van VLAN 1.', 'interface vlan 1', cmd('int*erface v*lan ~\\s*1'), 'i'],
    ['Geef het adres 192.168.1.2 met masker 255.255.255.0.', 'ip address 192.168.1.2 255.255.255.0', cmd('ip add*ress 192.168.1.2 255.255.255.0'), 'i'],
    ['Activeer de interface.', 'no shutdown', cmd('no shut*down'), 'i'],
    ['Ga terug naar global configuration.', 'exit', cmd('ex*it'), 'c'],
    ['Stel 192.168.1.1 in als standaardgateway van de switch.', 'ip default-gateway 192.168.1.1', cmd('ip default-g*ateway 192.168.1.1'), 'c'],
    ['Ga terug naar privileged EXEC.', 'end', cmd('end'), 'p'],
    ['Toon een kort overzicht van de interfaces en hun adressen.', 'show ip interface brief', cmd('sh*ow ip int*erface br*ief'), 'p']] },
  { id: 'router', naam: 'Router-interfaces (IPv4 en IPv6)', mod: 10, apparaat: 'R1', stappen: [
    ['Ga naar global configuration.', 'configure terminal', cmd('conf*igure t*erminal'), 'c'],
    ['Zet IPv6-routering aan.', 'ipv6 unicast-routing', cmd('ipv6 uni*cast-routing'), 'c'],
    ['Ga naar interface GigabitEthernet0/0/0.', 'interface g0/0/0', cmd('int*erface ' + IF_G('0/0/0')), 'i'],
    ['Geef de interface de beschrijving Link naar LAN.', 'description Link naar LAN', /^\s*desc(r(i(p(t(i(on?)?)?)?)?)?)?\s+\S.*$/i, 'i'],
    ['Geef het IPv4-adres 192.168.10.1/24.', 'ip address 192.168.10.1 255.255.255.0', cmd('ip add*ress 192.168.10.1 255.255.255.0'), 'i'],
    ['Geef het IPv6-adres 2001:db8:acad:10::1/64.', 'ipv6 address 2001:db8:acad:10::1/64', cmd('ipv6 add*ress 2001:db8:acad:10::1/64'), 'i'],
    ['Geef het link-local adres fe80::1.', 'ipv6 address fe80::1 link-local', cmd('ipv6 add*ress fe80::1 link*-local'), 'i'],
    ['Activeer de interface.', 'no shutdown', cmd('no shut*down'), 'i'],
    ['Ga terug naar privileged EXEC.', 'end', cmd('end'), 'p'],
    ['Toon een kort overzicht van de IPv6-interfaces.', 'show ipv6 interface brief', cmd('sh*ow ipv6 int*erface br*ief'), 'p'],
    ['Toon de IPv4-routetabel.', 'show ip route', cmd('sh*ow ip ro*ute'), 'p']] },
  { id: 'ssh', naam: 'SSH instellen', mod: 16, apparaat: 'R1', stappen: [
    ['Ga naar global configuration.', 'configure terminal', cmd('conf*igure t*erminal'), 'c'],
    ['Stel de domeinnaam cisco.local in.', 'ip domain-name cisco.local', cmd('ip domain-n*ame cisco.local'), 'c'],
    ['Maak RSA-sleutels van 2048 bits.', 'crypto key generate rsa general-keys modulus 2048', /^\s*cry(p(to?)?)?\s+key\s+gen(e(r(a(te?)?)?)?)?\s+rsa(\s+gen(e(r(a(l(-(k(e(ys?)?)?)?)?)?)?)?)?)?(\s+mod(u(l(us?)?)?)?\s+2048)?\s*$/i, 'c'],
    ['Maak de lokale gebruiker admin met het versleutelde wachtwoord Str0ng!Pa55.', 'username admin secret Str0ng!Pa55', cmd('user*name admin sec*ret Str0ng!Pa55'), 'c'],
    ['Ga naar de virtuele lijnen 0 tot en met 15.', 'line vty 0 15', cmd('li*ne vty 0 15'), 'l'],
    ['Sta alleen SSH toe.', 'transport input ssh', cmd('tran*sport in*put ssh'), 'l'],
    ['Laat inloggen met de lokale gebruikersdatabase.', 'login local', cmd('login local'), 'l'],
    ['Ga terug naar global configuration.', 'exit', cmd('ex*it'), 'c'],
    ['Gebruik alleen SSH versie 2.', 'ip ssh version 2', cmd('ip ssh ver*sion 2'), 'c'],
    ['Ga terug naar privileged EXEC.', 'end', cmd('end'), 'p']] },
  { id: 'beveilig', naam: 'Extra beveiliging', mod: 16, apparaat: 'R1', stappen: [
    ['Ga naar global configuration.', 'configure terminal', cmd('conf*igure t*erminal'), 'c'],
    ['Eis wachtwoorden van minstens 8 tekens.', 'security passwords min-length 8', cmd('sec*urity pass*words min*-length 8'), 'c'],
    ['Blokkeer inloggen 120 seconden na 3 mislukte pogingen binnen 60 seconden.', 'login block-for 120 attempts 3 within 60', cmd('login block*-for 120 att*empts 3 with*in 60'), 'c'],
    ['Ga naar de consolelijn.', 'line console 0', cmd('li*ne con*sole 0'), 'l'],
    ['Log na 5 minuten zonder activiteit automatisch uit.', 'exec-timeout 5 0', cmd('exec-t*imeout 5 ~(?:0)?'), 'l'],
    ['Ga terug naar global configuration.', 'exit', cmd('ex*it'), 'c'],
    ['Ga naar de ongebruikte interface GigabitEthernet0/0/1.', 'interface g0/0/1', cmd('int*erface ' + IF_G('0/0/1')), 'i'],
    ['Zet de interface uit.', 'shutdown', cmd('shut*down'), 'i'],
    ['Ga terug naar privileged EXEC.', 'end', cmd('end'), 'p']] },
  { id: 'verifieer', naam: 'Controleren en fouten zoeken', mod: 17, apparaat: 'R1', start: 'p', stappen: [
    ['Toon de actieve configuratie.', 'show running-config', cmd('sh*ow run*ning-config'), 'p'],
    ['Toon details en foutentellers van alle interfaces.', 'show interfaces', cmd('sh*ow int*erfaces'), 'p'],
    ['Toon de IOS-versie, de uptime en het geheugen.', 'show version', cmd('sh*ow ver*sion'), 'p'],
    ['Toon de ARP-tabel van de router.', 'show ip arp', /^\s*sh(ow?)?\s+(ip\s+)?arp\s*$/i, 'p'],
    ['Toon de aangesloten Cisco-buren.', 'show cdp neighbors', cmd('sh*ow cdp nei*ghbors'), 'p'],
    ['Ping de host 192.168.10.10.', 'ping 192.168.10.10', cmd('ping 192.168.10.10'), 'p'],
    ['Volg de route naar 10.1.1.1.', 'traceroute 10.1.1.1', cmd('trace*route 10.1.1.1'), 'p']] }];
const CLIS = { sc: null, i: 0, mode: 'u', host: '', log: [], hint: 0 };
const prompt = () => CLIS.host + ({ u: '>', p: '#', c: '(config)#', i: '(config-if)#', l: '(config-line)#' })[CLIS.mode];
function cliStart(id) { const sc = CLI.find((x) => x.id === id); if (!sc) return; Object.assign(CLIS, { sc, i: 0, mode: sc.start || (sc.stappen[0][1] === 'enable' ? 'u' : 'p'), host: sc.apparaat, log: [], hint: 0 }); renderCli(); }
function renderCli() {
  const el = $('#cliBody'); if (!el) return; const sc = CLIS.sc;
  if (!sc) { el.innerHTML = `<p class="opl-sub">Oefen de IOS-opdrachten uit CCNA 1 met een gesimuleerde console. Je mag afkorten zoals in echte IOS (bijvoorbeeld <span class="mono">conf t</span>). Oefen daarna in Packet Tracer op echte apparaten.</p>
    <div class="cli-lijst">${CLI.map((x) => `<button class="cli-sc" data-clisc="${x.id}"><b>${esc(x.naam)}</b><small>Module ${x.mod} · ${x.stappen.length} stappen${S.ccna.cli.klaar[x.id] ? ` · gedaan ${fmtD(S.ccna.cli.klaar[x.id])}` : ''}</small>${S.ccna.cli.klaar[x.id] ? '<i class="cli-ok" aria-label="gedaan"></i>' : ''}</button>`).join('')}</div>`; return; }
  const klaar = CLIS.i >= sc.stappen.length, st = sc.stappen[CLIS.i];
  el.innerHTML = `<div class="row cli-kop"><b>${esc(sc.naam)}</b><span class="muted">stap ${Math.min(CLIS.i + 1, sc.stappen.length)} van ${sc.stappen.length}</span><div class="sp"></div><button class="btn ghost sm" data-clistop>Andere oefening</button></div>
    <div class="cli-taak" role="status">${klaar ? '<b>Klaar!</b> Alle opdrachten goed. Doe dezelfde configuratie nu in Packet Tracer.' : `<b>Opdracht:</b> ${esc(st[0])}`}</div>
    <div class="cli-term" aria-label="Console"><div class="cli-log">${CLIS.log.map((r) => `<div><span class="cli-pr">${esc(r.p)}</span>${esc(r.t)}${r.m ? `<div class="cli-m ${r.ok ? '' : 'fout'}">${esc(r.m)}</div>` : ''}</div>`).join('')}</div>
      ${klaar ? '' : `<form class="cli-in" autocomplete="off"><label for="cliInp" class="cli-pr">${esc(prompt())}</label><input id="cliInp" class="mono" spellcheck="false" autocapitalize="off" aria-label="Opdracht"></form>`}</div>
    ${klaar ? `<div class="row"><button class="btn sm" data-clisc="${sc.id}">Opnieuw</button><button class="btn ghost sm" data-clistop>Andere oefening</button></div>` : `<div class="row"><button class="btn ghost sm" data-clihint>${CLIS.hint ? 'Toon het antwoord' : 'Hint'}</button>${CLIS.hint ? `<span class="muted">${CLIS.hint === 1 ? 'Begint met: <span class="mono">' + esc(st[1].split(' ')[0]) + '</span>' : 'Antwoord: <span class="mono">' + esc(st[1]) + '</span>'}</span>` : ''}</div>`}`;
  const L = el.querySelector('.cli-term'); if (L) L.scrollTop = L.scrollHeight; $('#cliInp')?.focus();
}
document.addEventListener('submit', (e) => { const f = e.target.closest('.cli-in'); if (!f) return; e.preventDefault(); const inp = $('#cliInp'), t = inp.value, sc = CLIS.sc, st = sc.stappen[CLIS.i]; if (!t.trim()) return;
  const p = prompt();
  if (t.trim() === '?') { CLIS.log.push({ p, t, m: 'Tip: denk aan de opdracht hierboven; met de knop Hint krijg je het eerste woord.', ok: true }); return renderCli(); }
  if (st[2].test(t)) { CLIS.log.push({ p, t, ok: true }); CLIS.mode = st[3]; if (st[4]) CLIS.host = st[4]; CLIS.i++; CLIS.hint = 0;
    if (CLIS.i >= sc.stappen.length) { S.ccna.cli.klaar[sc.id] = ymd(new Date()); const T = { 2: 'Basisconfiguratie van een switch', 10: 'Basisconfiguratie van een router', 16: 'Apparaten beveiligen', 17: 'Netwerkprestaties verifiëren' }[sc.mod]; if (T) bl(T, 'toepassen', 0.8); if (sc.id === 'svi') bl('IP-adressen op switch en eindapparaten', 'toepassen', 0.8); addMinutes(5); save(); } }
  else CLIS.log.push({ p, t, m: /^\s*\S+/.test(t) && !st[2].test(t) ? (st[1].split(' ')[0].toLowerCase().startsWith(t.trim().split(/\s+/)[0].toLowerCase()) ? '% Incomplete or invalid input: het eerste woord klopt, kijk naar de rest.' : '% Invalid input detected: dat is niet de gevraagde opdracht.') : '', ok: false });
  renderCli(); });
document.addEventListener('click', (e) => { const b = e.target.closest('[data-clisc],[data-clistop],[data-clihint]'); if (!b) return;
  if (b.dataset.clisc) return cliStart(b.dataset.clisc); if ('clistop' in b.dataset) { CLIS.sc = null; return renderCli(); } if ('clihint' in b.dataset) { CLIS.hint = Math.min(2, CLIS.hint + 1); renderCli(); } });

/* ---------- inhaken op de app ---------- */
Object.assign(TITLES, { cc: 'CCNA 1', sub: 'Subnettrainer', cli: 'IOS-trainer' });
// geen eigen knop in het menu: de schermen horen bij het vak en staan onder Vakken, zolang het vak bestaat
Object.defineProperty(GROUPS, 'vk', { get: () => (ccIs() ? ['vk', 'cc', 'sub', 'cli'] : ['vk']), enumerable: true, configurable: true });
VAK_EXTRA[CC] = [['cc', 'Modules en toetsen'], ['sub', 'Subnettrainer'], ['cli', 'IOS-trainer']];
// opnieuw toevoegen nadat het vak is verwijderd: vak, kaarten en (bij een bestaande matrijs) de toetsen
function plaats() {
  if (ccIs()) return setVak(CC);
  S.vakken.push({ id: CC, naam: 'CCNA 1: Introduction to Networks' }); ccKaarten();
  if (S.opl.matrijs && !S.opl.matrijs.toetsen.some((t) => t.vak === CC)) {
    const n = mxNormaliseer({ ...S.opl.matrijs, toetsen: [...S.opl.matrijs.toetsen, ...ccToetsen()] }, true);
    if (n.m) { n.m.status = S.opl.matrijs.status; mxVervang(n.m, 'CCNA 1 toegevoegd'); }
  }
  setVak(CC); save(); refreshAll(); agToast('CCNA 1 is weer toegevoegd als vak.');
}
const herteken = () => { if ($('#v-cc.show')) renderCC(); if ($('#v-sub.show') && !$('#subBody').contains(document.activeElement)) renderSub(); if ($('#v-cli.show') && !$('#cliBody').contains(document.activeElement)) renderCli(); };
window.ccna = { plaats, ccIs, renderCC, renderSub, renderCli, herteken, SEED_CC, CC_MODS, ccToetsen, CLI, v6Kort };
if (nieuw) setTimeout(() => { try { refreshAll(); } catch (e) {} }, 0);
})();
