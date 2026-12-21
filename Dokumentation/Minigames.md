# Minigames

Übersicht der Minigames auf der Website, ihrer Bestenlisten und der Verwaltung im Moderatorenbereich.

## Aktuelles Minigame & Freigabe

- Das runde Icon rechts oben (`#dodge-fab`) öffnet immer das **aktuelle Minigame**.
- Standard in App und Worker: **Dodge-Training bis 22.12.2026 12:00 (Europe/Berlin)**, danach **Pixel Runner** (`startAt = 2026-12-22T12:00:00+01:00`). Die Umschaltung erfolgt automatisch per Timer (`applyMinigameState()`); öffentlich ist Pixel Runner vorher **nicht** spielbar.
- **Vor der Freigabe:** `#runner` ist für normale Besucher gesperrt (Toast „Pixel Runner startet am 22.12.2026, 12:00 Uhr – bis dahin läuft Dodge-Training.“, Hash wird auf `#start` gesetzt). **Admins** (Moderatoren-Login) dürfen Pixel Runner jederzeit über die Admin-Seite („Jetzt spielen“) oder `#runner` testen (`canPlayRunner()` = aktuelles Spiel ist Runner oder `isAdmin`).
- Der Zustand kommt öffentlich vom Worker (`GET /minigame`); solange der Worker die Route noch nicht hat, gilt `localStorage tf-minigame-state` (vom Admin lokal gesetzt) oder der Standard.
- Direktlinks: `…/#dodge` (Dodge-Training), `…/#runner` (Pixel Runner, vor Freigabe nur für Admins), `…/#minigame` (aktuelles Minigame).

## Pixel Runner (Jump & Run)

- **Ziel:** Mit dem Pixel-Art-Charakter (Weihnachtsmütze & grüner Schal) von links nach rechts durch den verschneiten Winter-Kurs laufen und die Zielflagge erreichen – so schnell wie möglich.
- **Kurs (Stand 22.12.2026):** ~19.620 px lang, 16 Bodenabschnitte, Gräben, Treppenplattformen über langem Stachelfeld, schwebende Eisplattformen, **3 vertikale + 13 horizontale Schneeflocken-Sägeblätter**, **5 bröckelnde Eisplattformen**, 13 Eiszapfen-Stachelfelder, **14 Checkpoints** (Start, 3020, 5500, 6500, 8650, 10070, 11250, 12500, 13720, 14820, 15520, 16540, 17620, 18420), Ziel bei 19380.
- **Zickzack & Mauern:** Über der großen Schlucht (15600–16480) führt ein **Zickzack-Turm** aus 6 Eisplattformen (rechts → links höher → rechts höher → runter). Danach **zwei Mauer-Puzzles** mit soliden Steinmauern (nicht direkt überspringbar): von links auf Plattform A (rechts), dann per Rückwärtssprung auf B (links, höher), wieder rechts auf C (höher) und von dort über die Mauer springen. Mauern blockieren seitlich (Kollision) und tragen Schneekappe + Weihnachtskranz. Endlos-GD-Türme: max. 9 Plattformen, weitere Sprünge (Links 74 px / Rechts 126 px), Landeboden näher für mehr Netto-Fortschritt.
- **Optik:** Winternacht mit Sternen, Mond, Polarlicht, Schneebergen, verschneiten Tannen mit Lichtern, Schneefall (2 Ebenen), **fliegendem Pixel-Santa mit Schlitten und zwei Rentieren** (roter Nase, Geweihe, Funkel-Spur, ~78 px/s), Schneewehen/Geschenke/Laternen, Eisplattformen mit Eiszapfen, Zuckerstangen-Checkpoints und -Ziel, Weihnachtskugeln als Münzen.
- **Modi:** **🏁 Kurs** (festes Ziel bei 19.380, Medaillen, Bestzeit-Geist, globale Bestenliste) und **♾️ Endlosmodus** (kein Ziel: endlose Passage-Generierung ab **Kurs-Endniveau**, also sofort hart; alle 1.500 px steigt die **Stufe** `tierForX` mit eigenem Banner „STUFE X · Name“ und HUD-Anzeige; Grinch bis +50 % Tempo; eigene Endlos-Bestzeit). Passage-Tasche gegen Wiederholung: Boden-Gauntlet (2–8 Hazards, bis ~1.900 px), Crumble-Brücke (2–6 Plattformen), **Geometry-Dash-Luftparcours** (7–14 kleine Plattformen, 52→38 px, ab Stufe 4 mit Crumble-Endplattform), Mauer-Kletterpuzzles (1–2 Runden, C ab Stufe 5 crumble), Säge-Korridor (2–6 Wellen) und lange kombinierte Gauntlets (Boden + Crumble-Brücke + zweiter Boden) – alles länger und dichter mit steigender Stufe.
- **Leben-Powerups (stark reduziert):** Herz-Powerup (rotes Pixel-Herz mit Plus, grüner Glow) gibt **+1 Herz bis max. 5** (bei vollen Herzen +200 Punkte). **Kurs:** nur 35 % Chance auf genau 1 Powerup an einer riskanten Stelle. **Endlos:** nur selten über Mindestabstand (erster nach 6.500–9.500 px, danach 8.500–13.500 px + Stufe×900, 55 % Chance) und nur an Risiko-Spots (Crumble-Plattform, GD-Turm, über Sägewellen) – kein Leben mehr pro Chunk.
- **Steuerung:** `A`/`D` oder `←`/`→` laufen, `W`/`↑`/`Leertaste` springen (halten = höher), `R` Neustart (gleicher Modus), `Esc` Pause; auf Touch-Geräten erscheinen die Buttons `◀ ▶ ⤒`.
- **Leben:** Start mit 3 Herzen, **max. 5** durch Leben-Powerups. Eiszapfen, Sägeblätter, Fall ins Aus, bröckelndes Eis oder der Grinch kosten ein Leben und setzen am letzten Checkpoint zurück; bei 0 Herzen ist der Lauf vorbei (Game Over).
- **Grinch-Verfolger:** Ein großes grünes Weihnachtsmonster mit Weihnachtsmütze und rotem Schal jagt dauerhaft von links und ist **nicht wegdrückbar** – er läuft mit **konstanter Geschwindigkeit von 175 px/s** immer nach rechts (keine Abstands-Beschleunigung, kein Abbremsen in der Luft, kein Endlos-Speedup), auch während der Sprünge und wenn man in seine Richtung zurückläuft. **Rückwärtslaufen ist maximal 2,0 Sekunden möglich** (`backTime`; danach erwischt er dich); Kontakt kostet ein Herz, Respawn setzt ihn **500 px** hinter den Checkpoint (`GRINCH_GAP`). Spieler läuft 265 px/s. HUD-Warnung + rote Rand-Vignette bei Gefahr/Offscreen (Warnung <320 px / direkt <180 px).
- **Münzen & Combo:** 134 Weihnachtskugeln entlang des Kurses (inkl. Sprung-Leitlinien auf Plattformen und über Mauern); jede gibt `50 × Combo` Punkte. Kugeln innerhalb von 2,6 s nacheinander erhöhen die Combo bis ×9 (HUD leuchtet ab ×2); Tod setzt die Combo zurück (`comboMax` bleibt für Statistik).
- **Bestzeit-Geist:** Der beste Lauf wird alle 0,05 s als Positionsprobe gespeichert (`tf-runner-ghost`) und im nächsten Lauf als halbtransparenter Pixel-Geist angezeigt – man läuft gegen sich selbst.
- **Medaillen:** S (≤ 110 s, Blitzläufer), A (≤ 140 s, Profi-Läufer), B (≤ 175 s, Solider Lauf), C (Angekommen); „Perfekt 🏅“ bei 0 Fehlern und ≥ 75 % der Münzen. Ziel-Overlay zeigt Medaille, Rang, Bestzeit-Delta („Neue Bestzeit! −X,X s“ / „Erste Bestzeit!“ / „Noch X,X s bis zur Bestzeit“).
- **Statistik (`tf-runner-stats`):** Läufe, Ziele, Bestzeit, beste Combo, Münzen gesamt als Chips unter dem Spiel.
- **Wertung:** Schnellste Zeit gewinnt (global). Punkte fürs Speichern: `100000 − Zeit×100 − Fehler×250 + Münzbonus` (mind. 1, max. 199.999).
- **Performance:** Boden-/Eis-Patterns statt hunderter Rechtecke pro Frame, gecachter Himmel-Gradient, DPR max. 1.5, Partikel-Limit 160, HUD nur bei Änderung, kein `backdrop-filter` im Spielmodus.
- **Bestenlisten:**
  - lokal: `tf-runner-scores` (Top 20 nach Zeit, mit Fehlern; zurücksetzbar), Name in `tf-runner-name`, Bestzeit im HUD;
  - global: Worker `GET /runner` (Wochenwertung Montag 00:00 bis Montag 00:00 Europe/Berlin, Top 50 nach Zeit, Vorwoche, Countdown, Platz 1 5.000.000 Silver); Speichern über `POST /runner` mit Name, Zeit, Punkten und KI-/Bot-Schutz (Run-Token `rn1.`, Guard-Telemetrie v2).
- **Schutz:** Wie beim Dodge-Training (Umgebungsprüfung, echte Eingaben, Run-Token, Einmal-Verwendung, Honeypot); automatisierte Läufe werden nicht gespeichert.

## Dodge-Training (bisheriges Minigame)

Bleibt vollständig erhalten (`#dodge`) mit eigener Wochen-Bestenliste `/dodge` und wöchentlicher Wertung. Details stehen im Abschnitt „Dodge-Training“ der [[02_Projekte/HTML-App/Dokumentation/Code-Landkarte|Code-Landkarte]] und im [[02_Projekte/HTML-App/CHANGELOG|CHANGELOG]].

## Verwaltung im Moderatorenbereich (`#admin-minigames`)

- Menüpunkt **Minigames** unter „Weitere Admin-Seiten“ (nur nach Moderatoren-Login).
- **Status:** aktuelles Minigame, ggf. geplante Umschaltung, Quelle (Worker / Lokal / Standard), Serverzeit.
- **Karten je Minigame:** Dodge-Training und Pixel Runner mit Badge „Aktuell“ oder „Geplant ab …“.
  - **Als aktuelles Minispiel setzen:** nutzt den Startzeitpunkt aus dem Feld daneben (`datetime-local`, Standard **nächste 12:00** – bei 21.12. 23:xx also 22.12.2026 12:00; leer oder „Sofort“ = ab jetzt; Vergangenheit = sofort).
  - **Jetzt spielen:** öffnet das jeweilige Spiel direkt zum Testen – als Admin auch vor der Freigabe (Pixel Runner).
- **Verlauf:** die letzten Änderungen (wann, Spiel, Startzeitpunkt, von wem).
- **Auf Standard zurücksetzen:** setzt Worker-Zustand auf Pixel Runner / sofort zurück.
- **Lokaler Fallback:** Hat der Worker die Route `/minigame` noch nicht (HTTP 405/404), zeigt die Seite einen Hinweis und speichert die Auswahl lokal in `tf-minigame-state` – der Launcher in diesem Browser folgt sofort, für alle Besucher gilt die Auswahl erst nach Worker-Deploy.

## Worker-Routen (Version `2026-12-21-2`)

| Route | Methode | Auth | Zweck |
| --- | --- | --- | --- |
| `/minigame` | GET | nein | öffentlich: `{ current, active, prev, startAt, serverNow }` (KV `minigame:state:v1`) |
| `/minigame` | GET `?key=<mod-key>` | Mod-Key | Verwaltung: Zustand, Spieleliste, Verlauf |
| `/minigame` | POST `?key=<mod-key>` | Mod-Key | `{ action:"set", game:"dodge"\|"runner", startAt?, by? }` oder `{ action:"reset" }` |
| `/runner` | GET | nein | Wochen-Bestenliste (Top 50 nach Zeit, Vorwoche); `?week=YYYY-MM-DD` Archiv |
| `/runner` | POST `{action:"start"}` | nein (Rate-Limit) | Run-Token `rn1.` für den KI-/Bot-Schutz |
| `/runner` | POST | Run-Token + Rate-Limit | Lauf `{name, score, time, token, guard}` prüfen und Bestzeit speichern |

**Deploy:** `Worker/worker.js` im Cloudflare-Dashboard unter **Edit code** komplett ersetzen und deployen; danach prüft `GET /health?key=…` die Version `2026-12-21-2` (Standardzustand: Pixel Runner geplant ab 22.12.2026 12:00, bis dahin `current = dodge`). Die Zwischenablage-Regel aus `AGENTS.md` gilt: Nach jeder Worker-Änderung liegt der komplette aktuelle Code per `Set-Clipboard` bereit.

## Technische Einordnung

- Einbettung in `Anwendung/index.html`: `runnerGameMarkup()`, Modul `RunnerGame`, `openRunner()`/`closeRunner()`, Minigame-Zustand (`TF_MINIGAME`, `loadMinigameState()`, `currentMinigame()`), Admin-Modul `MG`, Seite `#admin-minigames`.
- CSS: `.rn-*`, `.dodge-fab .fab-ico*`, `.mg-*`; das Spiel nutzt die vorhandene Modal-/Overlay-Optik des Dodge-Trainings (`.dg-*`) mit.
