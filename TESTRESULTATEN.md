# Testresultaten — v0.1.0

Datum: 27 december 2026

## Uitgevoerd en geslaagd
- JavaScript-syntaxcontrole met Node: app.js, storage.js, scenario.js en beide testscripts.
- Gegevenscontrole: unieke ID's, verwijzingen tussen robots, locaties en scenario, alle bijbehorende lokale afbeeldingen en HTML-verwijzingen aanwezig.
- Alle scenarionodes zijn bereikbaar; alle vier keuzeroutes leiden naar de reflectie.
- Alle vier routes in de logische test doorlopen: vaste hellingbaan, tijdelijke oplossing, overleg en eigen voorstel.
- Opslag, herladen, JSON-validatie en portfoliotekst voor iedere route gecontroleerd met een gesimuleerde localStorage.
- Herziening, wissen, herstel uit back-up, ongeldige import en niet-beschikbare opslag logisch gecontroleerd.
- Logo en klAAs-bronbeeld visueel geïnspecteerd.
- ZIP-integriteit en meegeleverde bestanden gecontroleerd na het maken van de ZIP.

## Niet als browserresultaat claimen
- De lokale Chromium-opstarttest faalde voordat een pagina getoond kon worden: de browserbinary ontbrak.
- De alternatieve cloudbrowser kon de tijdelijke lokale testserver niet bereiken.
- Daardoor zijn de daadwerkelijke desktop- en mobiele weergave, layout/clipping, knoppen/links in de browser, toetsenbord en schermlezergedrag, echte browseropslag, downloads, print/PDF en console-output nog niet end-to-end geverifieerd.
- tests/check.mjs bevat een reproduceerbaar browseracceptatiescript voor desktop 1000 × 500, mobiel 390 en 320 pixels, locatiebezoeken, tekstmenu, alle vertakkingen, herladen, export, wissen, import en print/PDF. Voer dit script uit op een systeem met een werkende Chromium/Playwright-installatie.

## Openstaande acceptatie
1. Gebruiker controleert publicatie op GitHub Pages op desktop en smartphone.
2. Controleren dat het hoofdscherm geen ongewenste scroll of afkapping toont.
3. Docent beoordeelt het scenario, curriculumkoppeling, naamgeving, bronverwerking en toegankelijkheid; student-proefspel en formele validatie volgen nog.
4. Herkomst/gebruikstoestemming logo en robotbeelden bevestigen vóór bredere publicatie.
5. Definitieve stadskaartcompositie en vormgeving goedkeuren vóór fase 2.
