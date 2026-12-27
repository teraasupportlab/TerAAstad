# Testresultaten — v0.6.2

Datum: 27 december 2026

## Nieuwe controles voor 0.6.2 — geslaagd
- Alle zes leerlingfasen tonen de juiste actieve stap, inclusief hervatknop op Welkom en Mijn dilemma. Nieuwsbericht en krant bieden direct de eerste invulling aan. De klassikale wachtinstructie, tweede invulling, vergelijking, PDF en wachten op de volgende vrijgave zijn gecontroleerd via de echte app-handlers in het DOM-model.
- Alle zes docentcodes verschijnen één voor één; codes van toekomstige dilemma's staan niet in de getoonde lijst. Na herladen blijven eerdere codes zichtbaar, selecteerbaar en gekoppeld aan hun eigen deelbare URL; reset toont alleen editie 1.
- Alle oude tests zijn opnieuw uitgevoerd; geen wijzigingen aan de bestaande PPTX-bestanden of release-/opslaglogica.

## Uitgevoerd en geslaagd
- Node-syntaxcontrole voor applicatiemodules en tests.
- `npm test`: 24 keuzeroutes in zes dilemma’s, beide invulrondes, snapshots, verplichte verklaringen, referendum, eindreflectie, PDF-generatie en heropening, lokale opslag en back-ups.
- Alle zes uitgiftes in volgorde; geldige, ongeldige, dubbele en cumulatieve codes; PDF-downloadregistratie vóór een volgende uitgifte; melding éénmaal per nieuw dossier; ongelezen status en archief.
- Docentvrijgave en leerlingvoortgang zijn gescheiden; een nieuwe klas reset alleen de docentvolgorde. Vrijgavecode blijft behouden bij een tweede tabblad.
- Bestaande v0.5.0/v0.6.0-voortgang blijft bewaard; eerder gestarte of afgeronde latere dilemma’s zijn pas toegankelijk binnen hun eigen vrijgave en volgorde. Eerder afgerond werk telt zonder fictieve downloadregistratie.
- Gesimuleerde nieuwsweergave en Nederlandse spraak-API: één artikel per zichtbare editie, actieve editie als standaard, zes artikeldossiers, geen toekomstige artikelen via directe links, terugblik, eerdere edities.
- DOM-model met werkelijke applicatiehandlers: nieuwsmelding, verkeerde en juiste code, docentknoppen, deelbare link, geblokkeerde directe scenario-/kaart-/portfolioroutes, PDF-downloadhandeling en nieuwe melding. De testreset is getest: annuleren bewaart data, bevestigen wist leerling- en docentgegevens en brengt de eerste editie terug. Dit model is geen echte browser.
- Shift-toets blijft enige navigatie van Welkom naar de verborgen docentpagina; geen docentlink in het leerlingmenu. De zes bestaande PPTX-bestanden zijn ongewijzigd en worden in deze update niet opnieuw meegeleverd.
- ZIP-integriteit, bytevergelijking met versie 0.6.1 en reconstructie van de volledige installatie. Geen verwijderingen.

## Niet als browserresultaat claimen
- In de uitvoeromgeving ontbreekt het uitvoerbare Chromium-browserbestand. Werkelijke lay-out, native downloadprompt, clipboard, toetsenbord/schermlezer, Teams-linkopening en echte Nederlandse browserspraak zijn niet end-to-end in een live browser gecontroleerd. Hiervoor is `tests/check.mjs` uitgebreid.
- Live v0.6.0: Shift, vrijgavecode/link en blokkade van dilemma 2 vóór afronding zijn gecontroleerd. De docentlijst laadde slechts drie volledige scenario’s. Versie 0.6.2 is lokaal getest; de live publicatie van 0.6.2 is nog niet gecontroleerd.
- Een statische site heeft geen centrale pushserver of beveiligde klassenvrijgave. De docent deelt een code of link; de app kan alleen registreren dat de PDF als download is aangeboden.
