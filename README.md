# Little by little

Little by little is a customizable goal-tracking dashboard designed for anyone to tailor to their own life, priorities, and pace. It combines a daily planner, a 12-month overview, goal detail views, habit matrices, life-balance visuals, dreams tracking, and cumulative progress charts so small everyday steps add up into meaningful long-term results

Ein Jahr aus kleinen Zielen, für alle, die es öffnen: Ein Fragebogen richtet Name, Start, Begrüßung, Farbe, Alltag, Bereiche, Ziele, Gewohnheiten und Seiten ein. Alles bleibt im eigenen Browser.

## Starten

- **Ohne Installation:** `dist/index.html` doppelt anklicken. Die ganze App steckt in dieser einen Datei.
- **Zum Weiterentwickeln:** `npm install`, dann `npm run dev`.

`npm run build` prüft die Typen und schreibt `dist/index.html`, `npm test` prüft die Berechnungen.

`npm run pages` baut daraus den Ordner `docs/`: die Fassung für GitHub Pages, mit Symbol für den Home-Bildschirm und Offline-Modus.

## Gut zu wissen

- Gespeichert wird im `localStorage` des Browsers (ein Schlüssel pro Person und Jahr: `little-by-little:<id>:<jahr>`). Kein Konto, keine API-Keys, keine Anfragen.
- Einstellungen: jede Antwort aus dem Fragebogen, Urlaub und Ferien, weitere Personen und Jahre, Sicherung, neu starten.
- Als Artifact auf claude.ai geöffnet, gleicht `src/store/cloud.ts` jedes Jahr mit dem Konto ab (Fähigkeiten `db`, `user`, `downloads`, `ui`).
- Mit den Pfeilen neben dem Datum geht es durchs Jahr; alle Zahlen gelten für den gewählten Tag.
- `/` öffnet die Suche. `#today`, `#travel` usw. öffnen eine Ansicht direkt und überspringen das Intro.

## Wo was liegt

| Pfad | Inhalt |
| --- | --- |
| `src/lib/catalog.ts` | Auswahl im Fragebogen: Ziele, Gewohnheiten, Begrüßungen, Farben |
| `src/lib/seed.ts` | Baut aus den Antworten ein Jahr, übernimmt alte Daten |
| `src/store/people.ts` | Personen und Jahre in einem Browser |
| `src/views/Welcome.tsx` | Der Fragebogen |
| `src/lib/categories.ts` | Kategorien, Farben, Worterkennung |
| `src/lib/select.ts` | Alle Berechnungen (getestet) |
| `src/store/index.ts` | Zustand, Aktionen, Speichern |
| `src/intro/scene.ts` | 3D-Intro (three.js) |
| `src/views/` | Eine Datei pro Ansicht |
