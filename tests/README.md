# Smoke-Tests

Die Smoke-Tests prüfen die exportierte Website in `out/` – also genau das, was
GitHub Pages ausliefert. Sie starten keinen Dev-Server.

## Grundregel: kein CMS-Content in den Tests

Der Author kann alle Inhalte unter `content/` und alle Dateien unter
`public/media/` im CMS ändern. Deshalb dürfen die Tests **keine** konkreten
Seiten, Überschriften, Texte, Bilder, PDFs oder Slugs aus diesen Ordnern
erwarten. Sonst bricht die Pipeline nach einer ganz normalen Inhaltsänderung.

Erlaubt sind nur Dinge, die der Code vorgibt:

- die Liste der Seiten wird zur Laufzeit aus `out/*.html` gelesen,
- Layout-Elemente (`nav`, `main`, `footer`, genau eine `h1`),
- Metadaten, die aus Pflichtfeldern entstehen,
- interne Navigations- und Footer-Links,
- die 404-Seite,
- die ausgelieferte CMS-Konfiguration,
- optionale Komponenten wie das Karussell: Wenn die aktuelle Inhalte keine
  Bildergalerie enthalten, wird der Test übersprungen.

Inhaltsfehler (z. B. ein gelöschtes Bild) werden ignoriert. Der Build prüft
weiterhin die Pflichtfelder und bricht ab, wenn eine Seite nicht mehr gebaut
werden kann – das ist gewollt.

## Lokal ausführen

```sh
pnpm test
```

Das baut zuerst die Website und startet danach `serve` auf Port 3100. Wenn
`out/` bereits aktuell ist, kann auch direkt `pnpm test:ci` verwendet werden.

## In der Pipeline

Der GitHub-Action-Job baut die Website, installiert Chromium und führt
`pnpm test:ci` aus. Bei einem Fehlschlag werden `playwright-report/` und
`test-results/` als Artefakt hochgeladen.

## Neue Tests

Neue Smoke-Tests müssen auch dann grün bleiben, wenn der Author alle Inhalte
ändert. Wenn ein Test konkreten Inhalt braucht, gehört er nicht in diese Suite,
sondern sollte mit festen Test-Fixtures außerhalb von `content/` arbeiten.
