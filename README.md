# BurgerschAAp — TerAAstad
**Versie 0.8.2 · Docenttest reportages, Mijn stad en eindportfolio · 27 december 2026**

Een fictieve stad voor deelname, burgerschap en mediawijsheid op mbo-niveau. Alle verhalen, cijfers, citaten en simulatiegevolgen zijn verzonnen voor niet-commerciële onderwijsdoeleinden.

## Installatie op GitHub Pages

1. Pak de ZIP uit en plaats **de inhoud** rechtstreeks in de hoofdmap van de repository TerAAstad, niet in een extra submap. Maak zo nodig eerst een back-up van de bestaande repository.
2. Vervang de gelijknamige projectbestanden en voeg de nieuwe bestanden toe. Behoud `.nojekyll`.
3. De hoofdmap bevat `index.html`, `journaal.html`, `krant.html`, `stad.html`, `scenario.html`, `portfolio.html`, `dashboard.html`, `docent.html`, `handleiding.html` plus `css/`, `js/`, `data/`, `assets/`, `powerpoints/` en `docentmateriaal/`.
4. Publiceer de root via GitHub Pages en open de startpagina. Publicatie is niet vanuit deze ontwikkelsessie uitgevoerd.

Deze update (alleen nieuwe en gewijzigde bestanden, voor de volledige bestaande versie 0.8.1) behoudt de bestaande kaart, robotbeelden, het logo, het oorspronkelijke buurthuisdilemma en het lokale opslagformaat. Bij dezelfde publicatie-URL blijft de lokale voortgang behouden. Een reeds afgerond dilemma uit v0.3 wordt omgezet naar een ingeleverde eerste ronde, zodat de student alleen de nieuwe lesfasen hoeft te doorlopen. Schema-1-back-ups blijven importeerbaar. Vernieuw de pagina na publicatie (Ctrl+F5). Het nieuwe welkomstscherm vermeldt **Versie 0.8.2**. Zie je dat nummer niet, controleer of GitHub Pages de nieuwe bestanden daadwerkelijk publiceert. Plaats de inhoud van de ZIP in de bestaande publicatiemap, vervang ook alle HTML-bestanden aan de root en de map js.

## Wat is nieuw in 0.8.2?

- Open Welkom en druk op Shift. Kies op de docentpagina een willekeurig dilemma en klik op **Test reportage**. Alle 32 interviews zijn rechtstreeks te controleren, ook nog niet vrijgegeven edities.
- In het reportagevenster staat duidelijk TESTMODUS met het volgnummer. Gebruik **Vorige reportage** of **Volgende reportage** om zonder leerlinginvulling door de hele reeks te gaan.
- Je test precies hetzelfde beeld, gesprek en dezelfde browserstem als leerlingen. De test wijzigt geen leerlingantwoorden, nieuwsmeldingen, PDF-registraties, vrijgavecodes of tellingen. Leerlingen krijgen geen testknop.
- De docentpagina is zoals voorheen een verborgen route, geen echte toegangsbeveiliging. De leerlingroute houdt de bestaande vrijgavevolgorde.

## Wat is nieuw in 0.8.1?

- ReporterAA links kijkt naar de gesprekspartners rechts. De bestaande, grotendeels rechtsgerichte robotprenten worden tijdens het interview aan de rechterzijde gespiegeld; er zijn geen nieuwe robotportretten en de originele afbeeldingen zijn ongewijzigd.
- Eén gedeelde zichtbare hoogte en grondlijn. De browser corrigeert transparante marge in het afbeeldingsbestand zodat ook ruim uitgesneden robots ongeveer even groot zijn. De ruimte tussen reporter en gasten laat de locatie zien.
- Twee aanwezige geïnterviewden behouden hun positie tijdens het gesprek. Alleen een persoon die buiten beeld staat komt zo nodig in beeld.
- De reportage gebruikt eerst de eigen afbeelding `robots/ReporterAA.png` (relatief aan de hoofdmap). Als die ontbreekt, gebruikt de browser het bestaande `assets/robots/ReporterAA.png` als terugval. De ZIP overschrijft geen robotafbeeldingen. De pose gaat uit van een rechtsgerichte ReporterAA, zoals de vorige afbeelding.
- Geen wijziging in burgerschapsdossiers, lesvolgorde, PowerPoints, locatiebeelden, docentenhandleiding, portfolio of opslag.

## Wat is nieuw in 0.8.0?

- JournalistAA blijft de nieuwslezer in de studio. ReporterAA is de afzonderlijke blauw-oranje verslaggever met microfoon op locatie. Zijn nieuwe robotafbeelding is in dezelfde stijl gemaakt omdat de bestaande set geen afzonderlijk ReporterAA-portret bevatte.
- Voor alle 32 dilemma’s is een eigen geïllustreerd locatiebeeld gemaakt waarin het probleem zichtbaar is. De acht beeldbestanden bevatten elk vier scènes. In het reportagevenster staan ReporterAA en de bestaande betrokken robots vóór de locatie. De actieve spreker wordt aangeduid, betrokkenen wisselen indien nodig, en met **Probleem in beeld** kan de leerling de locatie tijdelijk zonder robots bekijken. Dit is een interactieve geïllustreerde reportage, geen opgenomen video.
- Voorlezen blijft met de Nederlandse browserstem; geen nieuwe spraakprofielen, audio-opnames of externe diensten.
- **Mijn stad** toont afgeronde dossiers per dimensie en periode, en het opgebouwde stadsarchief. De vervolgjournaals onderscheiden de klasuitslag (als die is opgeslagen) van de persoonlijke eindkeuze en maken duidelijk dat de gevolgen fictief zijn. Terugverwijzingen verbinden eerdere dossiers op dezelfde locatie.
- **Verzamelportfolio:** download ook tussentijds één PDF met alle afgeronde bewijsstukken. Na het 32e dossier verschijnt klAAs en kan het volledige eindportfolio worden gedownload. Dit verandert geen bestaande antwoorden.
- **Docentenhandleiding:** vanuit de docentpagina, met planning voor acht periodes, alle 32 leerdoelen en leslinks, didactische aanwijzingen en een formatieve rubric. De handleiding is ook beschikbaar als een lokaal PDF-bestand van tien pagina’s.
- Alle 32 bestaande PowerPoints, bestaande scenario’s, vrijgavecodes en robotportretten blijven behouden. De 32 presentaties zijn niet opnieuw aan de update toegevoegd.

## De zes stappen voor de leerling

Het welkomstscherm, de dilemmavensters en het portfolio tonen dezelfde zes stappen. Oranje = huidige stap, groen met vinkje = afgerond. De knop **Mijn dilemma** bovenaan de leerlingpagina's brengt je steeds naar de huidige stap. De bestaande antwoorden en voortgang worden automatisch hervat.

1. **Nieuws:** bekijk JournalistAA in het TerAA JournAAl of lees De TerAAkrant. Klik daarna op **Start eerste invulling**. De stadskaart en de betrokken locaties blijven beschikbaar voor wie verder wil kijken.
2. **Eerste invulling:** onderzoek bronnen, maak een keuze, motiveer die keuze en beantwoord beide reflectievragen. De eerste invulling wordt na bevestiging vastgelegd.
3. **Klassikale les:** stop na de eerste invulling en wacht op de docent. Volg de PowerPoint, neem deel aan het groepsdebat met voor- en tegenstanders en stem in het referendum. Bespreek de uitslag én de minderheidsstandpunten. Voer de uitslagcode in als de docent die geeft, bevestig deelname en start ronde 2.
4. **Tweede invulling:** beantwoord dezelfde vragen opnieuw zonder vooraf ingevulde antwoorden.
5. **Vergelijken:** leg ieder gewijzigd antwoord uit. Ook bij ongewijzigde antwoorden is een eindreflectie verplicht.
6. **Portfolio:** download het PDF-bewijsstuk en lever het in bij je docent (bijvoorbeeld via Teams of OneNote). Pas na het aanbieden van de download telt de opdracht als afgerond. De volgende opdracht begint met nieuw nieuws zodra de vrijgavecode is ontvangen.

De voortgangsindicator is niet aanklikbaar: je kunt geen lesfase overslaan via de stappenlijst. De nieuwskijker en krant blijven vrij te bekijken binnen de vrijgegeven dossiers. De klassikale les is gebaseerd op zelfbevestiging van de leerling, zoals in de vorige versie.

## Nieuwsmeldingen en vrijgave

Een nieuwe leerling krijgt automatisch editie 1 (buurthuis). Daarna blijft één nieuw dilemma tegelijk actief. Eerdere nieuwsberichten en portfolio’s blijven in het archief beschikbaar. In het leerlingmenu verschijnt een bel met een ongelezen teller; bij het beschikbaar komen van het volgende dossier verschijnt een tijdelijke nieuwsmelding, met een link naar het journaal. De ongelezen teller blijft zichtbaar totdat het bericht wordt geopend via de melding, het nieuwscentrum, transcript, afgespeelde journaalbericht of krantenartikel. Via diezelfde bel kan de leerling de vrijgavecode invoeren.

Na de eerste invulling, les, debat, referendum, tweede invulling en reflectie moet de leerling het PDF-bewijsstuk downloaden. Pas dan kan het volgende dilemma beschikbaar komen. De app registreert dat het PDF-bestand succesvol is aangemaakt en als download is aangeboden; daadwerkelijke bestandsopslag door de browser of inlevering in Teams kan de app niet controleren. Afdrukken alleen telt niet als PDF-download.

**Docent:** open vanaf Welkom met Shift de docentpagina en klik bovenaan op **Nieuws vrijgeven**. Klik op **Geef editie … vrij**. Alle eerder vrijgegeven codes blijven links zichtbaar naast het bijbehorende dilemma, ook na herladen. Selecteer een eerdere code in de lijst en gebruik rechts **Kopieer code** of **Kopieer link** om die opnieuw te delen. De lijst toont geen codes voor nog niet vrijgegeven edities. De code is voor alle leerlingen in de klas gelijk en cumulatief: een leerling die de laatste code ontvangt, krijgt nog steeds de dilemma’s in volgorde, pas nadat elke eerdere opdracht en PDF klaar is. De code mag dus al vóór de afronding worden ingevoerd. Oude codes trekken geen vrijgaven in. Met **Nieuwe klas** kan de docent zijn eigen volgorde resetten; dit verwijdert geen leerlingvoortgang.

GitHub Pages is statisch. De docentknop stuurt geen pushbericht naar andere apparaten: de leerling opent de gedeelde link op het apparaat waarop hij/zij werkt, of voert de code via de bel in. De code kan tussen tabbladen van dezelfde browser worden overgenomen; voer leerlingantwoorden bij voorkeur in één tabblad in. De docentvrijgave wordt lokaal apart opgeslagen en kan niet centraal per klas worden afgedwongen. Eerder gedeelde codes blijven geldig. Dit is didactische sturing, geen beveiliging: alle client-side bestanden en codes zijn technisch toegankelijk. Bewaar voortgang met de JSON-back-up.

Bestaande leerlingen behouden hun eerder begonnen en afgeronde dilemma’s, maar een later dossier verschijnt uitsluitend nadat het aan de beurt is en de docentcode is ontvangen. Ook oude, reeds afgeronde dossiers worden pas in het archief getoond wanneer zij binnen de vrijgegeven, afgeronde volgorde vallen. Eerder afgeronde opdrachten uit de oude versie tellen voor de voortgang als afgerond, zonder fictieve PDF-downloadregistratie.

### Volledig opnieuw testen

Sluit nog openstaande tabbladen van oudere TerAAstad-versies. Open de startpagina, druk op Shift, kies Nieuws vrijgeven en klik op **Testreset: alles wissen**. Na de expliciete bevestiging opent een schone startpagina. Alle lokale leerlingvoortgang, bezochte locaties, meldingen, vrijgavecodes, docentvrijgaven en referendumtellingen van deze browser worden gewist. Open tabbladen met v0.6.1 en hoger verversen en verouderde referendumtellingen worden verwijderd. Andere apparaten en opgeslagen PDF- en JSON-bestanden blijven ongewijzigd. Maak zo nodig eerst een back-up. De gewone knop **Nieuwe klas** wist uitsluitend de eigen docentvolgorde; eerder gedeelde codes worden niet ingetrokken.

### Inhoud herstellen

Bij de live controle van v0.6.0 toonde het docentmenu slechts drie scenario’s zonder dimensies. De eerdere herstel-ZIP 0.6.1 bevat de volledige `data/scenarios.json` en `data/locaties.json`, plus de drie PowerPoints voor edities 4–6 uit v0.5.0, zodat beide updates niet afzonderlijk nodig zijn. De app controleert vóór het laden of alle 32 dilemma’s, hun primaire dimensies, nieuwsberichten en hoofdlocaties aanwezig zijn. Deze 0.8.2-update vereist een volledige 0.8.1-installatie.

## Voor de docent

Open het welkomstscherm, klik zo nodig eenmaal in de pagina en druk kort op **Shift** (zonder andere toetsen). Bij loslaten opent de aparte docentenpagina. De docentlink staat niet meer in het studentenmenu of het klassikale tussenscherm. Op een apparaat zonder fysiek toetsenbord kan de docent rechtstreeks naar `docent.html` gaan. Shift is een verborgen navigatiesneltoets, geen wachtwoord of toegangsbeveiliging. Kies het dilemma (de lijst is per periode ingedeeld), download de PowerPoint en gebruik de debat- en referendumaanwijzingen. Alle 32 presentaties bevatten acht dia’s en docentnotities.

| Dilemma | Primaire dimensie | PowerPoint |
|---|---|---|
| Toegankelijkheid buurthuis | Sociaal-maatschappelijk | `powerpoints/buurthuis-01.pptx` |
| Groen of parkeren op het gemeenteplein | Politiek-juridisch | `powerpoints/plein-01.pptx` |
| Gerucht over het gezondheidscentrum | Sociaal-maatschappelijk | `powerpoints/bericht-01.pptx` |
| Vast rooster of flexibel werken? | Economisch | `powerpoints/rooster-01.pptx` |
| Een telefoonvrije ontmoetingsavond? | Vitaal burgerschap | `powerpoints/telefoon-01.pptx` |
| Camera’s bij de fietsenstalling? | Politiek-juridisch | `powerpoints/camera-01.pptx` |

Laat de leerlingen eerst zelfstandig ronde 1 afronden. Organiseer daarna een klassikaal debat met voorstanders, tegenstanders, rolperspectieven en een gespreksleider. Laat studenten na het debat individueel en anoniem stemmen op één van de vier voorstellen. Optie D is de verzamelcategorie voor eigen voorstellen, niet één gezamenlijk plan. Tel de stemmen en voer de vier aantallen in het docentscherm in. De grafiek toont percentages, totaal en optie(s) met de meeste stemmen, ook bij een gedeelde uitslag. Toon de resultaten en bespreek welke belangen de minderheid vertegenwoordigt.

Kopieer de uitslagcode en deel deze met de klas. Leerlingen kunnen de code invullen op het tussenscherm vóór ronde 2; de uitslag wordt in hun PDF opgenomen. De code is optioneel en bevat alleen aantallen en het scenario-ID. Het betreft een handmatige klassikale stemming, geen online stemserver. De docenttelling wordt per tabblad/sessie lokaal onthouden. Wis de telling vóór een nieuw referendum. De leerling bevestigt zelf deelname aan de klassikale les; dit is geen beveiligde vergrendeling of aanwezigheidsregistratie. De docent bepaalt het lesmoment.

## Nieuwsvolgorde: 32 afzonderlijke edities

| Editie | Periode | Dilemma | Primaire dimensie |
|---|---|---|---|
| 1 | 1 | Iedereen moet naar binnen kunnen | Sociaal-maatschappelijk |
| 2 | 1 | Meer groen of meer parkeerplaatsen? | Politiek-juridisch |
| 3 | 1 | Deel je het bericht of controleer je eerst? | Sociaal-maatschappelijk |
| 4 | 1 | Vast rooster of flexibel werken? | Economisch |
| 5 | 2 | Een telefoonvrije ontmoetingsavond? | Vitaal burgerschap |
| 6 | 2 | Camera’s bij de fietsenstalling? | Politiek-juridisch |
| 7 | 2 | Een laptop voor iedereen | Economisch |
| 8 | 2 | Veilig werken of sneller klaar? | Vitaal burgerschap |
| 9 | 3 | Wie krijgt inspraak in de jongerenraad? | Politiek-juridisch |
| 10 | 3 | Een plek in het sportteam | Sociaal-maatschappelijk |
| 11 | 3 | Nu kopen, later betalen? | Economisch |
| 12 | 3 | Tijd voor jezelf én een ander | Vitaal burgerschap |
| 13 | 4 | Ruimte voor een demonstratie | Politiek-juridisch |
| 14 | 4 | Nieuws dat iedereen begrijpt | Sociaal-maatschappelijk |
| 15 | 4 | Een chatbot bij de servicedesk | Economisch |
| 16 | 4 | Rust of reuring in de ontmoetingsruimte? | Vitaal burgerschap |
| 17 | 5 | Een gemeente die digitaal bereikbaar is | Politiek-juridisch |
| 18 | 5 | Een grens in de groepschat | Sociaal-maatschappelijk |
| 19 | 5 | Repareren of vervangen? | Economisch |
| 20 | 5 | Presteren of samen bewegen? | Vitaal burgerschap |
| 21 | 6 | Snel beslissen of samen beslissen? | Politiek-juridisch |
| 22 | 6 | Samen vieren in het buurthuis | Sociaal-maatschappelijk |
| 23 | 6 | Een eerlijke stagevergoeding | Economisch |
| 24 | 6 | Een kantine voor verschillende wensen | Vitaal burgerschap |
| 25 | 7 | Een tweede kans na schade | Politiek-juridisch |
| 26 | 7 | Iedereen kan de activiteit volgen | Sociaal-maatschappelijk |
| 27 | 7 | Een eerlijke kans op werk | Economisch |
| 28 | 7 | Een prettige ingang voor iedereen | Vitaal burgerschap |
| 29 | 8 | Wie bepaalt wat waar is? | Politiek-juridisch |
| 30 | 8 | Een buurt waar je jezelf kunt zijn | Sociaal-maatschappelijk |
| 31 | 8 | Lokaal inkopen of de laagste prijs? | Economisch |
| 32 | 8 | Een festival met ruimte om op adem te komen | Vitaal burgerschap |

Het journaal en de krant tonen standaard het actieve dossier, of de laatste beschikbare editie wanneer de leerling wacht. Alleen vrijgegeven en bereikbare edities staan in het selectiemenu. Via de stadskaart opent de leerling het actieve dilemma op de betreffende locatie; eerdere edities blijven via het archief bereikbaar. De onderliggende nieuwsgegevens behouden hun oorspronkelijke bundeling voor compatibiliteit.

## Koppeling aan het burgerschapsonderwijs

Er zijn acht dilemma’s per dimensie, verdeeld over acht onderwijsperiodes (vier dilemma’s per periode). De oorspronkelijke volgorde van de eerste zes blijft behouden; periodes 1 en 2 vormen samen een evenwichtig blok. De primaire dimensie staat bij het dilemma, in het docentmenu en in het portfolio. Een casus kan ook andere dimensies raken. Daarnaast noemen we een inhoudelijk aansluitend thema uit het voorgenomen nieuwe kader voor studiejaar 2027–2028: vrijheid en gelijkheid, individu en groep, maatschappijvisies en maatschappelijke vraagstukken, macht en besluitvorming. Dit is een didactische koppeling, geen definitief vastgesteld examenprogramma of bewijs dat een leerling aan alle vereisten voldoet. Bronnen: https://www.nvlm.nl/schoolvakken/burgerschap-mbo en https://www.internetconsultatie.nl/burgerschapsonderwijsmbo/b1 (geraadpleegd 27 december 2026).

De nieuwsarchitectuur is uitbreidbaar: voeg aan `data/nieuws.json` een bericht toe dat exact verwijst naar een scenario-ID, bijbehorende locatie-ID's en lokaal beeld. Voeg een scenario toe aan `data/scenarios.json`, koppel dit aan de hoofdlocatie in `data/locaties.json`, voeg de PowerPoint toe en voeg het ID met een unieke code achteraan toe aan de vaste volgorde in `js/release.js`. Wijzig eerdere gepubliceerde IDs of codes niet.

## Stem en beelden

- De merknaam AA wordt alleen bij het voorlezen genormaliseerd tot een gewone A: Terraastad, Journalista en Terraakrant (TerAA klinkt als terraa, met dubbele r en lange aa-klank). De AA-schrijfwijze in beeld blijft intact. Normale Nederlandse dubbele klinkers blijven staan.
- JournalistAA gebruikt op verzoek **de Nederlandse browserstem** (Web Speech API, voorkeur voor nl-NL). Er is geen nieuw stemprofiel opgeslagen en geen extern AI-account vereist. Geen lokaal MP3-bestand: de beschikbaarheid, uitspraak en stemkwaliteit zijn afhankelijk van browser, besturingssysteem, ingestelde stemmen en eventueel de spraakdienst van die browser. Installeer/activeer zo nodig een Nederlandse voorleesstem. Het transcript is altijd beschikbaar.
- De uitzending start pas na een bewuste klik; automatische geluidsweergave wordt niet afgedwongen. De eenvoudige mondanimatie is een visueel spreeksignaal tijdens de voorleesfunctie, geen fonetische lipsynchronisatie.
- De nieuwe televisiestudio gebruikt de bestaande JournalistAA-robot als visuele referentie. De krant bevat een fictieve foto-impressie van het buurthuis. De andere artikelen en interviews gebruiken de bestaande TerAAstad-afbeelding of robotportretten, met vermelding dat het fictieve illustraties zijn.
- De originele Ter AA-logo-afbeelding, robotportretten en stadskaart van versie 0.2 zijn behouden.

## Techniek en opslag

De app draait volledig client-side op een statische HTTPS-host. Geen accounts, analytics of backend. Nieuws en voortgang worden lokaal opgeslagen in dezelfde schema-1 localStorage; export/import van een JSON-back-up blijft beschikbaar. Vermijd echte namen, diagnoses of andere persoonlijke gegevens. De PDF wordt direct lokaal aangemaakt, zonder externe server of printdialoog. Alleen het geselecteerde afgeronde dilemma wordt gedownload of geprint. Bewaar een JSON-back-up wanneer studenten van browser of apparaat wisselen. Nieuwsregistratie is geen bewijs dat een student werkelijk heeft geluisterd of gelezen. De browseropslag en de uitslagcode zijn niet fraudebestendig.

Leerling-layout ontworpen voor 1000 × 500 CSS-pixels; geen pagina-scroll. De aparte docentenpagina mag verticaal scrollen. Langere portfolioverslagen hebben een intern leesvlak. Op smartphone is verticale scroll toegestaan. De daadwerkelijke browserweergave en toegankelijkheid moeten nog in een browser worden gevalideerd.

## Lokaal bekijken en testen

Gebruik HTTP in plaats van rechtstreeks file://, want JSON ophalen kan dan worden geblokkeerd.

```bash
python3 -m http.server 8765
```

Open http://localhost:8765/ in je browser.

```bash
npm test
```

Hiermee worden gegevens, lokale afbeeldingen, alle 128 keuzevertakkingen, opslag, import/exportlogica, nieuwsverwijzingen, de afspeellijst (gesimuleerde spraak-API), artikelroutes en vervolgberichten gecontroleerd. De extra tests controleren vrijgavecodes, meldingen, blokkering tot PDF, behoud van oude toegang, docentknoppen en deelbare links via een DOM-model.

Het voorbereide browseracceptatiescript vraagt een werkende Chromium-installatie:

```bash
npm install
npx playwright install chromium
TEST_BASE=http://127.0.0.1:8765/ npm run test:browser
```

Zie TESTRESULTATEN.md voor de werkelijke teststatus. De testbestanden voor het dashboard, reportagebeeld, verzamelportfolio en docenthandleiding zijn uitgebreid.

## Didactische aandachtspunten

Beoordeel niet de persoonlijke voorkeur of de gekozen optie. Bespreek de bronkwaliteit, argumentatie, belangen en reflectie. De fictieve bedragen en gevolgen zijn geen echte offertes of juridische/technische instructies. Laat een burgerschapsdocent de inhoud, de koppeling aan het curriculum en toegankelijkheid valideren voor formele beoordeling. De ontworpen leerdoelen zijn herkenning van belangen, onderscheid tussen feiten/meningen/aannames, brongebaseerde argumentatie en reflectie op mogelijke gevolgen.
