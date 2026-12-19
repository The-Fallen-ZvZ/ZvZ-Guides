# Prio, ZvZ-Anmeldung & Rollen (Moderator-Bereich + Discord)

Stand 19.12.2026, Version `2026-12-19-4`. Nur im **Moderatoren-Bereich** sichtbar (Admin-Login mit Mod-Key) – auf der normalen Seite gibt es keinen Einstieg.

## Überblick

| Baustein | Ort |
| --- | --- |
| Admin-Seite | `#admin-prio` (Sidebar: **Prio & Anmeldung**), Modul `PRIO` am Ende des Hauptskripts in `Anwendung/index.html` |
| CSS `.pr-*` | im `<style>`-Block vor `</style>` |
| Worker-Routen | `/prio`, `/manual`, `/roles`, `/discord/interactions` in `Worker/worker.js` |
| Speicher | KV `FEEDBACK_TF`: `prio:state:v1`, `rb:dsignup:<scope>`, `rb:dsignupopts:<scope>`, `rb:compcontent:<scope>`, `rb:compmap:<msgId>`, `rb:roleroles:v1` |
| Discord | Comp-Nachricht in `🎯・zvz-planung` (Dropdown), `🎭・rollen` (Reaktions-Rollen), `📝・zuordnung` (manuelle Zuteilung) |

## ZvZ-Anmeldung direkt auf der Comp-Nachricht (Dropdown)

Die frühere separate Anmelde-Nachricht ist mit der ZvZ-Planung **verschmolzen**: Die Comp-Nachricht selbst trägt ein Discord-Select-Menü.

1. Beim Posten/Aktualisieren der Comp-Nachricht (`POST /comp` mit `signupOptions` aus der Seite, oder finale Zuteilung aus der Event-Comp) hängt der Worker ein **Dropdown „Rolle / Waffe für ZvZ wählen“** an (Optionen z. B. `Tank · 1H Mace`, `DPS · Longbow`, … + `❌ Abmelden / Eintrag entfernen`; max. 24 Waffen + Abmelden).
2. Wählt ein Mitglied eine Option, sendet Discord eine **Message-Component-Interaktion** an `POST /discord/interactions` (Ed25519-signiert, Prüfung gegen `DISCORD_PUBLIC_KEY`). Der Worker antwortet **ephemer** (nur der Nutzer sieht die Bestätigung) und speichert die Auswahl unter `rb:dsignup:<scope>` (Name aus Servernick bzw. Discord-Namen, gewählte Waffe/Rolle).
3. Im Hintergrund wird die Comp-Nachricht neu geschrieben: unten erscheint `📝 **Discord-Anmeldungen (N):** Name (Waffe), …`; das Dropdown bleibt.
4. `/roster` liefert die Discord-Anmelder als zusätzliche Spieler (`discord: true`, Wunsch = gewählte Waffe) – im Roster-Brain erscheinen sie mit **Discord**-Badge und werden ganz normal zugeteilt. Der erste Eintrag je Event erhöht `signupCount` in der Prio-Liste (`Anmeldungen gesamt`); Ändern der Auswahl zählt nicht doppelt, Abmelden reduziert nicht.
5. Abmelden: Option `❌ Abmelden / Eintrag entfernen`; erneut Wählen ändert den Eintrag.

**Einrichtung (einmalig):**
- Discord Developer Portal → deine App → **General Information**: `Public Key` kopieren → im Cloudflare-Worker als Variable/Secret **`DISCORD_PUBLIC_KEY`** setzen.
- Dort **Interactions Endpoint URL** = `https://cool-morning-ff55.lukashamann4.workers.dev/discord/interactions` eintragen und speichern (Discord sendet einen PING; der Worker antwortet mit `{type:1}`).
- Worker neu deployen; Seite neu laden (Comp-Nachricht einmal aktualisieren, damit das Dropdown angehängt wird).

## Prio je Waffe (0–10)

- Jeder Spieler hat bis zu **3 Waffen** als `{ name, prio }` aus `WEAPON_CATS` (mit Albion-Icon) – **jede Waffe hat eine eigene, unabhängige Prio 0–10** (nicht mehr eine gemeinsame Spieler-Prio). Dazu `signupCount`, `lastSignupAt`, `updatedAt`, `updatedBy`.
- **Migration alter Daten:** Alte Einträge mit `weapons: ["1H Mace", …]` und gemeinsamer `prio` werden beim Laden automatisch in `{ name, prio: altePrio }` umgewandelt; die alte Spieler-Prio bleibt nur als Fallback, bis neu gespeichert wird.
- **Seite `#admin-prio`:** Spielerliste zeigt pro Waffe Icon + farbige Prio-Pille (`–` = leer), sortiert nach höchster Waffen-Prio; KPIs/Verteilungsbalken zählen alle Waffen-Bewertungen. Editor: Waffen hinzufügen/entfernen, **pro gewählter Waffe ein eigener Schieberegler + Wert 0–10**, „Alle Waffen-Prios leeren“, Speichern (sendet `weapons:[{name,prio}]`), Zurücksetzen, Eintrag löschen.
- **Roster-Brain:** lädt Prio über `GET /prio?sync=0` (höchstens 1× pro 5 Minuten, kein Discord-Aufruf); `scoreWeapon` nutzt die **Prio der jeweiligen Slot-Waffe** (`weaponPrios[canon(w)]`, Fallback alte Spieler-Prio) mit `(prio − 5) × 1,8` → max. ±9 Punkte. Wunsch-Chips zeigen die Waffen-Prio als kleine lila Zahl; Begründung nennt `Prio X/10` der gewählten Waffe.

## Rollen per Reaktion (`🎭・rollen`)

- Neue Discord-Rollen: **⚔️・DPS**, **🛡️・Tank**, **❤️・Heal**, **🔮・Support**, **🧩・Fill** (aus dem Discord-Setup).
- Im Kanal `🎭・rollen` pinnt das Discord-Setup eine Nachricht mit den Reaktionen ⚔️ 🛡️ ❤️ 🔮 🧩.
- **Freigabe:** Rollen gibt es nur für Mitglieder mit **Rekrut, Mitglied (bisherige Rolle „Gefallener“) oder Gefallener (Staff-Rolle, bisher „Offizier“) oder Gildenleitung** – andere Reaktionen werden ignoriert.
- **Abgleich:** `GET/POST /roles?key=<MOD_KEY>` – `sync` (jetzt abgleichen) · `enable`/`disable` (Auto im Cron). Im Admin-Bereich **Prio & Anmeldung** gibt es dafür ganz unten auf der Seite das standardmäßig **eingeklappte** Panel **Rollen per Reaktion (nur Leitung/Admin) – aufklappen** (Status, gebundene Rollen, Freigabe-Rollen, Abgleich je Emoji, letzte Änderungen, Knöpfe **Jetzt abgleichen** / **Auto-Abgleich an/aus**). Auf der Seite selbst stehen nur Prio und Anmeldung im Vordergrund.
- Entfernt werden nur Rollen, die per Reaktion vergeben wurden (KV `granted`); manuell vergebene Rollen bleiben unberührt. Reaktion weg = Rolle weg.
- **Freigabe im Detail:** Server-Inhaber ist immer freigeschaltet; sonst zählt der Rollenname (Rekrut, Mitglied, Gefallener, Veteran, Gildenleitung). Das Panel zeigt nach „Jetzt abgleichen“ je Emoji `Reaktionen / vergeben / ohne Freigabe-Rolle / nicht auf Server / Fehler`.
- **Damit es nach Reaktion klappt:** 1. Worker `2026-12-19-8` deployen, 2. `discord-setup apply` muss die Rollen-Nachricht in `🎭・rollen` inkl. Reaktionen ⚔️🛡️❤️🔮🧩 gepostet haben, 3. im Panel „Prio & Anmeldung“ → **Jetzt abgleichen** (oder Auto an; bei Auto läuft es im Cron-Takt, optional Trigger `*/5 * * * *`). Ohne Knopf/Cron passiert nach einer Reaktion nichts (kein Gateway, Kosten-Grund).
- **Kosten:** Ist Auto aus (Standard, bis einmal abgeglichen/aktiviert), ruft der Cron **nichts** für Rollen ab. Ist Auto an, läuft der Abgleich bei jedem Cron-Trigger (mindestens 2 Minuten Abstand); Cron-Takt z. B. `*/5 * * * *` für schnellere Vergabe (bestehende Stunden-Sperre für Todeswarnungen/finale Zuweisung bleibt).
- Rollen-Nachricht wird über `Setup-Marke: rollen` im Footer gefunden; Kanal über „rollen“ im Namen oder `DISCORD_ROLE_CHANNEL_ID`.

## Discord-Rollen (Übersicht)

| Rolle | Verwendung |
| --- | --- |
| 🎉・Gast | Nur Informationen + Lobby + Community-Gaming sichtbar (keine gildeninternen Kanäle) |
| 🌱・Rekrut, ⚔️・Mitglied, 👻・Gefallener (Staff), 👑・Gildenleitung | Dürfen Rollen per Reaktion holen |
| ⚔️・DPS, 🛡️・Tank, ❤️・Heal, 🔮・Support, 🧩・Fill | Selbst wählbare Rollen per Reaktion |

**Gast-Sichtbarkeit:** In `discord-setup.config.mjs` sind die Kategorien ⚔️・ZVZ, 💬・COMMUNITY und 🎧・VOICE für `gast` auf `VIEW_CHANNEL` verboten; in VOICE sind nur `🔊・lobby` und `🎮・community-gaming` für Gäste freigegeben; ℹ️・INFORMATIONEN bleibt sichtbar, 🛡️・LEITUNG ist ohnehin nur für Staff. Discord erlaubt **keine** rollenbasierte Sperre der serverweiten Mitgliederliste/Online-Anzeige – Gäste sehen aber keine Mitglieder in versteckten Sprachkanälen; die Server-Mitgliederliste selbst lässt sich nur serverweit (nicht pro Rolle) einschränken.

## Worker-Routen

| Route | Methode | Auth | Zweck |
| --- | --- | --- | --- |
| `/prio` | GET/POST | Mod-Key | Prio 0–10, Waffen, Anmeldezahlen (`save`/`remove`/`sync`/`newRound`; Alt-Endpunkte für Reaktions-Runden bleiben) |
| `/manual` | GET/POST | Mod-Key | Manuelle Zuteilungen (`save`/`clear`/`syncDiscord`) |
| `/roles` | GET/POST | Mod-Key | Rollen per Reaktion (`sync`/`enable`/`disable`) |
| `/discord/interactions` | POST | Ed25519 (`DISCORD_PUBLIC_KEY`) | Discord PING + Dropdown-Anmeldung `tf_signup` |
| `/roster` | GET | Mod-Key | Event-Daten inkl. `manual[]`, `discordSignups[]` und Discord-Anmeldern als Spieler |

- `/health` zeigt `prio`; Worker-Version `2026-12-19-4`.
- Kein neues KV-Binding nötig; neue optionale Variablen: `DISCORD_PUBLIC_KEY` (Pflicht für Dropdown), `DISCORD_ROLE_CHANNEL_ID`, `DISCORD_GUILD_ID`.

## Kosten / Last (freie Worker-Version)

- **Ungenutzt = keine Abfragen:** Prio-Seite liest nur KV (`/prio`, `/roles` Status); kein Discord-Abruf im Hintergrund, kein Prio-Cron.
- **Rollen per Reaktion:** Cron nur aktiv, wenn Auto an und einmal gebunden; sonst 0 Discord-Aufrufe.
- **Comp-Anmeldung:** Der Interaktions-Endpoint wird nur von Discord aufgerufen, wenn jemand im Dropdown wählt (kein Polling); `/comp`-Updates passieren wie bisher beim Planen.
- Optional: Cron-Trigger auf `*/5 * * * *` stellen, wenn Rollenvergabe schneller als stündlich sein soll (Todeswarnungen/finale Zuweisung bleiben durch die 55-Minuten-Sperre stündlich).

## Grenzen / Hinweise

- Kein Discord-Gateway: Dropdown nutzt Interaktionen, Rollen-Reaktionen werden gepollt (Cron/manuell), nicht in Echtzeit.
- Discord-Mitgliederliste lässt sich nicht pro Rolle verstecken (siehe Gast-Hinweis).
- Interaktions-Endpoint muss im Developer Portal eingetragen und `DISCORD_PUBLIC_KEY` gesetzt sein, sonst antwortet der Endpoint mit 503/401.
- Alte Reaktions-Anmelde-Nachricht (`/prio newRound`, Kanal `📋・anmeldung`) wird nicht mehr gebraucht; das Discord-Setup legt den Kanal nicht mehr an (ein alter Kanal bleibt ohne `--prune` bestehen und kann gelöscht werden).

## Testprotokoll (19.12.2026)

- Worker `node --check` OK; Interaktionstest (Ed25519): PING → 1, ungültige Signatur → 401; `/comp` enthält Select-Menü `tf_signup` mit Waffen + Abmelden; Auswahl → ephemere Bestätigung, KV-Signup, Prio-Zähler +1, Nachricht zeigt `Discord-Anmeldungen (1)`; Ändern zählt nicht doppelt; zweiter Spieler +1; Abmelden entfernt Eintrag/Nachrichtenzeile; erneutes Anmelden zählt nicht doppelt.
- Rollen-Test: 5 Selbst-Rollen + 3 Freigabe-Rollen erkannt; Rekrut erhält DPS, Gast nicht, Gildenleitung Support; Reaktion weg entfernt nur selbst vergebene Rolle; manuell vergebene Rollen bleiben; deaktivierbar; `/roles` GET Status.
- Inline-JS + Discord-Setup-Validierung OK; Sicherungen `Backups/THE-FALLEN_2026-12-19_interactions_index.html`, `Backups/worker_2026-12-19_interactions.js`.

## Verwandt

[[02_Projekte/HTML-App/Dokumentation/Moderator-Roster|Moderator-Roster]] · [[02_Projekte/Discord-Setup/Projektübersicht|Discord-Setup]] · [[02_Projekte/HTML-App/Projektübersicht|Projektübersicht]]
