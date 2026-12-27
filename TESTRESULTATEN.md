# Testresultaten — v0.7.0

Datum: 27 december 2026

## Uitgevoerd en geslaagd

- `npm test`: alle 32 dilemma’s (acht per dimensie), alle 128 keuzevertakkingen, bronverwijzingen, eerste en tweede invulling, vergelijking, reflectie, referendum, PDF-generatie en heropening, lokale opslag en back-ups.
- Alle 32 interviews: bestaande robot-ID’s, portretbestanden, minimaal twee betrokken bewoners, Nederlandse spreekvolgorde via gesimuleerde spraak-API, tekstalternatief, stopknop, ontbrekende NL-stem, geblokkeerde reportage.
- Alle 32 vrijgaven achter elkaar: cumulatieve en ongeldige codes, blokkering tot PDF, meldingen, archief, migratie en gescheiden docent-/leerlingopslag. De zes oorspronkelijke codes blijven gelijk. Docent: alle eerdere codes selecteerbaar na herladen, zonder toekomstige codes zichtbaar te maken.
- DOM-model met werkelijke applicatiehandlers: nieuwsmeldingen, docentknoppen, deelbare link, PDF-downloadhandeling, testreset, alle zes leerlingfasen en hervatlinks; actieve en eerdere dossiers op dezelfde stadskaartlocatie, toekomstige dossiers geblokkeerd.
- Docenttoegang via losse Shift op Welkom, geen zichtbare docentlink in leerlingmenu; alle 32 PowerPoints aanwezig.
- Alle 26 nieuwe PowerPoints met acht dia’s en docentnotities: pakketintegriteit, geometrie, import/heropening en diaweergave gecontroleerd; 208 dia’s gerenderd. De zes bestaande PowerPoints zijn ongewijzigd.
- ZIP-integriteit, bytevergelijking met versie 0.6.2 en reconstructie van de volledige installatie. Geen verwijderingen.

## Nog te controleren in echte browser

- De uitvoeromgeving heeft geen werkend Chromium-browserbestand. Browserlay-out, daadwerkelijke Nederlandse stemmen, toetsenbord, downloadprompt en clipboard zijn niet in een echte browser gecontroleerd; bovenstaande UI-tests zijn een DOM-model en gesimuleerde spraak. Controleer dit na publicatie op GitHub Pages.
- GitHub Pages is statisch: deel de code of link met leerlingen. Er is geen pushserver en geen beveiligde docenttoegang of centrale registratie van inleveringen. De PDF-download wordt geregistreerd zodra de PDF is aangemaakt en aangeboden.
- Laat een burgerschapsdocent de fictieve cases beoordelen voor gebruik in formele beoordeling. De vier oorspronkelijke dimensies en voorgenomen toekomstige thema’s zijn didactische indelingen.
