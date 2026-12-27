# BurgerschAAp — TerAAstad
**Versie 0.3.0 · nieuwsredactie, Journaal en krant · 27 december 2026**

Een fictieve stad voor deelname, burgerschap en mediawijsheid op mbo-niveau. Alle verhalen, cijfers, citaten en simulatiegevolgen zijn verzonnen voor niet-commerciële onderwijsdoeleinden.

## Installatie op GitHub Pages

1. Pak de ZIP uit en plaats **de inhoud** rechtstreeks in de hoofdmap van de repository BurgerschAAp, niet in een extra submap. Maak zo nodig eerst een back-up van de bestaande repository.
2. Vervang de gelijknamige projectbestanden en voeg de nieuwe bestanden toe. Behoud `.nojekyll`.
3. De hoofdmap bevat `index.html`, `journaal.html`, `krant.html`, `stad.html`, `scenario.html`, `portfolio.html` plus `css/`, `js/`, `data/` en `assets/`.
4. Publiceer de root via GitHub Pages en open de startpagina. Publicatie is niet vanuit deze ontwikkelsessie uitgevoerd.

Deze volledige versie behoudt de bestaande kaart, robotbeelden, het logo, het oorspronkelijke buurthuisdilemma en het lokale opslagformaat. Oudere back-ups (schema 1) worden automatisch aangevuld met lege nieuwsvoortgang. Bij dezelfde publicatie-URL blijft lokale voortgang behouden.

## Studentenreis

1. klAAs verwelkomt de student als inwoner.
2. Start bij het **TerAA JournAAl**. JournalistAA leest de hele uitzending of één geselecteerd bericht voor. Stoppen en een transcript lezen kan altijd.
3. Lees **De TerAAkrant**: een klikbare voorpagina, drie leesbare artikelpagina's, interviews, bronnen en links naar de betrokken locaties. Gebruik Afdrukken voor een afdruk of browser-PDF van de voorpagina of het geopende artikel.
4. Bezoek de hoofdlocatie op de realistische stadskaart. Een nevenlocatie geeft een aanvullend perspectief van een inwoner; keer daarna via de hoofdlocatie terug naar het dilemma.
5. Onderzoek het dilemma: situatie, drie fictieve bronnen, vier voorstellen (ook een eigen voorstel), mogelijke gevolgen, reflectie.
6. In de krant en het journaal verschijnt na afronding een **persoonlijk fictief vervolgbericht** op basis van de gekozen optie. Dit toont mogelijke gevolgen, niet een voorspelling of werkelijk besluit.
7. In Mijn portfolio kan de student ieder dilemma afzonderlijk selecteren, downloaden, printen of herzien. Nieuwsvoortgang toont alleen afgeronde afspeelbeurten en geopende artikelen, geen begripstoets of bewijs dat een student echt luisterde.

## Eerste editie

| Nieuws | Hoofdlocatie | Nevenlocatie | Essentie |
|---|---|---|---|
| Buurthuis wil toegankelijker worden | Buurthuis | Gemeentehuis | Toegankelijkheid, budget en inspraak |
| Groen of parkeren op het gemeenteplein? | Gemeentehuis | Werkcentrum | Ruimte, bereikbaarheid en inwonersbelangen |
| Gerucht over gezondheidscentrum zorgt voor vragen | Nieuwsredactie | Gezondheidscentrum | Broncontrole, onzekerheid en mediawijsheid |

De andere locaties kunnen bezocht worden, maar hebben nog geen eigen volledig uitgewerkt dilemma. De nieuwsarchitectuur is uitbreidbaar: voeg aan `data/nieuws.json` een bericht toe dat exact verwijst naar een scenario-ID, bijbehorende locatie-ID's en lokaal beeld. Voeg een scenario toe aan `data/scenarios.json` en koppel dit aan de hoofdlocatie in `data/locaties.json`.

## Stem en beelden

- JournalistAA gebruikt op verzoek **de Nederlandse browserstem** (Web Speech API, voorkeur voor nl-NL). Er is geen nieuw stemprofiel opgeslagen en geen extern AI-account vereist. Geen lokaal MP3-bestand: de beschikbaarheid, uitspraak en stemkwaliteit zijn afhankelijk van browser, besturingssysteem, ingestelde stemmen en eventueel de spraakdienst van die browser. Installeer/activeer zo nodig een Nederlandse voorleesstem. Het transcript is altijd beschikbaar.
- De uitzending start pas na een bewuste klik; automatische geluidsweergave wordt niet afgedwongen. De eenvoudige mondanimatie is een visueel spreeksignaal tijdens de voorleesfunctie, geen fonetische lipsynchronisatie.
- De nieuwe televisiestudio gebruikt de bestaande JournalistAA-robot als visuele referentie. De krant bevat een fictieve foto-impressie van het buurthuis. De andere artikelen gebruiken de bestaande TerAAstad-afbeelding, met vermelding dat het illustraties zijn.
- De originele Ter AA-logo-afbeelding, robotportretten en stadskaart van versie 0.2 zijn behouden.

## Techniek en opslag

De app draait volledig client-side op een statische HTTPS-host. Geen accounts, analytics of backend. Nieuws en voortgang worden lokaal opgeslagen in dezelfde schema-1 localStorage; export/import van een JSON-back-up blijft beschikbaar. Vermijd echte namen, diagnoses of andere persoonlijke gegevens. De portfolio-export vermeldt geraadpleegde bronnen en geregistreerde nieuwsvoortgang. Alleen één geselecteerd verslag wordt geprint/geëxporteerd.

Desktop-layout ontworpen voor 1000 × 500 CSS-pixels; geen pagina-scroll. Langere portfolioverslagen hebben een intern leesvlak. Op smartphone is verticale scroll toegestaan. De daadwerkelijke browserweergave en toegankelijkheid moeten nog in een browser worden gevalideerd.

## Lokaal bekijken en testen

Gebruik HTTP in plaats van rechtstreeks file://, want JSON ophalen kan dan worden geblokkeerd.

```bash
python3 -m http.server 8765
```

Open http://localhost:8765/ in je browser.

```bash
npm test
```

Hiermee worden gegevens, lokale afbeeldingen, alle twaalf keuzevertakkingen, opslag, import/exportlogica, nieuwsverwijzingen, de afspeellijst (gesimuleerde spraak-API), artikelroutes en vervolgberichten gecontroleerd.

Het voorbereide browseracceptatiescript vraagt een werkende Chromium-installatie:

```bash
npm install
npx playwright install chromium
TEST_BASE=http://127.0.0.1:8765/ npm run test:browser
```

Zie TESTRESULTATEN.md voor de werkelijke teststatus.

## Didactische aandachtspunten

Beoordeel niet de persoonlijke voorkeur of de gekozen optie. Bespreek de bronkwaliteit, argumentatie, belangen en reflectie. De fictieve bedragen en gevolgen zijn geen echte offertes of juridische/technische instructies. Laat een burgerschapsdocent de inhoud, de koppeling aan het curriculum en toegankelijkheid valideren voor formele beoordeling. De ontworpen leerdoelen zijn herkenning van belangen, onderscheid tussen feiten/meningen/aannames, brongebaseerde argumentatie en reflectie op mogelijke gevolgen.
