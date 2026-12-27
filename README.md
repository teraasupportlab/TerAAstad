# BurgerschAAp — TerAAstad
**Versie 0.2.0 · Fase 1 · 27 december 2026**

Werkend prototype voor GitHub Pages volgens het ontwikkeldraaiboek van 24 december 2026 (fase 1, niet fase 2). De stad en het scenario zijn fictief.

## Installatie op GitHub Pages
1. Pak de ZIP uit. Plaats de **inhoud** van de ZIP rechtstreeks in de hoofdmap van repository `BurgerschAAp` (niet in een extra submap).
2. Controleer dat `index.html`, `stad.html`, `scenario.html`, `portfolio.html` én de mappen `css`, `js`, `data`, `assets` aanwezig zijn. Laat ook `.nojekyll` staan.
3. Schakel GitHub Pages in op de gewenste branch, map `/ (root)`.
4. Open de URL van de gepubliceerde repository. Bijvoorbeeld, als de eigenaar `teraasupportlab` en de repository exact `BurgerschAAp` heet: `https://teraasupportlab.github.io/BurgerschAAp/` (dit is een voorgestelde URL, niet een bevestigde publicatie).

Geen bestaande projectbestanden worden door deze ZIP verwijderd. Dit is een complete bijgewerkte fase-1-versie. Als de repository al bestanden bevat, maak eerst een back-up en vervang alleen gelijknamige bestanden die bij BurgerschAAp horen.

## Lokaal bekijken
De app draait volledig client-side, zonder backend of API-sleutel. Serveer de map via HTTP; direct dubbelklikken op `index.html` kan door browserbeveiliging voor lokale JSON-bestanden mislukken.

```bash
python3 -m http.server 8765
```

Open `http://localhost:8765/` in een browser.

## Studentenreis
- Welkom en korte uitleg door klAAs; start als inwoner.
- Klik op zes gebouwen op de realistische stadskaart, wissel desgewenst naar het tekstmenu. Een klik telt als locatiebezoek; bekijk per locatie een inwoner, thema en denkvraag.
- In het buurthuis: **Iedereen moet naar binnen kunnen**. Bekijk fictieve bronnen, kies uit drie voorstellen of een eigen voorstel, beargumenteer de keuze, bekijk mogelijke gevolgen en reflecteer.
- Rond het dilemma af. Het portfolio bevat leerdoelen, bronnen, eigen keuze, argumenten, gevolgen en reflecties. Download een tekstverslag, gebruik Print/PDF, exporteer/importeer een JSON-back-up of wis lokale voortgang na bevestiging. Herziening vervangt het vorige lokale verslag op het moment dat je opnieuw begint; exporteer het eerst als je dit wilt behouden.
- Gebruik 'Denk met mij mee' alleen op verzoek voor een aanwijzing van klAAs.
- De overige vijf locaties zijn bezoekbaar; een volledig dilemma per locatie is voor fase 2. Geen dode links.

## Bestanden
- `index.html`: introductie
- `stad.html`: kaart en locatiepaneel
- `scenario.html?id=buurthuis-01`: generieke scenariospeler voor context, bronnen, keuze, gevolgen, reflectie
- `portfolio.html`: voortgang, bewijsstuk en beheer van lokale gegevens
- `css/style.css`: centraal thema
- `js/app.js`: navigatie en weergave
- `js/scenario.js`: scenario- en portfoliologica
- `js/storage.js`: versie 1 van localStorage, validatie, import en export
- `data/robots.json`, `data/locaties.json`, `data/scenarios.json`: uitbreidbare inhoud
- `assets/robots/`: negen bronbeelden uit het bestaande robotpakket
- `assets/logo/ter-aa-logo.png`: eerder door gebruiker opgeslagen logo
- `assets/stad/terAAstad.webp`: realistische fictieve stadskaart; `assets/audio/`: gereserveerd voor een volgende fase
- `tests/logic.mjs`: uitvoerbare logische test zonder extra npm-dependencies
- `tests/check.mjs`: voorbereide browseracceptatietest (Playwright), nog uit te voeren
- `CHANGELOG.md`, `TESTRESULTATEN.md`: wijzigingen, gecontroleerde en openstaande punten

## Didactische koppeling (ontwerp, nog niet formeel gevalideerd)
| Leerdoel | Activiteit | Bewijs in portfolio | Beoordelingsrichting |
|---|---|---|---|
| Belangen herkennen | Lezen van de reacties en afwegen van wensen | Argumentatie en reflectie 1 | Benoemt minstens twee belangen |
| Feiten en meningen onderscheiden | Drie fictieve bronkaarten; prijsramingen zijn onzeker | Geraadpleegde bronnen en argumentatie | Onderscheidt waarneming, schatting en mening |
| Keuze onderbouwen | Voorstel kiezen of zelf bedenken | Eigen voorstel en argumentatie | Reden is begrijpelijk; verwijst naar relevante bron |
| Gevolgen afwegen | Gevolgen lezen en reflecteren | Reflectie 2 | Benoemt alternatief of ontbrekende informatie |

Beoordeel niet de persoonlijke voorkeur of de gekozen optie. Bespreek de bronkwaliteit, argumentatie, belangen en reflectie. De simulatiedata en kosten zijn niet bedoeld als echte offertes of als juridische/technische instructie. Laat het scenario en de curriculumkoppeling door een burgerschapsdocent beoordelen vóór formeel gebruik. Verdieping voor mbo 3/4: laat de student naast de reflectie een alternatieve begroting en ontbrekende informatie beschrijven.

## Opslag en toegankelijkheid
- Voortgang blijft in de browser, onder schema versie 1. Er is geen account, tracking, verzameling of automatische verzending. Een back-up bevat het eigen werk; deel die alleen vrijwillig. Vermijd echte namen, diagnoses of andere gevoelige gegevens in vrije tekst.
- Wissen vraagt bevestiging; import vervangt de lokale voortgang na bevestiging.
- De desktop-layout is ontworpen voor 1000 × 500 CSS-pixels. De mobiele layout schakelt om bij 900 pixels of smaller en mag verticaal scrollen. Het portfolio heeft een intern leesvlak voor langere verslagen. Live toetsing van layout en schermlezers staat nog open.
- De bediening gebruikt echte knoppen, links, formulieren, zichtbare focus, een skip-link, een tekstmenu, een native dialoog en een voorkeur voor verminderde beweging. Toegankelijkheid moet nog in de browser worden gevalideerd.

## Assets en beslissingen
- De gebruikte robotbeelden zijn onveranderd gekopieerd uit `BurgerschAAp-TerAAstad-robotfamilie.zip` (conceptontwerpen). Het bestaande pakket bevat 46 benoemde robots; de eerste versie neemt alleen de relevante negen op. De rest van het originele pakket blijft ongewijzigd.
- Het logo is het eerder door de gebruiker geüploade bestand `ter-aa-logo(2).png`, visueel geïnspecteerd en ongewijzigd gekopieerd. Er is geen nieuw logo getekend. Er is geen onafhankelijke online herkomst-/licentiecontrole uitgevoerd.
- Voor de interactieve stad is een fotorealistische fictieve Nederlandse stadswijk gegenereerd. De zes gebouwen zijn direct aanklikbaar; de exacte plaats en vorm van de wijk zijn een ontwerpkeuze. De vorige tijdelijke CSS-kaart is vervangen.
- De naamgeving, beroepen en verhaalcontext van de robots volgen het conceptdraaiboek; de specifieke rol van kAArel als medebeheerder van het buurthuis is een ontwerpkeuze voor dit scenario.
- Er is nog geen nieuwscentrum, AI-chat, spraak, animatie, onderwijsbeoordeling of automatische studentregistratie toegevoegd. Die functies zijn bewust niet onderdeel van fase 1.

## Testen
```bash
node tests/logic.mjs
```

Voor de browseracceptatietest: installeer Playwright op een systeem waar dit is toegestaan, met een werkende Chromium-installatie. Start de lokale webserver afzonderlijk.

```bash
npm install
npx playwright install chromium
TEST_BASE=http://127.0.0.1:8765/ npm run test:browser
```

Optioneel: stel `CHROMIUM_PATH` in op een lokale Chromium-binary en `SCREENSHOTS` op een map voor schermafbeeldingen. Zie TESTRESULTATEN.md voor welke tests in deze ontwikkelsessie echt liepen.
