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
- **Kurs (Stand 22.12.2026):** ~21.600 px lang (`endX 21600`), 17 Bodenabschnitte, Gräben, Treppenplattformen über langem Stachelfeld, schwebende Eisplattformen, **4 vertikale + 17 horizontale Schneeflocken-Sägeblätter** (neu `21020–21260`), **5 bröckelnde Eisplattformen**, 14 Eiszapfen-Stachelfelder (neu `21330`), **16 Checkpoints** (Start, 3020, 5500, 6500, 8650, 10070, 11250, 12500, 13720, 14820, 15520, 16540, 17620, 18420, **19150, 20920**), **Ziel bei 21440**.
- **Eis-Block-Passage + Luftparcours am Kursende (neu):** Der Boden `18340–19280` endet, danach folgen **nur Plattformen in der Luft** (Lücke 60–72 px, Höhenstufen ≤90 px, kein Boden): 8 reine **Eis-Block-Plattformen** E1–E8 (`19340/410/70, 19480/360/70, 19620/405/60, 19750/345/60, 19880/395/55, 20000/330/55, 20120/385/50, 20230/320/50`) und sechs **Geometry-Dash-Plattformen** GD1–GD6 (`20320/380/50, 20445/330/48, 20365/290/48, 20485/240/46, 20600/285/48, 20720/350/55`, mit Rechts-Links-Sprüngen), danach Landeboden `20860–21560` mit Checkpoint `20920`, Pendel-Säge `21020–21260`, Eiszapfen `21330` und Ziel `21440`. Auf allen neuen Plattformen liegen Kugeln (18 neue im Abschnitt).
- **Zickzack & Mauern:** Über der großen Schlucht (15600–16480) führt ein **Zickzack-Turm** aus 6 Eisplattformen (rechts → links höher → rechts höher → runter). Danach **zwei Mauer-Puzzles** mit soliden Steinmauern (nicht direkt überspringbar): von links auf Plattform A (rechts), dann per Rückwärtssprung auf B (links, höher), wieder rechts auf C (höher) und von dort über die Mauer springen. Mauern blockieren seitlich (Kollision) und tragen Schneekappe + Weihnachtskranz. Endlos-GD-Türme: max. 9 Plattformen, weitere Sprünge (Links 74 px / Rechts 126 px), Landeboden näher für mehr Netto-Fortschritt.
- **Optik:** Winternacht mit Sternen, Mond, Polarlicht, Schneebergen, verschneiten Tannen mit Lichtern, Schneefall (2 Ebenen), **fliegendem Pixel-Santa mit Schlitten und zwei Rentieren** (roter Nase, Geweihe, Funkel-Spur, ~78 px/s), Schneewehen/Geschenke/Laternen, Eisplattformen mit Eiszapfen, Zuckerstangen-Checkpoints und -Ziel, Weihnachtskugeln als Münzen.
- **Modi:** **🏁 Kursmodus = Lernen/Trainieren** (festes Ziel bei 21.440, Medaillen, persönlicher Bestzeit-Geist, lokale Bestenliste – keine globale Liste) und **♾️ Endlosmodus = globale Wochen-Bestenliste** (kein Ziel, **konstante Schwierigkeit auf Kurs-Endniveau** `ENDLESS_FIXED_TIER = 4`, keine Eskalation; HUD „Passage“ + Banner „PASSAGE X“ / „KONSTANTE SCHWIERIGKEIT · NEUE PASSAGEN“ als reiner Fortschrittszähler `passageForX(x)=1+floor((x-1200)/1500)`; eigener Bestpunkte-Wert). Passage-Tasche gegen Wiederholung: `[ground, crumble, gd, wall, corridor, long, ice]` – Boden-Gauntlet (2–8 Hazards), Crumble-Brücke (2–6 Plattformen), **reine Eis-Block-Passage `addIceChunk`** (6–9 Plattformen, Lücken 52–68 px, y 300–414, danach Landeboden + Säge/Checkpoint), **Geometry-Dash-Luftparcours** (7–9 Plattformen, Rechts-Links-Sprünge), Mauer-Kletterpuzzles, Säge-Korridor und lange Kombi-Gauntlets – alles auf festem Tier-4-Niveau mit Zufallsparametern.
- **Leben-Powerups (stark reduziert):** Herz-Powerup (rotes Pixel-Herz mit Plus, grüner Glow) gibt **+1 Herz bis max. 5** (bei vollen Herzen +200 Punkte). **Kurs:** nur 35 % Chance auf genau 1 Powerup an einer riskanten Stelle. **Endlos:** nur selten über Mindestabstand (erster nach 6.500–9.500 px, danach 8.500–13.500 px + Stufe×900, 55 % Chance) und nur an Risiko-Spots (Crumble-Plattform, GD-Turm, über Sägewellen) – kein Leben mehr pro Chunk.
- **Steuerung:** `A`/`D` oder `←`/`→` laufen, `W`/`↑`/`Leertaste` springen (halten = höher), `R` Neustart (gleicher Modus), `Esc` Pause; auf Touch-Geräten erscheinen die Buttons `◀ ▶ ⤒`.
- **Leben:** Start mit 3 Herzen, **max. 5** durch Leben-Powerups. Eiszapfen, Sägeblätter, Fall ins Aus, bröckelndes Eis oder der Grinch kosten ein Leben und setzen am letzten Checkpoint zurück; bei 0 Herzen ist der Lauf vorbei (Game Over).
- **Grinch-Verfolger:** Ein großes grünes Weihnachtsmonster mit Weihnachtsmütze und rotem Schal jagt dauerhaft von links und ist **nicht wegdrückbar** – er läuft mit **konstanter Geschwindigkeit von 175 px/s** immer nach rechts (keine Abstands-Beschleunigung, kein Abbremsen in der Luft, kein Endlos-Speedup), auch während der Sprünge und wenn man in seine Richtung zurückläuft. **Rückwärtslaufen ist maximal 2,0 Sekunden möglich** (`backTime`; danach erwischt er dich); Kontakt kostet ein Herz, Respawn setzt ihn **500 px** hinter den Checkpoint (`GRINCH_GAP`). Spieler läuft 265 px/s. HUD-Warnung + rote Rand-Vignette bei Gefahr/Offscreen (Warnung <320 px / direkt <180 px). **Grinch springt hoch:** Ist der Spieler in der Luft über ihm (z. B. beim Sprung über ihn), springt der Grinch mit `GRINCH_G = 1900` zielgenau auf dessen Höhe (`grinchY`/`grinchVy`/`grinchAir`, Landepause `GRINCH_JUMP_CD = 0.35 s`) und trifft auch in der Luft – man kann ihn also nicht mehr überspringen, um ihn vor sich herlaufen zu lassen. HUD-Hinweise: „👹 Grinch springt hoch!“ und „👹 Grinch vor dir – nicht über ihn springen!“.
- **Münzen & Combo:** 150 Weihnachtskugeln im Kurs (inkl. neuer Plattformen am Kursende und im Endlosmodus endlos); jede gibt `50 × Combo` Punkte. Kugeln innerhalb von 2,6 s nacheinander erhöhen die Combo bis ×9 (HUD leuchtet ab ×2); Tod setzt die Combo zurück (`comboMax` bleibt für Statistik).
- **Bestzeit-Geist:** Im **Kursmodus** wird der beste Lauf als Positionsproben-Geist gespeichert (`tf-runner-ghost`) und im nächsten Lauf als halbtransparenter Pixel-Geist angezeigt – man läuft gegen sich selbst.
- **Globaler Platz-1-Geist (Endlosmodus):** `GET /endless?ghost=1` liefert die Positionsproben `[t,x,y,face]` (alle 0,08 s) des Wochen-Platz 1; die App cacht sie **einmal pro Tag** (Europe/Berlin-Tag) in `tf-runner-global-ghost` (`loadGlobalGhost(force)`, `ghostDayKey()`, `renderGhostNote()`) und zeichnet den Geist im Endlosmodus halbtransparent mit Label „👑 #1 Name“ mit (eigener Rang 1 lädt den Geist sofort neu).
- **Medaillen:** S (≤ 125 s, Blitzläufer), A (≤ 160 s, Profi-Läufer), B (≤ 200 s, Solider Lauf), C (Angekommen); „Perfekt 🏅“ bei 0 Fehlern und ≥ 75 % der Münzen. Ziel-Overlay zeigt Medaille, Rang, Bestzeit-Delta („Neue Bestzeit! −X,X s“ / „Erste Bestzeit!“ / „Noch X,X s bis zur Bestzeit“).
- **Statistik (`tf-runner-stats`):** Läufe, Ziele, Bestzeit, **Endlos-Bestpunkte** (`stats.endlessBest`), beste Combo, Münzen gesamt als Chips unter dem Spiel; HUD-Label wechselt dynamisch zwischen „Bestzeit“ (Kurs) und „Bestpunkte“ (Endlos).
- **Wertung (Endlos – mehrere Mechaniken):** `Punkte = Distanz(m)×10 + Kugeln×75 + Combo(max)×200 + Passagen×300 − Fehler×150`. So ist Platz 1 über Distanz, Sammeln, Combos **oder** Passagen erreichbar, nicht nur über Zeit. Game-Over-Overlay zeigt den kompletten Breakdown und „In Bestenliste speichern“. Im Kursmodus dient die alte Punktzahl (`100000 − Zeit×100 − Fehler×250 + Münzbonus`) nur noch lokal.
- **Performance:** Boden-/Eis-Patterns statt hunderter Rechtecke pro Frame, gecachter Himmel-Gradient, DPR max. 1.5, Partikel-Limit 160, HUD nur bei Änderung, kein `backdrop-filter` im Spielmodus.
- **Bestenlisten:**
  - **Kursmodus (lokal):** `tf-runner-scores` (Top 20 nach Zeit, mit Fehlern; zurücksetzbar), Name in `tf-runner-name`, Bestzeit im HUD, „Kurs-Bestzeit speichern“ speichert nur lokal.
  - **Endlosmodus (global, `/endless`):** Wochenwertung Montag 00:00 bis Montag 00:00 Europe/Berlin, Top 50 nach Punkten (Rang: Punkte ↓, Distanz ↓, Zeit ↓), Spalten # / Name / Punkte / Distanz / Kugeln, Vorwoche, Countdown, Notiz mit Formel & Preisen. **Preise: Platz 1 3.000.000, Platz 2 2.000.000, Platz 3 1.000.000 Silver (6.000.000 gesamt)**, Auszahlung durch die Gildenleitung. Speichern über `POST /endless` mit Name, Punkten, Zeit, Distanz, Kugeln, Combo, Passagen, Fehlern, Ghost-Proben und KI-/Bot-Schutz (Run-Token `en1.`, Guard-Telemetrie v2; Token wird nur im Endlosmodus angefordert). Legacy `/runner` bleibt erhalten.
- **Kreativ-Modus (nur Admin):** In `#admin-minigames` auf der Pixel-Runner-Karte per Checkbox **„🧪 Kreativ-Modus (Admin-Test)“** (`MG.setCreative()`, localStorage `tf-runner-creative`), zusätzlich als Umschalter **„🧪 Kreativ-Modus: AN/AUS“** im Start-Overlay für Admins (`#rn-creative-toggle`). Wirkung: **kein Schaden** (Herzen bleiben, keine Fehler, kein Game Over; Fall ins Aus setzt am letzten Checkpoint ab, Grinch `GRINCH_GAP` dahinter; Kontakt nur kurzes Flash/Shake + 0,45 s Invuln), Canvas-Badge „🧪 KREATIV · UNVERWUNDBAR“. **Keine Wertung:** kein Eintrag in Statistik (`tf-runner-stats`), kein Bestzeit-Geist, kein lokales Speichern und kein Global-Submit; End-Overlays zeigen „🧪 Kreativ-Modus (Admin)“ ohne Namensfeld. Für Nicht-Admins wird das Flag ignoriert (`creativeAllowed()`).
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

## Worker-Routen (Version `2026-12-22-1`)

| Route | Methode | Auth | Zweck |
| --- | --- | --- | --- |
| `/minigame` | GET | nein | öffentlich: `{ current, active, prev, startAt, serverNow }` (KV `minigame:state:v1`) |
| `/minigame` | GET `?key=<mod-key>` | Mod-Key | Verwaltung: Zustand, Spieleliste, Verlauf |
| `/minigame` | POST `?key=<mod-key>` | Mod-Key | `{ action:"set", game:"dodge"\|"runner", startAt?, by? }` oder `{ action:"reset" }` |
| `/runner` | GET | nein | Wochen-Bestenliste (Top 50 nach Zeit, Vorwoche); `?week=YYYY-MM-DD` Archiv |
| `/runner` | POST `{action:"start"}` | nein (Rate-Limit) | Run-Token `rn1.` für den KI-/Bot-Schutz |
| `/runner` | POST | Run-Token + Rate-Limit | Lauf `{name, score, time, token, guard}` prüfen und Bestzeit speichern (Legacy) |
| `/endless` | GET | nein | **Endlos-Bestenliste** (Top 50 nach Punkten, Preise 3/2/1 Mio. Silver, Vorwoche, Woche/Serverzeit); `?week=YYYY-MM-DD` Archiv; `?ghost=1` Positionsproben des Wochen-Platz-1 |
| `/endless` | POST `{action:"start"}` | nein (Rate-Limit 60/h/IP) | Run-Token `en1.` (HMAC `:endless-guard:v1`, IP-gebunden, 30 min, Einmal-Nonce) |
| `/endless` | POST | Run-Token + Rate-Limit 30/h/IP | Lauf `{name, score, time, distance, coins, combo, passages, deaths, token, guard, ghost?}` prüfen (`implausible_distance`, `implausible_score`, `time_exceeds_token`, `guard_token_used`) und Wochenbestwert je Spieler speichern (KV `endless:w:<woche>:<nameHash>`) |

**Deploy:** `Worker/worker.js` im Cloudflare-Dashboard unter **Edit code** komplett ersetzen und deployen; danach prüft `GET /health?key=…` die Version `2026-12-22-1` (Standardzustand: Pixel Runner geplant ab 22.12.2026 12:00, bis dahin `current = dodge`). Die Zwischenablage-Regel aus `AGENTS.md` gilt: Nach jeder Worker-Änderung liegt der komplette aktuelle Code per `Set-Clipboard` bereit.

## Technische Einordnung

- Einbettung in `Anwendung/index.html`: `runnerGameMarkup()`, Modul `RunnerGame`, `openRunner()`/`closeRunner()`, Minigame-Zustand (`TF_MINIGAME`, `loadMinigameState()`, `currentMinigame()`), Admin-Modul `MG`, Seite `#admin-minigames`.
- CSS: `.rn-*`, `.dodge-fab .fab-ico*`, `.mg-*`; das Spiel nutzt die vorhandene Modal-/Overlay-Optik des Dodge-Trainings (`.dg-*`) mit.
