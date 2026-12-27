# Testresultaten — v0.6.0

Datum: 27 december 2026

## Uitgevoerd en geslaagd
- Node-syntaxcontrole voor applicatiemodules en tests.
- `npm test`: 24 keuzeroutes in zes dilemma’s, beide invulrondes, snapshots, verplichte verklaringen, referendum, eindreflectie, PDF-generatie en heropening, lokale opslag en back-ups.
- Alle zes uitgiftes in volgorde; geldige, ongeldige, dubbele en cumulatieve codes; PDF-downloadregistratie vóór een volgende uitgifte; melding éénmaal per nieuw dossier; ongelezen status en archief.
- Docentvrijgave en leerlingvoortgang zijn gescheiden; een nieuwe klas reset alleen de docentvolgorde. Vrijgavecode blijft behouden bij een tweede tabblad.
- Bestaande v0.5.0-voortgang blijft toegankelijk, inclusief eerder gestarte latere dilemma’s. Eerder afgerond werk telt zonder fictieve downloadregistratie.
- Gesimuleerde nieuwsweergave en Nederlandse spraak-API: één artikel per zichtbare editie, actieve editie als standaard, zes artikeldossiers, geen toekomstige artikelen via directe links, terugblik, eerdere edities.
- DOM-model met werkelijke applicatiehandlers: nieuwsmelding, verkeerde en juiste code, docentknoppen, deelbare link, geblokkeerde directe scenario-/kaart-/portfolioroutes, PDF-downloadhandeling en nieuwe melding. Dit model is geen echte browser.
- Shift-toets blijft enige navigatie van Welkom naar de verborgen docentpagina; geen docentlink in het leerlingmenu. De zes bestaande PPTX-bestanden zijn ongewijzigd.
- ZIP-integriteit, bytevergelijking met versie 0.5.0 en reconstructie van de volledige installatie. Geen verwijderingen.

## Niet als browserresultaat claimen
- In de uitvoeromgeving ontbreekt het uitvoerbare Chromium-browserbestand. Werkelijke lay-out, native downloadprompt, clipboard, toetsenbord/schermlezer, Teams-linkopening en echte Nederlandse browserspraak zijn niet end-to-end in een live browser gecontroleerd. Hiervoor is `tests/check.mjs` uitgebreid.
- De nieuwe ZIP is nog niet gepubliceerd op GitHub Pages.
- Een statische site heeft geen centrale pushserver of beveiligde klassenvrijgave. De docent deelt een code of link; de app kan alleen registreren dat de PDF als download is aangeboden.
