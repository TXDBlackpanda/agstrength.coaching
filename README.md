# agstrength.de

Website von AG Strength (Personal Training Stuttgart, Online Coaching). Statische Seite auf GitHub Pages.
Jeder Push auf `main` geht nach etwa einer Minute live. Schlägt der Bau fehl, bleibt die alte Version online.

## Wo ändere ich was?

| Ich möchte … | Datei |
| --- | --- |
| Telefon, E-Mail, WhatsApp, Instagram, Google-Link, Cal.com, Formular-Schlüssel | `_data/kontakt.yml` |
| Preise und Leistungspunkte der Angebote | `_data/angebote.yml` |
| Menü und Fußzeile | `_data/navigation.yml` |
| Texte, FAQ, Seitentitel, Beschreibung | Kopf und Inhalt der jeweiligen `index.html` |
| Farben, Abstände, Schriftgrößen | `:root` am Anfang von `css/style.css` |
| Aufbau wiederkehrender Bereiche | `_includes/` |
| Rahmen der Seiten | `_layouts/seite.html`, Rechtstexte: `_layouts/dokument.html` |

**Preisänderung:** `_data/angebote.yml` ändern, danach im Projekt nach dem alten Betrag suchen (z. B. `80 €`).
Einige Fließtexte, Seitenbeschreibungen und `llms.txt` nennen Preise wörtlich.

## Neues Foto einbauen

1. JPG in `img/` legen, Name klein und ohne Umlaute.
2. In `werkzeuge/bilder.py` eintragen und `python3 werkzeuge/bilder.py` ausführen (braucht Pillow). Das erzeugt die verkleinerten WebP-Fassungen.
3. Eintrag in `_data/bilder.yml` ergänzen und auf der Seite über den Namen verwenden.

## Lokal ansehen

Die Seite muss gebaut werden, ein Doppelklick auf `index.html` reicht nicht. Mit Ruby:

```
printf 'source "https://rubygems.org"\ngem "github-pages"\ngem "webrick"\n' > /tmp/Gemfile
BUNDLE_GEMFILE=/tmp/Gemfile bundle install
BUNDLE_GEMFILE=/tmp/Gemfile bundle exec jekyll serve -d /tmp/agstrength
```

## Regeln

- Keine erfundenen Bewertungen, Erfolge oder Versprechen. Keine Heilversprechen, nichts Abwertendes über Ärzte oder Physiotherapeuten.
- „Über 200“ sind begleitete Trainingstermine, „über 8 Jahre“ ist eigenes Krafttraining.
- Adressen (URLs) und Sprungmarken wie `#termin`, `#anfrage`, `#faq` nicht umbenennen.
- Cal.com lädt erst nach Klick. Neue externe Dienste gehören in die Datenschutzerklärung.

Hintergründe: [docs/optimierung-2026-12.md](docs/optimierung-2026-12.md)
