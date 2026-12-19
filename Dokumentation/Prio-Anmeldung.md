# Prio & Discord-Anmeldung

Neu am 19.12.2026. Nur im **Moderatoren-Bereich** sichtbar (Admin-Login mit Mod-Key) – auf der normalen Seite gibt es keinen Einstieg.

## Überblick

| Baustein | Ort |
| --- | --- |
| Admin-Seite | `#admin-prio` (Sidebar: **Prio & Anmeldung**), Modul `PRIO` am Ende des Hauptskripts in `Anwendung/index.html` |
| CSS `.pr-*` | im `<style>`-Block vor `</style>` |
| Worker-Route | `/prio` (GET + POST) in `Worker/worker.js` |
| Speicher | KV `FEEDBACK_TF`, Schlüssel `prio:state:v1` (dauerhaft, kein TTL) |
| Discord-Kanal | `📋・anmeldung` (aus [[02_Projekte/Discord-Setup/Bedienung|Discord-Setup]]), alternativ `DISCORD_SIGNUP_CHANNEL_ID` |
| Roster-Einfluss | Modul `RB` in `index.html`: Prio zählt bei `scoreWeapon` mit |

## Discord-Anmeldung per Reaktion

1. Im Moderator-Bereich **Neue Anmelde-Runde** klicken. Der Worker sucht den Kanal mit `anmeldung` im Namen (oder `DISCORD_SIGNUP_CHANNEL_ID`), postet eine Embed-Nachricht „✅ ZvZ-Anmeldung · Runde N“, setzt selbst die Reaktion ✅ und pinnt die Nachricht (wenn erlaubt).
2. Mitglieder reagieren im Kanal mit **✅** = angemeldet; Reaktion entfernen = abgemeldet. Der Worker liest die Reaktionen über die Discord-API (GET reactions) und aktualisiert die Namensliste in der Nachricht.
3. **Wann wird gelesen?** Nur wenn du im Moderator-Bereich **Reaktionen einlesen** klickst (POST `action:"sync"`) oder eine **Neue Anmelde-Runde** startest. Beim bloßen Öffnen/Aktualisieren der Seite wird **kein** Discord-API-Abruf gemacht – `GET /prio` liest nur den KV-Zustand. Es gibt keinen Cron-Auftrag und keinen Auto-Sync (Kosten der freien Worker-Version!). Es gibt keine Gateway-Verbindung – Reaction-Events können HTTP-Worker nicht direkt empfangen, deshalb der manuelle Abruf.
4. **Neue Anmelde-Runde** schließt die aktuelle Runde ab: Jeder in dieser Runde Angemeldete bekommt `+1 Anmeldung` (`signupCount`, `lastSignupAt`), die alte Nachricht wird als „abgeschlossen“ markiert, die Runden-Historie gespeichert (max. 30 Runden) und eine neue Nachricht gepostet. Abmelden vor dem Abschluss zählt nicht; Abmelden nach dem Abschluss reduziert die gezählte Anmeldung nicht.

**Namensauflösung:** Die Reaktion liefert den Discord-Nutzer. Der Worker holt den Servernicknamen (Cache 7 Tage in KV `prio:dname:<guild>:<user>`) und gleicht ihn (Groß-/Kleinschreibung egal) mit der Albion-Gildenliste ab (`ALERT_GUILD`, Standard `p9uAFij9ReO0BhIhHlVa8g`). Passt der Name, wird die Albion-Schreibweise verwendet; sonst bleibt der Discord-Name stehen.

**Wichtig:** Die Anmeldung ist eine eigene Liste (Runden + Zähler) und ersetzt nicht die AlbionZvZ-Anmeldung für die Comp – sie zeigt, wer sich in Discord eingetragen hat, und wird auf der Prio-Seite sowie in der Roster-Übersicht (Prio) genutzt.

## Prio-System 0–10 und Waffen

- Jeder Spieler hat: `prio` (0–10 oder leer), bis zu **3 Waffen** aus `WEAPON_CATS` (mit Albion-Icon über `render.albiononline.com`), `signupCount`, `lastSignupAt`, `updatedAt`, `updatedBy`.
- **Seite `#admin-prio`:** links eine durchsuchbare/sortierbare Spielerliste (Gildenmitglieder + Prio-Einträge + aktuelle Anmelder), rechts der Editor:
  - großer Prio-Wert mit Farbcode (0–3 rot, 4–6 orange, 7–8 gold, 9–10 grün), Schieberegler 0–10, elf Zahlenknöpfe, „Prio leeren“
  - Waffenauswahl nach Kategorien (Tanks, Supports, Support DPS, Clap DDs, Brawl DDs, Healer) mit Icons; max. 3, weitere werden ausgegraut; gewählte Waffen als Chips mit Entfernen-X
  - **Speichern** (POST `action:"save"`), **Zurücksetzen**, **Eintrag löschen** (entfernt den kompletten Eintrag inkl. gespeicherter Anmeldezahlen – nur für falsche Einträge)
- Oben: KPIs (Spieler mit Prio, Ø Prio, aktuelle Runde, Anmeldungen gesamt, Spieler gesamt), Verteilungsbalken 0–10, Anmelde-Block mit Runde/Angemeldeten/Zeitpunkt/Discord-Link und Runden-Historie.
- Speicherung ausschließlich über den Worker; alle Aufrufe brauchen den Mod-Key. Kein Eintrag ohne Admin-Login.

## Einfluss auf das Roster-Brain (`RB`)

- Beim Öffnen von `#admin-roster` lädt `RB` die Prio-Liste über `GET /prio?sync=0` – **höchstens einmal pro 5 Minuten** (Modul-Cache `S.prioAt`), ohne Discord-Abruf – und baut die Zuteilung danach neu.
- In `scoreWeapon`: `prio` zählt mit `(prio − 5) × 1,8` Punkten → **maximal ±9 Punkte**. Damit bleibt der Wunsch (105/84/66 …) stärker als die Prio; innerhalb gleicher/ähnlicher Rollen entscheidet die Prio mit.
- Anzeige: Badge `Prio X/10` auf der Spielerkarte, `Prio X/10` in der Begründung, Hinweis im „Gehirn“.
- Ändert ein Moderator eine Prio, reicht beim nächsten Öffnen/Aktualisieren des Roster-Brains ein Neuladen – alternativ `Auto`/„Build the Group“.

## Worker-Routen

| Route | Methode | Auth | Zweck |
| --- | --- | --- | --- |
| `/prio` | GET | `key=<MOD_KEY>` | Zustand: `players[]`, `signup` (Runde, Nachricht, Kanäle, Reaktoren, Historie). Ohne `sync=1` nur KV-Lesen; **`?sync=1`** liest zusätzlich die Discord-Reaktionen (nur über den Knopf) |
| `/prio` | POST | `key=<MOD_KEY>` | `{action:"save", name, prio, weapons[≤3], by?}` · `{action:"remove", name}` · `{action:"sync"}` · `{action:"newRound"}` |

- Antwortfelder Spieler: `{ name, prio, weapons, updatedAt, updatedBy, signupCount, lastSignupAt, inSignup }`.
- Validierung: `prio` 0–10 oder `null`, max. 3 Waffen, Name max. 40 Zeichen.
- `/health` zeigt zusätzlich `prio: { players, signupRound, reactors, signupMessage, syncedAt }` (nur KV-Lesen).
- **Kein Cron, kein Auto-Sync:** `scheduled` ruft für Prio nichts auf. Discord-Abfragen passieren ausschließlich durch `action:"sync"`, `action:"newRound"` (Nachricht posten/✅/Pin) oder `GET /prio?sync=1` (Knopf „Reaktionen einlesen“). `GET /prio` selbst ist ein reiner KV-Lesezugriff.
- Worker-Version: `2026-12-19-2`.
- Kein neues KV-Binding, keine neuen Secrets nötig. Optional: `DISCORD_SIGNUP_CHANNEL_ID` (sonst Kanal mit „anmeldung“ im Namen), `DISCORD_GUILD_ID` (sonst erste Bot-Gilde).

## Einrichten / Deployen

1. **Discord-Setup** ausführen (Kanal `📋・anmeldung` und Rolle `👻・Gefallener`): siehe [[02_Projekte/Discord-Setup/Bedienung|Bedienung]]. Ohne Setup den Kanal mit „anmeldung“ im Namen anlegen und dem Bot Schreib-/Rechte-Zugriff geben.
2. **Worker** (`Worker/worker.js`) komplett in Cloudflare einfügen und deployen (Regel: Datei liegt nach der Änderung in der Zwischenablage).
3. **Seite** veröffentlichen (`app-version` = `2026-12-19-1`; alte Tabs laden automatisch neu).
4. Im Admin-Bereich **Prio & Anmeldung** öffnen → **Neue Anmelde-Runde** → prüfen, dass die Nachricht in `#📋・anmeldung` steht und ✅ reagiert ist.

## Kosten / Last (freie Worker-Version)

- **Ungenutzt = keine Abfragen:** Kein Cron-Eintrag, kein automatischer Reaktions-Sync, kein Discord-API-Aufruf beim bloßen Öffnen der Prio-Seite. `GET /prio` liest nur den KV-Zustand.
- **Nur bei ausdrücklicher Nutzung:** Speichern (1 POST), „Reaktionen einlesen“ (1 POST + Discord-Reaktionen/Namen), „Neue Anmelde-Runde“ (Nachricht posten, ✅, Pin, alte Nachricht schließen), Roster-Brain (1 `GET /prio` pro 5 Minuten, gecacht).
- **Keine Dauerbelastung durch die Website:** Die Prio-Seite lädt beim Öffnen einmal `/prio` und die Gildenliste (10 Minuten cachend); nichts pollt im Hintergrund.

## Grenzen / Hinweise

- Kein Discord-Gateway: Reaktionen erscheinen erst nach dem manuellen **Reaktionen einlesen**.
- `Eintrag löschen` entfernt den gesamten Prio-Datensatz des Spielers (inkl. `signupCount`); die Runden-Historie bleibt.
- Wird die Discord-Anmelde-Nachricht gelöscht, meldet der Sync `message_missing`; mit **Neue Anmelde-Runde** wird eine neue Nachricht gepostet (die verlorene Runde wird ohne Zählung geschlossen).
- Gäste ohne Albion-Namensmatch erscheinen mit ihrem Discord-Namen.
- Die Waffen-Icons kommen wie im Meta-Vergleich/Regear-Lager von `render.albiononline.com`; unbekannte IDs fallen auf ein Kürzel zurück.
- Prio ist eine **Selbsteinschätzung** der Spieler (Hierarchie bleibt bei der Leitung, „Eintrag löschen“ nur für Mods).

## Testprotokoll (19.12.2026)

- Inline-JS (`node --check` aller Script-Blöcke) und Worker (`node --check`) OK.
- Worker-Test mit KV- und Discord-Mock: 401 ohne Key; `newRound` findet Kanal „anmeldung“, postet Nachricht, setzt ✅ und Pin; Bot-Reaktion wird gefiltert; 2 Reaktionen → Namen (Amayana, Relgok) aufgelöst; `save` Prio 8 + 2 Waffen; `prio 11` → 400; 4 Waffen → 400; zweite Runde zählt je +1 Anmeldung, Prio bleibt, Historie Runde 1 mit 2, alte Nachricht „abgeschlossen“; `remove`; `GET /prio` ohne `sync=1` löst keinen Discord-Aufruf aus; `scheduled` ruft Prio nicht mehr auf.
- Headless-Chrome-Test der Seite: Sidebar-Link nur als Admin; 3 Spieler aus Gilde+Prio zusammengeführt; KPIs; 11 Verteilungsbalken; Runde 2 + Relgok; Historie; Editor Prio 8 mit 2 gewählten Waffen; 34 Waffen-Buttons mit Icons; Klick auf 10 + „Perma“ → 3 gewählt, weitere deaktiviert; Speichern sendet Prio 10 + 3 Waffen; Sync; neue Runde → Runde 3 + Historie 2; Suche filtert; keine Konsolenfehler.
- Sicherungen: `Backups/THE-FALLEN_2026-12-19_prio_index.html`, `Backups/worker_2026-12-19_prio.js`.

## Verwandt

[[02_Projekte/HTML-App/Dokumentation/Moderator-Roster|Moderator-Roster]] · [[02_Projekte/HTML-App/Projektübersicht|Projektübersicht]] · [[02_Projekte/Discord-Setup/Projektübersicht|Discord-Setup]]
