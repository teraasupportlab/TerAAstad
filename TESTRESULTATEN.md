# Testresultaten — v0.5.0

Datum: 27 december 2026

## Uitgevoerd en geslaagd
- Node-syntaxcontrole voor applicatiemodules en tests.
- `npm test`: consistente gegevens en lokale assets; alle 24 keuzeroutes in zes dilemma’s; twee rondes, afzonderlijke snapshots en verplichte verklaringen bij veranderingen; eindreflectie ook bij ongewijzigde antwoorden.
- Schema-1 opslag, migratie van eerdere opdrachten, import en export; geldige en ongeldige referendumcodes, telling, percentages en gelijkspel.
- Gesimuleerde toetsgebeurtenissen: losse Shift-toets (links/rechts) opent docent; Shift in toetscombinaties, tekstvelden en dialoogvensters doet dat niet. Studentenmenu en klassikaal tussenscherm tonen geen docentlink.
- Uitspraaktest: TerAA klinkt als terraa; Ter AA / TerAA, JournalistAA, TerAAstad, TerAAkrant en andere AA-merknamen worden alleen in de spraakinvoer genormaliseerd; gewone dubbelklinkers blijven staan.
- Gesimuleerde spraak-API en DOM voor nieuws en krant, twee afzonderlijke nieuws­edities met zes artikelen, juiste afspeellijsten en deeplinks; persoonlijke vervolgberichten na afronding.
- PDF-generatie: correct PDF-document opnieuw geopend, paginering bij lange antwoorden, leesbare voorbeeldweergave.
- Drie nieuwe PowerPoint-bestanden met elk acht dia’s en docentnotities, naast de drie ongewijzigde presentaties. Nieuwe dia’s gerenderd en gecontroleerd; PowerPoint-pakketten opnieuw geïmporteerd en gecontroleerd op integriteit en geometrie.
- ZIP-integriteit, rootbestanden en bytevergelijking met versie 0.4.3 gecontroleerd. De ZIP bevat uitsluitend nieuwe en gewijzigde bestanden; er zijn geen verwijderingen.

## Niet als browserresultaat claimen
- In de uitvoeromgeving ontbreekt het uitvoerbare Chromium-browserbestand. De werkelijke browserlayout (desktop 1000×500, mobiel), echte Nederlandse browserstem, toetsenbord/schermlezer, klikroutes en downloadknop konden daarom niet end-to-end in een live browser worden gevalideerd. Voor die controle staat `tests/check.mjs` klaar.
- De nieuwe ZIP is nog niet gepubliceerd op GitHub Pages. De live weergave van v0.5.0 is nog niet gecontroleerd.
- De klassikale stemtelling vindt zonder live stemserver plaats. De docent voert de uitslag handmatig in. De leerling bevestigt zelf deelname.
- Docentvalidatie en proefles blijven nodig. Alle nieuwsberichten en gevolgen zijn fictief.
