# CHANGELOG

## Ausgangsstand

- **Version:** v1.71.02 (Stand 11.11.2026, 20:00 Uhr laut internem Changelog)
- **Datei:** `Anwendung/index.html`, 185.813 Bytes, 1.394 Zeilen
- **Übernommen:** 11.11.2026, unverändert aus dem Export `deepseek_html_20261111_bc916f (10).html`
- **Sicherung:** `Backups/The-Fallen_2026-11-11_original.html` (identische Prüfsumme)
- **SHA-256:** `F218EC0977858E1CA265B9CD431D764637A232771DC634C5BC22D270AE9A08A5`

Der vollständige, detaillierte Changelog bleibt in der Anwendung selbst (Tab „Changelog & Ideen“). Hier werden nur Änderungen dokumentiert, die im Vault vorgenommen werden.

## Einträge

### 2026-12-29 - Discord: `/lfg` postet als Spieler (Webhook) + Ping-Rolle, `/lfg` als Server-Befehl (Worker `2026-12-29-4`, App unverändert `2026-12-29-1`)

- **`/lfg`-Post erscheint jetzt als Spieler:** `handleLfgModal` legt den Forum-Post über einen **Webhook** an (`lfgWebhook`/`lfgPostWebhook`, Webhook "The-Fallen LFG" einmalig per Bot angelegt, in KV `tf:lfgwebhook`; `username` = Nick/Anzeigename des Spielers, `avatar_url` = sein Avatar, `thread_name` = Titel, `applied_tags` = Tag). Schlägt der Webhook fehl (z. B. gelöscht, 404 → Neuanlage + Retry), fällt der Worker auf den bisherigen Bot-Post zurück (mit „gesucht von …").
- **Content-Ping im Post:** `lfgPingRole` ordnet dem Content-Typ die Ping-Rolle zu (`LFG_PING_SLUGS`: mists → Mists-Ping, dungeons → Dungeon-Ping, faction → Faction-Ping, smallscale → Smallscale-Ping, zvz → ZvZ-Ping, albionjournal → Albion-Journal-Ping) und erwähnt sie im Post (`<@&Rolle>`, `allowed_mentions.roles`); Rollen 6 h gecacht (`tf:lfgroles`). Bestätigung nennt die Ping-Rolle.
- **`/lfg` sofort sichtbar (auch in der Discord-App):** Grund für „Browser ja, App nein / Kollege ja, ich nein" war die bis zu 1 h verzögerte Verteilung **globaler** Befehle (Client-Cache). `discord-setup.mjs` registriert Commands jetzt **zusätzlich als Server-Befehl** (`/applications/<App>/guilds/<Server>/commands`) – existiert global weiter; Server-Befehle greifen sofort. Für THE-FALLEN bereits per API angelegt (`1587571085136756829`).
- **Version:** Worker `2026-12-29-4` (Zwischenablage + origin); Tests (Mock): Webhook-Post als Spieler (Name/Avatar/Tag/`allowed_mentions`), Ping-Rolle je Content-Typ, Journal-Post mit Tag + Ping, Cooldown, Webhook-Fallback als Bot-Post.

### 2026-12-29 - Discord: `/lfg`-Modal auf Components V2 (Label) umgestellt (Worker `2026-12-29-3`, App unverändert `2026-12-29-1`)

- **Fehler:** `/lfg` wurde von Discord gefunden, aber die Interaktion lief in „Die Anwendung hat nicht rechtzeitig reagiert" – der Worker antwortete mit 200, Discord verwarf das Modal (alte Action-Row-Struktur mit Select/Text-Inputs; laut Discord-Doku sind Text-Inputs in Modals deprecated, Selects gehören in `Label` (Typ 18)).
- **Fix `Worker/worker.js` (`2026-12-29-3`):** `lfgModal()` baut jetzt drei **Label-Komponenten** (`type: 18`, je `label` + `component`: String Select `kind`, Text Input `title` (style 1), Text Input `desc` (style 2)); `handleLfgModal` liest Modal-Submits aus Label (`row.component`), flacher Komponente und alten Action-Rows (rückwärtskompatibel, `values[0]` für Select).
- **Live getestet (Deploy 20:33 UTC + Discord):** `/lfg` öffnet das Formular, Absenden legt im Forum `content-suche` den Post mit Tag **Albion Journal** an („Dein Post ist online: Testpost /lfg · Tag: Albion Journal"), Testpost wieder gelöscht. Worker-Mock-Test angepasst (Label-Form) – alle Tests grün.
- **Hinweis:** Setup-Änderungen (Rolle, Texte, 12 Reaktionen/Menü, Tag, `/lfg`-Registrierung) sind auf dem Server bereits angekommen; Deploy über das Cloudflare-Dashboard per Zwischenablage.

### 2026-12-29 - Discord: Albion-Journal-Ping, Rollen-Kategorien wie im Guide, Ping-Texte (Worker `2026-12-29-2`, App unverändert `2026-12-29-1`)

- **Rollen-Tags nach ZvZ-Guide kategorisiert** (Anleitung: Website-Tab „Rollen“): DPS (Melee & Ranged: Clap/Ranged DPS Party 1, Melee DPS/Brawler), Tank (Offensive & Defensive: Clump, Setup/Engage, Deftanks), Heal (Nature HoT/Top-Up & Holy Burst), Support (Offensive & DPS-Supports, Defensive Supports); Fill bleibt „flexibel, wo gebraucht“. Texte in `rollen`-Nachricht (Felder) und Menü-Optionen angepasst.
- **Ping-Texte:** Faction-Ping „Faction Warfare, Bandits“ (ohne Outposts), Mists-Ping „Mists, Knightfall Abbeys“, Dungeon-Ping „Group Dungeons, Ava-Dungeons“ (ohne Hardmodes/Avalon-Raids).
- **Neu: 📔・Albion-Journal-Ping** (`journal`): Rolle `journal-ping`, Emoji 📔 in Reaktionen + Menü, `ROLE_ASSIGN_DEFS` im Worker (`ROLE_DEFS_VERSION = 3`), Forum-Tag `Albion Journal` in `content-suche` und Option `Albion Journal` in `/lfg` (`LFG_TAGS`).
- **Geändert:** `Discord-Setup/discord-setup.config.mjs` (Rolle, `rollen`-Nachricht mit 12 Reaktionen/12 Optionen/12 Feldern, `content-suche.tags` 7 Tags, Texte in Guide/FAQ/Willkommen/Kanalthema), `Worker/worker.js` (Version `2026-12-29-2`), `Dokumentation/Prio-Anmeldung.md`, `Discord-Setup/Projektübersicht.md`, `Aufgaben.md`.
- **Tests:** Worker-Mock (12 Rollen = 5 Tags + 7 Pings, Journal-Ping gebunden, `/lfg` 7 Optionen, Journal-Post mit Tag `t7`, `/health` = `2026-12-29-2`) und Setup-Validierung grün; `node --check` OK. Worker in der Zwischenablage, nach origin gepusht; Deploy steht aus, danach `discord-setup plan/apply`.

### 2026-12-29 - Discord: Auto-Gast, Content-Ping-Rollen, Rollen-/Ping-Menü & /lfg (Worker `2026-12-29-1`, App unverändert `2026-12-29-1`)

- **`Worker/worker.js` (Version `2026-12-29-1`):**
  - **Auto-Gast (`/autorole`, KV `rb:autorole:v1`):** Der Cron vergibt an **neue Mitglieder ohne jede Rolle** automatisch die Rolle `🎉・Gast` (Bots und Mitglieder mit Rekrut/Mitglied/… bleiben unberührt – Gast sperrt Kanäle). Neue Mitglieder werden über `GET /guilds/<id>/members?after=<cursor>` gelesen (Cursor = höchste bekannte Mitglieds-ID); der **erste Lauf setzt nur den Cursor** (bestehende Mitglieder werden nicht angefasst). Läuft bei jedem Cron-Trigger vor der Stunden-Sperre (mind. 2 Minuten Abstand, ~2 Discord-Aufrufe pro Lauf), abschaltbar; `GET/POST /autorole?key=<mod-key>` mit `sync`, `enable`, `disable`, `resetCursor`; Rolle per `DISCORD_GAST_ROLE_ID` oder Name „Gast“; klarer Hinweis bei HTTP 403 (Privileged Intent **SERVER MEMBERS INTENT** nötig). `/health` zeigt `autorole`, `scheduled` ruft `autoroleCron` auf.
  - **Rollen & Content-Pings:** `ROLE_ASSIGN_DEFS` um 6 Ping-Rollen erweitert (`zvz`, `faction`, `mists`, `dungeons`, `smallscale`, `events`), Gruppen `role`/`ping`, `ROLE_DEFS_VERSION = 2` (KV-Mapping wird automatisch neu gebaut); Reaktions-Abgleich gibt **Rollen-Tags** nur mit Freigabe-Rolle (Rekrut/Mitglied/Gefallener/Gildenleitung), **Content-Pings** an jedes Mitglied.
  - **Neues Select-Menü `tf_ping` (in 🎭・rollen):** Auswahl = Rolle **sofort an/aus** direkt in der Interaktion (kein Cron, ephemere Antwort; Rollen-Tags prüfen Freigabe-Rollen, Pings offen; klare Meldung, falls die Bot-Rolle zu niedrig ist).
  - **Slash-Befehl `/lfg` + Modal `tf_lfg_modal`:** `/lfg` öffnet ein Formular (Content-Typ, Titel, Beschreibung) und legt im Forum `🏰・content-suche` einen **Post mit passendem Tag** an (Kanal/Tags per Name erkannt und 1 Tag gecacht, 60 s Cooldown je Nutzer). Interaktionen behandeln jetzt Typ 2 (Befehl), 3 (Component: `tf_signup`, `tf_ping`) und 5 (Modal).
- **`Discord-Setup/discord-setup.config.mjs`:** 5 neue Ping-Rollen (`🏰・Faction-Ping`, `🌫️・Mists-Ping`, `🕳️・Dungeon-Ping`, `🗡️・Smallscale-Ping`, `🎉・Event-Ping`, alle mentionable) neben `📣・ZvZ-Ping`; Rollen-Nachricht `🎭・rollen` mit **11 Reaktionen** und **Select-Menü `tf_ping`** (11 Optionen), neue Texte; Guide/Regeln/FAQ/Welcome-Message auf Menü, Pings und `/lfg` umgestellt; `content-suche` `bot_post: true`; neuer Abschnitt `commands` (`/lfg`).
- **`Discord-Setup/discord-setup.mjs`:** `components` bei angepinnten Nachrichten (Validierung + `buildMessagePayload`), normalisierter Komponenten-Vergleich (`normalizeComponents`, `payloadMatchesMessage` – Discord-`id`s/Standardwerte zählen nicht als Änderung), neuer Abschnitt `[6/6] Slash-Befehle` (`syncCommands`: legt nur die konfigurierten Befehle an/aktualisiert sie, andere Commands bleiben unberührt).
- **Doku:** `Dokumentation/Prio-Anmeldung.md`, `Discord-Setup/Projektübersicht.md`, `Bedienung.md`, `Aufgaben.md`, `00_KI-System/Änderungsprotokoll.md`.
- **Sicherungen:** `Backups/worker_2026-12-29_discord-autorole-pings.js`, `Discord-Setup/Backups/discord-setup.config_2026-12-29.mjs.bak`, `Discord-Setup/Backups/discord-setup_2026-12-29.mjs.bak`.
- **Tests:** `node --check` (Worker, Setup, Config) OK; Worker-Mock (Ed25519-Signatur, PING/401, `/roles` sync mit 11 Rollen + Freigabe-Logik, `tf_ping` an/aus/abgelehnt, `/lfg` → Modal → Thread mit Tag `Mists`, Cooldown, `/autorole` init/Run/Bot-/Rollen-Skip/disable/enable, Cron, `/health`) und Setup-Test (Validierung, Payload mit `components`, Vergleich mit Discord-Echo, Fehlerfälle) grün.
- **Status:** Worker-Deploy in Cloudflare steht aus (Code liegt in der Zwischenablage); `discord-setup apply` danach erneut ausführen. Hinweise: im Developer Portal **SERVER MEMBERS INTENT** aktivieren, Cron-Trigger z. B. `*/5 * * * *`.

### 2026-12-29 - Meta-Vergleich: Daten aktualisiert (App `2026-12-29-1`, Worker unverändert `2026-12-22-1`)

- **Alle vier Datenblöcke neu gezogen** (zvzmeta.com und albionzvz.com, Europa), Format unverändert: `MV_DATA` (Stand 29.12.2026 01:35 UTC, Hash `f872433d747c08ed375cf2d1`; 7/14/28 Tage × alle/bewiesene Gilden, 10 Archetypen, 136 Waffennamen, Gilden-Index jetzt 61 Gilden), `MV_SETS` (83 Waffen statt 79 – vier neue Meta-Waffen mit Waffenseite; 85 Items, 75 Skills), `MV_BUILDS` (10 Archetypen, 107 Ausrüstungs-Items, 24 neue Namen), `MV_SOURCES` (AlbionZVZ Meta-Board: 5.220 Parties, 18 Metas, Stand 29.12.2026 – Spitze Longbow 19 %, Galatine Pair 15 %, Permafrost Prism 8 % (vorher #4, 6 %), Demonfang 6 %, Rift Glaive 3 % (vorher #8); Realmbreaker #13 → #15; Hellfire Hands neu auf #18, Damnation Staff und Whispering Bow nicht mehr im Board; Comp-Bibliothek 14 Comps neu geladen; AlbionOnlineBuilds/Grind/Outpost unverändert, statische Stände).
- **Zahlen im Fenster 14 Tage / alle Parties:** 7.591 Parties, 3.506 Fights, 121 bewiesene Gilden (vorher 9.016 / 3.702 / 132); 7 Tage: 3.702 Parties, 1.749 Fights, Ø 58 % Zerg-Siege. Meistgespielter Archetyp Heavy Brawl (19 %), höchste Zerg-Siege Melee Clap (71 %). Rollenmix je Raidgröße (10–60) aus `/api/v1/europe/comps` neu, u. a. 40 Spieler: 1 Caller, 6 Tank, 8 Healer, 6 Support, 9 Melee, 10 Ranged.
- **Code:** nur Kopfkommentar der Datenblöcke aktualisiert (Stand 29.12.2026, Endpunkte inkl. Waffenseiten/comps/AlbionZVZ); keine Änderungen an Logik, Design oder Markup. `app-version` + `version.json` = `2026-12-29-1`; Worker unverändert `2026-12-22-1`.
- **Sicherung:** `Backups/THE-FALLEN_2026-12-29_vor-meta-daten_index.html` (+ `_version.json`).
- **Tests:** alle vier Blöcke JSON-gültig; Headless-Chrome auf `#vergleich`: 10 Archetypen, 74 Waffenzeilen, 18 Meta-Board-Karten, 14 Bibliotheks-Comps, 3 weitere Quellen ohne JS-Fehler; Archetyp-Modal (Melee Clap: typische Party, Sets je Rolle, Gilden-Comps, 477 Icons), Longbow-Set (Kite 45 % / Brawl 32 % / Clap 23 %, Alternative + Skill je Slot) und Meta-Board-Modal gerendert (Screenshots geprüft).

### 2026-12-22 - Pixel Runner: 26 neue Endlos-Module, deutlich schwerer, Höllenweihnacht-Theme ab 100 s (App `2026-12-22-10`, Worker unverändert `2026-12-22-1`)

- **26 neue Endlos-Module (33 insgesamt):** `ENDLESS_MODS`-Registry + modularer Bag über alle 33 Typen (ohne direkte Wiederholung). Neue Module: `modStairs` (Treppen auf/ab mit Crumble-Stufen), `modStepping` (7–10 schmale Stepping-Stones + Hängesägen), `modZigzag` (8–10 Platformen Zickzack-Turm, 36 px Stufen), `modWindow` (Doppel-Säulen mit versetzten Phasen, 34 px Abstand), `modTwinSaw` (Boden-Säge + Luft-Säge + Stachel), `modBrokenBridge` (4–6 Crumble-Brücke, Lücken 74–92), `modIceGarden` (Eisplattformen + Crumble + Säge/Stachel), `modSpikeBridge` (Stachelfeld mit schmaler Brücke darüber), `modPendulum` (Boden- + Luftsägen + Stacheln), `modIslands` (5–7 Inseln, Hängesägen in den Lücken), `modClimb` (Boden + Mauer-Puzzle), `modDropDown` (Plattform-Talfahrt mit Hängesäge), `modSlalom` (Boden-/Luftsäge abwechselnd), `modSpikeField` (Stachelstreifen mit Rettungsplattformen), `modTunnel` (5–8 vertikale Sägen + Quersägen), `modCrumbleStairs` (Crumble-Treppe + sichere Plattform), `modGapChain` (4–5 Bodeninseln mit Stacheln), `modTowerShort` (kompakter GD-Turm, 5–7 Plattformen, Crumble-Spitze), `modIceCorridor` (Stachelfeld + Eisbrücke + 2 Hängesägen), `modSawSnake` (versetzte Horizontalsägen + Stacheln), `modPrecision` (Plat/Crumble-Wechsel mit engen Lücken + Säge), `modDoubleWall` (zwei Mauer-Puzzles), `modSprint` (langer Boden, Stachel/Säge-Wechsel), `modSkyBridge` (schwebende Brücke), `modHurdles` (Sprung-Hürden `kind:'wall'` + Hängesägen), `modPitHops` (3–5 Plattformen über weiten Lücken mit Hängesägen).
- **Deutlich schwerer:** `hardMul(level,tier) = (1+min(1.15,(tier-1)*0.13))*1.14` (Basis ~1,58 statt 1,3 bei Tier 4) für alle Sägen; bestehende Module verschärft: Boden 3–9 Hazards + Länge ≥ 820 + Startlücke 122–150, Crumble 3–6 Plattformen (Lücken 94–114, Breite 54–78, Landeboden 320–420), Eis 6–9 Plattformen (Breite 46–60, Lücken 56–72), GD 7–9 Plattformen (Breite 36–46, Landeboden `lastX+132`), Korridor 3–7 Wellen, Langer Gauntlet 3–5 Hazards; Modul-Landeböden mit weniger Puffer; neue Module enden immer auf sicherem Boden mit Checkpoint.
- **Höllenweihnacht-Theme ab 100 s im Endlosmodus (`HELL_AT = 100`):** Bei Erreichen schaltet `update()` um: `hellTheme=true`, `level.hell=true`, Intro-Banner „🔥 HÖLLENWEIHNACHT 🔥“ + großer animierter Titel „HÖLLENWEIHNACHT – 100 SEKUNDEN GESCHAFFT · DIE HÖLLE BRICHT LOS“, Shake/Flash/Bursts. Danach: neuer Himmel `drawHellSky()` (Glut-Gradient, Blutsonne mit pulsierender Feuer-Korona, Blitze + Helligkeitsblitz, geschichtete Feuerwand am Horizont, aufsteigende Glut, schwarze Berge mit Lavaadern, Lava-Saum, Feuer-Meteore, Aschenflug), **Krampus-Santa** `drawHellSanta()` (dunkler Schlitten, Glutfransen, glühende Rentiere – wirft weiter Powerups ab), verkohlte Tannen. Welt im Höllen-Look: `hellGroundPat`/`hellIcePat` (Basalt mit Lavaadern), glühende Plattformkanten, Obsidian-Mauern mit Glut, Stacheln dunkel mit orangen Spitzen, Sägen als Feuerräder mit Glut-Halo, brennende Latern-Brakteere, verkohlte Geschenke/Bäume, rot verkohlter Grinch mit Glutadern & orangen Augen. Bildschirm-Effekte in `draw()`: Feuerstreifen unten, pulsierende Glut-Vignette, rote Vordergrund-Partikel, Intro-Titel.
- **Hölle = härter:** `hardMul` ×1,16 in der Hölle; `addEndlessChunk()` platziert mit 62 % zusätzlich eine schnelle Hängesäge (sp 2,0–2,5) auf dem Landeboden (mit Kugel darüber).
- **Version:** `app-version` + `version.json` = `2026-12-22-10`; Worker unverändert `2026-12-22-1`.
- **Sicherungen:** `Backups/THE-FALLEN_2026-12-22_vor-hell_index.html` (+ `_version.json`), `Backups/THE-FALLEN_2026-12-22_hell_index.html` (+ `_version.json`).
- **Tests:** Inline-JS OK; Node-Simulation aller 33 Module (je 60×, Tier 4, mit Startboden): keine Fehler, alle enden auf Boden + Checkpoint, NaN-frei, Landelücken nach Luftpassagen auf ≤ 200 px (Fallreichweite) entschärft; Headless-Chrome mit Testkopie (`HELL_AT=3`, Kreativmodus): Hell-Intro-Titel + Krampus-Santa + Feuerwand/Blutsonne/Glut sichtbar (Screenshots), 40 s Lauf ohne JS-Fehler; Modul-Testkopie: alle 33 Module einzeln gebaut/gerendert (Screenshots zigzag/spikebridge/islands/pithops u. a.), keine Fehler; Powerup-, Grinch- und Endlos-Tests unverändert grün.

### 2026-12-22 - Pixel Runner: Santa-Powerups (Schutzschild, Magnet, Leben) mit Schwerkraft, Abprallen & Pixel-Weihnachtslook (App `2026-12-22-9`, Worker unverändert `2026-12-22-1`)

- **Neues Powerup 🛡️ Schutzschild:** Fängt den **nächsten eingehenden Schaden** durch Eiszapfen/Säge ab (`shieldOn`, Verbrauch, 1,1 s Unverwundbarkeit, Popup „🛡️ Schild abgefangen!“, Blase um den Spieler + Chip „🛡️ SCHILD AKTIV“). **Nicht** bei **Fall ins Aus** und **nicht** beim **Grinch**: beides zieht immer ein Herz ab und setzt an den letzten Checkpoint zurück (Schild bleibt dann bestehen).
- **Neues Powerup 🧲 Magnet:** Zieht **10 s** lang (`MAGNET_TIME`) Kugeln im Umkreis von 190 px (`MAGNET_RADIUS`, 480 px/s) zum Spieler; Aura + Chip „🧲 MAGNET X.X s“.
- **Powerups kommen jetzt vom Pixel-Santa:** `updatePowerups()`/`collectPowerup()` ersetzen die alten statischen `lifeups` (inkl. Kurs-35%-Kandidat und Endlos-`lifeupNextX`). Der Santa wirft beim Vorbeiflug über dem Spieler ein Powerup ab (`SANTA_DROP_CD = 10 s`, `SANTA_DROP_CHANCE = 0.6`; Typ-Verteilung 42 % Schild / 32 % Magnet / 26 % Leben; Popup „🎁 Santa wirft ein Powerup ab!“). Das Item **fällt mit Schwerkraft** (`PU_GRAV = 780`, `vx ±16`), **prallt an Plattformen/Böden** ab (`PU_BOUNCE = 0.42`, bis zur Ruhe) und **seitlich an Mauern**; fällt es ins Aus (y > 720), ist es verloren. Einsammeln durch Berühren. `level.powerups` in Kurs + Endlos, `pruneEndless()` filtert Powerups, Resets in `resetRun()`.
- **Überarbeiteter Pixel-/Weihnachtslook:** `PU_PIX`-Pixelmatrizen (3-px-Zellen) + `drawPowerup()` – ❤️ Pixel-Herz mit Glanz, 🛡️ rotes Schild mit Schneekappe & goldenem Stern, 🧲 roter Hufeisenmagnet mit silbernen Polen und Candy-Streifen; Leuchten, Frost-Ring, Funkeln, Ruhe-Wippen. Start-Overlay-Chips & Texte erklären die drei Powerups (Santa-Wurf, Schwerkraft, Schild-Regeln).
- **Version:** `app-version` + `version.json` = `2026-12-22-9`; Worker unverändert `2026-12-22-1`.
- **Sicherungen:** `Backups/THE-FALLEN_2026-12-22_vor-powerups_index.html` (+ `_version.json`), `Backups/THE-FALLEN_2026-12-22_powerups_index.html` (+ `_version.json`).
- **Tests:** Inline-JS OK; Headless-Chrome (Admin, Kurs): Santa-Drop per gesteuertem Zufall → Schild-Item fällt, wird eingesammelt → Chip „SCHILD AKTIV“ + Blase; Grinch-Treffer trotz Schild → Herzverlust (3→1 nach 2 Treffern) und Schild bleibt; Fall ins Aus mit Schild → Herzverlust (Game Over) → Schild blockt weder Fall noch Grinch; Magnet-Pickup → Chip „MAGNET 9.x s“ + Aura, mehr Kugeln in gleicher Laufzeit (2 statt 1); Leben-Pickup → Herz 3→4; Items sichtbar im Fall (Screenshots); Endlos- und Grinch-Sprung-Tests weiter fehlerfrei.

### 2026-12-22 - Pixel Runner: Grinch springt hoch, wenn der Spieler über ihm ist (App `2026-12-22-8`, Worker unverändert `2026-12-22-1`)

- **Exploit „über den Grinch springen“ geschlossen:** Der Grinch hat jetzt eine eigene Sprunghöhe (`grinchY`, `grinchVy`, `grinchAir`, `grinchJumpCd`; Konstanten `GRINCH_G = 1900`, `GRINCH_JUMP_CD = 0.35`). Sein Vorwärtstempo bleibt konstant **175 px/s**; er springt zusätzlich nach oben, sobald der Spieler **in der Luft über ihm ist** (horizontaler Fensterbereich `p.x ± (w/2)` ≈ `grinchX-70 … +80`, `!p.onGround`, `p.y < GROUND_Y-18`). Sprungkraft `min(980, sqrt(2·GRINCH_G·rise)·1.12)` mit `rise = max(56, GROUND_Y-(p.y-4)+26)` – er erreicht die Höhe des Spielers; nach der Landung 0,35 s Sprungpause.
- **Luft-Kollision:** Die Grinch-Trefferprüfung nutzt jetzt seine aktuelle Höhe (`p.y > grinchY-96 && p.y-p.h < grinchY`), statt nur den Boden – wer über ihn springt (auch rückwärts über ihn, um ihn vor sich herlaufen zu lassen), wird vom hochspringenden Grinch abgefangen und verliert ein Herz.
- **Darstellung/HUD:** `drawGrinch()` zeichnet den Grinch auf `grinchY` mit angezogenen Beinen in der Luft und Bodenschatten; HUD-Warnung ergänzt: „👹 Grinch springt hoch!“ und „👹 Grinch vor dir – nicht über ihn springen!“ (wenn der Grinch rechts vom Spieler ist). Resets in `resetRun()`/`hitPlayer()` (normal + Kreativ-Fall) setzen `grinchY=GROUND_Y`, `grinchVy=0`, `grinchAir=false`, `grinchJumpCd=0`.
- **Version:** `app-version` + `version.json` = `2026-12-22-8`; Worker unverändert `2026-12-22-1`.
- **Sicherungen:** `Backups/THE-FALLEN_2026-12-22_vor-grinchjump_index.html` (+ `_version.json`), `Backups/THE-FALLEN_2026-12-22_grinchjump_index.html` (+ `_version.json`).
- **Tests:** Inline-JS OK; Headless-Chrome (Admin, Kurs): Stehenbleiben + Hüpfen → Grinch-Warnung „Grinch springt hoch!“ erscheint, Treffer nach ~3 s; gezielter Rückwärtssprung über den Grinch, sobald er „direkt hinter dir“ meldet → Treffer, „Grinch vor dir“ tritt nicht auf (Exploit blockiert); Endlos-Test mit Game Over/Breakdown/Speichern weiter fehlerfrei.

### 2026-12-22 - Pixel Runner: Kreativ-Modus für Admins (App `2026-12-22-7`, Worker unverändert `2026-12-22-1`)

- **Kreativ-Modus (nur Admin):** In `#admin-minigames` gibt es auf der Pixel-Runner-Karte die Checkbox **„🧪 Kreativ-Modus (Admin-Test)“** (`MG.setCreative()` / `MG.creativeOn()`, localStorage `tf-runner-creative`). Zusätzlich erscheint im Start-Overlay für Admins der Umschalter **„🧪 Kreativ-Modus: AN/AUS“** (`#rn-creative-toggle`). Der Schalter wirkt nur für eingeloggte Admins (`creativeAllowed()` prüft `isAdminUser()`); für normale Besucher wird das Flag ignoriert.
- **Wirkung im Spiel:** `hitPlayer()` bricht im Kreativ-Modus vor dem Schaden ab – **keine Herzen weniger, keine Fehler, kein Game Over**; bei Fall ins Aus wird man am letzten Checkpoint neu gesetzt (Grinch wieder `GRINCH_GAP` dahinter), Kontakt mit Eiszapfen/Säge/Grinch gibt nur kurzes Feedback (Flash/Shake, 0,45 s Invuln). Sichtbares Canvas-Badge **„🧪 KREATIV · UNVERWUNDBAR“** oben links; HUD zeigt weiter 3 Herzen.
- **Keine Wertung/Speicherung:** Kreativ-Läufe erhöhen `stats.runs`/`finishes`/`totalCoins`/`bestCombo`/`bestTime`/`endlessBest` nicht, speichern keinen Bestzeit-Geist (`saveGhost()` nur bei normalem Lauf), und `saveRun()`/`submitGlobal()` brechen sofort ab. Ziel- und Game-Over-Overlay zeigen stattdessen den Hinweis „🧪 Kreativ-Modus (Admin) – kein Schaden, keine Wertung“ ohne Namensfeld/Speichern-Button.
- **Version:** `app-version` + `version.json` = `2026-12-22-7`; Worker unverändert `2026-12-22-1`.
- **Sicherungen:** `Backups/THE-FALLEN_2026-12-22_vor-creative_index.html` (+ `_version.json`), `Backups/THE-FALLEN_2026-12-22_creative_index.html` (+ `_version.json`).
- **Tests:** Inline-JS OK; Headless-Chrome (Admin): Checkbox in `#admin-minigames` setzt `tf-runner-creative=1` + Hinweis, Overlay-Toggle AN/AUS schaltet korrekt, Endlos-Lauf 12,5 s mit Grinch-Kontakt/Stürzen → **0 Fehler, 3 Herzen, kein Game Over, keine Stats (`tf-runner-stats` bleibt leer), kein POST**; danach Kreativ-Modus aus → normaler Lauf wieder mit 3 Fehlern, Game Over, Breakdown, Speichern und `POST /endless` mit Ghost.

### 2026-12-22 - Pixel Runner: Eis-/Luftpassagen im Kurs, Endlos konstant, neue Mehr-Mechaniken-Bestenliste mit globalem Platz-1-Geist (App `2026-12-22-6`, Worker `2026-12-22-1`)

- **Kurs erweitert (Eis-Block-Passage + Geometry-Dash-Luftparcours):** Der frühere Endboden `ground(18340,19600)` wurde geteilt in `ground(18340,19280)` + `ground(20860,21560)`; dazwischen liegen 14 neue Plattformen (kein Boden): reine Eis-Block-Passage E1–E8 (19340→20230, y 410/360/405/345/395/330/385/320, w 70/70/60/60/55/55/50/50) und GD-Luftparcours GD1–GD6 (20320/380/50, 20445/330/48, 20365/290/48, 20485/240/46, 20600/285/48, 20720/350/55). Lücken ≤72 px, Höhenstufen ≤90 px (Sprung schafft ~104 px). Ziel auf `21440` verschoben (`endX 21600`), neue Checkpoints `19150` & `20920`, neues Sägeblatt `21020–21260`, Eiszapfen `21330`, neue Kugeln auf allen Plattformen; alte Eiszapfen `19220` entfernt. Medaillen angepasst: **S ≤125 s, A ≤160 s, B ≤200 s**.
- **Endlosmodus = konstante Schwierigkeit:** `ENDLESS_FIXED_TIER = 4` (Kurs-Endniveau) statt Eskalation über `tierForX`; `passageForX(x)=1+floor((x-1200)/1500)` dient nur noch als **Passage-Zähler** (HUD „Passage“, Banner „PASSAGE X · KONSTANTE SCHWIERIGKEIT · NEUE PASSAGEN“). Passage-Tasche jetzt `['ground','crumble','gd','wall','corridor','long','ice']`; neuer **`addIceChunk`** (reine Eis-Block-Passage: 6–9 Plattformen, w 61 px bei Tier 4, Lücken 52–68 px, y 300–414, danach Landeboden + optional Säge + Checkpoint).
- **Lebens-Powerups drastisch seltener:** Kurs 35 % Chance auf 1; Endlos nur über `level.lifeupNextX` (Start 6500–9500, danach +8500–13500 + Tier×900, 55 % Chance, nur auf `_spots`); `MAX_HP = 5`.
- **Neue globale Endlos-Bestenliste (`/endless` im Worker, Version `2026-12-22-1`):** Punkte = **Distanz(m)×10 + Kugeln×75 + Combo×200 + Passagen×300 − Fehler×150** → Platz 1 ist über verschiedene Mechaniken erreichbar (nicht nur Zeit). Rang nach Punkten, dann Distanz, dann Zeit. Preise pro Woche: **Platz 1 3.000.000, Platz 2 2.000.000, Platz 3 1.000.000 Silver** (6 Mio. gesamt). Routen: `GET /endless` (Top 50 + Preise + Vorwoche), `?week=YYYY-MM-DD` (Archiv), `?ghost=1` (Positionsproben des Wochen-Platz-1), `POST {action:"start"}` (Run-Token `en1.`, KI-/Bot-Schutz), `POST` Submit mit Plausibilitätsprüfungen (`implausible_distance`, `implausible_score`, Token-Wiederverwendung 403). KV: `endless:w:<woche>:<hash>`, Rate-Limits `endless:rl:` / `endless:rlt:`, Token `endless:tok:`. `/runner` bleibt als Legacy-Route erhalten.
- **Globaler Platz-1-Geist, täglich gecacht:** `GET /endless?ghost=1` liefert `samples` `[t,x,y,face]` (alle 0,08 s, max. 3000–4000); App cacht einmal pro Europe/Berlin-Tag in `LS_GGHOST='tf-runner-global-ghost'` (`loadGlobalGhost(force)`, `ghostDayKey()`, `renderGhostNote()`). `drawWorld` zeichnet im Endlosmodus den globalen Geist mit „👑 #1 Name“, im Kursmodus weiterhin den persönlichen Bestzeit-Geist.
- **Kursmodus = Lernen (lokal), Endlosmodus = globale Liste:** Kurs speichert lokal/Bestzeit-Geist und zeigt „Kurs-Bestzeit speichern“; Endlos zeigt nach Game Over den **Punkte-Breakdown** (Distanz/Kugeln/Combo/Passagen/Fehler) und „In Bestenliste speichern“ mit `/endless`-Submit inkl. Ghost. HUD-Label dynamisch „Bestzeit“ / „Bestpunkte“; `stats.endlessBest` = beste Endlos-**Punkte**; Start-Token nur noch im Endlosmodus (`guardTokenPromise`). Bestenlisten-UI: „Globale Endlos-Bestenliste“, Preise P1/P2/P3, Spalten #/Name/Punkte/Distanz/Kugeln, Vorwoche, Notiz mit Formel & Preisen, lokale Liste „Kursmodus“.
- **Bugfix:** `fmt()` existierte nur in einer anderen IIFE → im Runner `fmtPts()` ergänzt (de-DE-Tausenderpunkte), sonst wäre die Bestenliste auf „wird geladen …“ stehen geblieben.
- **Version:** `app-version` + `version.json` = `2026-12-22-6`; Worker **`2026-12-22-1`** (Zwischenablage aktualisiert; Deploy durch Gildenleitung im Cloudflare-Dashboard).
- **Sicherungen:** `Backups/THE-FALLEN_2026-12-22_vor-endless3_index.html` (+ `_version.json`), `Backups/THE-FALLEN_2026-12-22_endless3_index.html` (+ `_version.json`), `Backups/worker_2026-12-22_vor-endless3.js`, `Backups/worker_2026-12-22_endless3.js`.
- **Tests:** `node --check` Worker OK, Inline-JS OK; Kursdaten statistisch geprüft (14 neue Plattformen, max. Lücke 72 px, Höhenstufen ≤90 px, keine Eiszapfen im Luftbereich); `addIceChunk` per Simulation (Lücken ≤68 px, Stufen ≤52 px); Headless-Chrome mit `/endless`-Mock: Bestenliste (P1–P3, Vorwoche, Formel, Geist-Notiz) korrekt, Endlos-Start (Label „Bestpunkte“, „Passage 1“, globale Geist-Zeichnung), Game Over mit Breakdown, Speichern → POST mit `{score,distance,coins,combo,passages,deaths,ghost(136 Samples),token}` → „Gespeichert – global Platz 1“.

### 2026-12-22 - Pixel Runner: Grinch mit konstanter Geschwindigkeit, schnelleres Spieltempo & angepasste Luft-Parcours (App `2026-12-22-5`, Worker unverändert `2026-12-21-2`)

- **Grinch wirklich stetig & konstant:** `GRINCH_SPEED = 175` px/s, `grinchX += GRINCH_SPEED*dt` – **keine** Abstands-Beschleunigung, **kein** Luft-Abbremsen (×0.38 entfernt) und **kein** Endlos-Speedup mehr; er bewegt sich auch während der Sprünge, in hohen Luft-Parcours und beim Rückwärtslaufen unaufhörlich vorwärts (nicht wegdrückbar). Rückwärts-Limit bleibt 2,0 s, Kontakt kostet ein Herz; Abstand beim Start/Respawn auf **`GRINCH_GAP = 500`** erhöht, damit der konstante Druck bei Sprüngen fair bleibt; Kamera-Offset auf `.48` verschoben, Warnschwellen auf <320 px („holt auf“) / <180 px („direkt hinter dir“).
- **Spieltempo leicht erhöht:** Spieler-Tempo **235 → 265 px/s** (+13 %) bei gleicher Sprungphysik (Sprung 560, Gravitation 1500/2300) → schnelleres Vorankommen, größere Sprungweiten (Gräben/Mauern/Zickzack bleiben machbar), zugleich knackigeres Timing an Sägeblättern.
- **Luft-Parcours an konstanten Verfolgerdruck angepasst:** `addGdChunk` mit max. **9 Plattformen** (statt 14), weiterem horizontalem Versatz (`step 26, amp 50`: Linkssprünge 74 px, Rechtssprünge 126 px), Breite 52→40 px, Landeboden näher (`lastX+150`) → deutlich mehr Netto-Fortschritt pro Turm (≈448 px), sodass der konstante Grinch die Passage nicht unlösbar macht; Grinch (175) bleibt langsamer als der Spieler (265), Gap wächst auf geraden Strecken (+90 px/s) und schrumpft in Sprung-/Turmpassagen – Druck ohne Unmöglichkeit.
- **Version:** `app-version` + `version.json` = `2026-12-22-5`; Worker unverändert `2026-12-21-2` (Zwischenablage aktualisiert).
- **Sicherungen:** `Backups/THE-FALLEN_2026-12-22_vor-tempo_index.html` (+ `…_version.json`), danach `Backups/THE-FALLEN_2026-12-22_tempo_index.html` (+ `…_version.json`).
- **Tests:** Inline-JS OK; Headless-Chrome (Admin): Kurs- und Endlosmodus starten, laufen/springen/Coins einsammeln funktioniert mit 265 px/s, Grinch folgt konstant (keine Luft-Verlangsamung mehr), HUD/Statistik/Stufe/Overlays weiter fehlerfrei.

### 2026-12-22 – Pixel Runner: Endlosmodus als eskalierendes Passage-System, viel härter & drastisch seltenere Leben (App `2026-12-22-4`, Worker unverändert `2026-12-21-2`)

- **Endlosmodus komplett umgebaut (kein sich wiederholender Kurs mehr):**
  - **Start auf Kurs-Endniveau:** statt langsam easier Chunks beginnt der Endlosmodus sofort mit hoher Dichte/Schnelligkeit (Basis-Tier 1 mit 2+ Hazards, langen Bodenpassagen, GD-Türmen ab 7 Plattformen, Mauer-Kletterpassagen, Crumble-Brücken). `tierForX(x) = 1 + floor((x-1200)/1500)` steigert die Schwierigkeit kontinuierlich; `tierLabel()` gibt Stufen-Namen (Eisige Prüfung, Schneesturm, Frostwalze, Grinch-Revier, Polarhölle, Rentier-Rodeo, Weihnachts-Gauntlet, Nordwind, Ewiger Frost, Schattenfinale).
  - **Passage-Tasche gegen Wiederholung:** `addEndlessChunk()` zieht aus einer gemischten Tasche `[ground, crumble, gd, wall, corridor, long]` und vermeidet direkte Wiederholungen; jede Passage wird mit Zufallsparametern neu erzeugt und **länger mit steigender Stufe**:
    - `addGroundChunk`: 2–8 Hazards (Eiszapfen, horizontale Säge, vertikale Säge, Pendel-Sägepaar), Bodenlänge `max(760, hazards*170+420+rand)` → bis ~1.900 px; Säge-Tempo ×1 bis +105 %.
    - `addCrumbleChunk`: 2–6 bröckelnde Eisplattformen (Breite 84→60 px) über der Schlucht, Landeboden mit Säge/Eiszapfen, länger mit Stufe.
    - `addGdChunk`: Geometry-Dash-Luftparcours mit 7–14 kleinen Plattformen (Breite 52→38 px, Höhe bis y≈76), ab Stufe 4 letzte Plattform crumble, Landeboden mit Säge/Eiszapfen.
    - `placeWallPuzzle`/`addWallChunk`: prozedurale Mauer-Puzzles (A rechts → B links höher → C rechts höher → über die Mauer, Breiten 100→72/86→60 px, ab Stufe 5 C crumble), ab Stufe 6 teils **doppelte Mauer-Runden**; Vorplatz mit Hazard, Landeboden mit Säge/Eiszapfen.
    - `addCorridorChunk`: Säge-Korridor mit 2–6 Wellen (vertikale Säge + fallweise Eiszapfen, ab Stufe 5 Zusatzspikes).
    - `addLongChunk`: **lange kombinierte Passage** (Boden-Gauntlet + 1–3 Crumble-Plattformen + zweiter Boden mit 1–4 Hazards), wächst mit Stufe deutlich.
  - **Fortschritts-Feeling:** HUD-Statistik **„Stufe“** (`#rn-tier`, nur im Endlosmodus sichtbar) und Canvas-Banner bei jedem Stufenaufstieg (`STUFE X · <Name>` + „SCHNELLER · HÄRTER · LÄNGER“); Grinch zieht im Endlosmodus bis **+50 %** Tempo an (x/32000), bleibt in der Luft aber auf ×0.38 verlangsamt.
- **Leben-Powerups drastisch reduziert (kein Beschenken mehr):**
  - **Kurs:** vorher 3 garantierte Leben pro Lauf → jetzt **nur 35 % Chance auf genau 1 Powerup** an einer von 11 riskanten Stellen (über Stacheln, auf hohen Plattformen, über Mauern) – erwartet 0,35 statt 3 (−88 %).
  - **Endlosmodus:** alle per-Chunk-Zufallsleben (35–55 %) entfernt. Leben erscheinen nur noch selten über `level.lifeupNextX`: erster frühestens nach 6.500–9.500 px, danach Abstand **8.500–13.500 px + Stufe×900** und nur mit 55 % Chance, ausschließlich an zuvor gemerkten Risiko-Spots (`level._spots`, z. B. auf Crumble-Plattformen, mitten im GD-Turm, über Sägewellen).
- **Gesamtschwierigkeit erhöht (auch klassischer Kurs):** alle Kurs-Sägeblätter ×1,12 schneller; zusätzliche vertikale Sägeblätter bei 5650 und 7100, horizontales Sägeblatt 16880–17140, zusätzliches Eiszapfenfeld bei 16700.
- **Version:** `app-version` + `version.json` = `2026-12-22-4`; Worker unverändert `2026-12-21-2` (Zwischenablage aktualisiert).
- **Sicherungen:** `Backups/THE-FALLEN_2026-12-22_vor-endless2_index.html` (+ `…_version.json`), danach `Backups/THE-FALLEN_2026-12-22_endless2_index.html` (+ `…_version.json`).
- **Tests:** Inline-JS OK; Headless-Chrome (Admin): Endlos gestartet → HUD zeigt „Stufe 1“, `0/∞`, 5 Herz-Slots; Laufen/Sprünge erzeugen wechselnde Passagen (Boden, GD-Luftparcours mit Kugel-Leitlinien und Landeboden), keine Fehler; Kurs weiterhin mit Mauer-/Zickzack-Passagen, Pixel-Santa und reduzierten Leben-Powerups funktionsfähig.

### 2026-12-22 – Pixel Runner: Endlosmodus, Geometry-Dash-Luftparcours & Leben-Powerups (App `2026-12-22-3`, Worker unverändert `2026-12-21-2`)

- **Endlosmodus (`♾️ Endlosmodus` im Start-Overlay):** Kein Ziel mehr – der Kurs wird prozedural in Chunks nach vorne generiert (`buildEndlessLevel()`, `extendEndlessTo()`, `addEndlessChunk()`), solange man läuft (Vorausgenerierung bis `p.x+3200`, alte Abschnitte werden per `pruneEndless()` hinter dem letzten Checkpoint aufgeräumt). Chunk-Typen: Boden-Gauntlet (`addGroundChunk`: Gräben, Eiszapfen, horizontale/vertikale Sägeblätter), Crumble-Passage (`addCrumbleChunk`: bröckelnde Eisplattform + Säge) und **Geometry-Dash-Luftparcours** (`addGdChunk`: nur kleine Plattformen in der Luft, 7–10 Stück, abwechselnd links/rechts nach oben, Platformbreite schrumpft mit Schwierigkeit 54→42 px, y bis 90 px hoch, danach Sprung auf Landeboden). Schwierigkeit `d = 1 + floor(chunk/2)` steuert Hazard-Anzahl, Säge-Tempo (bis ×1,7), Plattformgröße und GD-Länge; der Grinch wird mit der Distanz zusätzlich bis +35 % schneller. Endlos hat eigene Bestzeit (`stats.endlessBest`, Chip „Endlos“ in der Statistik, „🏆 Neue Endlos-Bestzeit!“ im Game-Over), Game-Over zeigt Distanz in m + Kugeln, HUD zeigt `Kugeln/∞` und Endlos-Bestzeit; kein Ghost, keine Kurs-Medaille/Global-Submit.
- **Leben-Powerups (`lifeups`):** Zufällig verteilte Herz-Powerups (glühendes rotes Pixel-Herz mit weißem Plus und grünem Hof) auf Böden/Plattformen/bröckelnden Plattformen. Einsammeln gibt **+1 Herz bis max. 5** (`MAX_HP=5`, HUD zeigt 5 Herz-Slots; ab 3 Herzen gefüllt), bei vollen Herzen stattdessen +200 Punkte; Popup „+1 Leben“ + grüne Partikel. Im Kurs werden pro Lauf 3 zufällige Plätze aus 11 Kandidaten gewählt, im Endlosmodus erscheinen sie mit 35–55 % Wahrscheinlichkeit je Chunk/zusätzlich auf Plattformen.
- **Moduswahl & Overlays:** Start-Overlay mit zwei Buttons (`rn-start` Kurs, `rn-endless` Endlos) und Erklärung; Ziel-Overlay bietet zusätzlich „♾️ Endlosmodus“, Endlos-Game-Over bietet „🏁 Kursmodus“; `R`/„Nochmal“ wiederholt den aktuellen Modus (`gameMode`), Öffnen des Modals startet wieder im Kursmodus. Kurs-Fortschrittsbalken bleibt; im Endlosmodus zeigt der Balken einen laufenden 1200-px-Abschnitt.
- **Grinch im Endlos-/Luftparcours:** bleibt unaufhaltsam vorwärts, wird aber stark verlangsamt, solange der Spieler hoch in der Luft/auf Plattformen ist (`p.y < GROUND_Y-80 → ×0.38`), damit Zickzack-/GD-Passagen fair bleiben; am Boden normale Verfolgung.
- **Version:** `app-version` + `version.json` = `2026-12-22-3`; Worker unverändert `2026-12-21-2` (Zwischenablage aktualisiert).
- **Sicherungen:** `Backups/THE-FALLEN_2026-12-22_vor-endless_index.html` (+ `…_version.json`), danach `Backups/THE-FALLEN_2026-12-22_endless_index.html` (+ `…_version.json`).
- **Tests:** Inline-JS OK; Headless-Chrome (Admin-Test): Start-Overlay mit beiden Modus-Buttons; Endlos gestartet → HUD `0/∞`, 5 Herz-Slots (3 aktiv), Statistik-Chip „Endlos“, Laufen/Sprünge erzeugen Chunks und Kugeln; Kurs-Test mit Leben-Powerups: Einsammeln füllt Herzen bis `5/5`; Kurs weiterhin mit 134 Kugeln, Grinch, Mauern, Zickzack und Pixel-Santa fehlerfrei.

### 2026-12-22 – Pixel Runner: Pixel-Santa mit Rentieren fliegt über den Himmel (App `2026-12-22-2`, Worker unverändert `2026-12-21-2`)

- **Pixel-Santa im Nachthimmel (`drawSantaSleigh()` in `drawSky()`):** Roter Schlitten mit Geschenken, goldener Kufe und Funkel-Spur, darin der Pixel-Santa (roter Mantel, weißer Bart/Pelz, Mütze mit Bommel) sowie **zwei Rentiere** mit Geweihen, Laufbeinen und roter Nase (Rudolph) am Zügel. Der Zug fliegt mit ~78 px/s (ca. 18–20 s pro Überflug) in sanftem Auf und Ab (`sin`) über den Himmel und wiederholt sich hinter den Tannen.
- **Version:** `app-version` + `version.json` = `2026-12-22-2`; Worker unverändert `2026-12-21-2` (Zwischenablage aktualisiert).
- **Sicherungen:** `Backups/THE-FALLEN_2026-12-22_vor-santa_index.html` (+ `…_version.json`), danach `Backups/THE-FALLEN_2026-12-22_santa_index.html` (+ `…_version.json`).
- **Tests:** Inline-JS OK; Headless-Chrome (Admin-Test): Winter-Himmel mit fliegendem Santa-Zug gerendert, keine Fehler; öffentlich weiterhin gesperrt bis 22.12.2026 12:00.

### 2026-12-22 – Pixel Runner: Grinch unaufhaltsam, Zickzack-Plattformen, Mauern & Rechts-Links-Sprünge (App `2026-12-22-1`, Worker unverändert `2026-12-21-2`)

- **Grinch dauerhaft in Bewegung (nicht wegdrückbar):** Die Spiegelung beim Rückwärtslaufen entfällt komplett – `grinchX` steigt immer (Tempo 150 px/s, ab 300 px Abstand bis max. 250 px/s, Gleichgewicht ~400 px). Läuft man in seine Richtung zurück, behält er seine Vorwärtsbewegung und man läuft in ihn hinein (Kontakt kostet ein Herz); zusätzlich gilt weiterhin das harte Rückwärts-Limit von 2,0 s (`backTime`, danach Herzverlust). Etwas langsamer als zuvor (190→150 px/s Basis), damit die neuen Sprung-Passagen schaffbar bleiben; Stillstand wird nach ~2,4 s bestraft, die HUD-Warnung bleibt.
- **Kurs deutlich verlängert & vertikal erweitert:** ~19.620 px (vorher ~15.700), Ziel jetzt bei **19380**, Ende 19620; neue Bodenabschnitte 16480–18150 und 18340–19600; **14 Checkpoints** (neu 15520, 16540, 17620, 18420); **134 Münzen** (neu 30 Stück als Sprung-Leitlinien auf Plattformen, über Mauern und im Zickzack); zusätzliches horizontales Sägeblatt 17800–18020, neue Eiszapfen 19220–19280.
- **Zickzack-Turm über großer Schlucht (15600–16480):** 6 Eisplattformen `15670/405 → 15870/350 → 15680/295 (links, höher) → 15880/240 (rechts, höher) → 16080/300 → 16280/360 → Boden 16480` – erzwingt Hin-und-Her-Sprünge nach rechts und links in der Luft.
- **Mauer-Puzzles (2×) mit Rechts-Links-Rechts-Sprung:** echte solide **Mauern** (`kind:'wall'`, 50 px breit, 160 px hoch ab Boden, mit Ziegeln, Schneekappe und Weihnachtskranz) blockieren horizontal (neue Wandkollision in `update()`, seitlich herausschieben, `vx=0`). Lösung: A (rechts, y410) → **B (links, höher, y360)** → C (rechts, höher, y310) → von C rechts über die Mauer (Top y300) springen. Mauer 1 bei 17480–17530 (Plattformen 17320/410, 17170/360, 17340/310), Mauer 2 bei 19000–19050 (18860/410, 18730/360, 18880/310); dazwischen bröckelnde Eisplattform 18200.
- **Medaillen an längeren Kurs angepasst:** S ≤ 110 s, A ≤ 140 s, B ≤ 175 s, C darüber; Perfekt weiter 0 Fehler & ≥ 75 % Münzen.
- **Optik:** Start-/Einleitungstext nennt Zickzack-Plattformen, Mauern und Rückwärtssprünge; Mauer mit Schneekappe & Kranz; Pixel-Santa auf Rentieren folgt in App `2026-12-22-2`.
- **Version:** `app-version` + `version.json` = `2026-12-22-1`; Worker unverändert `2026-12-21-2` (Zwischenablage erneut aktualisiert).
- **Sicherungen:** `Backups/THE-FALLEN_2026-12-22_vor-mehr-jumps_index.html` (+ `…_version.json`), danach `Backups/THE-FALLEN_2026-12-22_mehr-jumps_index.html` (+ `…_version.json`).
- **Tests:** Inline-JS OK; Headless-Chrome (Admin-Test): 134 Münzen im HUD, Zickzack-Plattformen und Mauer (mit Kranz/Schnee) gerendert, A/B/C-Plattformfolge sichtbar, Grinch folgt weiter von links ohne Rückwärtsbewegung; öffentlich weiter gesperrt bis 22.12.2026 12:00.

### 2026-12-21 – Pixel Runner: Grinch-Verfolger (Rückwärts max. 2 s) (App `2026-12-21-9`, Worker unverändert `2026-12-21-2`)

- **Grinch-Verfolger von links:** großes grünes Weihnachtsmonster (Pixel-/Canvas-Optik: gestapelter Fellkörper, greifende Arme mit Krallen, spitze Ohren, gelb/rot leuchtende Augen, Grinsen mit Zähnen, schiefe Weihnachtsmütze, roter Schal, Laufanimation, Wut-Aura bei Nähe) jagt den Spieler dauerhaft von links. Start 300 px hinter dem Spieler; nach Respawn/Checkpoint ebenfalls 300 px zurückgesetzt.
- **Rückwärts-Limit (max. 2 s):** `backTime` zählt beim Halten von links (`dir<0`), zerfällt sonst schnell; ab **2,0 s** erwischt der Grinch den Spieler → `hitPlayer('grinch')` (1 Herz weg, Respawn am letzten Checkpoint). Während des Rückwärtslaufens spiegelt der Grinch die Bewegung fast mit (Tempo `vx*0.98`), sodass er nicht einfach überrannt werden kann; physischer Kontakt (`Grinch vorn` vs. Spieler-Rechteck) kostet ebenfalls ein Herz.
- **Vorwärts-Druck:** Der Grinch läuft mit 190 px/s, beschleunigt bei Abstand > 320 px (bis 280 px/s, Gleichgewichtsabstand ~389 px) – wer stehen bleibt, wird nach ca. 2 s eingeholt; Kamera rückt näher nach links (`viewW*.44`), damit der Verfolger sichtbar bleibt; bei Offscreen-Abstand erscheinen leuchtende Augen + roter Warnbalken am linken Rand.
- **Feedback:** HUD-Warnung `#rn-grinch-warn` im Stage-Bereich („👹 Rückwärts nur kurz: 1,1 / 2,0 s“, „👹 Grinch holt auf!“, „👹 Grinch direkt hinter dir!“), rote Rand-Vignette bei Rückwärtsfahrt/Gefahr; Start-Overlay nennt den Grinch-Verfolger als eigenen Chip; `updateHud()` cached auch den Grinch-Text.
- **Auswirkung auf Volle Punktzahl:** Münzen hinter dem Spieler sind nur noch kurz einsammelbar (max. 2 s rückwärts), Stillstehen zum Timing ist riskant – Perfekt-Wertung (0 Fehler & ≥ 75 % der 104 Kugeln) und Bestzeiten werden dadurch deutlich anspruchsvoller.
- **Version:** `app-version` + `version.json` = `2026-12-21-9`; Worker unverändert `2026-12-21-2` (Zwischenablage bleibt aktuell).
- **Sicherungen:** `Backups/THE-FALLEN_2026-12-21_vor-grinch_index.html` (+ `…_version.json`), danach `Backups/THE-FALLEN_2026-12-21_grinch_index.html` (+ `…_version.json`).
- **Tests:** Inline-JS OK; Headless-Chrome (Admin-Test): Grinch erscheint links hinter dem läuferischen Charakter (Screenshot), Warnung „Grinch holt auf!“; 1,1 s Rückwärtslauf zeigt „Rückwärts nur kurz: 1.1 / 2,0 s“; nach > 2 s Rückwärtslauf `Fehler = 1` (Respawn, Grinch zurückgesetzt); öffentlich weiterhin gesperrt bis 22.12.2026 12:00.

### 2026-12-21 – Pixel Runner: Weihnachts-/Winter-Optik, Performance-Fixes & längerer, schwererer Kurs (App `2026-12-21-8`, Worker unverändert `2026-12-21-2`)

- **Weihnachts-/Winter-Optik (Canvas + Charakter + Umwelt):**
  - **Hintergrund:** Winternacht-Verlauf (Indigo → Blau → heller Horizont), funkelnde Sterne, großer Mond mit Hof, Polarlicht-Bänder, dezente Wolken, ferne Schneeberge mit Schneekappen, verschneite Hügel und **16 schneebedeckte Tannen mit bunten Lichtern** (Parallax), Schneefall in zwei Tiefenebenen (hinten klein, vorne größer).
  - **Charakter:** Pixel-Art-Läufer mit **Weihnachtsmütze** (rot/weiß, Bommel) und **grünem Schal** (`GUY_PAL` um R/W/G erweitert, alle 4 Frames angepasst).
  - **Umwelt:** Boden als verschneite Winterlandschaft (weiße Schneedecke, blaue Schattenkante, gefrorener Boden mit Muster-Pattern), **Eisplattformen** mit Eiszapfen, **Zuckerstangen-Checkpoints**, Zielflagge an Zuckerstange mit Stern, **Eiszapfen-Stacheln**, **Schneeflocken-Sägeblätter** (rotierendes Schneeflocken-Rad mit Glow), **Weihnachtskugeln** als Münzen, Deko auf den Bodenabschnitten (kleine Tannen, Geschenke, Schneewehen, Laternen mit warmem Licht).
- **Performance-Fixes (Lag):**
  - Boden-/Eis-Texturen werden als **wiederholbare Canvas-Patterns** einmalig erzeugt statt pro Frame hunderte Rechtecke (Dirt-Speckles) zu zeichnen; Deko/Tannen/Flakes als kompakte Schleifen.
  - **DPR auf 1.5 begrenzt** (weniger Pixel bei HiDPI), Himmel-Gradient einmal in `onResize` gecacht, kein unnötiges `clearRect` (Himmel deckt alles), Partikel auf 160 begrenzt.
  - **HUD-DOM-Caching** in `updateHud()` (nur geänderte Werte/Herzen schreiben), `image-rendering:pixelated`, im Spiel `backdrop-filter` des Modals aus und Weihnachts-/Snow-Overlays der Seite während des Runs ausgeblendet (`body.dodge-active`).
- **Schwierigkeit & Länge (nicht mehr zu leicht/zu kurz):**
  - **Kurs auf ~15.700 px verlängert** (vorher 9.480): 14 Bodenabschnitte, neun neue Gefahren-Abschnitte ab ~9.500 mit **3 vertikalen Schneeflocken-Sägeblättern** (auf- und abschwingend), **4 bröckelnden Eisplattformen** (`kind:'crumble'`: brechen nach 0,55 s Stehen, wackeln vorher, geben nach; Rückkehr per Atemzug), weiteren horizontalen Sägeblättern, engeren Doppelsteg-Passagen und langem Stachelfeld mit Treppenplattformen; **10 Checkpoints** (neu bei 10070, 11250, 12500, 13720, 14820), Ziel bei **15450**.
  - **104 Münzen** (vorher 50) inkl. riskanter Münzen über/hinter Sägeblättern und auf bröckelnden Plattformen; Combo-/Geist-/Statistik-System bleibt.
  - **Medaillen-Schwellen angepasst:** S ≤ 90 s, A ≤ 115 s, B ≤ 145 s, C darüber; „Perfekt 🏅“ bei 0 Fehlern und ≥ 75 % der Münzen. Kurzstrecken-/Testkopien entsprechend angepasst.
  - Kursgrafik: Fortschrittsbalken zeigt alle 10 Checkpoints; Starttext nennt Winter-Kurs, Eiszapfen, Schneeflocken-Sägeblätter, bröckelndes Eis und Weihnachtskugeln.
- **Version:** `app-version` + `version.json` = `2026-12-21-8`; Worker bleibt `2026-12-21-2` (erneut in die Zwischenablage kopiert).
- **Sicherungen:** `Backups/THE-FALLEN_2026-12-21_vor-winter_index.html` (+ `…_version.json`), `Backups/worker_2026-12-21_vor-winter.js`; danach `Backups/THE-FALLEN_2026-12-21_winter_index.html` (+ `…_version.json`), `Backups/worker_2026-12-21_winter.js`.
- **Tests:** Inline-JS-Syntax OK; Headless-Chrome (Admin-Testmodus): Winter-Szene gerendert (Sterne, Mond, Polarlicht, Schneeberge, Tannen mit Lichtern, Schneefall, Zuckerstangen, Eiszapfen, Schneeflocken-Sägeblatt, Weihnachtskugeln, Santa-Hut am Charakter), HUD `0/104`, Bewegung/Sprung sammelt Kugeln (`3/104`, Combo `×3`), neuer Abschnitt mit vertikalem Sägeblatt und bröckelnder Eisplattform sichtbar/fehlerfrei; öffentlich weiterhin gesperrt (Dodge aktiv, Pixel Runner geplant ab 22.12.2026 12:00).

### 2026-12-21 – Pixel Runner: Freigabe-Sperre bis 22.12. 12:00, Admin-Test & Sucht-Loop (Münzen/Combo, Bestzeit-Geist, Medaillen, Statistik) (App `2026-12-21-7`, Worker `2026-12-21-2`)

- **Freigabe-Sperre (nichts öffentlich spielbar bis 22.12.2026 12:00 Europe/Berlin):** Standardplan in App (`MG_DEFAULT_STATE.startAt = Date.parse('2026-12-22T12:00:00+01:00')`) und Worker (`mgDefaultState()` derselbe Startzeitpunkt) – bis dahin ist `current = dodge` (Dodge-Training bleibt für alle Besucher das aktive Minigame, Fab-Icon/Titel = Dodge-Training). **Direktlink `#runner` ist für normale Besucher gesperrt** (`canPlayRunner()`, `isAdminUser()`, `mgFmtDateTime()`): Toast „Pixel Runner startet am 22.12.2026, 12:00 Uhr – bis dahin läuft Dodge-Training.“, Hash wird auf `#start` zurückgesetzt, Modal bleibt zu. **Admins** (`isAdmin`/Session) dürfen Pixel Runner jederzeit über die Admin-Seite („Jetzt spielen“) oder `#runner` testen. Ab 12:00 schaltet die App automatisch um (Timer in `applyMinigameState()` aktualisiert Fab/Status; `openRunner` gibt dann frei). Admin-Seite: Standard-Startzeitfeld = **nächste 12:00** (`nextNoon()`, Button „Nächste 12:00“; bei jetzt 21.12. 23:xx → 22.12.2026 12:00), Untertitel nennt die Freigabe.
- **Sucht-Loop & Optik Pixel Runner:**
  - **50 Münzen** entlang des Kurses (Laufstrecke, Sprungbögen über Gräben/Stacheln, Treppenplattformen, Sägeblöcke, Plattformen) mit animierter Drehung, Glow und Einammel-Effekt.
  - **Combo:** Münzen innerhalb von 2,6 s nacheinander erhöhen die Combo bis **×9** (HUD `#rn-combo` leuchtet ab ×2); Punkte je Münze = 50 × Combo, Popups „+150 ×3“ schweben auf, Tod setzt Combo zurück.
  - **Bestzeit-Geist (Ghost):** bester Lauf wird alle 0,05 s als Positionsprobe aufgezeichnet (`tf-runner-ghost`), bei neuer Bestzeit gespeichert und im nächsten Lauf als halbtransparenter Pixel-Geist angezeigt – direktes Duell gegen sich selbst.
  - **Medaillen/Ränge:** S (≤ 65 s, „Blitzläufer“), A (≤ 85 s, „Profi-Läufer“), B (≤ 110 s, „Solider Lauf“), C („Angekommen“); „Perfekt 🏅“ bei 0 Fehlern und ≥ 80 % der Münzen; große Medaille + Rang im Ziel-Overlay.
  - **Bestzeit-Feedback:** „🔥 Neue Bestzeit! −X,X s“, „⭐ Erste Bestzeit!“ oder „Noch X,X s bis zur Bestzeit“ im Ziel-Overlay; `best` wird sofort beim Ziel (nicht erst beim Speichern) gesetzt.
  - **Persönliche Statistik (`tf-runner-stats`):** Läufe, Ziele, Bestzeit, beste Combo, Münzen gesamt als Chips unter dem Spiel; lokale Bestenliste um Spalte „Münzen“ erweitert; „Liste zurücksetzen“ leert auch Geist und Statistik.
  - **Mehr Optik/Feedback:** Vögel am Himmel, Blumen/Gräser auf den Bodenabschnitten, Staubwolken beim Laufen/Landen/Springen, zusätzliche Konfetti-Bursts beim Ziel, Münz-Popups, S-Rang-Glow; aktualisierte Start-/Game-Over-Texte („Nochmal (R)“). Punkte = `100000 − Zeit×100 − Fehler×250 + Münzbonus` (max. 199.999).
- **Worker `2026-12-21-2`:** `WORKER_VERSION` erhöht; `mgDefaultState()` mit Freigabe `2026-12-22T12:00:00+01:00` (öffentlich vorher `current=dodge`, danach `runner`). Keine Änderung an `/runner`- oder `/dodge`-Logik.
- **Version:** `app-version` + `version.json` = `2026-12-21-7`.
- **Sicherungen:** `Backups/THE-FALLEN_2026-12-21_vor-lock_index.html` (+ `…_version.json`), `Backups/worker_2026-12-21_vor-lock.js`; danach `Backups/THE-FALLEN_2026-12-21_runner-lock_index.html` (+ `…_version.json`), `Backups/worker_2026-12-21_runner-lock.js`.
- **Tests:** Inline-JS + Worker `node --check` OK; Headless-Chrome (lokal, UA-Override): öffentlich `current=dodge`, Fab = Dodge-Training, `#runner` gesperrt mit Toast „Pixel Runner startet am 22.12.2026, 12:00 Uhr …“ und Hash `#start`; als Admin `#admin-minigames` mit Karten „Dodge-Training Aktuell“ / „Pixel Runner Geplant ab 22.12.26 12:00“, Startzeitfeld `2026-12-22T12:00`, `canPlayRunner() = true`, „Jetzt spielen“ öffnet Pixel Runner, Start/Bewegung sammelt Münze (`1/50`, `+50`-Popup, HUD/Screenshot), Statistik-Chips vorhanden; Kurzstrecken-Test (temporäre Kopie): Ziel-Overlay mit Medaille **S**, „Blitzläufer“, „⭐ Erste Bestzeit!“, „Nochmal (R)“, lokaler Speichern-Eintrag mit Münzen.

### 2026-12-21 – Neues Minigame „Pixel Runner“ (Jump & Run) + Minigame-Verwaltung im Admin (App `2026-12-21-6`, Worker `2026-12-21-1`)

- **Neues Minigame `Pixel Runner` (Jump & Run), Modal `#runner-modal`:** seitlich laufender Kurs von links nach rechts mit **Pixel-Art-Charakter** (4 Frames: Idle, Lauf 1/2, Sprung; 12×16-Pixel-Sprite mit Haut, Haaren, rotem Shirt, blauer Hose, Stiefeln), 960×540-Logik (Canvas 16:9, responsive skaliert); Kurs ~9.480 px mit 9 Bodenabschnitten, Gräben (120–140 px), Treppenplattformen über Stachelfeld (x 2600–2880), schwebenden Plattformen, 7 oszillierenden Sägeblättern, 7 Stachelfeldern, 5 Checkpoints (Start, 3020, 5500, 6500, 8650), Zielflagge bei 9230 und Fortschrittsbalken mit Checkpoint-Markern. Physik: Tempo 235 px/s, Sprung 560 px/s (halten = höher: 1500 vs. 2300 Gravitation), Coyote-Time 0,09 s, Jump-Buffer 0,12 s. **3 Leben**, Tod durch Stacheln/Säge/Fall setzt am letzten Checkpoint zurück (1,3 s Unverwundbarkeit), 0 Leben = Game Over. Ziel = schnellste Zeit; Punkte = `100000 − Zeit×100 − Fehler×250`. Steuerung: **A/D bzw. ←/→** laufen, **W/↑/Leertaste** springen, **R** Neustart, **Esc** Pause; Touch-Buttons (◀ ▶ ⤒) für Mobilgeräte; Pause bei Tab-Wechsel/Fokusverlust.
- **Bestenlisten Pixel Runner:** lokale Liste `tf-runner-scores` (Top 20 nach Zeit aufsteigend, Spalten #, Name, Zeit, Fehler; zurücksetzbar), Name in `tf-runner-name`, Bestzeit im HUD. **Globale Wochen-Bestenliste** über Worker `/runner` (schnellste Zeit gewinnt, gleiche Woche Montag 00:00–Montag 00:00 Europe/Berlin, Platz 1 5.000.000 Silver), Countdown, Vorwoche, Fehler-/Ladezustände; Speichern mit Name (Enter oder Button), KI-/Bot-Schutz wie beim Dodge-Training (Run-Token `rn1.`, Guard-Telemetrie v2, Honeypot, Umgebungsprüfung).
- **Launcher dynamisch:** Das runde Icon `#dodge-fab` öffnet jetzt das **aktuelle Minigame** (`openCurrentMinigame()`), mit zwei Icons (Schild für Dodge, Läufer für Pixel Runner) und passendem Titel/`aria-label` (`data-game`); sichtbarer Standard: **Pixel Runner ab 21.12.2026 12:00 (Europe/Berlin)**. Direktlinks: `#runner` (neu), `#minigame` (öffnet das aktuelle Minigame), `#dodge` bleibt; `file://`-Weiterleitung auf die Live-Seite entsprechend erweitert.
- **Minigame-Zustand in der App:** `TF_MINIGAME` / `currentMinigame()` / `applyMinigameState()` / `loadMinigameState()`: lädt öffentlich `GET /minigame` (Worker), fällt sonst auf `localStorage tf-minigame-state` oder Standard zurück; plant automatisch die Umschaltung zum `startAt`; `updateMinigameFab()` aktualisiert das Icon.
- **Admin-Seite `#admin-minigames` („Minigames“, Moderatoren-Login):** neuer Menüpunkt unter **Weitere Admin-Seiten**; Modul `MG`: Status (aktuelles/geplantes Minigame, Quelle Worker/Lokal/Standard, Serverzeit), Karten für **Dodge-Training** und **Pixel Runner** mit Badge „Aktuell“/„Geplant ab …“, Buttons **„Als aktuelles Minispiel setzen“** (sofort oder zum Startzeitpunkt, Eingabe `datetime-local`, Standard **Heute 12:00**, zusätzlich „Sofort“) und **„Jetzt spielen“**, Verlauf der letzten Änderungen (Wann, Spiel, Startzeitpunkt, Von), **„Auf Standard zurücksetzen“**, Aktualisieren. Bei nicht aktualisiertem Worker (HTTP 405) klare Hinweiszeile + **lokaler Fallback** (`tf-minigame-state`), der Launcher/Anzeige sofort umstellt; für alle Besucher gilt die Auswahl nach Worker-Deploy.
- **Worker (`Worker/worker.js`, Version `2026-12-21-1`):**
  - **`/runner`** (öffentliche Wochen-Bestenliste, Geschwister von `/dodge`): `GET /runner` (Top 50 nach Zeit, Vorwoche, Woche/Serverzeit/Preis), `GET /runner?week=YYYY-MM-DD` (Archiv), `POST /runner {action:"start"}` (Run-Token `rn1.`, Limit 60/h/IP), `POST /runner {name, score, time, token, guard}` (Guard v2, Einmal-Token, Rate-Limit 30/h/IP, Laufzeit ≤ Token-Alter + 1,5 s, Score 1–200.000, Zeit 0,1–3600 s, KV `runner:w:<woche>:<nameHash>`, Bestzeit = schnellste Zeit).
  - **`/minigame`** (Verwaltung, KV `minigame:state:v1`): `GET` öffentlich `{current, active, prev, startAt, serverNow}`; `GET ?key=<mod-key>` vollständiger Zustand + Spieleliste; `POST ?key=<mod-key>` `{action:"set", game:"dodge"|"runner", startAt?, by?}` (Vergangenheit/0 = sofort; Zukunft = geplant mit bisherigem Spiel als `prev`) oder `{action:"reset"}`; Verlauf max. 20 Einträge, 401 ohne gültigen Mod-Key.
  - Worker-Version `2026-12-21-1` (in `/health`); Kopfkommentar/Routen ergänzt. **Deploy ausstehend** (Cloudflare-Editor; Datei liegt in der Zwischenablage).
- **Version:** `app-version` + `version.json` = `2026-12-21-6`.
- **Sicherungen:** `Backups/THE-FALLEN_2026-12-21_vor-minigames_index.html` (+ `…_version.json`), `Backups/worker_2026-12-21_vor-minigames.js`; Sicherung nach Änderung `Backups/THE-FALLEN_2026-12-21_minigames_index.html` (+ `…_version.json`), `Backups/worker_2026-12-21_minigames.js`.
- **Tests:** Inline-JS-Syntax OK; Worker `node --check` + Mock-KV-Test (`/minigame` öffentlich/admin, Set sofort/geplant, Reset, 401; `/runner` GET leer, Token `rn1.`, gültiger Submit Rang 1, Token-Wiederverwendung 403, Top-Liste); Headless-Chrome mit UA-Override auf lokalem HTTP-Server: Fab zeigt Pixel Runner, `#runner` öffnet Modal, Start-Button (echter CDP-Klick), Bewegung/Sprung per Tastatur, Zeit/Fails/HUD, Pause, Canvas 876×493; Kurzstrecken-Test (temporäre Kopie, Ziel bei 200): „Ziel erreicht!“, Zeit 0,7 s, lokaler Speichern-Eintrag; Admin-Seite: 2 Karten, lokaler Fallback setzt Dodge/Pixel Runner inkl. Fab und `localStorage`; Hinweis bei altem Worker (HTTP 405) sichtbar.

### 2026-12-21 – Meta-Vergleich: Builds aus AlbionZvZ & weiteren Quellen (App `2026-12-21-5`)

- **Neue Daten `MV_SOURCES` (≈ 171 KB, direkt nach `MV_BUILDS`):** gemeinsamer Item-Pool (114 Ausrüstungs-Items) plus drei Quellenblöcke:
  - **`az` – AlbionZVZ Comp-Meta-Board (Europa, 14 Tage, Stand 21.12.2026, 6.314 Parties, 19 Metas):** je Meta (Haupt-Damage-Waffe) Rang, Anteil, Parties, Win-Rate, Partygröße, Kill-Anteil, typische 20er-Party (Waffe/Rolle), Top-Gilden und 6 echte Gilden-Comp-Beispiele (Server, Datum, Kills, Team-Hits, Gegner, Ergebnis, komplette Sets aller Spieler). Dazu je Waffe Ø je Party, Rollenanteil, Slots, beobachtete Spieler / Spieler mit Gear und die Top-4-Sets (Off/Head/Armor/Shoes/Cape mit Zählern).
  - **`lib` – AlbionZVZ Comp-Bibliothek:** 14 ausgewählte öffentliche Comps mit Parties und kompletten Builds je Slot (3 eigene The-Fallen-Comps: MeleeClap, Clap-Kite, Smallscale Clap-Kite; außerdem Y O I N K, Moravian Eagles, Zug Zwang, Mono Clap, Melee clap zukzuk, Shrinks Melee Clap, CIRCUS Brawl Clap, papakon22 clap kite, AlbionZVZ Kite & Clap, skeepye 13 Man Brawl Clap, chasejeremy Melee Clap v3) inkl. Owner, Stand und Playstyle.
  - **`other` – weitere Build-Quellen:** AlbionOnlineBuilds (Mele clap comp, perceptionerror, 13 Builds, Stand 9.4.2026), AlbionOnlineGrind (Melee Clap, S4TZ, 20 Builds, Dez 2025), AlbionOutpost (Melee Clap, S4TZ, 20 Builds, Dez 2025) – jeweils komplette Sets; AlbionCompo nur als Link (Community-Comps, ungeprüft).
- **UI im Meta-Vergleich (`#vergleich`), neue Abschnitte nach den Archetypen:** „AlbionZvZ Meta-Builds“ (19 Karten), „AlbionZvZ Comp-Bibliothek“ (14 Karten, eigene Comps mit Badge) und „Weitere Build-Quellen“ (3 Karten + AlbionCompo-Link). Klick öffnet das bestehende Modal mit neuer Inhaltsart: `azModalHtml` (KPIs, typische Party mit Sets, Sets je Waffe, Top-Gilden, Gilden-Comp-Beispiele), `libModalHtml` (Parties mit kompletten Set-Icons je Slot), `otherModalHtml` (Set-Grid je Quelle mit Warnhinweis). Helfer `srcKit()`, `srcKitTitle()`, `srcOrder()`, `kitRoleRows()`, `azRole()`/`AZ_ROLE`, `srcAt()`; `state.modalKind` (`arch`/`az`/`lib`/`other`), `openSrcModal()`, Aktionen `src-az`/`src-lib`/`src-other`; `itemName()` prüft zusätzlich `MV_SOURCES.items`; `searchText()` enthält Meta-Namen, Comps, Autoren und Quellen; CSS `.mv-src-*`, `.mv-ex*`.
- **Einleitung und Quellenliste** ergänzt: Builds kommen aus zvzmeta, AlbionZVZ (Meta-Board + Comp-Bibliothek) und weiteren Build-Sammlungen; Quellen mit Stand und Warnhinweisen (⚠️ statisch/veraltet).
- **Version:** `app-version` + `version.json` = `2026-12-21-5` (Worker unverändert).
- **Sicherung:** `Backups/THE-FALLEN_2026-12-21_meta-quellen_index.html` (+ `…_version.json`).
- **Tests:** Inline-JS-Syntax OK; Headless-Chrome (`#vergleich`): 19 Meta-Karten, 14 Bibliotheks-Karten, 3 Quellen-Karten; Longbow-Modal mit 20 Party-Set-Chips, 10 Waffen-Buildkarten, 40 Build-Zeilen, 6 Gilden-Comp-Beispielen (101 Set-Chips); The-Fallen-Comp „MeleeClap“ mit 3 Parties/50 Set-Chips und Badge „unsere Comp“; weitere Quellen mit 13/20/20 Buildkarten und Warnhinweis; Archetyp-Modal (Melee Clap) weiter funktional; Seitensuche enthält „AlbionZVZ“ und „Moravian Eagles“.

### 2026-12-21 – Meta-Vergleich: Builds der Comps & Gilden-Sets (App `2026-12-21-4`)

- **Neue Daten `MV_BUILDS` (≈ 75 KB, direkt nach `MV_SETS`):** aus der öffentlichen zvzmeta-Detail-API (Europa, **14 Tage, alle Parties**, Stand **21.12.2026 01:35 UTC**) je Archetyp: `s` = Sets je Rolle/Slot (Rolle, Waffe, Anzahl je Party, Ø je Party, Rollenanteil, Set-Daten-Abdeckung und bis zu 4 komplette Builds mit Nutzungsanteil, beobachteten Spielern und Head/Armor/Shoes/Cape/Offhand), `t` = typische 20-Spieler-Party mit kompletten Kits, `g` = 6 Gilden-Comps je Archetyp aus tatsächlichen Fights mit allen Spieler-Sets (Rolle, Waffe, Head, Armor, Shoes, Cape). Item-IDs als Index in `pool` (107 Ausrüstungs-Items), fehlende Namen (24, v. a. Offhands) in `items` aus den zvzmeta-Fight-Seiten.
- **`MV_DATA.details` aktualisiert:** für die 10 Archetypen auf denselben Stand (21.12.2026 01:35 UTC) nachgezogen (typische Party, Top-Gilden, Gilden-Comps, Kampflängen, Trend, DPS-Picks); Gilden-Index um neue Gilden ergänzt. `windows`/Waffenhäufigkeit und `MV_SETS` bleiben unverändert (Stand 19.12.2026 01:45 UTC).
- **Detail-Modal je Archetyp:** „Typische 20-Spieler-Party“ zeigt jetzt komplette Sets je Slot (Waffe + Head/Armor/Shoes/Cape/Offhand als Icons mit Tooltip und Waffennamen); neue Sektion **„Builds der Comp – Sets je Rolle“** mit Karten je Slot (Waffen-Icon, Rolle, × je Party, Ø je Party, Rollenanteil, Set-Daten) und den häufigsten kompletten Sets (Set-Icons, Balken, %, × beobachtet); **„Gewonnene Gilden-Comps“** um Spalte **Sets** erweitert (`data-act="gset"`, State `gset`) → klappt die komplette Gilden-Comp mit allen Spieler-Sets nach Rolle gruppiert auf, inkl. Fight-Report-Link.
- **Modul `MV`:** Helfer `kitIcons()`, `kitTitle()`, `kitIds()`, `itemAt()`, `bldOf()`, `seatCardHtml()`, `guildCompHtml()`, `standStrOf()`; `itemName()`/`icon()` erkennen Offhand-Items über `MV_BUILDS.items` (Offhand zählt nicht mehr als Waffe); Suchindex (`searchText()`) enthält die neuen Ausrüstungsnamen; Einleitung, Top-Gilden-Hinweis und Quellenliste ergänzt; CSS `.mv-kit*`, `.mv-build*`, `.mv-gc*`.
- **Version:** `app-version` + `version.json` = `2026-12-21-4` (Worker unverändert).
- **Sicherung:** `Backups/THE-FALLEN_2026-12-21_meta-builds_index.html` (+ `…_version.json`).
- **Tests:** Inline-JS-Syntax OK; Headless-Chrome (`#vergleich`): Modal Melee Clap mit 20 Party-Set-Chips, 15 Build-Karten, 60 Build-Zeilen, 6 Set-Buttons bei den Gilden-Comps, aufgeklappte Eternal-Comp mit 20 Set-Chips in 6 Rollenzeilen, Auf-/Zuklappen, Waffen-Set-Button weiter funktional, globale Suche findet neuen Offhand-Namen (Mistcaller); Heavy Brawl mit 14 Build-Karten.

### 2026-12-21 – Silvester-Overlay: Raketen auf der Seite, weicher Übergang (App `2026-12-21-3`)

- **Raketen auch auf der normalen Seite:** Nach Schließen des Overlays (Button, ×, `Esc`) wird das Feuerwerk nicht mehr gestoppt. Das Canvas `#sil-fw` wandert per `FX.toPage()` in den `body` und läuft als fixer Vollbild-Layer (`#sil-fw.page-fw`, `z-index:40`, `pointer-events:none`, wie der Schnee) dezent weiter (Startintervall ca. 1,7–3,2 s statt 1,3–2,6 s, Limit 14 Raketen). Wird das Overlay erneut geöffnet (Einstellung / Mitternacht), holt `FX.toOverlay()` das Canvas zurück ins Overlay, ohne das laufende Feuerwerk zu löschen (`sizeCanvas` setzt die Größe nur noch bei echter Änderung → kein Sprung/Flackern beim Umhängen).
- **Ausschalten über die Einstellungen:** ruft jetzt `Silvester.shutdown()` → Overlay zu, Scroll frei, `FX.stop()` beendet auch das Seiten-Feuerwerk, `scheduleMidnightWatch()` wird abbestellt. `close()` (Besucher schließt) bleibt dagegen mit Seiten-Feuerwerk und bestellt `scheduleMidnightWatch()` neu (31.12.: 00:00 öffnet wieder automatisch).
- **Weicher Übergang:** `#silvester.on` blendet per `silFadeIn` (0,6 s) ein, `.sil-box` steigt mit `silBoxIn` leicht auf; Schließen blendet per `.sil-out` / `silFadeOut` (0,42 s) aus, danach werden `on`/`sil-out` entfernt und der Scroll freigegeben (430 ms). Bisher sprang das Overlay beim Öffnen (300 ms nach Start) und Schließen ohne Überblendung.
- **Sonstiges:** `FX.frame()` bricht ab, wenn „Animationen reduzieren“ (`data-motion="off"`) aktiviert wird; `body.dodge-active` und `@media print` blenden `#sil-fw.page-fw` aus; `FX.stop()` stellt die Canvas-Transform sicher wieder her (`save`/`restore`).
- **Version:** `app-version` + `version.json` = `2026-12-21-3` (Worker unverändert).
- **Sicherung:** `Backups/THE-FALLEN_2026-12-21_silvester-page-fw_index.html` (und `…_version.json`).

### 2026-12-21 – Silvester-Overlay: Schalter in den Einstellungen (App `2026-12-21-2`)

- **Einstellungen → Darstellung → „Silvester-Overlay“:** neuer Schalter (`data-setting="silvester"`, gespeichert als `settings.silvester` in `tf-settings`, Standard `false`). Einschalten öffnet das Overlay sofort, Ausschalten schließt es; solange der Schalter an ist, erscheint das Overlay bei jedem Seitenaufruf (pro Gerät). Damit lässt es sich schon vor dem 31.12. aktivieren, ohne Code zu ändern. „Alle Einstellungen zurücksetzen“ setzt es wieder auf aus.
- **Skript:** `DEFAULT_SETTINGS` um `silvester:false` ergänzt; `boot()` zeigt das Overlay jetzt auch bei `settings.silvester === true` (unabhängig vom Datumsfenster und vom `tf-silvester-seen`-Merker); `scheduleMidnightWatch()` (automatisches Neujahrs-Overlay um 00:00) läuft auch bei aktivem Einstellungs-Schalter; Listener in `initSettings()` ruft `Silvester.open()` / `Silvester.close()`.
- **`SILVESTER_AKTIV = true` bleibt** als Zweitweg für alle Besucher (nur 31.12./01.01., einmal pro Browser-Tab) und `?silvester=1` / `?silvester=neu` als Vorschau.
- **Sicherung:** `Backups/THE-FALLEN_2026-12-21_silvester-settings_index.html`.
- **Version:** `app-version` + `version.json` = `2026-12-21-2` (Worker unverändert).

### 2026-12-21 – Silvester-Overlay vorbereitet (App `2026-12-21-1`)

- **Neu: `#silvester`** – Vollbild-Overlay (`z-index:10000`, über Splash und Modals) mit Nachthimmel, Sternen, Countdown bis Mitternacht (Tage/Stunden/Minuten/Sekunden) und Canvas-Feuerwerk (Raketen mit Leuchtspur, Explosionen als Ring, Burst oder Willow in Gold, Lila, Rosa, Cyan, Grün). Um 00:00 schaltet es von selbst auf den Neujahrsgruß „Frohes neues Jahr …!“ mit Finale um. Schließen über Button „Weiter zum Guide“, × oder `Esc`; der Splash dahinter wird mitgeschlossen, damit man direkt im Guide landet. Einmal pro Browser-Tab (`sessionStorage` `tf-silvester-seen`) – nach dem Schließen erscheint es im selben Tab nicht wieder.
- **Aktivierung am 31.12.:** in `Anwendung/index.html` im Skriptblock `SILVESTER-OVERLAY` die Zeile `const SILVESTER_AKTIV = false;` auf `true` setzen und veröffentlichen. Aktiv ist das Overlay nur im Zeitfenster **31.12. und 01.01.** (danach automatisch aus, auch wenn der Schalter auf `true` bleibt). Wer die Seite am 31.12. geöffnet hat, bekommt um Mitternacht automatisch das Neujahrs-Overlay (Einmal-Timer `scheduleMidnightWatch`).
- **Vorschau ohne Aktivierung:** `…/?silvester=1` zeigt das Overlay mit Countdown (jederzeit, umgeht den Schalter), `…/?silvester=neu` zeigt den Neujahrs-Moment samt Finale. Beide Parameter funktionieren auch lokal (`file://`) und werden vom Versions-Reload (`?v=`) nicht entfernt.
- **Verhalten:** Scroll der Seite wird gesperrt (`body.sil-open`); das Overlay schließt per Klick, Button oder `Esc`, Fokus liegt beim Öffnen auf „Weiter zum Guide“; Einstellung „Animationen reduzieren“ (`data-motion="off"`) deaktiviert das Canvas-Feuerwerk und Animationen, der Countdown und die Sternen-Deko bleiben. Druckansicht blendet das Overlay aus.
- **Stellen in `index.html`:** CSS ab ca. Zeile 535 (`SILVESTER-OVERLAY`), Markup ab ca. Zeile 1203 (nach dem Dodge-Modal), Skript ab ca. Zeile 1600 (nach `initXmasLights()`; Modul `Silvester` mit Canvas-Motor `FX`).
- **Sicherung:** `Backups/THE-FALLEN_2026-12-21_silvester_index.html`.
- **Version:** `app-version` + `version.json` = `2026-12-21-1` (Worker unverändert).

### 2026-12-19 – Link-Vorschau: Guide statt Dodge-Training, Share-Seiten je Bereich, Teilen-Button (App `2026-12-19-15`)

- **Ursache:** Die OG-/Twitter-Meta-Tags im `<head>` der `index.html` stammten noch vom Dodge-Training – jeder geteilte Guide-Link (auch `#vergleich`) zeigte daher die Dodge-Vorschau.
- **`index.html` Kopf:** `description`, `og:title` („The-Fallen · ZvZ-Guide“), `og:description`, `og:image` (`assets/guide-preview.png`, 1200×630 – Screenshot der Startseite) sowie Twitter-Tags auf den Guide umgestellt; `og:locale` ergänzt.
- **Share-Seiten (`Anwendung/share/<slug>/index.html`, 20 Stück):** statische Weiterleitungsseiten mit eigener Link-Vorschau (Titel, Beschreibung, 1200×630-Screenshot des jeweiligen Bereichs) für Start, ZvZ-Basics, Comps, **Meta-Vergleich** (`meta-vergleich`), Rollen, Waffen & BMs, Erklärvideos, Erweitert, Buffs, Disarray, Call-Glossar, Castles, Territories, Outposts, Open World, Regeln, Lootsplit, Regear-Lager, VODs und Dodge-Training; leiten per `<meta refresh>` + `location.replace` auf `/#<bereich>` um (Dodge → `#dodge`,Start → `/`). Vorschaubilder neu in `assets/share/*.png` (per Headless-Chrome bei 1200×630 aufgenommen, ohne Schnee/Weihnachtsdeko), Dodge nutzt weiter `assets/dodge-preview.png`.
- **Teilen-Button im Header (`#share-btn`):** kopiert die passende Share-URL des aktuellen Bereichs (`SHARE_SLUGS` → `shareUrlForCurrentPage()`, z. B. `…/share/meta-vergleich/`); für Seiten ohne Share-Seite (Admin, Einstellungen) die direkte Hash-URL. Bestätigung als Toast `#tf-toast` („Link kopiert – Vorschau passt zum Bereich“), Fallback `execCommand`/Prompt. CSS `#tf-toast`, `#share-btn` in der Header-Button-Regel.
- **Hinweis:** Discord liest kein `#hash` – deshalb der Umweg über die Share-Seiten. Bereits gecachte alte Embeds verschwinden erst, wenn die URL neu abgefragt wird (z. B. Link mit `?v=…` oder neue Share-URL).
- **Sicherung:** `Backups/THE-FALLEN_2026-12-19_share-preview_index.html`.
- **Version:** `app-version` + `version.json` = `2026-12-19-15` (Worker unverändert).

### 2026-12-19 – Meta-Vergleich: Daten-Refresh (10 Archetypen), Waffenhäufigkeit überall, Sets je Waffe (App `2026-12-19-14`)

- **Daten-Refresh (`MV_DATA`):** neu von der öffentlichen zvzmeta-API geladen, Stand **19.12.2026 01:45 UTC** (`dataHash 2fe63270…`). Es gibt jetzt **10 Archetypen** (die beiden Dive-Brawl-Untervarianten `DIVE_BRAWL__AXE` und `DIVE_BRAWL__DAGGER` sind entfallen → aus `ARCH` entfernt); **je Archetyp alle 32 Waffen-Picks in jedem Zeitraum/Fenster** (`avg_x10`, `presence_pct`), 136 Waffennamen, Details (typische 20er-Party, Gilden, Comps, Kampflängen, Trend) frisch abgerufen; Rollenmix je Raidgröße 10–60 aus `/api/v1/europe/comps` (Änderungen bei 30 und 40 Spielern, z. B. 40: Melee 10 / Ranged 9).
- **Waffenhäufigkeit:** richtet sich jetzt nach dem gewählten Zeitraum und der Stichprobe (`weaponFreq()` auf `win()`, Cache je `period|cohort`) statt fest 7 Tage/alle Parties; alle gelisteten Waffen statt nur Top-8; die Suche findet auch Set-Ausrüstung (z. B. „Assassin Hood“). „Waffen im Archetyp“ im Detail-Modal folgt ebenfalls dem gewählten Filter (Tag zeigt Zeitraum/Stichprobe).
- **Sets je Waffe (`MV_SETS`, ≈ 103 KB):** von den zvzmeta-Waffenseiten (alle 79 in den Daten vorkommenden Waffen; **16–30 Spieler, 14 Tage, Stand 19.12.2026 01:45 UTC**): Balanced-Builds (Head/Armor/Shoes/Cape mit Nutzungsanteil, Item-Skills D/R/F/P), Verteilung nach Comp-Stil (Clap/Brawl/Kite · FTB), Loadouts je Stil mit Nutzungsanteilen, Skills, Alternativen (inkl. „Slot-Wechsel“-Markierung) und Top-Partnern; 84 Ausrüstungs-Items, 72 Skill-Namen (Dictionaries).
- **UI:** Spalte „Set“ in der Waffenhäufigkeit (`data-act="set"`, State `set`, aufklappbare Zeile `.mv-setrow` mit `setHtml()`) und im Modal „Waffen im Archetyp“ (`data-act="mset"`, State `mset`, `refreshModal()`, `modalId`); CSS `.mv-set*`; `icon(id, size, name)` funktioniert jetzt auch für Ausrüstung/Capes; `searchText()` enthält Ausrüstungsnamen.
- **Doku/Quellen:** Quellenliste im Meta-Vergleich um die zvzmeta-Waffenseiten ergänzt; Einleitung nennt den Set-Button.
- **Sicherung:** `Backups/THE-FALLEN_2026-12-19_meta-sets_index.html`.
- **Version:** `app-version` + `version.json` = `2026-12-19-14` (Worker unverändert).

### 2026-12-19 – Meta-Vergleich: Waffenhäufigkeit mit Suche und Waffenfilter (App `2026-12-19-13`)

- **Neue Sektion „Waffenhäufigkeit“** im Meta-Vergleich (`#vergleich`, vor den Archetypen): Tabelle aller 36 Waffen aus den Archetyp-Picks (Basis 7 Tage · alle Parties, Top-8-Picks je Archetyp) mit Rolle, „Ø je Party“, „in Parties“ (Prozent + Parties + Balken) und „Archetypen“ (in wie vielen der 12 Archetypen die Waffe unter den Top-Picks steht); sortiert nach Häufigkeit.
- **Suche (`#mv-weapon-search`):** filtert die Tabelle live nach Waffenname, Rolle (inkl. „Heiler“, „Nahkampf“, „Fernkampf“) oder Archetypname; Trefferzähler daneben.
- **Waffenfilter:** Klick auf eine Tabellenzeile filtert die Archetypen-Karten auf diese Waffe (erneuter Klick oder Chip „Waffe: … ×“ im Filterbereich hebt den Filter auf); kombinierbar mit Gilde/Stil/Reichweite, Zähler nennt die Waffe.
- **Seitensuche:** `MV.searchText()` nimmt alle 51 Waffennamen auf → die globale Suche (`#q`) findet z. B. „Permafrost“ oder „Hallowfall“ und springt zum Meta-Vergleich.
- **Hilfsfunktionen im Modul `MV`:** `weaponFreq()`, `weaponFreqMap()`, `weaponRowsHtml()`, `weaponsSectionHtml()`, `weaponCountText()`; State um `weapon` und `weaponSearch` erweitert; CSS `#mv-weapon-search`, `.mv-wrow`, `.mv-wbar`.
- **Sicherung:** `Backups/THE-FALLEN_2026-12-19_waffensuche_index.html`.
- **Version:** `app-version` + `version.json` = `2026-12-19-13` (Worker unverändert).

### 2026-12-19 – Sidebar: „Prio & Anmeldung“ unter „Weitere Admin-Seiten“, Kästchen zentriert (App `2026-12-19-12`)

- **Sidebar:** Top-Level-Link „Prio & Anmeldung“ entfernt und als erster Eintrag in die Gruppe **Weitere Admin-Seiten** verschoben (`morePages`; die Gruppe klappt auf der Seite automatisch auf).
- **Kästchen „Weitere Admin-Seiten“:** erbte die globalen `details`-Styles (voller Rahmen, Hintergrund, `float:right` am Pfeil) und war dadurch 1 px eingerückt/nicht bündig. `nav details.nav-group` explizit zurückgesetzt (nur obere Trennlinie, transparent, kein Radius/Schatten), Summary auf volle Breite/Höhe der normalen Links und `float:none` für den Pfeil – gemessen: Summary und Links jetzt identisch x=19/w=212, Höhe 40 px.
- **Version:** `app-version` + `version.json` = `2026-12-19-12` (Worker unverändert `2026-12-19-10`).

### 2026-12-19 – Prio-Seite: Rollen-per-Reaktion-Panel ans Seitenende, eingeklappt (App `2026-12-19-11`)

- **`#admin-prio`:** Das Panel „Rollen per Reaktion“ steht nicht mehr oben zwischen Anmeldung und KPIs, sondern ganz unten in einem standardmäßig geschlossenen `<details>` (`Rollen per Reaktion (nur Leitung/Admin) – aufklappen`); CSS `.pr-roles-fold`; Untertitel erwähnt nur noch Prio/Anmeldung. Auto-Abgleich/Fehleranzeige funktionieren weiterhin im eingeklappten Zustand.
- **Version:** `app-version` + `version.json` = `2026-12-19-11` (Worker unverändert `2026-12-19-10`).

### 2026-12-19 – Rollen per Reaktion: Server über Hauptkanal, Einzelmitglieder-Fallback, sichtbare Fehler (Worker/App `2026-12-19-10`)

- **Worker:** `prioDiscordGuildId` nimmt jetzt zuerst den Server des Haupt-Zielkanals `DISCORD_CHANNEL_ID` (statt „erste Gilde“ des Bots – bei mehreren Servern war der Rollen-Abgleich sonst auf dem falschen Server); `roleGuildMembers`/`roleGetMember` holen Mitglieder einzeln, falls die Gildenliste ohne GUILD_MEMBERS-Intent leer bleibt; `/roles` GET liefert `version`, `guildId`, `roleChannelId`; Version `2026-12-19-10`.
- **App `#admin-prio`:** Fehler beim Laden von `/roles` werden im Panel angezeigt (inkl. Hinweis auf Worker-Version) statt still zu verschwinden; bei aktivem Auto wird beim Öffnen der Seite einmal abgeglichen, wenn der letzte Sync > 30 s her ist; `app-version`/`version.json` = `2026-12-19-10`.
- **Hinweis:** In Cloudflare `DISCORD_CHANNEL_ID` auf den THE-FALLEN-Kanal setzen (dann wird der Server eindeutig erkannt).

### 2026-12-19 – Rollen per Reaktion: Diagnose, Emoji-Varianten, Inhaber-Freigabe (Worker `2026-12-19-8`, App `2026-12-19-8`)

- **Worker:** `roleReactionUsers` probiert Emoji-Varianten mit/ohne Variation Selector (U+FE0F) und ist robust bei 404/leeren Antworten; Server-Inhaber (`owner_id`) ist immer freigeschaltet; `syncReactionRoles` liefert/ speichert `details` je Emoji (Reaktionen, vergeben, entfernt, ohne Freigabe-Rolle, nicht auf Server, Fehler); `/roles` GET liefert `lastDetails`/`ownerId`.
- **Admin-Panel `#admin-prio`:** Panel „Rollen per Reaktion“ zeigt den letzten Abgleich je Emoji; Hinweis „Nur für“ nennt jetzt Rekrut / Mitglied / Gefallener / Gildenleitung.
- **Version:** Worker `2026-12-19-8`, `app-version` + `version.json` = `2026-12-19-8`.
- **Doku:** Prio-Anmeldung um Freigabe-Detail und Schritte ergänzt.

### 2026-12-19 – Rollenübergang Offizier → Gefallener, Gefallener → Mitglied (Worker `2026-12-19-7`)

- **Discord-Setup-Konfiguration:** Rollen niedrig→hoch jetzt … Rekrut · **⚔️・Mitglied** (bisherige Rolle `👻・Gefallener`, ID `1583793371594367027`) · Shotcaller · **👻・Gefallener** (bisherige Rolle `🛡️・Offizier`, ID `1489879168136122479`, Rechte/Position/Color bleiben) · Gildenleitung. Kein Eintrag „Offizier“ und keine separate alte Gefallener-Rolle mehr.
- **Worker:** `ROLE_ALLOW_KEYS` um `mitglied` ergänzt (Rollen per Reaktion für Rekrut, Mitglied, Gefallener, Gildenleitung); Worker-Version `2026-12-19-7`.
- **Doku:** Prio-Anmeldung, Discord-Setup-Doku/Bedienung angepasst.

### 2026-12-19 – Nur ein Discord-Zielkanal (Extra-/Fallback-Kanal entfernt), Worker `2026-12-19-6`

- **Worker:** `channelIds(env)` liefert nur noch `DISCORD_CHANNEL_ID`; `DEFAULT_EXTRA_CHANNELS` (`1577630434454536265`) und `DISCORD_EXTRA_CHANNELS` werden nicht mehr bespielt. Feedback, Comp-/Todesmeldungen und Pins gehen nur in den Hauptkanal (bzw. DM-Fallback, wenn keine Kanal-ID gesetzt ist).
- **Discord-Setup:** `protect_channel_ids` von `1577630434454536265` befreit (Standard `[]`); der echte Worker-Hauptkanal wird weiterhin automatisch anhand der Bot-Nachrichten erkannt und geschützt.
- **Doku:** Moderator-Roster, Discord-Setup-Projektübersicht/Bedienung angepasst.
- **Hinweis:** In Cloudflare kann `DISCORD_EXTRA_CHANNELS` geleert/gelöscht werden (wird ignoriert); `DISCORD_CHANNEL_ID` muss auf den gewünschten THE-FALLEN-Kanal zeigen (z. B. `🎯・zvz-planung`).

### 2026-12-19 – Prio je Waffe (individuell 0–10) + Discord-Setup `--fresh-channels`

- **Prio je Waffe:** Datenmodell `weapons: [{ name, prio }]` (max. 3, jede Waffe eigene Prio 0–10, unabhängig; alte String-Listen + Spieler-Prio werden automatisch migriert). Worker `/prio` `save` validiert `bad_weapon_prio` und speichert Objekte; `prioLoad`/`prioPublic` normalisieren (`prioCleanWeapons`).
- **Admin-Seite `#admin-prio`:** Editor mit Waffen-Zeilen (Icon, Name, eigener Schieberegler, Wert-Pille, ×), „Alle Waffen-Prios leeren“ statt globalem Regler; Liste zeigt pro Waffe Icon + Prio-Pille; KPIs/Verteilung zählen Waffen-Bewertungen.
- **Roster-Brain:** `prioWeaponMap`/`weaponPrioFromMap`/`prioWeapon`; `loadPrio` baut `weaponPrios`-Map; `scoreWeapon`/`reasonFor` nutzen die Prio der jeweiligen Slot-Waffe (Fallback alte Spieler-Prio); Wunsch-Chips zeigen die Waffen-Prio (`rb-wprio`), Pick-Modal zeigt sie für die Slot-Waffe.
- **Version:** `app-version` + `version.json` = `2026-12-19-5`, Worker-Version `2026-12-19-5`.
- **Discord-Setup `--fresh-channels`** (`Bedienung.md`): löscht alle vorhandenen Kanäle/Kategorien außer geschützten IDs (Worker-Kanal, `protect_channel_ids`) und legt die neue Struktur frisch an; `plan --fresh-channels` zeigt die Löschliste, `apply --fresh-channels --yes` führt aus (Schutz wie `--prune`).
- **Tests:** Worker-Mock: Migration String→Objekt, individuelle Prios 9/3 gespeichert und geladen, ungültige Waffen-Prio 12 → 400, 3 Waffen mit 7/leer/10; Inline-JS + Setup-Skript `node --check`/Validierung OK.
- **Sicherungen:** `Backups/THE-FALLEN_2026-12-19_interactions_index.html`, `Backups/worker_2026-12-19_interactions.js` (Stand vor diesen Änderungen).

### 2026-12-19 – Anmeldung auf der Comp-Nachricht (Dropdown), Rollen per Reaktion, Gast-Sichtbarkeit

- **Anmeldung + ZvZ-Planung verschmolzen:** Die Comp-Nachricht bekommt ein Discord-Select-Menü (`tf_signup`: Rollen/Waffen-Optionen aus der Event-Comp + „Abmelden“) und zeigt `📝 Discord-Anmeldungen (N): Name (Waffe)`. Neuer Endpoint `POST /discord/interactions` mit Ed25519-Signaturprüfung (`DISCORD_PUBLIC_KEY`, PING + Message-Component); Auswahl wird ephemer bestätigt, in `rb:dsignup:<scope>` gespeichert, erhöht beim ersten Eintrag je Event `signupCount` in der Prio-Liste und erscheint als Spieler (`discord: true`, `Discord`-Badge) im Roster (`/roster`), inkl. `discordSignups[]`. `compPayload`/`upsertCompMessage` speichern Basis-Content + `compmap:<msgId>` + Dropdown-Optionen (`rb:dsignupopts`, `rb:compcontent`) und hängen Anmeldeliste + Dropdown bei jedem Update erneut an; Seite sendet `signupOptions` in `POST /comp`.
- **Rollen per Reaktion:** Neue Route `GET/POST /roles` (Mod-Key, KV `rb:roleroles:v1`): `sync`, `enable`, `disable`; findet Kanal `🎭・rollen` und Nachricht mit `Setup-Marke: rollen`, liest Reaktionen ⚔️🛡️❤️🔮🧩, vergibt ⚔️・DPS / 🛡️・Tank / ❤️・Heal / 🔮・Support / 🧩・Fill **nur** an Mitglieder mit Rekrut, Gefallener (alt Veteran) oder Gildenleitung; entfernt nur per Reaktion vergebene Rollen (`granted`). Cron ruft `roleReactionCron` nur bei aktivem Auto (2-Minuten-Throttle, sonst 0 Discord-Aufrufe). Admin-Panel „Rollen per Reaktion“ auf `#admin-prio` (Status, Rollen, Freigabe-Rollen, „Jetzt abgleichen“, „Auto an/aus“); dort zeigt der Anmelde-Block jetzt den Hinweis auf die Comp-Nachricht statt der alten Reaktions-Runde.
- **Prio-Seite:** Anmelde-Block auf Comp-Dropdown umgestellt, alte Runden-Historie bleibt lesbar; Top-Leiste nur noch „Aktualisieren“ (alte `sync`/`newRound`-Endpunkte bleiben kompatibel).
- **Version:** `app-version` + `version.json` = `2026-12-19-4`, Worker-Version `2026-12-19-4`.
- **Doku:** Prio-Anmeldung neu geschrieben (Merge, Dropdown, Rollen, Gäste, Einrichtung Developer Portal/`DISCORD_PUBLIC_KEY`, Kosten); Moderator-Roster ergänzt (Abschnitt, Routen, Bindings).
- **Tests:** `node --check` Inline-JS + Worker OK; Ed25519-Interaktionstest (PING, ungültige Signatur 401, `/comp` mit Select-Menü, Auswahl → KV/Prio-Zähler/Nachrichten-PATCH, Ändern ohne Doppelzähler, Abmelden, erneutes Anmelden); Rollen-Test (5 Rollen + 3 Freigabe-Rollen, Rekrut bekommt DPS, Gast nicht, Gildenleitung Support, Reaktion weg entfernt nur selbst vergebene, manuell vergebene bleibt, disable, `/roles` GET); Discord-Setup-Validierung OK.
- **Sicherungen:** `Backups/THE-FALLEN_2026-12-19_interactions_index.html`, `Backups/worker_2026-12-19_interactions.js`.

### 2026-12-19 – Roster-Brain 2.0: manuelle Zuteilung (Website + Discord), neues Design, Albion-Icons

- **Manuelle Zuteilung (persistent, Event-weit):**
  - Website: neue Leiste **📌 Manuell** im Comp-Panel (Spieler + Slot wählen → **Zuordnen**, **Bank**, **Auto**, **Aus Discord übernehmen**, **Alle lösen**), Regel-Chips mit ×; Drag & Drop, Klick auf freie Slots und Slot-× erzeugen jetzt persistente Regeln statt nur lokaler Änderungen; lila `📌 manuell`-Markierung, Zähler in der Statistik; Regeln bleiben nach Build/Reload/auf anderen Geräten erhalten.
  - Worker: neue Route `GET/POST /manual` (Mod-Key, KV `rb:manual:v1:<scope>`, 30 Tage): `save` (validiert/dedupliziert), `clear`, `syncDiscord`; `/roster` liefert `manual[]`; Cron/Seite unverändert — kein Polling, Discord-Abruf nur bei `syncDiscord`.
  - Discord: neuer Kanal **`📝・zuordnung`** (Discord-Setup-Config, angepinnte Hilfe) mit Befehlen `Name = Waffe`, `Name = Waffe (2)`, `Name = Bank`, `Name = Auto`; `syncDiscord` liest nur neue Nachrichten (Merker `discordLastId`), ignoriert Bots/`//`, meldet übernommene Befehle und Fehler; Kanal wird über `zuordnung`/`zuteilung`/`assignment` im Namen oder `DISCORD_ASSIGN_CHANNEL_ID` gefunden.
  - Finale AlbionZvZ-Zuteilung: `finalCompText` legt manuelle Regeln über die finale Aufteilung (Spieler aus finalen Slots entfernen, manuell zuordnen bzw. Bank); `syncOneFinal` nimmt die manuellen Regeln in die Signatur auf; `save/clear/syncDiscord` schreiben die finale Nachricht sofort neu; `POST /comp` bleibt bei aktiver finaler Zuteilung gesperrt (Seite meldet „Final aktiv – manuelle Änderung übernimmt der Worker direkt“).
- **Roster-Brain 2.0 (Optik):** Party-Köpfe mit Fortschrittsbalken, Slot-Karten mit Albion-Icon, Rollenfarbbalken, Hover/Drop-Zuständen und `📌 manuell`-Chip, Spielerkarten mit Avatar-Kürzel und Waffen-Icons in den Wunsch-Chips, polierte Statistik/Brain/Änderungsliste, neues Pick-Modal mit Icon und Prio-Badge, eigenes CSS-Override-Block am Ende des `<style>`-Bereichs.
- **Albion-Icons aus bestehender API:** globale `WEAPON_ICON_IDS` + `weaponIconHTML()` (render.albiononline.com, gleiche Quelle wie Meta-Vergleich/Regear-Lager; Fallback auf Kürzel bei fehlender ID oder Ladefehler) für Slots, Spielerkarten, Pick-Modal.
- **Version:** `app-version` + `version.json` = `2026-12-19-3`, Worker-Version `2026-12-19-3`.
- **Doku:** Moderator-Roster (Abschnitt „Manuelle Zuteilung“, Route, Gehirn-Regel), Code-Landkarte; Discord-Setup-Konfiguration (`📝・zuordnung` + Pin-Hilfe).
- **Tests:** `node --check` Inline-JS + Worker OK; Worker-Test mit Mocks: `/manual` Auth, `syncDiscord` (Zuordnung, Bank, `(2)`, Auto, Bot-Nachricht ignoriert, Fehler, Merker), `save` (Bereinigung), `clear`, `bad_event`; finaler Overlay-Test (Relgok aus 1H-Mace-Slot entfernt → manuell Longbow, Amayana Bank, nach `clear` wieder Final-Slot, PATCH der Nachricht); Headless-Chrome-Test: Manuell-Leiste (3 Spieler/5 Slots), 5 Slot-Karten mit 2 Fortschrittsbalken, `Nox` 📌 aus `/roster`, Icons in Slots/Karten, Zuordnen speichert per POST, 2 Regeln/2 Slots, Comp-Update, „Aus Discord übernehmen“ übernimmt Regeln + Fehleranzeige, × entfernt Regel und speichert; keine Konsolenfehler.
- **Sicherungen:** `Backups/THE-FALLEN_2026-12-19_manual_index.html`, `Backups/worker_2026-12-19_manual.js`.

### 2026-12-19 – Prio 0–10, Discord-Anmeldung per Reaktion, Roster-Gewichtung

- **Neue Admin-Seite `#admin-prio` („Prio & Anmeldung“)**, nur nach Moderatoren-Login (Sidebar-Link im Admin-Block, Live-Editor ausgenommen, `rb-wide`):
  - Spielerliste aus Gildenmitgliedern (`/guild`) + Prio-Einträgen + aktuellen Anmeldern, Suche + Sortierung (Prio/Name/Anmeldungen), Prio-Pillen, Waffen-Icons, Anmeldezahlen
  - Editor: Prio 0–10 per Schieberegler/Zahlenknöpfen/„Prio leeren“, bis zu 3 Waffen aus `WEAPON_CATS` mit Albion-Icons (`render.albiononline.com`, Fallback-Kürzel), Speichern/Zurücksetzen/Löschen; KPIs, 0–10-Verteilungsbalken
  - Anmelde-Block: aktuelle Runde, Angemeldete, Sync-Zeitpunkt, Discord-Link, Knöpfe **Reaktionen einlesen** und **Neue Anmelde-Runde**; Runden-Historie
- **Worker `/prio`** (GET/POST, Mod-Key, KV `prio:state:v1`): `save`/`remove`/`sync`/`newRound`; erkennt den Discord-Kanal mit „anmeldung“ im Namen (oder `DISCORD_SIGNUP_CHANNEL_ID`) und postet eine ✅-Anmelde-Nachricht mit Pin; liest Reaktionen (Bot gefiltert, Discord-Nick → Albion-Name über Gildenliste), aktualisiert die Nachricht; neue Runde zählt `signupCount` je Angemeldetem, markiert die alte Nachricht als abgeschlossen, Historie max. 30; kein Cron-/Auto-Sync (siehe Nachtrag „Kosten“); `/health` → `prio`; Worker-Version `2026-12-19-2`.
- **Roster-Brain (`RB`)**: lädt Prio über `GET /prio?sync=0`, `scoreWeapon` addiert `(prio − 5) × 1,8` (±9 Punkte, Wünsche bleiben stärker), Badge/Begründung/Hinweis zeigen die Prio.
- **Nachtrag (Kosten der freien Worker-Version, Version `2026-12-19-2`):** Prio läuft jetzt strikt nur bei Bedarf – `prioCron` aus `scheduled` entfernt, `GET /prio` liest ohne `sync=1` nur KV (kein Discord-Abruf), „Aktualisieren“ auf der Prio-Seite synct keine Reaktionen mehr, Reaktionen nur über „Reaktionen einlesen“/`action:"sync"` oder „Neue Anmelde-Runde“; `RB.loadPrio()` lädt höchstens einmal pro 5 Minuten. Worker-Version `2026-12-19-2`; `app-version` + `version.json` auf `2026-12-19-2`.
- **Doku:** neu [[02_Projekte/HTML-App/Dokumentation/Prio-Anmeldung|Prio-Anmeldung]]; Ergänzungen in Moderator-Roster und Code-Landkarte.
- **Tests:** Inline-JS + Worker `node --check` OK; Worker-Test mit KV/Discord-Mock (Auth, Anmeldung per Reaktion, Namensauflösung, Speichern/Validierung, Rundenabschluss/Zähler, Historie, Entfernen, Cron) OK; Headless-Chrome-Test der Admin-Seite (Rendern, Auswahl, Prio 10, dritte Waffe + Deaktivierung, Speichern, Sync, neue Runde, Suche, keine Konsolenfehler) OK.
- **Sicherungen:** `Backups/THE-FALLEN_2026-12-19_prio_index.html`, `Backups/worker_2026-12-19_prio.js`.

### 2026-12-17 – Fix: Menschen wurden fälschlich als KI eingestuft (Guard-Mismatch + Fehlalarm-Heuristiken)

- **Ursache gefunden:** Die live deployte Website lief noch auf Version `2026-12-16-2` (Client sendet Guard **v1**), der live deployte Worker verlangte aber bereits Guard **v2**. Dadurch lehnte der Worker **jeden menschlichen Lauf** mit `guard_version` ab – die Meldung „Lauf nicht als menschlich eingestuft (guard_version)“ erschien auch bei normalen Spielern. Zusätzlich blieben `guardSession`-Flags innerhalb einer geöffneten Modal-Sitzung über mehrere Runs erhalten (einmaliger Fehlalarm sperrte alle weiteren menschlichen Versuche).
- **Worker:** `dgValidateGuard` akzeptiert jetzt Guard **v1 und v2** (ältere gecachte Seiten funktionieren weiter); `dgNum` behandelt `null` korrekt als „kein Wert“; Rhythmus-/Haltedauer-/Maus-Teleport-/Druck-Heuristiken aus der Server-Ablehnung entfernt (nur eindeutige Fälle: synthetische Eingaben, Session-Flags, fehlende echte Eingabe, Umgebungs-Flags, unplausible Aktivzeit). Fehlermeldung neutral: „Lauf konnte nicht gespeichert werden (…). Bitte lade die Seite neu …“ statt „als menschlich eingestuft“.
- **Client (`index.html`):**
  - `guardSession` wird jetzt bei jedem neuen Versuch zurückgesetzt (`showStart`, `showGameOver`, „Erneut prüfen“) – alte Flags sperren keine späteren menschlichen Läufe mehr.
  - `pressure===0`-Mauserkennung blockiert nicht mehr (nur noch Diagnose); `navigator`-Patches außer `webdriver` und manipulierte `Function.prototype.toString` sind nur noch weiche Merkmale; „Fenster größer als Bildschirm“-Kombination entfernt.
  - Rhythmus-/Haltedauer-/Mausbewegungs-Heuristiken aus `evaluateAI` entfernt; es bleiben: synthetische Eingaben, harte Umgebungsmerkmale (WebDriver/Headless/Automation-Marker), Honeypot/synthetischer Klick, extreme Maus-Sprünge (≥10 Sprünge >220 px und >50 % der Bewegungen), fehlende manuelle Steuerung.
  - Telemetrie v2 sendet nur noch konservative Werte (keine CV-/Hold-/Pressure-Felder), damit auch der bereits live laufende v2-Worker menschliche Läufe nicht mehr fälschlich ablehnt.
- **Version:** `app-version` auf `2026-12-17-1` erhöht → alte Seiten laden automatisch neu.
- **Tests:** `node --check` Inline-JS + Worker OK; Worker-Test: v1 und v2 werden akzeptiert, synthetische Eingaben/Session-Flags/unplausible Aktivzeit abgelehnt; Headless blockiert weiterhin.

### 2026-12-16 – KI-/Bot-Schutz Stufe 2 (Stealth-/CDP-Erkennung, Maus-/Tasten-Muster, Honeypot)

- **Version:** `app-version` auf `2026-12-16-3` erhöht (löst bei alten Seiten automatisch Reload aus).
- **Umgebung (`scanGuardEnv`, `guardIntegrityIssues`):** Breite Suche nach Automatisierungs-Markern in `window`/`document` (Playwright/Puppeteer/Selenium/WebDriver/CDP/Phantom usw.); Prüfung auf überschriebene `navigator`-Eigenschaften (eigene Properties oder nicht-native Getter für `webdriver`, `userAgent`, `languages`, `plugins`, `platform`) und manipulierte `Function.prototype.toString`; zusätzliches Soft-Merkmal „Fenster größer als Bildschirm“; Sperre bei Software-Grafik + Fenster größer als Bildschirm (z. B. Headless mit `--window-size` und gefälschter UA).
- **Pointer-Artefakte (`onDocPointerGuard`):** Jeder echte Maus-Pointer mit gedrückter Taste und `pressure === 0` wird als drucklose CDP-Eingabe gewertet und blockiert (Spec verlangt bei Hardware ohne Drucksensor 0,5; viele Automationen senden 0). Gilt seitenweit auch für Klicks auf Start/Steuerung.
- **Synthetische Klicks:** `onOverlay` lehnt nicht vertrauenswürdige Klicks (`isTrusted=false`, z. B. `element.click()` per Skript/Konsole) ab und blockiert.
- **Mausmodus (`guardPointer`, `evaluateAI`):** Zählt Pointer-Ereignisse und Sprünge > 220 px zwischen zwei Ereignissen; > 8 s Laufzeit mit < 20 Bewegungen oder ≥ 3 Sprüngen (> 20 % der Bewegungen) wird als automatisiert gewertet.
- **Tastatur (`guardTimingCv`, `guardHoldStats`):** Intervall-CV erst ab 12 Messungen (Schwelle 0,035), Haltedauer-CV ab 6 Messungen (Schwelle 0,06) – gleichmäßige Roboter-Tastendrücke werden erkannt.
- **Honeypot:** Unsichtbarer, nicht fokussierbarer Köder-Button/-Input im Modal (`#dg-trap-btn`, `#dg-trap-input`, `aria-hidden`, außerhalb des Bildschirms); Klick/Fokus/Eingabe markiert den Lauf als automatisiert.
- **Worker (`dgValidateGuard`, v2):** Guard-Telemetrie-Version 2; lehnt alte v1-Clients ab (`guard_version`), prüft zusätzlich `sessionFlags`, `pressureZero`, `intervals/cv`, `holdCv`, `mouseMode`, `pointers`, `teleports`.
- **Tests:** `node --check` aller 3 Inline-Script-Blöcke + Worker OK; Headless default blockiert („Headless-/Automatisierungs-Browser“), Headless mit gefälschter UA + `--window-size` blockiert („Fenster größer als Bildschirm, Software-Grafik“); Worker-Test: v1 abgelehnt, pressureZero/sessionFlags/robotic_holds/mouse_not_human/mouse_teleport abgelehnt, v2-Start liefert Token, gültige v2-Speicherung OK.

### 2026-12-16 – Automatischer Versionsschutz (alte Seiten/Tabs müssen neu laden)

- **Versionskennung:** `<meta name="app-version" content="2026-12-16-2">` im `<head>`; neue `Anwendung/version.json` mit derselben Version. Der GitHub-Pages-Workflow erzeugt `version.json` beim Deploy automatisch aus der Meta-Angabe (Schritt „Versionsdatei erzeugen“) – bei jeder künftigen Änderung nur die Meta-Version in `index.html` hochzählen.
- **Online-Zwang:** Head-Script prüft beim Laden, bei Fokus, bei Rückkehr in den Tab (visibilitychange) und alle 60 s `version.json?ts=…` mit `cache:'no-store'`. Weicht die Server-Version ab, wird die Seite sofort per `location.replace` mit Cache-Buster `?v=<version>` (Hash bleibt erhalten) neu geladen. SessionStorage-Merker `tf-version-try` verhindert Endlosschleifen, falls der Server kurzzeitig noch die alte Datei ausliefert.
- **Gespeicherte HTML-Kopien (file://):** Beim Öffnen von Dodge (`#dodge`, Dodge-Icon oder bereits offenes Modal) wird eine lokale gespeicherte Seite auf `https://the-fallen-zvz.github.io/ZvZ-Guides/#dodge` umgeleitet; der Rest des heruntergeladenen Guides bleibt offline lesbar. Zusätzlich prüft `openDodge()` den `file:`-Fall und stößt den Versionscheck an.
- **Bereits offene alte Tabs ohne diesen Code:** können technisch nicht von außen zum Reload gezwungen werden; ihre globale Speicherung scheitert aber am Worker-Token (`guard_token_missing` mit Hinweis „Bitte Seite neu laden …“). Sobald sie neu geladen werden, greift der Versionsschutz dauerhaft. Browser-Cache alter Seiten (GitHub Pages max-age 600 s) läuft nach spätestens 10 Minuten ab.
- **Tests:** `node --check` aller 3 Inline-Script-Blöcke OK; lokaler HTTP-Test mit abweichender `version.json`: Reload auf `/?v=2099-01-01-test` erfolgt, keine Endlosschleife (2 Seitenaufrufe).
- **Sicherung:** `Backups/The-Fallen_2026-12-16_versionsschutz-vor_index.html`, `Backups/pages_2026-12-16.yml`.

### 2026-12-16 – Dodge-Training: KI-/Bot-Schutz deutlich verschärft (Client + Worker)

- **Ziel:** Dodge-Training so weit wie technisch möglich gegen KI-/Bot-Steuerung absichern; kein automatisierter Lauf soll spielen oder in die globale Bestenliste gelangen. (Hinweis: 100 % Unmöglichkeit gibt es nicht – ein Mensch mit Fernsteuerung oder ein KI-Agent mit echten Betriebssystem-Eingaben ist nicht sicher von einem Menschen unterscheidbar. Umgesetzt ist deshalb mehrschichtiger Schutz mit klaren Grenzen.)
- **Client-Umgebungssperre (`scanGuardEnv`, `guardBlockReason`, `showBlocked`):** Das Spiel startet erst gar nicht bzw. blockiert mit „Nur für Menschen“, wenn `navigator.webdriver`, bekannte Automatisierungs-Objekte (`__playwright`, `__puppeteer…`, Selenium/CDP-Marker, `$cdc_`-Keys), Headless-/Electron-UA, fehlender Bildschirm, kein sichtbares Browserfenster (`outerWidth/outerHeight = 0`) oder drei schwache Merkmale (keine Sprachen/Plugins/Chrome-Laufzeit, Software-Grafik wie SwiftShader/Basic Render Driver) erkannt werden. Während des Runs prüft `guardTick()` alle 600 ms erneut auf harte Merkmale und beendet den Lauf sofort.
- **Eingabe-Prüfung (`guardKeyDown/Up`, `guardPointer`, `guardTelemetry`, `evaluateAI`):** Jede synthetische Eingabe (`isTrusted=false`) sperrt den Lauf (nicht mehr nur „ohne echte Eingabe“). Zusätzlich: gleichmäßige Tastenabstände (Variationskoeffizient < 0,02 ab 6 Abständen), Tastendrücke ohne natürliche Haltedauer (≥ 80 % unter 4 ms ab 5 Messungen) sowie die bisherigen Checks (>25 s ohne Eingabe, >45 s kaum Steuerung).
- **Run-Token (`requestGuardToken`):** Beim Run-Start wird per `POST /dodge {action:"start"}` ein signiertes Token geholt (HMAC-SHA-256, 30 min gültig, an IP gebunden, Einmal-Nonce). Ohne Token keine globale Speicherung; lokale Liste funktioniert weiter offline.
- **Worker (`handleDodge`):** Neue Endpunkte/Prüfungen – Token-Ausgabe (max. 60/h/IP), HMAC-Prüfung, IP-Bindung, Ablauf, Einmalverwendung (`dodge:tok:*`), Laufzeit-Plausibilität gegen Token-Start (`time <= Wandzeit + 1,5 s`), Eingabe-Plausibilität (`dgValidateGuard`: keine synthetischen Events, mindestens eine echte Eingabe bei > 4 s, keine Automatisierungs-Flags, aktive Zeit plausibel, kein Roboter-Rhythmus, keine 4-ms-Tastendrücke). Secret: `env.DODGE_SECRET`, Fallback `env.MOD_KEY`.
- **Tests:** `node --check` (Inline-JS + Worker) OK; Worker-Test mit KV-Attrappe: Token-Start 200, zu schneller Lauf 403 (`time_exceeds_token`), synthetische/roboterhafte Telemetrie abgelehnt, gültiger Lauf gespeichert, Replay 403 (`guard_token_used`), Board GET 200. Headless-Chrome: Spiel öffnet `#dodge`, Schutz blockiert mit „Nur für Menschen – Headless-/Automatisierungs-Browser“.
- **Sicherung:** `Backups/The-Fallen_2026-12-16_anti-ki-vor_index.html`, `Backups/worker_2026-12-16.js`.

### 2026-12-16 – Regear-Lager & Meta-Vergleich in die Erweiterte Ansicht verschoben

- **Sidebar (`N`):** „Meta-Vergleich“ und „Regear-Lager“ als eigene Hauptpunkte entfernt. Sichtbare Navigation: Start, ZvZ-Basics, Comps, Rollen, Waffen & BMs, Erklärvideos, Erweiterte Ansicht.
- **Erweiterte Ansicht (`P.erweitert`):** zwei neue Kacheln – „Regear-Lager“ (nach „Lootsplit & Regear“) und „Meta-Vergleich“ (vor „VODs“).
- **Subpages:** `vergleich` und `regear` in beide `subPages`-Listen (`renderSidebar`, `go()`) aufgenommen, damit die Sidebar „Erweiterte Ansicht“ markiert bleibt und die Seiten weiter direkt per `#vergleich` / `#regear` erreichbar sind. `rb-wide` für beide Seiten unverändert. Suchindex `N_ALL`/`X` unverändert, beide Seiten bleiben über die Suche auffindbar.
- **Live-Editor:** Seitenauswahl nutzt jetzt `N.find(...) || N_ALL.find(...)`, damit die Labels der verschobenen Seiten erhalten bleiben.
- **Tests:** Syntaxprüfung beider Script-Blöcke per Node OK.
- **Sicherung:** `Backups/The-Fallen_2026-12-16_nav-vor-erweitert_index.html`.

### 2026-12-16 – Meta-Vergleich 2.0: interaktives Dashboard (Top-Gilden, 7 Tage, alle Archetypen)

- **Umbau der Seite `#vergleich`** zum interaktiven Dashboard; ersetzt die statische 84s-Gegenüberstellung. Breite Ansicht: `rb-wide` in `go()` gilt jetzt auch für `vergleich`.
- **Daten:** öffentliche zvzmeta-API (Europa): `/api/v1/europe/party-comps` (7/14/28 Tage × Stichproben `all`/`elite`, 12 Archetypen mit n_parties, share_pct, zerg_win_pct, win_delta_pts, rising_pts, avg_players, team_hit_pct, Kernwaffen, Top-8-Gilden) und `/api/v1/europe/party-comps/<ARCHETYP>` (14 Tage: typische 20-Spieler-Party, Top-Gilden mit Parties/Win-Rate, gewonnene Gilden-Comps, Kampflängen, Wochentrend, DPS-Picks). Kompakt als `MV_DATA` eingebettet (≈ 63 KB), Stand 16.12.2026 01:33 UTC; 51 Waffen-IDs mit Namen.
- **Interaktiv:** Filter Zeitraum (7/14/28), Stichprobe (Alle Parties / Proven Guilds), Stil (Clap / Brawl / Kite · FTB), Reichweite (Melee / Ranged), Sortierung (Meistgespielt / Zerg-Siege / Trend); Gilden-Suche und Gilden-Klick als Filter; Highlight-Karten (Meistgespielt, Höchste Zerg-Siege, Stärkster Trend); Detail-Modal je Archetyp (KPI, typische 20er-Party mit Icons, Top-Gilden mit Link auf die zvzmeta-Gilden-Comps, Fight-Report-Links, Kampflängen, Waffen-Picks, Trend); Größenvergleich 10–60 Spieler mit Rollenmix, „The Fallen“-Referenz und „41 gegen 40“; ESC und Klick auf den Hintergrund schließen das Modal.
- **Icons:** weiter Albion-Item-Render (`render.albiononline.com`, wie Regear-Lager); `MV.icon()` mit `?`-Fallback; alle 51 verwendeten IDs mit HTTP 200 geprüft, im Test 60/60 Icons geladen.
- **Code:** `MV_DATA` + IIFE `MV` (`shell`, `mount`, `update`, `openModal`, `closeModal`, `searchText`, `state`) ersetzen `MV_ICONS`, `mvIcon` und den alten `P.vergleich`; `P.vergleich:()=>MV.shell()`, `I.vergleich(){ MV.mount(); }`; `getText` um `MV.searchText()` ergänzt; CSS `.mv-*` neu geschrieben.
- **Tests:** `node --check` beider Script-Blöcke OK; Headless-Chrome: 12 Karten, 57 Gilden (7 Tage), Clap-Filter → 4 Clap-Archetypen (inkl. Bomb Squad), Gildenfilter Squirtle Squad → 5 Archetypen, 14-Tage-Wechsel → 10.130 Parties / 47 Gilden, Größenwechsel 60, Gilden-Suche „Woof“ → 1 Treffer, Modal mit 6 Abschnitten, ESC/Backdrop schließen, mobil 390 px ohne Overflow, keine Konsolenfehler; Sichtprüfung 1400 px und Mobil-Modal.
- **Sicherung:** `Backups/The-Fallen_2026-12-16_meta-v1_index.html` (Stand der 1.0-Seite).

### 2026-12-16 – Meta-Vergleich auf der Website (#vergleich)

- **Neue Seite „Meta-Vergleich“ (`#vergleich`):** in `N` und `N_ALL` aufgenommen (Sidebar-Punkt zwischen „Comps“ und „Rollen“), Renderer `P.vergleich` zwischen `comps` und `buffs`, CSS `.mv-*` vor `</style>`.
- **Inhalt:** Rollenverteilung als Karten mit Balken für The Fallen (41 Slots, 14.11.2026), 84s (54, 05.11.2026), zvzmeta EU 40 (Stand 16.12.2026) und zvzmeta EU 20; Waffenspiegel The Fallen ↔ 84s (32 Waffen mit Icon, Anzahl, Δ); Clap-Metas des AlbionZVZ-Comp-Meta-Boards (alle Server, 14 Tage, Abruf 16.12.2026); Abschnitt „Was auffällt“; Quellen/Stand als `<details>`.
- **Rollen-Normalisierung:** sechs Körbe (Caller, Tank, Support, DPS, Healer, Battlemount) – bei The Fallen zählt der 1H Mace als Caller, Support DPS als DPS; 84s-Rollen wörtlich vom Board, mit ⚠️ als eigene Zuordnung gekennzeichnet.
- **Icons:** Albion-Item-Icons über `render.albiononline.com` wie im Regear-Lager; eigener Helfer `MV_ICONS` / `mvIcon()` mit `?`-Fallback.
- **Tests:** `node --check` beider Script-Blöcke OK; Headless-Chrome auf `#vergleich`: Titel da, 4 Rollenkarten, 37/37 Icons geladen (0 defekt), keine Konsolenfehler; Sichtprüfung 1280 px.
- **Sicherung:** `Backups/The-Fallen_2026-12-16_index.html` (Stand vor der Änderung, aus Git `0df19c6`).

### 2026-12-14 – Dodge-Training: Direktlink für Discord & Link-Vorschau

- **Direktlink:** `https://the-fallen-zvz.github.io/ZvZ-Guides/#dodge` öffnet die Seite und automatisch das Dodge-Modal. `go()` erkennt `#dodge` (Startseite dahinter), der Hash bleibt beim Öffnen über das Icon als `#dodge` in der Adresszeile stehen, damit man die URL direkt kopieren kann. Schließen setzt den Hash auf die vorherige Seite zurück (`dodgeReturnHash`); Hash-Wechsel auf `#dodge` öffnet das Spiel, Wechsel auf eine andere Seite schließt es.
- **Link-Button im Modal:** „🔗 Link kopieren“ im Modal-Kopf kopiert den Direktlink in die Zwischenablage (`copyDodgeLink`, Fallback per `prompt`).
- **Discord-Vorschau (Open Graph):** `og:title`, `og:description`, `og:image` (1200×630), `og:url`, `description`, `theme-color`, `twitter:card` im `<head>`. Vorschaubild `Anwendung/assets/dodge-preview.png` per Headless-Chrome vom echten Spielbildschirm erzeugt.
- **Tests:** Headless-Chrome: Laden mit `#dodge` öffnet nach Splash das Modal; X schließt und setzt `#start`; Icon öffnet wieder mit `#dodge`; Hash-Wechsel `#buffs` schließt, `#dodge` öffnet; Link-Button liefert URL; keine Konsolenfehler; `node --check` OK.

### 2026-12-14 – Dodge-Training: Steuerungsauswahl (Maus/Tastatur), präzise Maussteuerung

- **Einmalige Abfrage:** Beim ersten Öffnen fragt der Startbildschirm „Womit möchtest du spielen?“ mit zwei Buttons (⌨️ Tastatur – WASD/Pfeiltasten | 🖱️ Maus – Spieler folgt dem Cursor). Die Wahl wird in `localStorage` (`tf-dodge-control`) gespeichert und startet direkt den Run. Danach erscheint der normale Startknopf plus Link „Steuerung wechseln (…)“, der die Abfrage erneut öffnet.
- **Maussteuerung 1:1 ohne Verzögerung:** Der Spieler springt direkt auf die Cursorposition (auf die Arena geklemmt) statt mit 270 px/s hinterherzulaufen – keine Beschleunigung, kein Lag. Cursor über der Arena ausgeblendet (`cursor:none`), damit der Spieler genau unter dem Zeiger liegt; Touch/Pen funktioniert über Pointerdown/Move ebenfalls.
- **Modi getrennt:** Im Mausmodus werden Tasten für die Bewegung ignoriert, im Tastenmodus bewegt die Maus nicht (Esc/Pause gilt immer). Hinweiszeile unter der Arena und Startscreen zeigen den aktiven Modus.
- **KI-Erkennung angepasst:** Im Mausmodus zählen echte Pointer-Events (move/down) als manuelle Eingaben, im Tastaturmodus echte Tastendrücke; synthetische Events werden weiterhin erkannt.
- **Tests:** Headless-Chrome: Erststart zeigt Abfrage ohne Startknopf, Maus-Auswahl speichert + startet; Pointer-Ziel (0,30/0,80) → Spieler exakt dort (0,30/0,799); Tasten bewegen im Tastenmodus, werden im Mausmodus ignoriert; Wiederöffnen zeigt „Run starten“ + „Steuerung wechseln (Maus)“, Wechsel funktioniert; keine Konsolenfehler; `node --check` OK.

### 2026-12-14 – Dodge-Training: Nur noch Tastatur (WASD/Pfeiltasten), robuste Steuerung, KI-Erkennung überarbeitet

- **Maus-/Finger-Steuerung entfernt:** Das Spiel reagiert nur noch auf **WASD und Pfeiltasten**. Der Cursor über der Arena zieht den Spieler nicht mehr hinter sich her (das war die Ursache für „geht nur nach oben“). Pointer-Listener, `pointer`-Status und Cursor-Crosshair sind raus; Hinweistexte und Startscreen angepasst.
- **Robuste Tastenverarbeitung:** Tasten werden über `e.code` (KeyW/A/S/D, Arrow*) und `e.key` erkannt (layoutsicher, Groß-/Kleinschreibung egal). Bei Fensterfokus-Verlust (`blur`) oder Tab-Wechsel werden gedrückte Tasten gelöscht und das Spiel pausiert – keine hängenden Tasten mehr.
- **KI-Erkennung überarbeitet:** Einfach und nachvollziehbar: (1) nur synthetische Eingaben ohne echte Eingaben, (2) WebDriver, (3) >25 s ohne jede echte Tastatureingabe und fast ohne Bewegung, (4) >45 s mit <2 % aktiver Steuerzeit. Die Rhythmus-/Intervall-Heuristik (konnte normale Spieler treffen) ist entfernt; echte Tastendrücke werden pro Lauf gezählt und erkennen manuelle Läufe zuverlässig.
- **Tests:** Headless-Chrome mit echten CDP-Tastendrücken: S bewegt nach unten, W nach oben, Pfeil runter nach unten; Maus über der Arena bewegt den Spieler nicht mehr; normaler Lauf mit Tasteneingaben wird gespeichert (kein KI-Hinweis); keine Konsolenfehler; `node --check` OK.

### 2026-12-14 – Dodge-Training: KI-/Bot-Erkennung, 500-Punkte-Meilensteine, Hintergrundkreis entfernt

- **KI-/Bot-Erkennung:** Lauf wird beim Game Over als automatisiert eingestuft (`evaluateAI`) bei: nur synthetischen Eingaben (`isTrusted=false`), erkanntem WebDriver (`navigator.webdriver`), fehlender manueller Steuerung (>25 s überlebt mit <3 % aktiver Eingabezeit) oder maschinellem Tastaturrhythmus (≥40 Tastendrücke, Variationskoeffizient <0,05 ohne Mausbewegung). Solche Läufe werden **weder lokal noch global gespeichert**; das Game Over zeigt „🤖 Automatisierter Lauf erkannt“ mit Grund statt der Speichern-Zeile. Hinweis auf dem Startbildschirm ergänzt. (Reine Client-Erkennung – ein manipulierter Client kann sie umgehen; Worker-Prüfungen auf Plausibilität und Rate-Limit bleiben.)
- **Hintergrund:** Die wiederkehrenden expandierenden Tiefenringe wurden entfernt (waren irreführend).
- **500-Punkte-Meilensteine:** Alle 500 Punkte (`milestoneFx`): aufsteigender Punktestand-Text am Spieler (Canvas), goldener Ring, Partikel-Burst (Gold/Cyan), kurzer HUD-Pop der Punkteanzeige (`dg-score-pop`), dezenter Impuls – ohne das Gameplay zu beeinflussen.
- **Tests:** Headless-Chrome: Modal/Liste/Start/Game Over ohne Konsolenfehler, normale Läufe bleiben speicherbar; `node --check` OK.

### 2026-12-14 – Dodge-Training: Game-Over- und Start-Animationen, aufgewerteter Hintergrund

- **Game-Over-Animation:** Titel „Game Over“ stempelt sich mit Blur/Scale/Rotation ein (CSS `dgStamp`), Punkte zählen per rAF von 0 hoch (`animateNumber`), Panel zoomt weich auf; im Canvas Schockwellen-Ringe (`goRings`) + größerer Partikel-Burst am Todesort und kurzer Screen-Shake. Kurze Effekt-Schleife `startGoFx()` (max. ~1,7 s, danach steht das Bild) – kein Dauer-Loop.
- **Start-/Overlay-Animation:** Gestaffeltes Einschweben aller Overlay-Elemente (`dgRise`, Delays je Kind), sanftes Titel-Glühen, schwebende Spell-Chips, pulsierender Glow am Start-/Nochmal-Button. Solange der Startbildschirm offen ist, läuft ein leichter Attract-Modus (`startAmbient`) für den Hintergrund (max. 30 % Tempo), der beim Run-Start/Close gestoppt wird.
- **Hintergrund aufgewertet:** Drei wandernde Nebelwolken, expandierende Tiefenringe, aufsteigende Glut-Partikel, gelegentliche Sternschnuppen, zusätzliches feines Gegenraster – alles stateless aus der Spielzeit berechnet.
- **Performance:** Verlauf + Nebel + Horizont + Level-Blitz werden in ein 1/5-großes Offscreen-Canvas gemalt (`paintBgLayer`), nur ca. 15×/s neu berechnet und dann hochskaliert; pro Frame bleiben nur 1 `drawImage`, einfache Linien/Kreise und wenige kleine Partikel. Reduzierte Bewegung bremst alles bzw. deaktiviert Effekte.
- **Nebenfix:** `fmtDate()` nutzte ein ungültiges `month:'2-digit.'` (Wochendatum fehlte in der Hinweiszeile) – jetzt `Intl.formatToParts` → „14.12. – 21.12.“.
- **Tests:** Headless-Chrome-Durchlauf: Modal öffnet, globale Liste lädt (Live-Daten), Canvas animiert, Start→Game Over mit `dgStamp` und Zähler, Neustart klappt, keine Konsolenfehler; `node --check` OK.

### 2026-12-14 – Dodge-Training: Animierter Parallax-Hintergrund, Worker-Speicherfehler behoben

- **Wochenliste repariert:** `POST /dodge` scheiterte mit 500 (`Value out of range`), weil die KV-Lebensdauer `DG_KEY_MS` versehentlich in Millisekunden (5.184.000.000 s) statt Sekunden übergeben wurde. Neuer Wert `DG_KEY_TTL = 60*60*24*60` Sekunden (60 Tage). Lokal per Node mit Mock-KV getestet (GET/POST, Bestwert-Logik, Plausibilitätsprüfung).
- **Hintergrund während des Runs:** Farbverlauf dreht sich langsam mit der Spielzeit durch den Farbkreis, wanderndes pulsierendes Horizont-Glühen, nach vorn scrollendes Raster, Parallax-Sternenfeld in drei Ebenen, ab Level 2 dehnende Lichtstreifen und ein kurzer Farbimpuls beim Level-Up. Alles wird vor Hazards/Spieler gezeichnet, bleibt dunkel und kontrastarm (Alphas 0,03–0,32), damit Markierungen lesbar bleiben.
- **Bewegung skaliert mit dem Level** (Geschwindigkeit bis ca. 3,4×), bei „Bewegung reduzieren“ stark gebremst (25 %, keine Streifen).
- **Technik:** `initBg()`, Zustände `bgT/bgFlash/bgLevel/bgGrid`; Neuaufbau bei Resize und Reset. `node --check` OK.

### 2026-12-14 – Dodge-Training: Globale Wochen-Bestenliste mit 5 Mio. Silver für Platz 1

- **Globale Bestenliste:** Neue Sektion „Globale Bestenliste“ im Dodge-Modal (Top 20 sichtbar, Worker speichert Top 50). Pro Spielername und Woche zählt der beste Lauf; Einträge liegen im KV `FEEDBACK_TF` unter `dodge:w:<Wochen-ID>:<Name-Hash>`.
- **Wochenfenster & Countdown:** Woche läuft Montag 00:00 bis Montag 00:00 (Europe/Berlin, DST-sicher im Worker berechnet). Start heute: Mo 14.12.2026 00:00, Ende Mo 21.12.2026 00:00. Der Countdown aktualisiert sich sekündlich und läuft bis „0 Tage 00:00:00“ herunter; danach lädt die Liste automatisch die neue Woche.
- **Preis:** Platz 1 erhält wöchentlich **5.000.000 Silver** (Anzeige im Kopf und in den Hinweisen; Konstante `DG_PRIZE` im Worker). Auszahlung erfolgt durch die Gildenleitung; die Vorwoche wird mit dem Sieger angezeigt.
- **Worker-Route `/dodge`:** `GET` aktuelle Woche (Top 50, Vorwoche, Serverzeit, Start/Ende), `GET ?week=YYYY-MM-DD` Archiv, `POST {name, score, time}` Wochenbestwert. Prüfungen: Name bereinigt/16 Zeichen, Score plausibel zur Spielzeit (`dgMaxScore`), maximal 30 Einsendungen je IP und Stunde.
- **Client:** `DODGE_ENDPOINT`; Laden per `fetch` beim Öffnen, Speichern im Game-Over (lokal + global, Fehler mit „Nochmal versuchen“), lokale Bestenliste bleibt als aufklappbare Zweitliste und Offline-Fallback erhalten.
- **Dokumentation:** Worker-Kopfkommentar, Code-Landkarte, Funktionen, CHANGELOG; Sicherungen `Backups/The-Fallen_2026-12-14_index.html` und `Backups/worker_2026-12-14.js`.
- **Tests:** `node --check` für Index-Script und Worker; Wochenberechnung (14.12.2026 → 21.12.2026, Sommerzeit, Wochenwechsel Sonntag/Montag) und Score-Obergrenze per Node geprüft.

### 2026-12-12 – Dodge-Training: Icon-Modal, faire Frostnova und Powerups

- **Kein eigener Tab mehr:** Der `dodge`-Eintrag ist aus `N`/`N_ALL` und den Routen entfernt. Stattdessen ein festes Rundicon **rechts unter dem Einstellungen-Zahnrad**, aber außerhalb des Headers im Hauptbereich (`#dodge-fab`, `top:82px/right:18px`). Es öffnet das Spiel als Modal (`#dodge-modal`), schließt per X, Klick auf den Hintergrund oder Hash-Wechsel; Body-Scroll wird gesperrt.
- **Frostnova entschärft:** Statt bis zum Bildschirmrand expandiert der Ring nur noch bis `maxR` 100–170 px. Während der Vorwarnung wird der komplette Gefahrenradius gestrichelt angezeigt; wer außerhalb steht, ist sicher. Das Zentrum wird gezielt 40–112 px vom Spieler gesetzt, Warndauer 0,8 s, Ringtempo 120–240 px/s – man muss aus dem Kreis laufen, kann ihn aber schaffen.
- **Mehr Druck:** Meteore zielen zu 55 % in die Nähe des Spielers, Feuerwände zu 55 % auf seine Achse, Giftpools zu 50 % in seinen Umkreis. Ein stillstehender Spieler ist damit nach wenigen Sekunden in Gefahr, Bewegung lohnt sich.
- **Powerups:** Heal (+1 Leben bzw. 40 Punkte), Schild (fängt einen Treffer ab, 7 s), Zeitlupe (Spells 4 s auf 45 %), Punkte (+90) und Tempo (4,5 s schneller). Spawn nach 5 s, danach alle 9–14 s, maximal zwei gleichzeitig, 9 s Lebensdauer; aktive Effekte als Chips über der Arena.
- **Optik:** Powerup-Symbole (Kreuz, Schild, Uhr, Stern, Chevrons) mit farbigem Glow; Frostnova zeigt den Maximalradius als Warnkreis.
- **Tests:** Icon sichtbar/nicht im Header, Modal öffnen/starten/schließen, Deko kehrt zurück, Powerup sichtbar, Frostnova-Ring klein und außerhalb sicher; `node --check`; Deploy über GitHub Pages.

### 2026-12-12 – Dodge-Training: Albion-Spells ausweichen

- **Neuer Tab `#dodge`:** „Dodge-Training“ in Sidebar und Startseiten-Grid, erreichbar auch direkt über den Hash.
- **Gameplay:** Canvas-Arena im Albion-Look, Steuerung per WASD/Pfeiltasten oder Maus/Finger, 3 Treffer, Pause per Button/Escape. Punkte pro überlebter Sekunde; alle 15 s ein Level.
- **Spells:** Meteor (telegraphed Kreis + Einschlag), Frostnova (expandierender Ring), Feuerwand (Barriere mit sicherer Lücke) und Giftpool (bleibende Fläche). Spawn-Intervall sinkt von 1,05 s auf 0,32 s, Vorwarnzeiten und Ringgeschwindigkeit skalieren mit; ab Level 4 gelegentlich Doppel-Spawns.
- **Optik:** dunkle Raster-Arena mit Gold/Violett, Spieler als Gilden-Schild, Partikel, Screen Shake, Spell-Labels; während des Spiels werden Schnee, Baum, Geschenke und Schneeboden ausgeblendet, der Header bleibt.
- **Bestenliste:** lokal in `tf-dodge-scores` (Top 8 sichtbar, 20 gespeichert), Name in `tf-dodge-name`; Speichern auf dem Game-Over-Screen, „Liste zurücksetzen“. Eine globale Bestenliste ist noch nicht eingebaut (Worker/KV als nächster Schritt).
- **Technik:** `DodgeGame`-IIFE mit rAF, ResizeObserver, MutationObserver/hashchange-Cleanup, `body.dodge-active`; Canvas 16:10, mobil 1:1.
- **Tests:** Start/Fortschritt/Pause/Resume, Game Over + Speichern + Leaderboard, Navigation weg/zurück (Deko wird korrekt ein-/ausgeblendet), Mobil 390×844 ohne Overflow; Deploy über GitHub Pages.

### 2026-12-12 – Klassischer Stern und Wappen auf den Geschenken

- **Stern:** Die achtzackige Albion-Spitze mit Medaillon, Runenring und Edelstein ist wieder entfernt; der Baum trägt wieder den klassischen fünfzackigen Goldstern mit Glow.
- **Geschenke:** Das Gildenwappen sitzt jetzt als kleines Silber-Schild auf der roten und der petrolfarbenen Geschenkbox (Inline-`<image>` auf `assets/the-fallen-banner.svg`), jeweils passend neben den Schleifen.
- **Unverändert:** Gildenwappen in Header, Splash, Winterfest-Banner und Favicon; Baum-Funkeln; Schnee-Standard „Leise“.
- **Tests:** `node --check`; Sichtprüfung 1728×1152; beide Geschenk-SVGs laden das Wappen (zwei `<image>`-Elemente), Stern wieder fünfzackig; Deploy über GitHub Pages.

### 2026-12-12 – Schnee standardmäßig „Leise“

- **Standard:** `DEFAULT_SETTINGS.snowIntensity` steht jetzt auf `light`; neue Besucher sehen die Lichterkette-Schneemenge „Leise“.
- **Migration:** Einmalig über `tf-snow-default-v2` in `localStorage`: gespeicherte `normal`- oder fehlende Werte werden auf `light` gesetzt. Wer bewusst `heavy` gewählt hat, behält „Stark“.
- **Tests:** `node --check`; Einstellungsseite zeigt „Leise“ aktiv; Migration mit gespeichertem `normal` und `heavy` simuliert.

### 2026-12-12 – Gildenwappen, Albion-Baumspitze und funkelnder Baum

- **Gildenwappen:** Das AlbionZvZ-Gildenbanner (Silber-Rahmen + `GUILDSYMBOL_012`, Quelle: `albionzvz.com/guilds/europe/p9uAFij9ReO0BhIhHlVa8g`) wurde als eigenständige SVG mit eingebetteten Bilddaten unter `Anwendung/assets/the-fallen-banner.svg` gesichert (30 KB, keine Hotlinks). Einsatz im Header (40 px, mobil 34/30 px), auf dem Splash (132/100 px), im Winterfest-Banner (54/40 px) und als Favicon.
- **Albion-Baumspitze:** Der einfache fünfzackige Stern ist durch einen achtzackigen, facettierten Gold-Kompass ersetzt: dunkles Medaillon, gestrichelter Runenring, Goldpunkte an den Hauptachsen, roter Edelstein und pulsierender Glow. Metallic-Verlauf mit Bevel-Highlight statt flacher Sternfläche.
- **Baum-Funkeln:** Die Baumlichter pulsieren kräftiger und schneller (2,6 s, Deckkraft 0,4–1,0); zusätzlich blitzen acht weiße Vierpunkt-Sterne versetzt auf der Baumfläche auf.
- **Tests:** `node --check`; Sichtprüfung 1728×1152, 1440×900 und echte 390-px-Geräteemulation; Wappen lädt (natürlich 65×96), Header 27×40 bzw. 20×30, Banner 54×80 bzw. 40×59, kein horizontaler Overflow; Deploy über GitHub Pages.

### 2026-12-12 – Santa und Eiszapfen entfernt

- **Santa-Flyover entfernt:** Das komplette Schlitten-/Rentier-SVG inklusive CSS-Keyframes, Nase und Mobile-Anpassung ist aus der Seite entfernt.
- **Eiszapfen entfernt:** Die Lichterkette zeichnet nur noch Kabel, Glühbirnen, Halos und Glanzpunkte; der Eiszapfen-Gradient und die Icicle-Schleife sind gelöscht. Die Kette ist dadurch wieder flacher (30 px statt 54 px) und hängt ~26 px unter dem Header.
- **Geblieben:** Lichterkette mit Twinkle, Weihnachtsbaum, Geschenke, Schneeboden, Schneefall, Header-Schneeflocke, Splash-Zeile und die „Frohe Festtage“-Meldung (Winterfest-Banner).
- **Tests:** `node --check`; Sichtprüfung 1728×1152 und 1440×900; keine Santa-/Icicle-Referenzen mehr im HTML; Deploy über GitHub Pages.

### 2026-12-12 – Weihnachts-Szene: Baum, Geschenke und Schneeboden

- **Schwarzer Hintergrund bleibt:** Die neue Szene liegt auf dem bisherigen schwarzen Seitenhintergrund; es gibt keine blaue Hintergrundfläche.
- **Weihnachtsbaum rechts:** Inline-SVG mit fünf gestaffelten Tannenschichten, Schneekanten und Schneehauben, goldenem Stern mit Glow, warmen Lichterketten und roten/goldenen/blauen Kugeln. Responsiv 360–440 px ab 1650 px Breite, 260 px von 1400–1649 px, darunter ausgeblendet; `z-index:-1`, klickdurchlässig.
- **Geschenke links:** Zwei SVG-Geschenke (Rot/Gold und Petrol/Weiß) mit Schleifen, die auf dem Schnee stehen. 236 px ab 1700 px, 140 px ab 1400 px, darunter ausgeblendet.
- **Schneeboden:** Fixe SVG-Schneebank über die ganze Breite (88 px, mobil 48 px) mit zwei Schichten und blauer Tiefe, hinter dem Inhalt.
- **Dichte Lichterkette:** 12–38 Glühbirnen und 12–48 weiße Eiszapfen an einer schneebedeckten Kabel-Linie; auf schmalen Displays weniger Eiszapfen.
- **Ebenen:** Baum, Geschenke und Boden sind `position:fixed` mit `z-index:-1` und `pointer-events:none`; Karten und Text liegen darüber. Bei „Weihnachtsdeko aus" und im Druck werden sie vollständig ausgeblendet.
- **Tests:** `node --check`; Headless-Chrome auf der Rollen- und Startseite bei 1728×1152 und 1440×900, Mobilansicht 390×844; Sichtbarkeit/Positionen von Baum, Geschenken und Schneebank geprüft; Deploy über GitHub Pages.

### 2026-12-11 – Weihnachtsdeko: Lichterkette, Winterfest-Banner und Gold-Akzente

- **Lichterkette im Header:** SVG-Garland entlang der Header-Unterkante mit 12–38 kräftigen Glühbirnen in Rot, Grün, Blau, Gold, Warmweiß und Eisblau sowie 12–48 weißen Eiszapfen an einer schneebedeckten Kabel-Linie. Jede Lampe pulsiert zeitlich versetzt (Deckkraft 0,5–1,0), der farbige Halo atmet (Scale 0,82–1,16) und ein kurzer weißer Glanzpunkt blitzt auf. Wird bei jeder Header-Breite neu gezeichnet (`ResizeObserver`), hängt in den Abstand unter dem Header und überdeckt keine Inhalte.
- **Santa-Flyover:** Alle ~100 Sekunden zieht eine goldene Rentier-Szene mit rotem Schlitten, Santa, Geschenkesack und rot glühender Rentiernase oben durchs Bild (Inline-SVG). Der Flug läuft auf Höhe der Header-Unterkante über dem Inhalt, klickdurchlässig und mit sanftem Auf und Ab; auf Mobilgeräten kleiner.
- **Winterfest-Banner auf der Startseite:** Dunkelgrün-goldener Verlauf mit feinem Schneeflocken-Muster und langsamem Lichtschein; links „Winterfest 2026", „Frohe Festtage, The-Fallen" und ein automatisch berechneter Countdown bis Heiligabend, rechts drei gläserne Kugeln (Burgunder, Gold, Eisblau) mit Kappen, Kordeln, Glanzpunkten und dezenten eingravierten Schneeflocken (Inline-SVG, keine Bilddateien).
- **Weitere Akzente:** goldene Schneeflocke hinter dem Header-Titel, „Winterfest"-Zeile auf dem Splash, warmer Gold-/Tannengrün-Schimmer am Seitenrand. Helles Theme hat eine eigene Creme-/Gold-Variante; auf Mobilgeräten entfällt die Kugel-Grafik, damit Text und Karten Platz haben.
- **Einstellung:** Neuer Schalter **Weihnachtsdeko** (Standard an, `xmas` in `tf-settings`), getrennt vom Schnee. „Animationen reduzieren" friert die Deko ein, blendet sie aber nicht aus; Druckansicht und `data-xmas="off"` blenden sie vollständig aus.
- **Tests:** `node --check` beider Script-Blöcke; Headless-Chrome in Dunkel, Hell, Splash, Einstellungsseite und echter 390-px-Geräteemulation; Schalter-Test (an/aus/an) über CDP inkl. Sichtbarkeit von Banner, Lichtern, Schneeflocke und Ambient; Santa-Flug per Positionsmessung (bewegt sich, 17 Glühbirnen); Lichter-Twinkle per CDP (Deckkraft 0,5–1,0, Halo-Scale und Glanzpunkte), Deploy über GitHub Pages.
- **Sicherung:** `Backups/The-Fallen_2026-12-11_index.html`.

### 2026-12-11 – Winter-Design: Schneefall auf der ganzen Seite

- **Schneefall:** Neues Vollbild-Canvas `#snowfall` (fixed, `pointer-events:none`, `z-index:40` – unter Modals, Splash und Farbwähler). Vier Tiefenebenen (fern, mittel, nah, unscharfe Bokeh-Flocken), große Flocken mit sechsarmigen Eiskristallen, sanftes Schweben und wechselnder Wind.
- **Technik:** DPR bis 2, Neuaufbau bei Resize (debounced), Pause bei verstecktem Tab, keine externen Bibliotheken. Farbe passt sich an Hell/Dunkel an; im hellen Theme ohne Bokeh, damit nichts wie Flecken wirkt.
- **Einstellungen:** Neuer Schalter **Winterschnee** (Standard an) und **Schneestärke** (Leise/Normal/Stark) unter „Darstellung". Werte liegen als `snow` und `snowIntensity` in `tf-settings`; „Zurücksetzen" aktiviert den Schnee wieder.
- **Barrierefreiheit:** Der App-Schalter „Animationen reduzieren" deaktiviert den Effekt. Die Systemeinstellung `prefers-reduced-motion` wird bewusst **nicht** ausgewertet, damit der Schnee auch auf Windows-Rechnern mit deaktivierten Animationseffekten läuft.
- **Sicherung:** `Backups/The-Fallen_2026-12-11_index.html`.
- **Tests:** `node --check` beider Script-Blöcke; Headless-Chrome-Screenshots in Dunkel, Hell und auf der Einstellungsseite; animierter Pfad mit deaktivierter Reduced-Motion-Emulation.

### 2026-12-02 – Regear-Lager wird öffentlicher Tab

- **Eigene Kategorie:** Das Regear-Lager liegt jetzt als öffentlicher Tab **`#regear`** in der Sidebar („Regear-Lager") statt im Admin-Bereich. `#admin-regear` leitet automatisch auf `#regear` um.
- **Lesen ohne Login:** `GET /regear` liefert Bestand, Soll und Historie ohne Key. Im HTML steht kein Bestand; geladen wird live aus dem KV.
- **Schreiben nur Leitung:** `POST /regear` akzeptiert `X-Lead-Name`/`X-Lead-Code`; der Mod-Key allein reicht nicht mehr, sobald `LEAD_*` gesetzt sind. `/regear/auth` prüft den persönlichen Code ohne Mod-Key. Ohne `LEAD_*` bleibt der Mod-Key der Schreibschlüssel.
- **Schreib-Buttons** sind für normale Besucher ausgeblendet; „Leitung entsperren" ist sichtbar.
- **Suchindex-Fix:** `getText` prüft, ob eine Seite registriert ist – der neue Tab wird vor der Registrierung indiziert.
- **Worker-Version `2026-12-02-9`.**
- **Tests:** Worker (GET ohne Key, POST ohne Lead 403, Auth ohne Key, POST mit Lead), Headless-Chrome (öffentlicher Tab, kein Key-Query, Schreib-Buttons versteckt, `#admin-regear`-Redirect).

### 2026-12-02 – Comp-Nachricht: Icons, volle Breite und UTF-8-Fix

- **Mojibake behoben:** Die kaputten Zeichen (`âš¡`, `Â·`, `Ã¤`) kamen nicht von Discord, sondern vom Kopieren: `Get-Content` las die UTF-8-Datei als Windows-1252, die Zwischenablage enthielt dadurch Doppel-Encoding. Der Worker-Code ist sauberes UTF-8; die Zwischenablage wird jetzt mit `ReadAllText(..., UTF8)` gefüllt.
- **Neues Layout:** Statt des zweispaltigen Code-Blocks (der in der Embed-Karte umbrach) steht **pro Slot eine Zeile**: `🛡️ Tank · **Name** · Waffe` bzw. `*frei*`. Alle Main-Parties, Alternativen und die Besetzt-Zeile sind vollständig sichtbar – auf PC und Handy.
- **Icons:** 📣 Call · 🛡️ Tank · ❤️ Heal · 🔮 Support · ⚔️ DPS · 🐻 Battlemount · 🪑 Bank · 📊 Besetzt · 🆕 Neu.
- **Gleiche Karte:** Titel `⚔️ THE-FALLEN · <Event>`, lila Accent, Footer mit Zeitstempel; Seite und Cron erzeugen dasselbe Format.
- **Worker-Version `2026-12-02-8`.**
- **Tests:** `node --check` (HTML-JS + Worker), bestehende Worker-Suite grün.

### 2026-12-02 – Mehrere Discord-Zielkanäle

- **Zusätzlicher Kanal:** Comp-, Todes- und Feedback-Meldungen gehen jetzt an `DISCORD_CHANNEL_ID` **und** an `DISCORD_EXTRA_CHANNELS` (Komma/Leerzeichen). Ohne Variable ist `1577630434454536265` als zusätzlicher Kanal gesetzt.
- **Pro Kanal eigene Nachricht:** Die Comp-Nachricht wird je Kanal gepostet und per eigener Message-ID aktualisiert (`rb:compmsg:<channel>:<scope>`). Schlägt ein Kanal fehl, laufen die anderen weiter; `/comp` meldet `partial:true` und `channels[]`.
- **Pin-Link** wird in allen Zielkanälen gepostet und angepinnt.
- **Rechte-Check** prüft alle Kanäle (`channels[]` mit `missing[]`), optional `?channel=<id>` für einen einzelnen.
- **Worker-Version `2026-12-02-7`.**
- **Tests:** Zwei Kanäle (Post + Patch je Kanal, eigene KV-Keys), Rechte-Check pro Kanal mit unterschiedlichen Overwrites.

### 2026-12-02 – Discord-Optik: Embed-Karten für Comp und Tode

- **Comp-Nachricht als Embed:** Die stündlich aktualisierte Roster-Nachricht ist jetzt eine Karte mit Titel `⚔️ THE-FALLEN · <Event>`, lila Accent-Rand, Tabelle/Alternativen als Beschreibung und Footer „The-Fallen · automatisch aktualisiert" samt Zeitstempel. Der Text bleibt die Quelle; Seite und Cron erzeugen dieselbe Karte.
- **Todesmeldung als Embed:** Pro Fight eine Karte mit Titel (Datum · Masse), verlinkt auf das Battleboard, Gegnerzeile, einem Feld pro Spieler (Tode/Kills), Footer mit Anzahl. Bis zu 10 Karten pro Nachricht.
- **Technik:** `postChannel`/`notifyMods`/`sendOnce` können Embeds; der Dedupe-Hash schließt sie ein. `upsertCompMessage` wandelt die erste fette Zeile in den Embed-Titel.
- **Kein Echtzeit-Schreiben nach AlbionZvZ:** Bench-Zuweisung im Discord bleibt außen vor (keine öffentliche Schreib-API). Die Comp wird weiterhin stündlich gespiegelt.
- **Rechte-Check:** `GET /discord/check?key=…` berechnet die effektiven Bot-Rechte im Zielkanal inklusive Kanal-Overwrites und nennt fehlende Rechte (`missing[]`).
- **Worker-Version `2026-12-02-6`.**
- **Tests:** Worker-Integration (eine Karte pro Fight, Felder mit exakten Toden, Battle-Link, keine Summe), Comp-POST erzeugt Embed mit Titel/Beschreibung/Footer.

### 2026-12-02 – Multi-Killboard und Gilden mit Allianz-Tag

- **Multi-Battle:** In der Battles-Tabelle gibt es pro Fight ein Häkchen. Zwei bis zwölf Fights auswählen → **Multi-Killboard (N)** öffnet `albionzvz.com/battles/combined?server=europe&guildId=…&guildName=The-Fallen&battleIds=…`. AlbionZvZ führt die Fights dort in einem Board zusammen.
- **Auswahl-Komfort:** „Alle wählen" nimmt die ersten 12 der aktuell gefilterten Liste, „Auswahl löschen" leert sie. Über 12 zeigt die Seite einen Hinweis, weil AlbionZvZ nur 12 Fights kombiniert. Ausgewählte Zeilen sind hinterlegt.
- **Gilden-Spalte:** Statt nur der Gegner stehen jetzt **alle beteiligten Gilden** mit **Allianz-Tag** (z. B. `The-Fallen [ROID]`, `The Last Laugh [APE]`). Unsere Gilde ist zuerst und grün hervorgehoben; ab sechs Gilden werden die restlichen als `+N` mit Tooltip zusammengefasst.
- **Detail-Abfrage:** Die Tabelle im Modal listet alle Gilden mit Spalte **Allianz**, unsere Zeile markiert als `(wir)`.
- **Worker `2026-12-02-4`:** `/battles` liefert zusätzlich `guilds[]` (alle Beteiligten, `us: true` für uns), `alliance` je Gilde und `combinedBase` für den Multi-Link.
- **Einmal-Bericht:** `GET /alerts?guild=…&report=1&force=1` postet den aktuellen Stand der letzten 3 Battles sofort im neuen Format, ohne Merker zu löschen. Der Text wird per Hash nicht doppelt gesendet.
- **Tests:** Worker-Integration (eigene Gilde zuerst, Allianz-Tags, combinedBase), Headless-Chrome (Häkchen, Zähler, Multi-URL, Modal mit `(wir)` und `[ROID]`, Filter, Zeitraum).

### 2026-12-02 – Todeszahlen 1:1, keine Doppelmeldung, Battles-Tab

- **Doppelmeldung erklärt:** Die Todeswarnung hat die Summe über die letzten 3 Battles gezeigt, nicht den Tod im jeweiligen Fight. Dadurch wurde PDragonyx um 20:01 mit 4 Toden und um 08:01 mit 6 Toden gemeldet – es war dieselbe Person, nur eine neue Summe. Zusätzlich war die Battle-Liste **12 Stunden** gecacht; ein Fight nach dem Cache-Schreiben tauchte erst 12 h später auf.
- **Meldung pro Battle:** Jede Warnung nennt jetzt Datum, Masse, Gegner und die Tode **dieses** Fights. Mehrere neue Battles stehen als getrennte Blöcke in einer Nachricht. Merker bleiben pro `battleId`+Spieler, es wird nichts doppelt gesendet.
- **Massenfilter 15–29 → 15–60:** Die Comp hat 34 Slots; ein echter Fight mit Masse 32 (03.11.) fehlte komplett in Statistik und Meldung. Jetzt zählen alle eigenen ZvZ-Fights bis 60.
- **Battle-Liste 15 Minuten gecacht** (vorher 12 h). Neue Fights erscheinen spätestens beim nächsten Cron-Lauf.
- **1:1-Prüfung:** `playerStats.deaths` muss der Anzahl der Killfeed-Einträge entsprechen. Weicht es ab, gilt der Fight als unvollständig: keine Meldung, Cache nur 10 Minuten statt 30 Tage. Endgültig gecacht wird frühestens 4 h nach `endTime`.
- **Neu: `GET /battles?guild=<id>&days=14&key=…`** liefert pro Fight Datum, eigene Masse, Kills, Tode, Ergebnis, Gegner (ohne eigene Allianz) und Battleboard-Link.
- **Statistik-Seite:** Dritter Tab **Battles** mit Gegner-Dropdown, Zeitraum (3/7/14/30/90 Tage) und Tabelle. Klick auf eine Zeile öffnet die Detail-Abfrage mit allen beteiligten Gilden und dem Knopf **Battleboard auf AlbionZvZ öffnen** (`albionzvz.com/battles/<id>`).
- **Worker-Version `2026-12-02-2`.**
- **Tests:** `node --check`, Worker-Integration (Gegner-/Allianzfilter, Sieg/Niederlage, per-Battle-Meldung, kein Duplikat, unvollständiger Killfeed wird übersprungen), Live-Abgleich mit der AlbionZvZ-API (18 Fights in 30 Tagen, Masse-32-Fight enthalten), Headless-Chrome (Tab, Zeilen, Modal-Link, Gegnerfilter, Zeitraum).

### 2026-12-01 – Regear-Lager im Moderatorenbereich

- **Neue Seite `#admin-regear`** mit zwei Tabs (ZvZ Rekruten, ZvZ Abgabe), Ist/Soll je Item, Deckungsquote, Filterchips (Alle Items, Melee Clap, Loot, Heiler, Tank, Support, DPS), Suche und „nur unter Soll".
- **Item-Katalog** `Anwendung/regear-catalog.json` aus dem offiziellen Dump (4.992 Einträge, EN/DE-Namen). Icons live über `render.albiononline.com/v1/item/<ID>@<Ench>.png`; Tier/Enchant als Badge.
- **Setup-Assistent:** Items suchen oder per ID hinzufügen, Soll, Enchant und Gruppen setzen; Melee-Clap-Vorschlag mit 29 Waffen und Sollwerten.
- **Chestlog-Import:** TSV/CSV, Mehrseiten-Paste, Datumsformate US/EU/DE, Item-Mapping über EN/DE-Namen, Vorschau mit Deltas, Dedupe über Zeilen-Hash, einmalige Baseline davor.
- **Basis-Schutz:** Zeilen vor der Basis werden standardmäßig ignoriert, weil sie im gezählten Bestand schon enthalten sind. Eine bewusste Ausnahme im Dialog (`forceBeforeBaseline`) wendet sie an, wenn die Basis falsch ist – mit Warnung vor Doppelzählung.
- **Sammel-Paste:** „Aus Zwischenablage anhängen", Mehrfachdateien, Seitenzähler (`X Seite(n)`) und „Letzter Import"-Badge. **Korrektur:** Gildeninsel- und Gildentruhen haben keinen Komplett-Export; der Log wird seitenweise kopiert (ca. 100 Zeilen) und von der Seite zusammengeführt/dedupliziert.
- **Tier-/Enchant-Auswahl:** Basisitem suchen, im Picker T4–T8 und Verzauberung 0–4 per Segment wählen, Icon/Name live; Setup-Zeilen mit Tier-/Enchant-Selects. Getestet mit dem echten Katalog (Longbow T4–T8, T5 = Expert's Longbow).
- **Sammel-Einfügung im Setup:** Liste `Name;Tier;Ench;Soll;Gruppe` mit Vorschau, Fehlerzeilen und Duplikat-Schutz; akzeptiert Basisname, vollen Namen oder ID. Damit lassen sich Screenshot-Transkriptionen in einem Rutsch übernehmen.
- **Tab wechseln:** „In den anderen Tab verschieben" bewegt Items und Bestand (z. B. versehentlich nach Rekruten eingetragen → Abgabe). Der Quell-Tab wird geleert, Ziele werden zusammengeführt, die Historie zeigt „Tab verschoben". Worker-Aktion `moveTab`.
- **Admin-Sidebar aufgeräumt:** Roster-Brain, Gilde, Nachbesprechung, Changelog, Brainstorm und Feedback liegen in der aufklappbaren Gruppe **„Weitere Admin-Seiten"**. Live-Editor, Statistik und Regear bleiben direkt sichtbar; die Gruppe öffnet sich automatisch, wenn eine ihrer Seiten aktiv ist.
- **Kachelansicht:** Umschalter **Liste / Kacheln** im Regear-Filter. Kacheln zeigen Icon, Tier-Badge, Ist/Soll, Fortschritt und die Buchen-Buttons; die Auswahl bleibt pro Gerät in `tf-rl-view` gespeichert.
- **Kategorie-Filter:** Rollenfilter (Heiler/Tank/Support/DPS) entfernt. Neu: **Waffen**, **Rüstungen**, **Capes & Food**. Die Kategorie wird aus Item-ID/Katalog bestimmt, nicht aus der Gruppe – bereits zugewiesene Items werden automatisch einsortiert. `Alle Items`, `Melee Clap` und `Loot` bleiben.
- **Historie-Suche:** Suchleiste über Spieler, Itemname, Notiz und Typ; Trefferzähler `x/y`. Chestlog-Importe speichern jetzt pro Spieler die Deltas; aufklappbar unter **„N Spieler · wer hat was"**. Der Worker behält die Spieler-Details für die letzten 50 Importe.
- **Gruppen-Dropdown im Setup:** Jede Zeile hat statt Freitext ein Dropdown mit **Keine / Loot / Melee Clap / Loot + Melee Clap**. Die Kategorien Waffen, Rüstungen und Capes & Food werden weiterhin automatisch aus dem Item erkannt.
- **Login entkoppelt:** Der Moderatoren-Login prüft jetzt `/auth` (bzw. `/health` als Fallback) statt die Feedback-Liste. Die Feedback-Liste liest nur noch die letzten 40 numerischen Einträge; vorher wurden alle KV-Keys inkl. `regear:state:v1` gelesen, was das Free-Limit von 50 Subrequests pro Aufruf sprengte und HTTP 500 lieferte. Klare Meldungen für 401, Serverfehler und Netzwerkfehler. Worker-Version `2026-12-02-1`.
- **Historie-Feed** mit Autor, Spielern, Item-Deltas und Undo als Gegenbuchung; Undo entfernt die Import-Hashes, damit derselbe Log erneut eingelesen werden kann.
- **Worker:** `GET/POST /regear`, `POST /regear/auth`; Zustand in `FEEDBACK_TF` (`regear:state:v1`), max. 200 Log-Einträge und 5.000 Hashes.
- **Leitungs-Codes:** `LEAD_RELGOK`, `LEAD_AMAYANA`, `LEAD_TAKUMOTO` als SHA-256-Hex. Ohne Secrets schreibt der Mod-Key (Übergang); sobald mindestens eines gesetzt ist, nur noch die Leitung.
- **Tests:** `node --check` (HTML-JS und Worker), Worker-Integration (Setup, Baseline, Import, Duplikat, Undo/Reimport, Auth, Loot-Gruppe), Headless-Chrome (Filter, Tabwechsel, Import-Vorschau mit 100 Zeilen, Import-POST mit 100 Zeilen/48 Item-Varianten).

### 2026-11-21 – Finale AlbionZvZ-Zuweisung überschreibt den Vorschlag im Discord

- **Neu im Worker (`Worker/worker.js`, Version `2026-11-21-1`):** Sobald auf AlbionZvZ Spieler auf Slots gesetzt sind (Relgok), wird genau diese finale Zuweisung in die eine Comp-Nachricht geschrieben – der Vorschlag der Seite wird dabei überschrieben.
- **Zwei Wege, ein Ergebnis:** (1) beim `/roster`-Abruf der Seite sofort, (2) im stündlichen Cron (`scheduled`) auch ohne offene Seite. Beide nutzen dieselbe Logik, es entsteht keine zweite Nachricht.
- **Event-Register:** Jedes über die Seite verbundene Event wird 14 Tage in KV gemerkt (`rb:event:<token>`), damit der Cron es ohne geöffnete Seite weiterpflegen kann. Geprüft werden maximal 6 Events pro Lauf; 2 Tage nach Eventstart wird nicht mehr nachgezogen.
- **Vorschlag blockiert:** `POST /comp` wird abgelehnt (Antwort `skipped:"final_active"`), solange eine finale Zuweisung aktiv ist. Die Änderungen landen trotzdem im Änderungs-Spiegel (`/changes`, dort als `aktualisiert` bzw. `Sperre` sichtbar). Wird die Zuweisung auf AlbionZvZ geleert, fällt der Merker (`rb:final:…`) weg und der Vorschlag darf wieder.
- **Neue Route** `GET /final?key=…[&event=<64-hex>][&force=1]` für einen sofortigen Abgleich; `/health` zeigt jetzt `events` und `finals` (Titel, Anzahl gesetzter Slots, Nachrichten-ID).
- **Nachricht:** Kopf `**THE-FALLEN · <Titel>**`, darunter `**Final aus AlbionZvZ** · Stand … · N angemeldet · M gesetzt`; Party 1 + 2 nebeneinander, ab Party 3 eigene Blöcke, `Offen` als Rollen-Zählung, `Bank` mit den Angemeldeten ohne Slot. Text wird bei 1950 Zeichen gekürzt.
- **Kein Edit-Spam:** Geändert wird nur, wenn sich der Fingerabdruck aus Slots, Waffen und Anmeldungen ändert. Der Zeitstempel bleibt dabei auf dem Zeitpunkt der letzten echten Änderung stehen.
- Getestet: `node --check` (ESM), Fixture-Test der Nachricht (Party 1–3, 0 gesetzt → `null`, 60 Spieler → 1.190 Zeichen), Integrationstest mit gemocktem Discord/KV (`final_active` blockt ohne Discord-Aufruf, erster `/comp` postet, zweiter editiert, `/health` und Cron laufen).

### 2026-11-16 – Comp-Nachricht zeigt jetzt die komplette Comp

- **Alle Slots** von Party 1 und Party 2 werden gelistet – belegt oder leer. Der Filter `inQuota` gilt nur noch für die Zuweisung, nicht mehr für die Nachricht.
- **Schmaler:** Rollen-Kurzformen (`Call`, `Tank`, `Heal`, `Supp`, `DPS`, `BM`), Waffen ohne Klammerzusatz (`Galatine Pair` statt `Galatine Pair (Offtimer)`), Spaltenbreiten getrennt je Partie, Namensspalte max. 14 Zeichen. Zeilenbreite jetzt ca. 60–65 Zeichen statt ~100, kein horizontales Scrollen im Code-Block.
- Leere Plätze bleiben in der Namensspalte leer (kein Platzhalter).
- Tests per Node-Simulation (0 und 3 Anmeldungen): vollständige Comp sichtbar, Ausrichtung korrekt.

### 2026-11-16 – Discord-Nachricht: Spaltenlayout, Party 1 + 2 nebeneinander

- `Ziel:`-Zeile entfernt; die Vorgabe steckt jetzt in der Anzahl der gelisteten Plätze.
- **Freie Slots ohne Namen** (kein `_offen_` mehr) – die Rollen bleiben sichtbar, die Namensspalte ist leer.
- **Party 1 und Party 2 nebeneinander** in einem Code-Block: links Rolle · Waffe, rechts Name. Spaltenbreiten werden aus den Daten berechnet (`wRole`, `wWeapon`, `wName`), Namen beginnen dadurch immer an derselben Stelle.
- Neue Sektion **Alternativen** darunter: besetzte Reserve-Slots sowie alle nicht eingeplanten Spieler mit ihrer 1. Wunschrolle (ohne Wunsch `Bank`), gleiche Spalten.
- `Besetzt:` bleibt als Ist-Stand je Rolle; `Neu:` unverändert.
- Tests per Node-Simulation (0 und 3 Anmeldungen) – Ausgabe geprüft, Seite syntaktisch OK.

### 2026-11-16 – Neue Events: Comp-Nachricht sofort, auch ohne Anmeldungen

- Beim **Verbinden eines neuen Events** wird die Comp-Nachricht jetzt sofort angelegt/aktualisiert – auch mit 0 Anmeldungen. Alle Rollen des Plans stehen dann auf `_offen_`, beim Auffüllen wandert die Nachricht mit.
- `build()` baut auch ohne Anmeldungen (Ziel + offene Slots statt leerer Ansicht); `maybeAuto` blockiert nicht mehr bei 0 Spielern.
- `slotPlan()` ausgelagert: bestimmt die aktiven Slots nach Rollen-Ziel, markiert sie am Slot (`inQuota`) und wird von Build **und** Nachricht genutzt – dadurch zeigen Anzeige und Discord dasselbe.
- `quotaFor()` kürzt nicht mehr auf die Kopfzahl: die Tabelle ist der Plan (bei 12 Angemeldeten 14 Plätze, 2 offen). Bei 0 Anmeldungen der volle 10–15er-Plan inkl. Caller-Slot.
- `notifyChanges()` erkennt die erste Anmeldung jetzt auch nach einer leeren Erstbelegung (Merker über Existenz des Token-Eintrags statt Anzahl der Spieler).
- Leere Parteien werden in der Nachricht nicht mehr als leerer Block angezeigt.
- `Stand`-Zeile in der Nachricht enthält Datum + Uhrzeit; Tests per Node-Simulation (0/3/14/20 Spieler) und Syntaxprüfung OK.

### 2026-11-16 – Eine Comp-Nachricht pro Event + Rollen-Ziele

**Discord: eine Nachricht, die aktualisiert wird**
- Neuer Endpunkt `POST /comp { key, event, eventKey, content, changes }`: postet die Comp beim ersten Aufruf und editiert danach ausschließlich dieselbe Nachricht (`PATCH /channels/{id}/messages/{msg}`). Die Nachrichten-ID liegt im KV unter `rb:compmsg:<kanal>:ev-<token>`; ist die Nachricht im Discord gelöscht (404), wird sie neu angelegt.
- Inhalt: **Party 1 + Party 2** mit Rolle · Waffe — Spieler, darunter `Ziel:` (Vorgabe) und `Besetzt:` (Ist) je Rolle sowie eine `Neu:`-Zeile für die letzten Anmeldungen. Leere Slots außerhalb des Rollen-Ziels werden ausgeblendet.
- Client: `compMessageText()` + `syncComp()` ersetzen `postNotify()`; `COMP_MIN_GAP_MS` = 20 s gegen Edit-Fluten, Entprellung über `setTimeout`. Die separate „Neue Anmeldung"-Nachricht entfällt, `handleNotify` bedient nur noch `type:'pin'`.
- Änderungen landen weiterhin im Panel **Änderungen** (`/changes`, neues Label `aktualisiert`).

**Rollen-Ziele (statt „jeder auf seine 1. Wahl")**
- `QUOTA_TABLE` + `quotaFor(n)`: 10–15 → H4/T3/S2/D4/C1 · 15–20 → H5/T4/S4/D6/C1 · 20–25 → H6/T6/S5/D7/C1 · 25–30 → H7/T7/S6/D9/C1. Bei kleineren Gruppen anteilig gekürzt, jede Rolle mindestens 1, Restplätze an DPS.
- `capSlotsByQuota()` begrenzt die Haupt-Slots je Rolle und nimmt sie reihum aus Party 1 und 2 (keine Partei saugt alles auf). Reserve-Parties bleiben unbegrenzt.
- `scoreWeapon()`: neue Stufe für die gleiche Rollen-Gruppe (DPS ↔ DPS) mit 40/30/22/16/12 Punkten, damit 2./3. Wahl tatsächlich genutzt wird (`ROLE_GROUP`).
- Brain-Panel zeigt das Ziel und wie viele Slots wegen der Vorgabe offen bleiben.
- Getestet per Node-Simulation (14/20 Spieler, 2 Parteien): Quoten summierten sich korrekt, Heiler/Support/DPS wurden voll besetzt, 2. und 3. Wahlen kamen zum Einsatz; Seite und Worker syntaktisch geprüft.

**Worker-Version:** `2026-11-16-2`

### 2026-11-16 – Doppelte Discord-Meldungen behoben, Takt auf 1x pro Stunde

**Ursache:** `notifyChanges()` hat jede Abweichung gemeldet – auch Rollenwechsel. Da der Auto-Build bei jedem Poll neu zuwies, entstand für dieselben Spieler immer wieder eine neue „Neue Anmeldung". Zusätzlich hat der Worker bei der 5-Minuten-Sperre den Text in eine Warteschlange gelegt und der Client einen Retry-Timer gestartet – beide Wege haben denselben Text noch einmal geschickt.

**Worker (`Worker/worker.js`, Version `2026-11-16-1`):**
- `sendWithCooldown()`, `queueKey()` und `flushNotifyQueue()` entfernt; `/notify` ruft direkt `sendOnce()` auf (Anspruch + 30-Minuten-Ledger gegen doppelte Texte)
- Kein Flush mehr bei `/roster`, `/notify` und `/health` – dadurch deutlich weniger KV-Listen/Reads pro Aufruf
- Testpfade entfernt: `?demo=1` bei `/alerts`, `?send=1` (Diagnose-Post) bei `/health`, `type:"flush"` und `type:"reset"` bei `/notify`, `force`-Testnachricht
- Cron: Sperre `CRON_MIN_GAP_MS` (55 Min) – der Cron arbeitet höchstens 1x pro Stunde, auch wenn der Trigger in Cloudflare noch auf 5 Minuten steht. Kein Queue-Flush, kein zusätzliches KV-Schreiben alle 5 Minuten
- `/health` listet keine Warteschlange mehr

**Anwendung (`Anwendung/index.html`):**
- `LIVE_MS` 60 s → 60 Min, `AUTO_MS` 5 Min → 60 Min (24 automatische Abfragen pro Tag)
- Neuer Knopf **Aktualisieren** für manuelle Abfragen; Tab-Wechsel fragt erst nach 10 Minuten neu ab
- `notifyChanges()` meldet nur noch neue Anmeldungen und Austritte; Rollenwechsel werden still nachgetragen
- `postNotify()` übernimmt den Stand immer – auch bei Fehler – und hat keinen Retry-Timer mehr (kein Doppelversand)
- Tode-Abfrage 15 Min → 60 Min, `/changes` 30 s → 5 Min
- Knöpfe **Discord-Test** und **Wartende senden** samt Funktionen entfernt
- `node --check` auf dem Inline-Script: OK

**Dokumentation:** `Dokumentation/Moderator-Roster.md` auf den neuen Takt, die entfernten Endpunkte und das neue Meldeverhalten angepasst.

**Cloudflare-Dashboard (manuell):** Cron-Trigger auf `0 * * * *` ändern (Triggers → Cron Triggers).

### 2026-11-15 – Spieler-Auswahl: Gilde anklicken oder extern eintippen

- **+ Spieler** öffnet jetzt einen Dialog statt des Inline-Formulars: oben Suchfeld und Gildenliste, unten Feld für Namen außerhalb der Gilde
- Gildenliste kommt über den bestehenden Endpunkt `/guild` (10 Minuten im Speicher); ein Klick auf ein Mitglied trägt es sofort ein, der Dialog bleibt für weitere Klicks offen
- Bereits eingetragene Spieler fehlen in der Liste, Duplikate werden abgelehnt; externe Namen behalten Wunschrollen (Komma, max. 6) und **tentative**
- Fehlerfälle im Dialog: kein Mod-Key, HTTP-Fehler der Gildenliste, leere Antwort
- Keine Worker-Änderung nötig – `handleGuild` liefert die Mitglieder bereits
- Getestet per Node-Simulation: Dialoginhalt, Klick auf Gildenmitglied, Duplikat, Filterung (bereits Eingetragene raus), externer Eintrag; Seite syntaktisch geprüft

### 2026-11-15 – Roster: Spieler ohne AlbionZvZ-Anmeldung eintragen

- Neuer Knopf **+ Spieler** im Panel „Angemeldet": Name, optional Wunschrollen (Komma, max. 6) und **tentative**; Enter im Namensfeld fügt direkt hinzu
- Eintrag erscheint sofort als normale Karte mit Badge `manuell`, ist ziehbar wie jede Anmeldung und wird bei aktivem Auto sofort eingeplant; `×` entfernt ihn wieder (Slot wird frei)
- `applyData()` schützt manuelle Einträge vor dem Aufräumen nach jedem Poll (`gone`-Filter), damit sie nicht nach 60 s verschwinden
- Wird der Spieler später offiziell bei AlbionZvZ angemeldet, übernimmt die Seite die offiziellen Wunschrollen und der manuelle Merker fällt weg
- `currentRoleMap()` blendet manuelle Spieler aus: keine falsche „Neue Anmeldung" im Discord und kein Eintrag im Änderungs-Spiegel
- Speicherung pro Event-Token im Browser (`tf-rb-manual`) – bewusst ohne Worker-Änderung, also ohne neuen Deploy nutzbar
- Getestet per Node-Simulation des Roster-Moduls: Hinzufügen, Poll ohne Albion-Daten, Duplikat abgelehnt, offizielle Anmeldung übernommen, Entfernen; Seite syntaktisch geprüft

### 2026-11-15 – Roster-Seite: Änderungs-Spiegel wie im Discord

- Neues Panel **Änderungen** unter der Comp (volle Breite): zeigt jede gemeldete An-/Abmeldung mit Uhrzeit, Spieler, Rolle und Status (`gesendet`, `gemerkt`, `schon gemeldet`, `Sperre`, `fehlgeschlagen`)
- Quelle: neuer Worker-Endpunkt `GET /changes?event=<token>&limit=40&key=…` – liefert die gespeicherten Meldungen (7 Tage, 40 pro Event) inklusive der Namen und Rollen
- `logNotify()` speichert jetzt die tatsächlichen Zeilen (`changes: [{name, role}]`) statt nur der Anzahl; 40 Einträge, 7 Tage TTL
- Seite holt die Liste beim Poll (max. alle 30 s), nach jeder Meldung und über den Knopf **Aktualisieren**
- Fallback: solange der Worker noch nicht neu deployt ist (kein `/changes`), zeigt das Panel die lokal gemerkten Meldungen dieses Browsers mit Hinweis
- Worker-Version `2026-11-15-2`; `node --check` (Worker) und Syntaxprüfung der Script-Blöcke (Seite) sauber

### 2026-11-15 – Discord: dieselbe Anmeldung kam trotzdem 3×

- Ursache: Die Sperre war ein **Read-then-Write** auf KV – mehrere Aufrufe (mehrere Admin-Tabs, `/roster`-Poll, Cron, „Wartende senden") lasen alle „noch nichts gesendet" und posteten danach jeder einmal. Genau das Bild im Discord: 3 identische Blöcke in derselben Minute
- Zusätzlich konnte `flushNotifyQueue` denselben Wartenden-Text parallel aus zwei Requests senden, weil der Merker erst nach dem Posten geschrieben wurde
- Neu im Worker: `sendOnce()` mit **Anspruch + Gegenlesen** (`rb:sent:<kanal>:<text-hash>`): erst Anspruch schreiben, 300 ms warten, zurücklesen – nur wer seinen eigenen Token sieht, sendet; der Merker steht 30 Min
- `sendWithCooldown` prüft den Merker **vor** Sperre und Warteschlange; ein bereits gesendeter Text wird nicht mehr eingereiht, ein nur beanspruchter bleibt in der Warteschlange (falls der andere Versand scheitert)
- `flushNotifyQueue` verwirft Wartende nur noch bei bestätigtem Versand (`state: 'sent'`), fremde Ansprüche werden abgewartet statt doppelt gesendet
- Todes-Warnungen laufen ebenfalls über `sendOnce` (Cron und manueller Aufruf können parallel laufen)
- Testnachricht (`force`) umgeht Sperre und Merker bewusst weiter
- Worker-Version `2026-11-15-1` (in `/health` sichtbar), `node --check` sauber
- Restrisiko: Cloudflare KV ist eventually consistent – bei extremem Zufall (zwei Colo-Standorte im selben Moment) bleibt ein theoretischer Doppelsender; innerhalb eines Browsers/Standorts ist der Fall damit geschlossen

### 2026-11-14 – Discord: jede Anmeldung kam doppelt

- Ursache: seit dem Umbau rief `fetchData()` den Abgleich zweimal im selben Tick auf (einmal über `build()`, einmal direkt). `postNotify()` ist asynchron und schreibt den Merker erst nach der Antwort – der zweite Aufruf sah den alten Stand und schickte denselben Text erneut
- Fix Client: `notifyPending`-Sperre – solange ein Request unterwegs ist, wird kein zweiter ausgelöst (wird im `finally` immer zurückgesetzt, auch bei fehlendem Mod-Key)
- Fix Client: im 429-Fall wird der Stand sofort übernommen, damit der nächste Poll nicht denselben Text noch einmal anfordert
- Fix Worker: `flushNotifyQueue` verwirft wartende Texte, die dem zuletzt gesendeten entsprechen (10-Minuten-Fenster) – damit kann ein gemerkter Text nicht nach dem Direktversand noch einmal rausgehen; Version `2026-11-14-2`
- Getestet: Doppelaufruf im selben Tick → genau ein Request; Baseline still, Abmeldung `—`, Wiederanmeldung mit Rolle, stilles Nachtragen der Rolle, Rollenwechsel – unverändert korrekt
- Restrisiko: zwei **verschiedene Geräte** können im selben Moment posten – Cloudflare KV ist eventually consistent, ein harter Lock ist dort nicht möglich

### 2026-11-14 – Discord: An-/Abmeldungen wurden nicht erkannt

- Ursache 1: `notifyChanges()` verglich nur die **Zuweisung** (`Name → Rolle`). Wer den Event verlässt und mit derselben Rolle wieder kommt, ergibt am Ende denselben Stand → kein Unterschied → kein Request → „Discord: nichts offen"
- Ursache 2: Der Abgleich lief nur im **Build** (`Auto`) und nur mit **gesetzten** Spielern; Bank-Spieler und reine An-/Abmeldungen ohne Build waren unsichtbar
- Ursache 3: Die Live-Abfrage lief alle 5 Minuten – Änderungen in AlbionZvZ waren entsprechend lange unsichtbar
- Jetzt: `currentRoleMap()` liest die tatsächlich gesetzten Slots (inkl. Bank, `''` = noch kein Slot) und `notifyChanges()` läuft nach **jedem** Datenabruf und nach jedem Build
- Erstbelegung pro Event-Token wird weiterhin nur gemerkt; eine später nachgetragene Rolle (`'' → Rolle`) wird **still** übernommen, damit der erste manuelle Build nicht 48 Zeilen aussendet
- Abmeldung erscheint als „hat den Slot verlassen" (Worker akzeptiert jetzt `-`, `—` und `–`; vorher wurde nur `-` erkannt, die Seite sendet `—`)
- Worker: Sperre und Doppel-Erkennung laufen über den **Event-Token** (`eventKey`) statt über den Event-Titel – zwei Events mit gleichem Namen teilen sich keine Sperre mehr; Version `2026-11-14-1`
- Live-Abfrage auf **60 s** verkürzt (`LIVE_MS`), Auto-Build bleibt bei 5 Minuten
- Hinweis: Ein Verlassen **und** Wiederkommen innerhalb eines Abfrage-Intervalls (< 60 s) ist technisch nicht sichtbar – es gibt keinen Push-Kanal, nur Polling
- „Wartende senden" meldet jetzt „Discord: nichts offen (keine gemerkte Meldung)"

### 2026-11-14 – Comp-Zählung im Roster-Prototyp: 41 Slots

- `Prototyp/Roster-Brain.html`: Comp-Kommentar auf „2 × 20 Haupt-Slots + 1 Battlemount = 41 Slots; Party 3 = Alternativen" geändert
- Template-Label `comp40`: `The-Fallen · 40 + Reserve` → `The-Fallen · 41 (40 + 1 BM)`
- Hinweistext über der Comp ergänzt: „Comp: 41 Slots (40 + 1 BM)"
- Keine Logik geändert: die Zuordnung (Haupt-Slots vor Reserve, Reserve 25 % abgewertet) bleibt identisch, Party 3 bleibt `tier:'reserve'`

### 2026-11-13 – Mobile: Menü-Button funktioniert

- Der Button **Menü** hatte keinen Klick-Handler – jetzt öffnet/schließt er die Navigation (`aria-expanded`, aktiver Zustand)
- Overlay-Navigation: feste Position unter dem Header, eigener Scrollbereich, abgedunkelter Hintergrund, Body-Scroll gesperrt
- Schließen per zweitem Klick, per Klick daneben, per Link-Auswahl, per Escape und automatisch ab 801 px Breite
- Mobil: Touch-Ziele 44 px, Eingabefelder 16 px (kein iOS-Zoom beim Fokussieren), Tabellen mit Touch-Scroll

### 2026-11-13 – Automatisches Nachholen griff nicht

- Ursache: Das Nachholen lief nur im Cron; ohne eingerichteten Trigger passierte nichts, und der Nachhol-Timer im Browser war an den offenen Tab gebunden
- Jetzt wird die Warteschlange zusätzlich bei jedem `/roster`-Abruf (Seite pollt alle 5 Min) und bei jeder `/health`-Abfrage abgearbeitet
- `/health` zeigt `cron` mit `ageSec` – `null` bedeutet, es ist kein Cron-Trigger eingerichtet
- Version `2026-11-13-7`

### 2026-11-13 – Button „Wartende senden"

- Neuer Knopf im Roster-Brain schickt die während der 5-Minuten-Sperre gemerkten An-/Abmeldungen sofort
- Worker: `POST /notify` mit `{ "key": "…", "type": "flush" }` → sendet die Warteschlange mit `force` (ignoriert die Sperre)
- Antwort: `{ ok, sent, flushed }`; die Seite meldet „nichts offen" oder „X wartende Meldung(en) gesendet"
- Der Discord-Test-Knopf bleibt unverändert (nur Beispielnachricht, kein echter Inhalt)

### 2026-11-13 – Anmeldungen gingen verloren (newSignups-Gate)

- Ursache: `build()` rief `notifyChanges` nur bei `S.newSignups > 0` auf – Rollenwechsel und neu geladene Seiten lösten dadurch nie einen Request aus, nur der Discord-Test-Knopf funktionierte
- Jetzt wird nach jedem Build gegen den gemerkten Stand geprüft; die Erstbelegung wird nur gespeichert
- Statuszeile im Roster zeigt die letzte Discord-Aktion (`gesendet`, `gemerkt`, `unverändert`, `Fehler`, Zeit)
- `/health` liefert zusätzlich `logs` (letzte Entscheidungen) und `queue` (wartende Meldungen), Version `2026-11-13-5`

### 2026-11-13 – Anmeldungen: Warteschlange statt 429

- Innerhalb der 5-Minuten-Sperre wird die Nachricht in `rb:notifyq:<kanal>:<event>` gemerkt und nach Ablauf automatisch gesendet
- Abgearbeitet wird die Warteschlange durch den Cron (alle 5 Min) und bei jedem `/notify`-Aufruf – dafür muss keine Seite offen sein
- Die Seite markiert gemerkte Änderungen als erledigt und zeigt „wird in ca. X Min automatisch gesendet"
- `type:'reset'` löscht jetzt Sperren und Warteschlange
- `/health` zeigt Version, Kanal, Sperren und kann mit `&send=1` eine Testnachricht posten

### 2026-11-13 – Todeswarnung: neues Format, Anmeldungen mit 5-Minuten-Sperre

- Todeswarnung heißt jetzt **3-ZvZs-Todes-Warnungen**, ohne Battle-Zeile: „In den letzten 3-ZvZs gestorben:" plus eine Zeile je Spieler
- Tode und Kills werden über die letzten 3 ZvZs summiert; gemeldet wird weiterhin nur, wer in einem Battle 2+ Tode hatte
- Discord-Texte sind ASCII (keine Emojis/Sonderstriche), damit beim Kopieren nichts kaputtgehen kann
- Anmeldungen: mindestens 5 Minuten Abstand pro Event (`rb:notifylast:<kanal>:<event>`), identischer Text wird 10 Minuten nicht wiederholt
- Innerhalb der Sperre antwortet `/notify` mit `429 cooldown`; die Seite zeigt die Restzeit und sendet nach Ablauf automatisch erneut
- `POST /notify {type:'reset'}` löscht die Sperre (Test)

### 2026-11-13 – Todes-Erinnerung testbar gemacht

- `GET /alerts?demo=1&name=…&deaths=…` schickt eine Beispielnachricht (klar als Test markiert, ohne Merker)
- `GET /alerts?…&notify=0` ist ein Trockenlauf und liefert jetzt `details[]` (Name, Tode, Kills, Battle-ID, Zeit, Masse)
- `GET /alerts?…&reset=1&name=…` löscht die Merker eines Spielers, damit ein echter Treffer erneut gemeldet wird
- Battle-Daten werden erst 2 h nach Battle-Ende aus dem Cache bedient, damit während des Fights gespeicherte Zwischenstände nicht 30 Tage falsche Tode zeigen

### 2026-11-13 – Discord: Kanal-Meldungen und Todes-Erinnerung

- Alle Meldungen gehen jetzt in einen Discord-Kanal (`DISCORD_CHANNEL_ID`), nicht mehr als DM; ohne Kanal-ID greift weiterhin die DM als Fallback
- Drei eigene Nachrichtenformate: **📝 Neues Feedback**, **📋 Neue Anmeldung**, **☠️ Todes-Erinnerung**
- Feedback-Post scheitert nicht mehr, wenn Discord nicht erreichbar ist (Feedback liegt im KV, Antwort enthält `notified`)
- Neu: `GET /alerts?guild=…&key=…` prüft die letzten 3 ZvZ-Battles und meldet Spieler mit mindestens 2 Toden in einem Battle (Name, Tode, Kills, Battle-Zeit, Masse)
- Merker pro Battle + Spieler im KV (30 Tage), damit jede Warnung nur einmal kommt
- `scheduled`-Handler für einen Cron-Trigger (`*/5 * * * *`); Gilden-ID über `ALERT_GUILD`, Standard The-Fallen

### 2026-11-13 – Statistik-Tab: Gesamtübersicht, 3-Tage-Tode, 12-h-Cache

- Neuer Admin-Tab **Statistik** (`#admin-stats`), erreichbar über die Seitenleiste unter „Gilde"
- **Übersicht**: alle Spieler mit Battles, Kills, Toden, K/D, Fame und „zuletzt gesehen"; Fenster 7/30/90/Alles; Spaltenkopf klicken sortiert (Tode standardmäßig absteigend); Textfilter und Tode-Filter (mind. 1/2/3/5)
- **Letzte 3 Tage**: Tode je Spieler aus den ZvZ-Battles der letzten 72 h, sortiert nach Toden; Markierung „erhöht" ab 2 Toden, „häufig gestorben" ab 4 Toden
- **Datenaktualisierung**: Standard-Cache 12 h (`guildPlayers` von 1 h auf 12 h angehoben); Button „Daten aktualisieren" sendet `force=1` und umgeht den Cache, ohne den 12-h-Zyklus zu stören
- Neue Worker-Routen `GET /guildstats?guild=&window=&force=&key=` und `GET /guildrecent?guild=&force=&key=`
- `/guildrecent` nutzt die vorhandenen Battle-Caches (Battle-Daten 30 Tage, Liste 12 h) und begrenzt auf 40 Battles pro Aufruf (Subrequest-Limit der Free-Instanz)
- Client zeigt bei leerem oder ungültigem Moderatoren-Key eine klare Meldung statt einer leeren Tabelle

### 2026-11-13 – ZvZ-Zahlen direkt aus der Players-Tabelle

- Neue Quelle: `GET /guilds/europe/<id>?view=players&minMass=15&maxMass=29&window=30d` – die Tabelle steht serverseitig im HTML (`"players":[… `)
- `parseGuildPlayers` liest Name, Battles, Kills, Deaths, Fame und `lastSeenMs`; `/deaths` und `/deaths/detail` nutzen diese Werte (1 h KV-Cache)
- Ergebnis deckt sich exakt mit der Seite: Relgok 10/0/1, PDragonyx 8/9/3, Amayana 7/0/1
- Zeitfenster auf 7/30/90/Alles umgestellt (die Seite bietet kein 14 Tage)
- Doppelzählung behoben: Spieler-Endpunkte wiederholen bei `offset` dieselben Einträge; `fetchPlayerEvents` dedupliziert über `EventId`
- Todesliste im Detail weiter aus den Battle-Killfeeds, gefiltert aufs gewählte Fenster


### 2026-11-13 – ZvZ-Zahlen exakt aus den Battle-Daten

- Neue Quelle: `GET /api/dev/battle-board/battle/events?server=europe&battleId=…` liefert `playerStats` und `killFeed` je Battle (öffentlich)
- ZvZ-Kills/-Tode und K/D stammen jetzt aus den Battles der Gilde (Masse 15–29) und stimmen mit der Players-Tabelle von AlbionZvZ überein (Relgok 10/0/1, PDragonyx 8/9/3, Amayana 7/0/1)
- Battle-Daten 30 Tage im KV (unveränderlich), Battle-Liste 12 h; erster Aufruf ~5 s, danach Cache
- `/deaths` (Roster) zählt nur noch ZvZ-Tode und Battles aus diesen Daten – keine Spieler-Endpunkte mehr, dadurch schneller und exakt
- `/deaths/detail` liefert `zvz`, `zvzDeaths`, `zvzKills`; die Seite nutzt sie für ZvZ-Zeile und ZvZ-Tabelle, „Alle" bleibt der Spieler-Endpunkt
- Badge zeigt `† 1 ZvZ · 10 Battles`


### 2026-11-13 – ZvZ exakt über Battle-IDs, Farben im Gilde-Tab

- ZvZ wird nicht mehr über die Gruppengröße geschätzt: Der Worker lädt die ZvZ-Battles der Gilde (`/api/guild-profile/battles`, Masse 15–29, `massMode=guild`, 90 Tage, 12 h KV-Cache) und vergleicht die `BattleId` jedes Todes/Kills
- Fallback auf `groupMemberCount >= 10`, wenn die Battle-Liste nicht erreichbar ist (`zvzSource: group`)
- Antworten enthalten `zvzMass`, `zvzCount`, `zvzSource`, damit die Seite die Grundlage anzeigen kann
- Gilde-Tab: Tode rot, Kills grün, K/D grün ab 1,5, orange ab 1,0, rot darunter; Roster-Badge ebenfalls rot
- Hinweiszeile im Detail nennt die Masse (15–29) und die Zahl der Battles


### 2026-11-13 – Worker als eine Datei

- `Worker/worker.js` angelegt: der komplette Worker (Feedback, Live-Editor, Roster, Discord, Tode, Gildenliste) in einer Datei zum Kopieren
- Ab jetzt wird nur noch diese Datei gepflegt; `Worker/roster.js` bleibt als Modul-Referenz liegen
- Deploy-Anleitung in der Doku auf „Datei komplett einfügen" umgestellt
- Syntax mit `node --check` geprüft (als ESM), alle fünf Routen vorhanden


### 2026-11-13 – ZvZ-Filter, K/D und sparsamere Abfragen

- ZvZ-Erkennung über `groupMemberCount >= 10` bzw. `numberOfParticipants >= 10` (`ZVZ_MIN_GROUP`); Roster-Badge und Gewichtung nutzen nur noch ZvZ-Tode
- Gilde-Tab: Umschalter **ZvZ / Gesamt**, Zeitraum **7 / 14 / 30 / Gesamt**, Auswertung mit Toden, Kills und K/D für beide Welten
- `/deaths/detail` liefert jetzt Tode **und** Kills (je max. 40) inklusive ZvZ-Flag, Gruppe und Beteiligten
- Polling von 5 s auf **5 Minuten** reduziert (Roster-Abruf), Auto-Zuweisung bleibt bei 5 Minuten
- Discord-DM nur noch, wenn sich jemand **neu angemeldet** hat; beim ersten Öffnen keine Nachricht, Änderungen innerhalb von 5 Minuten gebündelt
- Cache 12 h für Tode/Details; `/deaths` zählt bis 40 Ereignisse


### 2026-11-13 – Gilde-Tab mit Todesdetails

- Neue Admin-Seite `#admin-guild`: alle Mitglieder alphabetisch, Suchfeld, Klick auf einen Namen zeigt die letzten Tode
- Tabelle mit Datum, relativem Zeitpunkt, Gebiet, Gegner (Name + Gilde), Waffe und Item Power; Zusammenfassung 30/7 Tage und „zuletzt"
- Worker-Routen `GET /guild` (Mitglieder, 12 h KV-Cache) und `GET /deaths/detail` (bis 30 Tode je Spieler, 12 h Cache)
- Waffennamen werden lesbar gemacht (`T8_MAIN_MACE` → `MACE`)
- Sidebar-Link „Gilde", breites Layout, Editor-Seitenliste ausgenommen
- Geprüft: Worker (200/404/Cache), Seite im Headless-Browser (Liste, Details, Filter, keine Fehler)


### 2026-11-13 – Tode und Aktivität aus der Albion-API

- Neue Worker-Route `GET /deaths?guild=<id>&names=…&days=30&key=…`: Mitglieder auflösen, Tode je Spieler zählen (30 Tage, 7 Tage, letzter Tod), Cache 12 h im vorhandenen KV
- Drosselung: sequenziell mit 700 ms Abstand, 429-Retry, maximal 60 Namen pro Aufruf; nur angemeldete Spieler werden abgefragt
- Roster-Ansicht zeigt `† 10 · zuletzt vor 3 Tagen` je Spieler (grün ≤ 7 Tage, orange ≤ 30, grau danach)
- Gewichtung im Gehirn: +6 / +3 bei Aktivität in 7/14 Tagen, −5 bei > 30 Tagen, −0,5 pro Tod (max. −6), Gesamtdeckel ±10
- Gilde als `RB_GUILD_ID` hinterlegt (`p9uAFij9ReO0BhIhHlVa8g`, The-Fallen EU)
- Geprüft: 401/400, Zählung, Pagination, Cache (zweiter Aufruf ohne API-Requests), Badges im Headless-Test


### 2026-11-13 – Discord-Benachrichtigung pro Zuweisung

- Neue Worker-Route `POST /notify`: schickt Änderungen als DM an `DISCORD_USER_ID` (Komma-getrennt möglich) und kann den Roster-Link in `DISCORD_CHANNEL_ID` posten und pinnen
- Client vergleicht nach jedem Build mit dem zuletzt gemeldeten Stand (`tf-rb-notified`, pro Event): nur neue oder geänderte Zuweisungen lösen eine Meldung aus, Abgänge als „hat den Slot verlassen"
- Meldung enthält Name → Rolle und den Link zur Roster-Seite; max. 20 Zeilen pro DM
- Schalter „Discord: an/aus" in der Comp-Leiste (Standard an), Button „Link anpinnen" in der Kopfzeile
- Versand wird erst nach erfolgreicher Antwort als erledigt markiert (Retry beim nächsten Build)
- `Worker/roster.js` um `handleNotify` ergänzt


### 2026-11-13 – Auto-Zuweisung und Live-Start

- Live-Polling startet beim Öffnen der Seite automatisch (kein Refresh, kein Klick auf „Live")
- Beim Zurückkehren in den Tab wird sofort aktualisiert (Browser drosseln Intervalle im Hintergrund)
- Neuer Schalter **Auto**: weist bei Änderungen sofort und sonst alle 5 Minuten selbst zu; beim Öffnen wird direkt gebaut
- Manueller Eingriff (Ziehen, ×, Picker) schaltet Auto ab, damit Korrekturen nicht überschrieben werden; Zustand in `tf-rb-auto`
- Statistikzeile zeigt „Auto · HH:MM"; „Build the Group" bleibt als einmaliger Vorschlag


### 2026-11-13 – Roster-Brain in die Anwendung eingebaut

- Neue Admin-Seite `#admin-roster` (nur mit Mod-Key): Anmeldungen, Comp, Gehirn-Panel, Live-Schalter, Historie
- AlbionZvZ bleibt verbindlich – die Seite liefert nur den Vorschlag und eine Kopiervorlage, kein Zurückschreiben
- Engine zweistufig (Haupt-Comp, dann Reserve), Caller fest gesetzt, Doppel-Slots mit Waffenwahl, Rollenfamilien über `playstyle`
- Live: Polling alle 5 s über `ROSTER_ENDPOINT`; Historie lokal (`tf-rb-hist`), Token in `tf-rb-token`
- Page wird breiter (`main.rb-wide`), Editor-Seitenliste und Sidebar angepasst
- `Worker/roster.js` angelegt: Route `GET /roster?event=<token>&key=<mod-key>`, CORS, 5-Minuten-Cache für die Event-Seite, kein KV/DO
- Worker lokal geprüft: 401/403/200, 12 Spieler, 51 aktive Slots, Prefs aufgelöst
- `index.html` geprüft: `node --check`, Headless-Chromium mit gestubbter Antwort (Build, Historie, Live, Navigation hin/zurück)


### 2026-11-13 – Rollen-Zähler und Live-Pfad

- Rollen-Zähler als Badge am Chip eingebaut (wie in AlbionZvZ), Summe je Spieler in der Karte
- Geprüft: die Zahlen sind **nicht** öffentlich abrufbar (`/roster` ohne Zähler, Mastery nur mit Session) → eigene Historie `hist[rolle]`, `+1` pro bestätigtem Einsatz, Button „Historie +1" im Prototyp
- Realtime geprüft: `GET /api/events/public/<token>/assignments/ops?sinceSeq=` liefert öffentlich ein Delta (427 Bytes) mit `signup_added`/`signup_removed`; `/roster` liefert den Vollstand
- Kein CORS-Header und kein Push-Kanal → Live-Aktualisierung nur über Worker-Polling (5 s) + WebSocket an die Moderator-Seite
- Prototyp: Live-Schalter mit klarer Meldung, solange `LIVE_ENDPOINT` leer ist; Polling-Logik vorbereitet
- Doku um beide Abschnitte ergänzt


### 2026-11-13 – Test-Event importiert, automatischer Import bestätigt

- Öffentlichen Event-Link (`albionzvz.com/e/75f6722e…`) geprüft: Spieler, Wünsche, Zuweisungen und das Rollen-Lexikon (160 Einträge) stehen im HTML, kein Login nötig
- Parser geschrieben: React-Flight-Chunks lesen, JSON-Objekt mit `event`/`parties`/`players` extrahieren, IDs über das Lexikon auflösen
- Test-Datensatz in den Prototyp eingebaut (Umschalter „Test-Event" / „Demo"): 13 Anmeldungen, 60 Slots, 51 aktiv, 12 Vorbelegungen
- Rollen außerhalb der Comp (Occult, Heron, Hoj, Lifecursed, Infernal Staff, Riftglaive, Fill — Healer) über `playstyle` auf Rollenfamilien abgebildet, sonst hätten 5 von 13 keinen Slot
- Caller wird vor der Optimierung fest gesetzt und löst keine Konflikte mehr aus
- Fehler behoben: „gesetzt/ausgewichen"-Meldung zählte Spieler als ausgewichen, die dieselbe Rolle bekamen; offene Slots werden auf 10 Einträge gekappt
- Doku um Import-Abschnitt, Rollen-Abbildung und Abgrenzung zu AlbionZvZ ergänzt


### 2026-11-13 – Echte Comp übernommen (2 × 20 + Reserve)

- Comp-Stand aus dem Live-Event eingebaut: Party 1 (20 Slots), Party 2 (20 Slots), „Alternative Rollen und BMs" (11 aktiv von 20)
- Doppel-Slots „Longbow / Demonfang": ein Platz mit zwei erlaubten Waffen, pro Zuweisung wird die Waffe des Spielers gespeichert (`pick`)
- Zuweisung auf **zweistufiges Verfahren** umgestellt (erst Haupt-Comp, dann Reserve aus den Übrigen) – ein einstufiger Optimierer leerte Haupt-Slots, um mehr Reserve-Slots zu besetzen
- Reserve: Schwelle 60 Punkte und nur bei echtem Wunsch oder Historie; Dummy-Spalten erlauben leere Slots
- Rollenfarben und Kürzel der echten Comp (Locus, Spiked Gauntlets, Permafrost, Rootbound MeleeClap, Grovekeeper, Venom/Chariot) inklusive Kurzformen-Erkennung beim Import
- Demo mit 50 Anmeldungen: 40/40 Haupt-Slots, 7/11 Reserve, 3 auf der Bank
- Gildenseite `albionzvz.com/g/the-fallen` als login-geschützt geprüft (kein öffentlicher Abruf); Doku um Comp-Tabelle und Regeln ergänzt


### 2026-11-13 – Moderator-Roster: Konzept und Prototyp

- `Dokumentation/Moderator-Roster.md` angelegt: Machbarkeit, Architektur (Cloudflare Worker + Durable Object, WebSocket), Datenmodell, Zuweisungsregeln, vier Wege für die Signup-Daten, Einbaustellen, offene Fragen
- `Prototyp/Roster-Brain.html` angelegt: eigenständige Moderator-Ansicht mit Comp-Grid, Signup-Liste, Ziehen/Zuweisen, „Build the Group", Konflikt- und Bank-Anzeige, Import-Parser, Tab-Sync via `BroadcastChannel`
- Prototyp liegt **außerhalb** von `Anwendung/` – wird durch den Pages-Workflow nicht veröffentlicht; `Anwendung/index.html` bleibt unverändert
- Zuweisungs-Engine getestet: Ungarische Methode gegen Brute-Force (0 Abweichungen), Randfälle 0–40 Anmeldungen, 16 Funktionstests in Headless-Chromium bestanden
- Ergebnis Demo-Comp 24: 24/24 Slots besetzt, 2 auf der Bank, Überschneidungen (Spiked, 1H Hammer, Exalted) nach Historie aufgelöst

### 2026-11-12 – Erklärvideos: zweites Video, Platzhalter reduziert

- Neues Video als zweite Karte: „84s (Luke Melee Clap) vs Contigent (CG) 150 Kills“ (`gyDtY8G9tz8`), eingebettet über `youtube-nocookie` plus YouTube-Link
- Beschreibung: „Kampfausschnitt aus Lukes ZvZ (Calls, Movement sowie Spells erkennt man sehr gut).“ – die Formulierung „150 Kills in 84 Sekunden“ war falsch
- Beide Platzhalter („Praktik – Luke 1“ und „2“) entfernt – es bleiben nur die zwei echten Videos
- Reihenfolge: Sentus-Video → 84s vs CG
- JS-Syntax und Tag-Bilanz geprüft

### 2026-11-11 – Worker-Routen korrigiert

- Der Worker kennt keinen Pfad `/feedback` (antwortet 405). Login-Prüfung und Feedback-Liste nutzen jetzt `GET /?key=…`
- 401 beim Feedback-Laden löscht die Sitzung und meldet „Key ungültig … bitte neu anmelden“
- Öffentliches Feedback sendet weiterhin an `POST /` (unverändert korrekt)
- Code-Landkarte: Tabelle der Worker-Routen ergänzt

### 2026-11-11 – Moderatoren-Login: eine Abfrage statt drei

- `adminLogin()` (Zeile 764) prüft den Mod-Key jetzt einmalig gegen den Worker (`GET /feedback?key=…`); das hartkodierte Klartext-Passwort ist entfernt
- Passwort-Prompt in `initAdminFeedback()` (607) und `initAdminEditor()` (674) entfernt – beide nutzen den gespeicherten `sessionStorage.feedbackModKey`
- `adminLogout()` (794) löscht `isAdmin` und `feedbackModKey`
- Verhalten bei geändertem `MOD_KEY`: kein Deploy nötig, aber abmelden und mit neuem Key anmelden
- Code-Landkarte auf die neuen Zeilennummern aktualisiert (1.421 Zeilen)

### 2026-11-11 – Code-Landkarte

- `Dokumentation/Code-Landkarte.md` angelegt: Zeilenbereiche, Seiten-Renderer (`P`), Init-Funktionen (`I`), Einstellungen, Datenkonstanten, externe Quellen, Storage-Keys und „wo ändere ich was“
- Anwendung selbst unverändert

### 2026-11-11 – Aufräumen: eine Quelle für die Website

- Root-`index.html` aus dem Repo entfernt (alte Kopie, 185.814 Bytes) – die Website wird nur noch aus `Anwendung/index.html` gebaut
- Versehentliches Unter-Repo `HTML-App/HTML-App` gelöscht (enthielt nur `.gitattributes`)
- `.git/info/exclude`-Eintrag entfernt, da der Ordner nicht mehr existiert
- Live-Seite geprüft: `https://the-fallen-zvz.github.io/ZvZ-Guides/` liefert 186.008 Bytes inkl. Rollen-Link, `/Anwendung/` und `/AGENTS.md` sind 404

### 2026-11-11 – Deploy-Workflow für GitHub Pages

- `.github/workflows/pages.yml` angelegt: veröffentlicht bei jedem Push auf `main` ausschließlich den Ordner `Anwendung/`
- Notizen, Dokumentation und `Backups/` werden nicht ins Web-Deploy aufgenommen
- Noch einzurichten: GitHub-Repository veröffentlichen und `Settings → Pages → Source: GitHub Actions` wählen

### 2026-11-11 – Link im Rollen-Intro

- In `Anwendung/index.html`, Bereich **Rollen**, Satzende des Introtexts („Hier findest du …“) um Link ergänzt: „Zur AlbionZvZ-Composition“ auf `https://www.albionzvz.com/g/the-fallen/compositions/f730f3e1-87cb-4b2d-b1f8-b743cc887cf3` (`target="_blank"`, `rel="noopener"`, unterstrichen – gleiche Optik wie im Comps-Bereich)
- Nur diese eine Zeile geändert, JS-Syntax danach geprüft
- App-interne Versionsnummer unverändert (v1.71.02)

### 2026-11-11 – Erste Sicherung

- Git-Repository in `02_Projekte/HTML-App` initialisiert, Branch `main`
- Commit `4f25e32`: 11 Dateien, 1.623 Zeilen (Anwendung, Notizen, Dokumentation, `AGENTS.md`, `.gitignore`)
- `Anwendung/index.html` unverändert übernommen, Prüfsumme vor und nach dem Commit identisch
