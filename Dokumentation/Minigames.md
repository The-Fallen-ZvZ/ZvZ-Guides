# Minigames

Übersicht der Minigames auf der Website, ihrer Bestenlisten und der Verwaltung im Moderatorenbereich.

## Aktuelles Minigame

- Das runde Icon rechts oben (`#dodge-fab`) öffnet immer das **aktuelle Minigame**.
- Standard in der App: **Pixel Runner ab 21.12.2026 12:00 (Europe/Berlin)**, davor Dodge-Training.
- Der Zustand kommt öffentlich vom Worker (`GET /minigame`); solange der Worker die Route noch nicht hat, gilt `localStorage tf-minigame-state` (vom Admin lokal gesetzt) oder der Standard.
- Direktlinks: `…/#dodge` (Dodge-Training), `…/#runner` (Pixel Runner), `…/#minigame` (aktuelles Minigame).

## Pixel Runner (Jump & Run)

- **Ziel:** Mit dem Pixel-Art-Charakter von links nach rechts durch den Kurs laufen und die Zielflagge erreichen – so schnell wie möglich.
- **Kurs:** 9 Bodenabschnitte, Gräben, Treppenplattformen über einem langen Stachelfeld, schwebende Plattformen, 7 Sägeblätter, 7 Stachelfelder, 5 Checkpoints (Start, ~3020, ~5500, ~6500, ~8650), Ziel bei ~9230.
- **Steuerung:** `A`/`D` oder `←`/`→` laufen, `W`/`↑`/`Leertaste` springen (halten = höher), `R` Neustart, `Esc` Pause; auf Touch-Geräten erscheinen die Buttons `◀ ▶ ⤒`.
- **Leben:** 3 Herzen. Stacheln, Sägeblätter oder Fall ins Aus kosten ein Leben und setzen am letzten Checkpoint zurück; bei 0 Herzen ist der Lauf vorbei (Game Over).
- **Wertung:** Schnellste Zeit gewinnt. Punkte fürs Speichern: `100000 − Zeit×100 − Fehler×250` (mind. 1).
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
  - **Als aktuelles Minispiel setzen:** nutzt den Startzeitpunkt aus dem Feld daneben (`datetime-local`, Standard **Heute 12:00**; leer oder „Sofort“ = ab jetzt; Vergangenheit = sofort).
  - **Jetzt spielen:** öffnet das jeweilige Spiel direkt zum Testen.
- **Verlauf:** die letzten Änderungen (wann, Spiel, Startzeitpunkt, von wem).
- **Auf Standard zurücksetzen:** setzt Worker-Zustand auf Pixel Runner / sofort zurück.
- **Lokaler Fallback:** Hat der Worker die Route `/minigame` noch nicht (HTTP 405/404), zeigt die Seite einen Hinweis und speichert die Auswahl lokal in `tf-minigame-state` – der Launcher in diesem Browser folgt sofort, für alle Besucher gilt die Auswahl erst nach Worker-Deploy.

## Worker-Routen (Version `2026-12-21-1`)

| Route | Methode | Auth | Zweck |
| --- | --- | --- | --- |
| `/minigame` | GET | nein | öffentlich: `{ current, active, prev, startAt, serverNow }` (KV `minigame:state:v1`) |
| `/minigame` | GET `?key=<mod-key>` | Mod-Key | Verwaltung: Zustand, Spieleliste, Verlauf |
| `/minigame` | POST `?key=<mod-key>` | Mod-Key | `{ action:"set", game:"dodge"\|"runner", startAt?, by? }` oder `{ action:"reset" }` |
| `/runner` | GET | nein | Wochen-Bestenliste (Top 50 nach Zeit, Vorwoche); `?week=YYYY-MM-DD` Archiv |
| `/runner` | POST `{action:"start"}` | nein (Rate-Limit) | Run-Token `rn1.` für den KI-/Bot-Schutz |
| `/runner` | POST | Run-Token + Rate-Limit | Lauf `{name, score, time, token, guard}` prüfen und Bestzeit speichern |

**Deploy:** `Worker/worker.js` im Cloudflare-Dashboard unter **Edit code** komplett ersetzen und deployen; danach prüft `GET /health?key=…` die Version `2026-12-21-1`. Die Zwischenablage-Regel aus `AGENTS.md` gilt: Nach jeder Worker-Änderung liegt der komplette aktuelle Code per `Set-Clipboard` bereit.

## Technische Einordnung

- Einbettung in `Anwendung/index.html`: `runnerGameMarkup()`, Modul `RunnerGame`, `openRunner()`/`closeRunner()`, Minigame-Zustand (`TF_MINIGAME`, `loadMinigameState()`, `currentMinigame()`), Admin-Modul `MG`, Seite `#admin-minigames`.
- CSS: `.rn-*`, `.dodge-fab .fab-ico*`, `.mg-*`; das Spiel nutzt die vorhandene Modal-/Overlay-Optik des Dodge-Trainings (`.dg-*`) mit.
