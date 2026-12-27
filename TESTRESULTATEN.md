# Testresultaten — v0.3.0

Datum: 27 december 2026

## Uitgevoerd en geslaagd
- Node-syntaxcontrole voor applicatiemodules en tests.
- `npm test`: unieke IDs; drie nieuwsitems, drie scenario’s, zes locaties en geldige robot-, scenario-, nieuws- en afbeeldingsverwijzingen.
- De realistische kaart behoudt zes niet-overlappende klikgebieden binnen kaartgrenzen.
- Alle twaalf keuzeroutes in de drie dilemma’s (3 × 4): bronnen → keuze → gevolgen → reflectie, opslag, herladen, JSON-import, portfoliotekst en herziening.
- Compatibiliteit met schema-1-back-ups van versie 0.1/0.2; nieuwsvoortgang gevalideerd, onbekende IDs genegeerd.
- Gesimuleerde browser-spraak-API: hele uitzending (intro, drie berichten, slot), selecteren, losse berichten, stoppen, oude callbacks weigeren, transcript, foutmelding als geen Nederlandse stem beschikbaar is.
- Gesimuleerde DOM: drie krantenartikelen, gekoppelde hoofd- en nevenlocaties, voorpagina, terugblik op de gekozen optie en registratie van geopende artikelen.
- Nieuwe studio- en buurthuisillustraties visueel gecontroleerd; lokale WebP-bestanden aanwezig.
- ZIP-integriteit en lokale HTTP-bestandsroutes gecontroleerd.

## Niet als browserresultaat claimen
- De lokale Chromium-installatie beschikt niet over het uitvoerbare browserbestand. Werkelijke browserlay-out (desktop 1000×500 zonder pagina-scroll, mobiel 390/320), echte browser-TTS/klank en mondanimatie, bediening via toetsenbord/schermlezer, print en downloads zijn niet live getest.
- `tests/check.mjs` bevat een voorbereid browseracceptatiescript voor deze routes en het bestaande portfolio. Voer dit uit op een systeem met Chromium en Playwright.
- Er is geen extern nieuws opgehaald: nieuws, artikelen, cijfers en consequenties zijn fictieve oefeningen. De actualiteit is een bewuste didactische simulatie met een vaste eerste editie.
- Docentvalidatie en student-proefspel blijven nog nodig.
