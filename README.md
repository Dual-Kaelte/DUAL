# DUAL – statische Website

Website von DUAL Kälte- und Klimatechnik: [dual-kaelte.at](https://dual-kaelte.at)

Reines HTML, CSS und JavaScript ohne Frontend-Abhängigkeiten.

## Lokal ansehen

```
python -m http.server 8000
```

Danach `http://localhost:8000` öffnen.

## Aufbau

- `*.html`: Seiten. Header und Footer stehen in jeder Datei und müssen gemeinsam geändert werden.
- `css/style.css`: Stylesheet zum Bearbeiten. Ausgeliefert wird `css/style.min.css`.
- `js/site.js`: Navigation, Galerien und Einblendungen.
- `js/anfrage.js`: Anfrageformular auf `termin.html`, Versand über EmailJS.
- `assets/`: optimierte Bilder.

## CSS bauen

Nach Änderungen an `css/style.css`:

```
npm install
npm run build
```

## Hosting

GitHub Pages mit eigener Domain (`CNAME`). `_config.yml` legt fest, welche Dateien nicht ausgeliefert werden.
