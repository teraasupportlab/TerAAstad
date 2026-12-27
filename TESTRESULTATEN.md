# Testresultaten — v0.8.2

- Alle 32 reportages rechtstreeks geopend met de echte docentpagina-handlers in een DOM-model; correcte locatie, volgnummer, vorig/volgend, probleemweergave en sluitknop.
- De volledige leerling-/docentopslag is byte voor byte vergeleken vóór en na alle 32 previews. Geen wijziging; vrijgavecode 1 blijft actief.
- Directe docentpreview via vorige/volgende werkt; een extra testparameter bij de leerlingroute geeft geen toegang tot toekomstige edities.
- De volledige regressietestset is opnieuw uitgevoerd. De daadwerkelijke browserweergave en native browserstem moeten na publicatie worden gecontroleerd.

---

# Testresultaten — v0.8.1

- Alle 32 reportages: oriëntatie van reporter en gasten, zichtbaarheid van de actieve spreker, geen plaatswissel voor de twee vaste gasten, volledige spreekvolgorde, stop en probleemweergave.
- Transparante afbeeldingsmarge: test met synthetische pixeldata (hoogte, grondlijn en horizontale middencorrectie); terugval van `robots/ReporterAA.png` naar `assets/robots/ReporterAA.png` via DOM-model.
- Alle bestaande automatische tests opnieuw uitgevoerd.
- De daadwerkelijke browserweergave en het eigen, nog niet lokaal beschikbare ReporterAA-portret zijn niet visueel getest. De robots blijven tweedimensionale, gespiegeld weergegeven afbeeldingen; geen nieuw aangemaakt zijaanzicht.

---

# Testresultaten — v0.8.0

Datum: 27 december 2026

## Uitgevoerd

- Alle 32 dilemma's, acht per dimensie, alle 128 keuzevertakkingen, bronnen, twee invulrondes, vergelijking, reflectie, referendum, PDF, lokale opslag en back-ups.
- 32 reportages met 32 afzonderlijke locatiebeelden, bestaande betrokken robots en een aparte ReporterAA. Alle gespreksregels en de Nederlandse spreekvolgorde zijn getest met een gesimuleerde spraak-API. Stoppen, ontbrekende NL-stem, toekomstig dossier geblokkeerd en de knop Probleem in beeld zijn getest met een DOM-model.
- Alle 32 vrijgavecodes en opeenvolgende vrijgaven, melding, archief, wachtfase, PDF-blokkering, blijvende docentcodes en testreset.
- Burgerdashboard: nul tot 32 dossiers, acht per dimensie, voortgang per periode, vrijgavecontrole, terugblik op de locatie en mogelijke vervolggevallen. Het vervolgjournaal behandelt ook een gedeelde hoogste uitslag, eigen voorstellen en ontbrekende klasuitslag.
- Eén tussentijds verzamelportfolio of eindportfolio uit alle 32 voltooide testdossiers. Openbare en verborgen dossiers onderscheiden; brongegevens ongewijzigd. Het gegenereerde voorbeeld van 68 pagina’s opent als PDF; de voorpagina, inhoudsopgave en voorbeeldpagina’s zijn gerenderd en beoordeeld.
- Alle 32 leslinks en rubrics in de docentenhandleiding. De afzonderlijke A4-handleiding van tien pagina’s is gerenderd, op indeling beoordeeld en de aanwezigheid van alle 32 dossiertitels is gecontroleerd.
- De feitelijke applicatiehandlers zijn getest met een DOM-model: dashboard, verzamelportfolio, docenttoegang (Shift), 32 leslinks, feestelijke afronding en terugblik. Nog niet vrijgegeven dossiers zijn niet via deze routes bereikbaar.
- Bestaande PowerPoints, scenario’s en vrijgavecodes zijn behouden. De PowerPoints zijn niet opnieuw gewijzigd of gerenderd.

## Nog te controleren na publicatie

De uitvoeromgeving heeft geen werkend Chromium-browserbestand. De werkelijke browserweergave (ook op 1000 × 500), Nederlandse geïnstalleerde stemmen, toetsenbord, downloadprompt en klembord zijn niet in een echte browser gecontroleerd; bovenstaande UI-tests draaien via een DOM-model en gesimuleerde spraak. Controleer deze op GitHub Pages na upload. De reportagebeelden zijn gegenereerde fictieve illustraties, geen echte videoreportages. Tekst op de achtergrond is illustratief, niet een aanvullende bron.

GitHub Pages is statisch: deel de code of link met leerlingen. Er is geen pushserver en geen beveiligde docentinlog of centrale registratie van inleveringen. De PDF-download wordt geregistreerd zodra de PDF is aangemaakt en aangeboden. De app kan niet bewijzen dat een student die daadwerkelijk opslaat of deelneemt aan het debat. Laat een burgerschapsdocent materiaal beoordelen voor gebruik in formele beoordeling.
