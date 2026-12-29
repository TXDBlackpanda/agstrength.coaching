# Gesamtoptimierung, Dezember 2026

Alter Stand: Branch `sicherung/2026-12-29-vor-optimierung` (Commit `e03fbef`).
Zurück zum alten Stand: Merge-Commit auf `main` mit `git revert -m 1 <Commit>` rückgängig machen.

## Gefundene Probleme und Lösung

| Priorität | Problem vorher | Jetzt |
| --- | --- | --- |
| Hoch | Beide Hauptangebote gleich gewichtet wie Zusatzangebote | „Zwei Wege“ groß, Hybrid und Ernährung kleiner darunter |
| Hoch | Online Coaching inhaltlich dünn | Eigener Ablauf, Zielgruppe, Hybrid-Abschnitt, FAQ |
| Hoch | Unterseiten ohne Kontaktbutton im Kopf | Erstgespräch-Button auf jeder Angebotsseite |
| Hoch | „Schmerzfrei“ als Versprechen in der Hauptüberschrift | Entfernt. In Aarons eigener Geschichte bleibt es |
| Hoch | Formular ohne JavaScript schrieb Daten in die Adresszeile | Echter POST an Web3Forms, Fehler direkt am Feld |
| Mittel | Bilder zu groß, Startseite 968 kB | Passende Größen je Gerät, 354 kB |
| Mittel | Kopf, Fuß und Kontakt elfmal kopiert | Einmal als Baustein |
| Mittel | Handymenü ohne Tastatur- und Fokusführung | Natives `<dialog>`, Esc schließt |
| Mittel | „Ab 200 €“ und „200 €“ gemischt | Einheitlich 200 € |
| Mittel | „Echte Stimmen“ ohne Stimmen | „Du trainierst schon mit mir?“ mit Google-Link |
| Niedrig | Sehr kleine Schrift, enge Navigation am Tablet | Mindestens 15 px, Menü bis 1040 px |

## Architekturentscheidungen

- **Jekyll statt neuem Framework.** GitHub Pages baute die Seite schon damit. Keine neue Abhängigkeit, kein eigener Build.
- **Daten getrennt von Darstellung.** Preise und Kontaktdaten liegen in `_data/`. Sichtbare Karten, Formular und Google-Daten (JSON-LD) nutzen dieselbe Quelle.
- **JavaScript nur zur Verbesserung.** Navigation, FAQ, Links und Formular funktionieren auch ohne.
- **Risiko:** Die Seite lässt sich nicht mehr ohne Bau direkt öffnen, und Preise in Fließtexten müssen von Hand nachgezogen werden.

## Gestaltung

Schwarz, Weiß, warmes Grau und Orangebraun als einziger Akzent. Die Schräge aus dem Logo ist das wiederkehrende Element
(Bildkante, Aufzählungszeichen). Barlow für Text, Barlow Condensed für Überschriften, beide lokal gespeichert.

## Prüfung

12 Seiten, 13 Breiten von 320 bis 1920 px: kein Überlauf. axe (WCAG 2.2 AA): keine Verstöße. Interne Links und
Sprungmarken: alle gültig. Menü, FAQ, Vorauswahl, Formular (Erfolg und Fehler, mit nachgestellter Antwort), Kalender-Ersatzlink: in Ordnung.

Lighthouse mobil, lokal gemessen:

| Seite | Leistung vorher | nachher | Größter Inhalt sichtbar vorher | nachher |
| --- | --- | --- | --- | --- |
| Startseite | 94 | 100 | 3,1 s | 1,7 s |
| Online Coaching | 95 | 99 | 2,9 s | 2,1 s |
| Personal Training | 95 | 99 | 2,9 s | 2,1 s |
| Über mich | 97 | 100 | 2,6 s | 1,5 s |

## Offen

- Porträtfoto für „Wer ich bin“.
- Google-Bewertungen zeigen, sobald 10 vorhanden sind.
- `/personal-training-rueckenschmerzen-stuttgart/` hat auf Wunsch dieselbe Hauptüberschrift wie `/personal-training/`.
  Für Google wäre eine Überschrift mit „Rückenschmerzen“ besser.
