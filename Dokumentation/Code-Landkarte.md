# Code-Landkarte

Index der Anwendung `Anwendung/index.html`, damit Änderungen ohne komplettes Durchlesen möglich sind. Zeilennummern beziehen sich auf den aktuellen Stand (11.11.2026, v1.71.02, 1.422 Zeilen, 186.663 Bytes).

> Nach größeren Änderungen verschieben sich die Zeilen. Die Karte wird dann neu erzeugt.

## Roster-Brain 2.0 & manuelle Zuteilung (19.12.2026)

| Element | Ort |
| --- | --- |
| Anmelde-Dropdown | `signupOptionsFromParties()` in `RB`; `syncComp` sendet `signupOptions` an `/comp`; Worker hängt Select-Menü `tf_signup` + `Discord-Anmeldungen` an (`buildCompPayload`); Interaktionen `POST /discord/interactions` (Ed25519, `DISCORD_PUBLIC_KEY`) → `rb:dsignup:<scope>`; `/roster` merged Discord-Anmelder als Spieler (`discord: true`, Badge in `renderPlayers`) |
| Rollen per Reaktion | Worker `/roles`, `rb:roleroles:v1`, Cron `roleReactionCron`; Admin-Panel `renderRoles()`/`rolesSync()`/`rolesToggle()` in `PRIO` (`#pr-roles`) |
| Icons | globale `WEAPON_ICON_IDS` + `weaponIconHTML(w, cls)` direkt nach `WEAPON_CATS` (Albion-Item-Icons via `render.albiononline.com`, Fallback-Kürzel); CSS `.alb-ico*` |
| Roster-Design | CSS-Override-Block `Roster-Brain 2.0` vor `</style>` (Party-Fortschrittsbalken, Slot-Karten mit Icon + Rollenfarbe, `📌 manuell`, Avatare, Manuell-Leiste, Politur für Karten/Modals/Log) |
| Manuell-Leiste | Markup in `RB.page()`: `.rb-manbar` (`#rb-man-p`, `#rb-man-s`, Buttons `Zuordnen`/`Bank`/`Auto`/`Aus Discord übernehmen`/`Alle lösen`), `#rb-manmsg`, `#rb-manlist` |
| Manuell-Logik (`RB`) | State `manualAssign`, `manP`, `manS`, `manMsg`; Funktionen `normalizeManual`, `applyManualOverlay`, `setManualSlot`, `setManualBench`, `removeManualRule`, `persistManual`, `scheduleManualSave`, `manAssign`, `manBench`, `manAuto`, `manClear`, `manSyncDiscord`, `renderManual`; `place()`/Slot-×/Klick-Picker schreiben jetzt persistente Regeln; Overlay nach jedem `build()`, `applyData()` und `reloadComp()` |
| API | Konstante `ROSTER_MANUAL_ENDPOINT`; `/roster` liefert `manual[]`; `/manual` GET/POST (`handleManual`, `manualLoad`, `manualSave`, `manualSyncDiscord`, `manualApplyCommands`, `manualReapplyFinal`) |
| Final-Overlay | Worker `finalCompText(meta, roster, stamp, manual)` überschreibt finale Parteien mit manuellen Regeln; `syncOneFinal` nimmt `manualSig` in die Signatur auf |
| Discord-Kanal | `📝・zuordnung` in [[02_Projekte/Discord-Setup/Projektübersicht|Discord-Setup]] mit angepinnter Befehls-Hilfe |

## Prio & Discord-Anmeldung (neu, 19.12.2026)

| Element | Ort |
| --- | --- |
| Konstante `PRIO_ENDPOINT` | bei den anderen Worker-Endpunkten (`FEEDBACK_ENDPOINT`/`DODGE_ENDPOINT`) |
| CSS `.pr-*` | `<style>`-Block vor `</style>` |
| Admin-Seite `#admin-prio` | Sidebar-Link „Prio & Anmeldung“ (nur Admin), `go()` breit (`rb-wide`), Live-Editor ausgenommen |
| Modul `PRIO` | am Ende des Hauptskripts vor `P['admin-stats']`: `page()`, `init()`, `refresh()`, `sync()`, `newRound()`, `save()`, `remove()`, Listen-/Editor-Renderer, Albion-Waffenicons |
| Roster-Brain (`RB`) | `S.prioMap`, `prioRec()`, `prioNum()`, `loadPrio()`, Prio-Term in `scoreWeapon` `(prio−5)×1,8`, Anzeige auf Karte/Begründung/Hinweis |
| Worker | `/prio` GET/POST (`handlePrio`, `prioLoad`, `prioSyncSignups`, `prioStartNewRound`, `prioPublic`), KV `prio:state:v1`, kein Cron/Auto-Sync (Discord nur bei `sync=1`/`sync`/`newRound`), `/health` → `prio` |
| Doku | [[02_Projekte/HTML-App/Dokumentation/Prio-Anmeldung|Prio-Anmeldung]] |

## Link-Vorschau & Teilen (19.12.2026)

| Element | Ort |
| --- | --- |
| OG-/Twitter-Meta | `<head>` der `index.html`: allgemeiner Guide-Titel/-Beschreibung, `og:image` = `assets/guide-preview.png` (1200×630, Screenshot Startseite) |
| Share-Seiten | `Anwendung/share/<slug>/index.html` (20 Stück: `start`, `zvz-basics`, `comps`, `meta-vergleich`, `rollen`, `waffen-bms`, `erklaervideos`, `erweitert`, `buffs`, `disarray`, `call-glossar`, `castles`, `territories`, `outposts`, `open-world`, `regeln`, `lootsplit`, `regear-lager`, `vods`, `dodge-training`): eigene OG-/Twitter-Tags + Vorschaubild `assets/share/<id>.png`, leiten per `<meta http-equiv="refresh">` und `location.replace` auf `https://the-fallen-zvz.github.io/ZvZ-Guides/#<bereich>` um |
| Teilen-Button | Header `#share-btn` (vor Feedback): `SHARE_SLUGS`, `SITE_BASE`, `shareUrlForCurrentPage()` bei `$('#settings-btn').onclick`; kopiert Share-URL des Bereichs (sonst Direkt-URL mit Hash), Toasts `#tf-toast` + `tfToast()`; CSS `#tf-toast` vor `</style>` |
| Vorschaubilder | `assets/share/*.png` (19 Bereiche) + `assets/dodge-preview.png` (Dodge) + `assets/guide-preview.png` (Root/Start); 1200×630 |

## Meta-Vergleich (neu, 16.12.2026; Umbau 2.0)

| Element | Ort |
| --- | --- |
| CSS `.mv-*` | `<style>`-Block, direkt vor `</style>` |
| `MV_DATA` | vor `const P={`: kompakte Daten aus der zvzmeta-API (Europa, Stand 29.12.2026 01:35 UTC, Hash `f872433d747c08ed375cf2d1`; 7/14/28 Tage × `all`/`elite`, **10 Archetypen**; je Archetyp alle 32 Waffen-Picks in jedem Fenster; Details 14 Tage; Rollenmix je Raidgröße 10–60 aus `/api/v1/europe/comps`; 136 Waffennamen, Gilden-Index mit 61 Gilden) |
| `MV_SETS` | direkt nach `MV_DATA`: Sets aus den zvzmeta-Waffenseiten (16–30 Spieler, 14 Tage) – `items{}` (Ausrüstung), `spells[]` (Skills), `w{}` je Waffe: `b` Balancierte Builds `[Label, Build-Nr, [[Item, %] ×4], [SpellIdx ×4]]`, `d` Stil-Verteilung `[clap/brawl/kite, %, Parteien]`, `s` Stil-Loadouts `[Stil, Hauptstil, Parteien, Sieg %, Δ, Ø/Party, [[Item, %, SkillIdx, Alt-Item, Alt-%, Wechsel] ×4], [[Partner, %] ×4]]` |
| `MV_BUILDS` | direkt nach `MV_SETS`: Comp-Builds aus der zvzmeta-Detail-API (14 Tage, alle Parties, Stand 29.12.2026 01:35 UTC) – `items{}` (24 neue Namen v. a. Offhands), `pool[]` (107 Ausrüstungs-Items, Index), `a{Archetyp}`: `s` Sets je Rolle `[Rolle, Waffe, ×/Party, Ø/Party×10, Rollenanteil %, Kit bekannt, Kit gesamt, [[%, Beobachtet, HeadIdx, ArmorIdx, ShoesIdx, CapeIdx, OffhandIdx] ×≤4]]`, `t` typische 20er-Party `[Rolle, Waffe, HeadIdx, ArmorIdx, ShoesIdx, CapeIdx, OffhandIdx]`, `g` Gilden-Comps `[FightID, Tag, Gilde, Tag-Tag, Gegner, Ergebnis, Proven, Spieler, Kills, Team-Hit %, Hit-Abstand s, [[Rolle, Waffe, HeadIdx, ArmorIdx, ShoesIdx, CapeIdx]]]` |
| `MV_SOURCES` | direkt nach `MV_BUILDS`: weitere Build-Quellen (Stand 29.12.2026) – `pool[]` (104 Ausrüstungs-Items), `az` (AlbionZVZ Meta-Board Europa, 14 Tage, 18 Metas: `k/n/dmg/rk/np/sh/wr/sz/ks`, `sl` typische Party `[Waffe, Rolle]`, `gu` Top-Gilden `[Name, Parties, WR %]`, `ex` Gilden-Comp-Beispiele `[Gilde, Banner, Server, tMs, Ergebnis, Kills, Team-Hits, Rhythmus, Gegner, [[Waffe, Rolle, [OffIdx, HeadIdx, ArmorIdx, ShoesIdx, CapeIdx]]]]`, `w` je Waffe `[Ø/Party, Rollenanteil %, Slots, [[[GearIdx ×5], n] ×4], gesehen, mit Gear]`), `lib` (AlbionZVZ Comp-Bibliothek: `c` je Comp `[ID, Titel, Owner, Art, Tag, Parties[[BuildIdx]], Builds[[Name, Playstyle, Waffe, [OffIdx, HeadIdx, ArmorIdx, ShoesIdx, CapeIdx]]]]`), `other` (AlbionOnlineBuilds, AlbionOnlineGrind, AlbionOutpost: `[Titel, Waffe, [OffIdx, HeadIdx, ArmorIdx, ShoesIdx, CapeIdx]]`) |
| `MV` (IIFE) | direkt nach `MV_SOURCES`: `shell()`, `mount()`, `update()`, `openModal()`, `closeModal()`, `refreshModal()`, `searchText()`, `state`; Icons über `render.albiononline.com` (wie Regear-Lager; `icon(id, size, name)` auch für Ausrüstung/Offhands) |
| Seite `vergleich` | `P.vergleich:()=>MV.shell()`, `I.vergleich(){ MV.mount(); }`; Menüeintrag in `N`/`N_ALL` nach `comps`; breite Ansicht über `rb-wide` in `go()` |
| Interaktion | Filter (Zeitraum, Stichprobe, Stil, Reichweite, Sortierung), Gildenfilter + Suche, Größen-Chips 10–60, Detail-Modal je Archetyp (ESC/Backdrop schließt) |
| Waffenhäufigkeit (19.12.2026) | Abschnitt vor den Archetypen: `weaponFreq()` aggregiert die Waffen-Picks je Archetyp aus `win()` (gewählter Zeitraum/Stichprobe, alle 32 gelisteten Waffen, Parteien-gewichtet) zu Parteien-Anteil, Ø je Party und Archetyp-Anzahl; Cache-Key `period|cohort`; `weaponRowsHtml()`/`weaponsSectionHtml()`/`weaponCountText()`; Suche `#mv-weapon-search` (State `weaponSearch`, live nur `#mv-weapon-rows` neu; sucht auch Rollen, Archetypen und Set-Ausrüstung), Zeilenklick `data-act="weapon"` setzt State `weapon` → Filter in `filtered()`, Chip im Filterbereich; `searchText()` enthält Waffennamen und Ausrüstung für die globale Suche |
| Sets (19.12.2026) | Spalte „Set“ in der Waffenhäufigkeit (Button `data-act="set"`, State `set` → `setHtml(id)` in `.mv-setrow`) und im Modal „Waffen im Archetyp“ (Button `data-act="mset"`, State `mset`, `refreshModal()`; Modal-State `modalId`); Helfer `setGearLine()`, `setBuildHtml()`, `setStyleHtml()`, `setSearchNames()`; CSS `.mv-set*` |
| Comp-Builds & Gilden-Sets (21.12.2026) | Daten `MV_BUILDS` (Stand 21.12.2026 01:35 UTC, 14 Tage/alle Parties) + `MV_DATA.details` für die 10 Archetypen nachgezogen; Modal: „Typische 20-Spieler-Party“ mit kompletten Set-Chips (`.mv-kitchip`/`kitIcons()`), Sektion „Builds der Comp – Sets je Rolle“ (`seatCardHtml()`, `.mv-build*`), „Gewonnene Gilden-Comps“ mit Spalte Sets (Button `data-act="gset"`, State `gset`, `guildCompHtml()`, `.mv-gc*`, nach Rolle gruppierte Spieler-Sets); `itemName()` nutzt `MV_BUILDS.items` für Offhands; `searchText()` enthält die neuen Item-Namen |
| Weitere Build-Quellen (21.12.2026) | Daten `MV_SOURCES`: AlbionZVZ Meta-Board (Europa, 14 Tage, 5.220 Parties, 18 Metas), AlbionZVZ Comp-Bibliothek (14 öffentliche Comps inkl. 3 eigener), AlbionOnlineBuilds (13), AlbionOnlineGrind (20, S4TZ), AlbionOutpost (20, S4TZ), AlbionCompo nur Link; Abschnitte nach den Archetypen (`azSectionHtml()`, `libSectionHtml()`, `otherSectionHtml()`); Modals über `state.modalKind` (`azModalHtml()`, `libModalHtml()`, `otherModalHtml()`, `modalInner()`, `openSrcModal()`), Aktionen `src-az`/`src-lib`/`src-other`; Helfer `srcKit()`, `srcKitTitle()`, `srcOrder()`, `kitRoleRows()`, `azRole()`, `AZ_ROLE`; CSS `.mv-src-*`, `.mv-ex*` |
| Datenstand | alles neu gezogen am 29.12.2026: Archetyp-Statistik/Waffenhäufigkeit + Detail-Abschnitte + Comp-Builds/Gilden-Sets + Waffenseiten-Sets (`MV_SETS`, 83 Waffen, 16–30 Spieler, 14 Tage): 29.12.2026 01:35 UTC; AlbionZVZ Meta-Board (5.220 Parties, 18 Metas) / Comp-Bibliothek (14 Comps): Stand 29.12.2026; AlbionOnlineBuilds (9.4.2026), Grind/Outpost (S4TZ, Dez 2025) statisch; Quellenangabe im `<details>`-Block der Seite |

## Regear-Lager (neu, 01.12.2026)

| Bereich | Ort |
| --- | --- |
| CSS `.rl-*` | `<style>`-Block, direkt nach den `.rg-*`-Regeln |
| Modul `RL` | vor `P['admin-stats']`, am Ende des Hauptskripts |
| Seite | `#regear` (öffentlich); `P`/`I` am Ende der Datei registriert, `#admin-regear` leitet um |
| Katalog | `Anwendung/regear-catalog.json` (4.992 Items, EN/DE) |
| Worker | `/regear`, `/regear/auth`; Zustand `regear:state:v1` in `FEEDBACK_TF` |

Die Datei ist durch Roster-Brain, Gilde, Statistik und Regear deutlich gewachsen. Die Zeilenangaben unten stammen aus v1.71.02 und verschieben sich entsprechend.

## Roster-Brain (neu, 13.11.2026)

| Zeile     | Element                                             |
| --------- | --------------------------------------------------- |
| 185–275   | CSS `.rb-*`, `main.rb-wide`, breites Layout         |
| 279       | `ROSTER_ENDPOINT`                                   |
| 744       | Editor-Seitenliste ohne `admin-roster`              |
| 1401      | Sidebar-Link „Roster-Brain"                         |
| 1434      | `go()`: `main` bekommt `rb-wide` auf dieser Seite   |
| 1486–2196 | Modul `RB` (Engine, Picker, Live-Polling, Historie) |
| 2198      | `P['admin-roster']`, `I['admin-roster']`            |

Worker: `Worker/roster.js` (Route `/roster`, siehe [[02_Projekte/HTML-App/Dokumentation/Moderator-Roster|Moderator-Roster]]).

## Grobe Gliederung

| Bereich | Zeilen | Inhalt |
| --- | --- | --- |
| `<script>` (Kopf) | 4–28 | Theme-Bootstrap aus `localStorage`, läuft vor dem ersten Rendern |
| `<style>` | 29–184 | gesamtes CSS (~78 Regeln), Theme über CSS-Variablen |
| Markup | 185–221 | Splash, Sidebar, Container, Feedback-Modal, Buttons |
| `<script>` (Haupt) | 222–1422 | Einstellungen, Feedback, Editor, Daten, Views, Navigation |

## Ablauf & Navigation

| Zeile | Element | Zweck |
| --- | --- | --- |
| 758 | `closeSplash()` | Titelbild ausblenden |
| 759 | `$`, `A` | Kurzformen für `querySelector` / `querySelectorAll` |
| 760 | `T(h, r)` | Tabellen-HTML erzeugen |
| 761 | `L(a)` | Listen-HTML erzeugen |
| 762 | `D(t, b, o, s, i)` | einklappbares `<details>` – Grundbaustein aller Inhalte |
| 1328 | `getText(id)` | Seite als Klartext für den Suchindex |
| 1329 | `X` | Suchindex über alle Seiten |
| 1330 | `nv`, `m` | Referenzen auf Navigation und Hauptcontainer |
| 1332 | `renderSidebar()` | Menü links aufbauen, Admin-Punkte nur bei Login |
| 1363 | `go()` | Routing über `location.hash`; rendert `P[id]` oder `customContent[id]` und ruft `I[id]()` |
| 1416 | `#settings-btn` | setzt `location.hash = '#settings'` |

## Moderator-Zugang

| Zeile | Element | Zweck |
| --- | --- | --- |
| 764 | `isAdmin` | Status aus `sessionStorage` |
| 765 | `adminLogin()` | **einzige** Abfrage: Mod-Key einmal eingeben, per `GET /?key=…` prüfen, in `sessionStorage.feedbackModKey` merken |
| 795 | `adminLogout()` | löscht `isAdmin` und `feedbackModKey` |

## Seiten-Renderer (`P`, ab Zeile 926)

| Zeile | Key | Seite |
| --- | --- | --- |
| 927 | `start` | Startseite mit Hero |
| 928 | `admin` | Moderatorenbereich |
| 929 | `admin-feedback` | Feedback-Übersicht |
| 930 | `admin-editor` | Live-Editor |
| 931 | `admin-brainstorm` | Brainstorm (Google Sheet) |
| 937 | `settings` | verweist auf `renderSettings()` (426) |
| 938 | `basics` | ZvZ-Basics |
| 963 | `comps` | Comps inkl. Composition-Link |
| 982 | `buffs` | Buffs und Debuffs |
| 990 | `disarray` | Disarray inkl. Rechner |
| 995 | `rollen` | Rollen (Intro mit AlbionZvZ-Link) |
| 1004 | `weapons-bms` | Waffen & Battlemounts (`renderWeaponsContent()` 1171) |
| 1029 | `videos` | Erklärvideos |
| 1045 | `erweitert` | Erweiterte Ansicht |
| 1059 | `glossar` | Call-Glossar |
| 1060 | `castles` | Castles (TODO-Status) |
| 1061 | `terris` | Territories (TODO-Status) |
| 1062 | `outposts` | Outposts (TODO-Status) |
| 1063 | `open-world` | Open World |
| 1064 | `regeln` | Regelwerk |
| 1065 | `lootsplit` | Lootsplit & Regear |
| 1073 | `review` | Nachbesprechung |
| 1080 | `vod` | VODs |
| 1081 | `changelog` | Changelog & Ideen mit Download-Buttons |

## Init-Funktionen (`I`, ab Zeile 1179)

| Zeile | Key | Funktion |
| --- | --- | --- |
| 1180 | `settings` | `initSettings()` (475) |
| 1181 | `admin-editor` | `initAdminEditor()` (675) |
| 1182 | `basics` | Party-Größen-Umschalter |
| 1183 | `comps` | Comp-Umschalter |
| 1184 | `buffs` | Buff-/Debuff-Rechner |
| 1196 | `disarray` | Disarray-Rechner (`HS`, `BM_DATA`) |
| 1242 | `weapons-bms` | Waffen-/BM-Interaktion |
| 1281 | `admin-feedback` | `initAdminFeedback()` (607) |
| 1282 | `lootsplit` | Lootsplit-Rechner |
| 1283 | `review` | Nachbesprechung (`review_data`, `review_logs`) |
| 1317 | `changelog` | Download-Buttons, Filter |

## Einstellungen

| Zeile | Element | Zweck |
| --- | --- | --- |
| 230 | `SETTINGS_KEY` | `tf-settings` im `localStorage` |
| 231 | `DEFAULT_SETTINGS` | Theme, Rahmenfarbe/-breite, Radius, Akzent, Schriftgröße, Schnee (Standard Leise)/Intensität, Weihnachtsdeko |
| 234 | `loadSettings()` | laden |
| 245 | `saveSettings()` | speichern |
| 246–249 | `getEffectiveTheme`, `getDefaultBorderColor`, `getEffectiveBorderColor`, `getEffectiveAccent` | abgeleitete Werte |
| 251 | `applySettings()` | CSS-Variablen und `data-snow` setzen, Schnee aktualisieren |
| 277 / 291 | `hexToHsv()` / `hsvToHex()` | Farbumrechnung |
| 300 | `openColorPicker()` | Farbwähler |
| 422 | `settingRowHTML()` | Zeilenlayout |
| 426 | `renderSettings()` | Einstellungsseite (inkl. Winterschnee/Schneestärke) |
| 475 | `initSettings()` | anwenden und verdrahten |

## Winter-Design (Schneefall, 11.12.2026)

| Element | Zweck |
| --- | --- |
| `#snowfall` (Canvas im Body) | Vollbild-Overlay, `position:fixed`, `pointer-events:none`, `z-index:40` |
| `const Snow` (vor `loadSettings()`) | Kapselt Flocken, Animation und Zeichnen; exponiert nur `Snow.apply(settings)` |
| `DEFAULT_SETTINGS.snow` / `snowIntensity` | Standard `true` / `'normal'`; Stufen `light`, `normal`, `heavy` |
| `applySettings()` | setzt `data-snow` (CSS blendet Canvas aus) und ruft `Snow.apply()` |
| `drawAll()` / `frame()` | Zeichnen aller Ebenen bzw. Bewegungs- und Windschleife |
| Reduced Motion | App-Schalter deaktiviert den Schnee; `prefers-reduced-motion` wird bewusst ignoriert, damit der Effekt auch bei ausgeschalteten Windows-Animationen läuft |

## Weihnachtsdeko (11.12.2026)

| Element | Zweck |
| --- | --- |
| `data-xmas` (`on`/`off`) | zentraler Schalter aus `settings.xmas`; CSS blendet Lichter, Banner und Akzente aus |
| `.xmas-lights` | SVG-Garland in der Header-Unterkante, Aufbau in `initXmasLights()` |
| `initXmasLights()` | zeichnet Pfad, Halos und Glühbirnen passend zur Header-Breite; `ResizeObserver` + Resize-Debounce |
| `.xmas-tree` | großer Tannenbaum rechts, Inline-SVG; responsiv 360–440/260 px, `z-index:-1` |
| `.xmas-gifts` | zwei Geschenke links unten, Inline-SVG; 236/140 px, `z-index:-1` |
| `.xmas-ground` | fixe Schneebank am unteren Rand, Inline-SVG, `z-index:-1` |
| `assets/the-fallen-banner.svg` | Gildenwappen von AlbionZvZ (Silber-Rahmen + Symbol), Bilder als Data-URI eingebettet |
| `.guild-logo` | Wappen im Header; 40 px, mobil 34/30 px |
| `.splash-logo` | Wappen auf dem Splash; 132/100 px |
| `.xmas-hero-logo` | Wappen im Winterfest-Banner; 54/40 px |
| Baumspitze | klassischer fünfzackiger Goldstern (`url(#xtstar)`) mit Glow |
| Gildenwappen auf Geschenken | zwei `<image>`-Elemente im Geschenk-SVG (Rot und Petrol), verweisen auf `assets/the-fallen-banner.svg` |
| `.xt-light` / `.xt-spark` | pulsierende Baumlichter und acht versetzte weiße Funkelsterne |
| `.xmas-hero` / `xmasHeroHTML()` | Winterfest-Banner auf der Startseite inkl. Countdown und Kugel-SVG; wird in `P.start` eingesetzt |
| `#xmas-ambient` | fixer Gold-/Tannengrün-Schimmer hinter dem Inhalt |
| `.splash-xmas`, `header b::after` | kleine Schneeflocken-Akzente auf Splash und Header |
| `xmas` in `tf-settings` | Standard `true`; unabhängig von `snow` |

## Silvester-Overlay (21.12.2026)

| Element | Zweck |
| --- | --- |
| `SILVESTER_AKTIV` (Skript, ca. Zeile 1610) | Schalter für alle Besucher, Standard `false`; am 31.12. auf `true` setzen – aktiv nur am 31.12. und 01.01. (`inWindow`), einmal pro Tab (`tf-silvester-seen`) |
| `settings.silvester` / Schalter „Silvester-Overlay“ | Einstellungen → Darstellung, Standard `false` in `DEFAULT_SETTINGS`; an = Overlay sofort öffnen (`Silvester.open()`), aus = `Silvester.shutdown()` (Overlay zu + Feuerwerk aus); erscheint bei jedem Seitenaufruf (pro Gerät, ohne Datumsfenster) |
| `?silvester=1` / `?silvester=neu` | Vorschau ohne Schalter: Overlay mit Countdown bzw. Neujahrs-Moment (Finale) |
| `#silvester` (Markup ca. Zeile 1203, CSS ca. Zeile 535) | Vollbild-Overlay `z-index:10000` über Splash (9999) und Modals; `overflow:auto` mit zentrierter `.sil-card` |
| `.sil-stars`, `.sil-card`, `.sil-kicker`, `.sil-title`, `.sil-sub`, `.sil-count`, `.sil-unit`, `.sil-btn`, `.sil-x` | Sternenhimmel (CSS), Glas-Karte, Countdown-Kacheln, Gold-Button, Schließen-× |
| `sil-new` / `.sil-new` | Zustand „Neujahr“: Countdown aus, Titel in Gold, Pop-Animation |
| `Silvester` (IIFE) | Öffnen/Schließen, Tick (250 ms) bis Mitternacht, `setCountdown()`/`setNew()`, `tick()` löst am Zielzeitpunkt `FX.finale()` aus |
| `boot()` | zeigt das Overlay bei Vorschau, `settings.silvester === true` (immer) oder `SILVESTER_AKTIV && inWindow` (einmal pro Tab, `sessionStorage` `tf-silvester-seen`) |
| `scheduleMidnightWatch()` | öffnet am 31.12. um Mitternacht automatisch das Neujahrs-Overlay (bei `SILVESTER_AKTIV` oder aktivem Einstellungs-Schalter) |
| `close()` (Besucher schließt) | blendet weich aus (`.sil-out` / `silFadeOut` 0,42 s), setzt `tf-silvester-seen`, schließt den Splash mit (`closeSplash()`), startet `FX.toPage()` (Raketen bleiben auf der Seite), bestellt `scheduleMidnightWatch()` neu; nach 430 ms `on`/`sil-out` weg + `body.sil-open` frei |
| `shutdown()` | Ausschalten über die Einstellungen: Overlay sofort zu, Scroll frei, `stopMidnightWatch()`, `FX.stop()` (auch Seiten-Feuerwerk aus) |
| `FX` (Canvas `#sil-fw`) | Feuerwerk: Raketen + Partikel (Ring/Burst/Willow), `destination-out`-Fade für Leuchtspuren, `lighter`-Blend; pausiert bei verstecktem Tab (`visibilitychange`), `settings.reduceMotion` schaltet es ab (auch während der Laufzeit). `toPage()` → Canvas in den `body` (Seitenmodus, Intervall 1,7–3,2 s), `toOverlay()` → zurück ins Overlay; `sizeCanvas()` setzt die Größe nur bei Änderung (kein Neustart/Sprung beim Umhängen) |
| `#sil-fw.page-fw` | Seitenmodus des Canvas: `position:fixed; inset:0; z-index:40; pointer-events:none` (wie `#snowfall`); ausgeblendet bei `body.dodge-active` und im Druck |
| `.sil-out`, `silFadeIn` (0,6 s), `silBoxIn`, `silFadeOut` (0,42 s) | weicher Ein-/Ausblend-Übergang des Overlays (bei `data-motion="off"` sofort) |
| `body.sil-open` | sperrt den Seiten-Scroll, solange das Overlay offen ist |
| `@media print` | blendet `#silvester` und `#sil-fw` aus |

## Pixel Runner & Minigame-Verwaltung (21.12.2026)

| Element | Zweck |
| --- | --- |
| `#runner-modal` / `runnerGameMarkup()` | Modal für **Pixel Runner** (Jump & Run): Kopf mit Teilen-Link/Close, HUD (`#rn-time`, `#rn-fails`, `#rn-coins`, `#rn-combo`, `#rn-best` + `#rn-best-lbl`, `#rn-tier-wrap`/`#rn-tier` = „Passage“, `#rn-lives`, `#rn-pause`), Statistik-Chips `#rn-stats`, Canvas `#rn-canvas` + Overlay `#rn-overlay`, Help-Zeile, Touch-Buttons `#rn-touch` (`.rn-tbtn[data-rn-key]`), globale Endlos-Bestenliste (`#rn-scores-body`, `#rn-prize` P1/P2/P3, `#rn-count`, `#rn-ghost-note`, `#rn-global-note`) + lokale Kursliste (`#rn-local-body`, `#rn-clear`), Honeypot `#rn-trap-btn`/`#rn-trap-input` |
| Mauer-/Wandkollision (22.12.2026) | In `update()` nach der X-Bewegung: `kind:'wall'`-Plattformen schieben den Spieler seitlich heraus und setzen `p.vx=0`, wenn er vertikal in der Mauer steht (nicht oberhalb `p.y<=pl.y+2`); Landen auf der Mauer über die normale vertikale Plattformprüfung; Grafik in `drawWorld()` (Ziegel, Schneekappe, Weihnachtskranz). |
| `RunnerGame` (IIFE) | Spiel-Engine: `buildLevel()` (17 Bodenabschnitte inkl. geteiltem Endboden `18340–19280` + `20860–21560`, Eis-/Treppenplattformen, **5 bröckelnde Eisplattformen** `kind:'crumble'`, **2 solide Mauern** `kind:'wall'` mit Seitenkollision, Zickzack-Turm 15600–16480, Mauer-Puzzles bei 17480/19000, **Eis-Block-Passage E1–E8 + GD-Luftparcours GD1–GD6 (19340–20775, ohne Boden)** mit 18 Kugeln, 14 Stachelfelder (neu 21330), **4 vertikale + 17 horizontale Schneeflocken-Sägeblätter** (`sawPos()`; neu `21020–21260`), 16 Checkpoints (neu 19150, 20920), **150 Münzen** `coins`, Deko `decor` (Tannen/Geschenke/Schneewehen/Laternen), Ziel 21440, Ende 21600), Physik (Tempo 235, Sprung 560, Gravitation 1500 halten/2300 fallen, Coyote 0.09 s, Jump-Buffer 0.12 s), 3 Leben/Respawn am Checkpoint (setzt Crumble-Plattformen zurück), Tod durch Stacheln/Säge/Fall/Crumble, Combo (2,6 s Fenster, max ×9, Popups), **Bestzeit-Geist** (`tf-runner-ghost`), **Medaillen S–C** (`medalFor()`: S≤90 s, A≤115 s, B≤145 s, Perfekt ≥75 % Münzen), **Statistik** `tf-runner-stats`, Ziel = schnellste Zeit, Punkte inkl. Münzbonus (`scoreFor()`); Sprite `GUY_FRAMES` (12×16 Pixel, Santa-Mütze/Schal, Palette `GUY_PAL`), Winter-Himmel (`drawSky`: Gradient gecacht, Sterne, Mond, Polarlicht, Schneeberge, **Pixel-Santa-Zug `drawSantaSleigh()`** mit Schlitten, Geschenken, zwei Rentieren/Rudolph-Nase, Funkel-Spur), Tannen mit Lichtern, Schneefall 2 Ebenen), Winter-Umwelt (`drawWorld`: Pattern-Texturen `groundPat`/`icePat` in `ensurePatterns()`, Schnee, Eiszapfen, Zuckerstangen, Eiszapfen-Stacheln, Schneeflocken-Sägeblätter, Weihnachtskugeln), DPR max. 1.5, Partikel-Limit 160, HUD-Cache `_hud` in `updateHud()`; lokale Scores `tf-runner-scores`, Name `tf-runner-name`; Wochen-Board `/runner`; Guard (Token `rn1.`, Telemetrie v2, `showBlocked`); `init()`, `stop()`, `reload()` |
| Endlosmodus, Punkte-Bestenliste & Leben-Powerups (22.12.2026, Umbau 22.12.) | `gameMode` (`course`/`endless`); **konstante Schwierigkeit** `ENDLESS_FIXED_TIER=4`, `passageForX(x)=1+floor((x-1200)/1500)` nur als Passage-Zähler (HUD „Passage“, Banner „PASSAGE X“); `buildEndlessLevel()` + `extendEndlessTo()`/`addEndlessChunk()` mit Passage-Tasche `level.bag` `[ground, crumble, gd, wall, corridor, long, ice]` und Wiederholungssperre (`lastType`): `addGroundChunk` (2–8 Hazards), `addCrumbleChunk` (2–6 Crumble-Plattformen), **`addIceChunk`** (Eis-Block-Passage: 6–9 Plattformen `w=clamp(68-floor(tier*1.8),54,68)`, Lücken 52–68, y 300–414, Landeboden + Säge + Checkpoint), `addGdChunk` (7–9 Luftplattformen, `step 26, amp 50`, Crumble-Endplattform), `addWallChunk`+`placeWallPuzzle`, `addCorridorChunk`, `addLongChunk`; `pruneEndless()` (filtert auch `powerups`); `MAX_HP=5`; Powerups kommen seit 22.12. nur noch vom Pixel-Santa (siehe nächste Zeile); `endlessBreakdown()` (Punkte = Distanz×10 + Kugeln×75 + Combo×200 + Passagen×300 − Fehler×150), `lastEndlessBreakdown`, `stats.endlessBest` = Bestpunkte, `_hud.bestLbl` („Bestzeit“/„Bestpunkte“); Overlay-Buttons `rn-start`/`rn-endless`/`rn-switch-endless`/`rn-switch-course`; Game-Over-Breakdown + „In Bestenliste speichern“; `requestGuardToken()`/`submitGlobal()` auf `ENDLESS_ENDPOINT`, Token nur im Endlosmodus (`guardTokenPromise`); Kurs speichert nur lokal. | 
| Endlos-Module & Höllenweihnacht (22.12.2026) | `ENDLESS_MODS`-Registry (33 Einträge: ground/crumble/ice/gd/wall/corridor/long + 26 `mod*`-Funktionen `modStairs`, `modStepping`, `modZigzag`, `modWindow`, `modTwinSaw`, `modBrokenBridge`, `modIceGarden`, `modSpikeBridge`, `modPendulum`, `modIslands`, `modClimb`, `modDropDown`, `modSlalom`, `modSpikeField`, `modTunnel`, `modCrumbleStairs`, `modGapChain`, `modTowerShort`, `modIceCorridor`, `modSawSnake`, `modPrecision`, `modDoubleWall`, `modSprint`, `modSkyBridge`, `modHurdles`, `modPitHops`); Helfer `hardMul(level,tier)` (Sägen-Tempo ×1,14, in der Hölle ×1,16), `landGround`, `platC`, `sawH`, `sawV`; `addEndlessChunk()` zieht aus `Object.keys(ENDLESS_MODS)` und platziert bei `level.hell` mit 62 % eine Zusatz-Hängesäge; Höllen-Theme: `HELL_AT=100`, `hellTheme`, `hellIntro`, `hellT`, `hellGrad`, `hellGroundPat`, `hellIcePat`; Trigger in `update()` (`gameMode==='endless' && elapsed>=HELL_AT` → `level.hell=true`, Banner, Shake/Flash/Bursts); `drawHellSky()`, `drawHellSanta()`, `drawSky()`-Weiche, `ensurePatterns()` mit Höllen-Patterns, Theme-Farben in `drawWorld()`/`drawGrinch()`, Bildschirm-Effekte + Intro-Titel in `draw()` |
| Powerups vom Pixel-Santa (22.12.2026) | `level.powerups` (Kurs + Endlos) statt `lifeups`: `addPowerup(level,type,x,y)`; Konstanten `PU_GRAV=780`, `PU_R=9`, `PU_BOUNCE=0.42`, `MAGNET_TIME=10`, `MAGNET_RADIUS=190`, `SANTA_SPEED=78`, `SANTA_DROP_CD=10`, `SANTA_DROP_CHANCE=0.6`; im `update()`: Santa-Kreuzung über `p.x-camX` (Screen-x `((elapsed*SANTA_SPEED)%(viewW+520))-260`) → Drop (42 % Schild / 32 % Magnet / 26 % Leben) + Popup „Santa wirft ein Powerup ab!“; `updatePowerups(dt,p)` (Schwerkraft, Abprall an Plattformen/Böden und Mauern, Ruhe auf `restPlat`, ins Aus bei y>720, Einsammeln Radius ~20), `collectPowerup(it)` (Leben +1 bis 5 sonst +200; Schild `shieldOn=true`; Magnet `magnetT=10`); Zustand `shieldOn`, `magnetT` (in `resetRun()` zurückgesetzt); `hitPlayer()`-Schildzweig vor `hp--` (`shieldOn && cause!=='fall' && cause!=='grinch'`); Magnet zieht Kugeln im Kugel-Loop (`magnetT>0`, 480 px/s); `drawPowerup()` + `PU_PIX`-Pixelmatrizen (3-px), `drawPlayer()` mit Schild-Blase/Magnet-Aura, Status-Chips in `draw()`, `pruneEndless()` filtert `powerups` |
| Globale Endlos-Bestenliste & Geist (22.12.2026) | `ENDLESS_ENDPOINT` (`…/endless`), `LS_GGHOST='tf-runner-global-ghost'`; `renderGlobal()`/`loadGlobal()` (Top 20 von 50, Spalten #/Name/Punkte/Distanz/Kugeln, Vorwoche, Preise P1–P3), `ghostDayKey()` (Europe/Berlin-Tag), `renderGhostNote()`, `loadGlobalGhost(force)` (täglich gecacht, bei Rang 1 sofort neu), `ghostAt(gh,t)`; `drawWorld()` zeichnet im Endlosmodus den globalen Platz-1-Geist mit „👑 #1 Name“, im Kursmodus `ghost` (persönlicher Bestzeit-Geist); `runSamples` alle 0,08 s (max. 5000), Endlos-Submit sendet `ghost: runSamples.slice(0,3000)`; `fmtPts()` (de-DE) für Punkteanzeigen; `init()` lädt `loadGlobal()` + `loadGlobalGhost()`. |
| Grinch-Verfolger (21.12.2026, 22.12. konstant, 22.12. Sprung) | Variablen `grinchX`, `grinchY`, `grinchVy`, `grinchAir`, `grinchJumpCd`, `backTime`; Konstanten `GRINCH_SPEED=175`, `GRINCH_GAP=500`, `GRINCH_G=1900`, `GRINCH_JUMP_CD=0.35`, `SPEED=265`; in `update()`: Rückwärts-Timer (bei `dir<0`, ab 2,0 s `hitPlayer('grinch')`, sonst schneller Zerfall), `grinchX += GRINCH_SPEED*dt` **konstant**, **Sprung hoch zum Spieler** wenn `!p.onGround && p.y < GROUND_Y-18` und horizontal über ihm (`p.x ± w/2` in `grinchX-70 … +80`): `grinchVy = -min(980, sqrt(2*GRINCH_G*rise)*1.12)`, `rise = max(56, GROUND_Y-(p.y-4)+26)`, Schwerkraft `GRINCH_G`, Landung bei `grinchY>=GROUND_Y` + `grinchJumpCd`; Trefferprüfung mit aktueller Höhe (`p.y > grinchY-96 && p.y-p.h < grinchY`), Kontakt-/Rechteck-Treffer; Respawn `grinchX=cp.x-GRINCH_GAP` + Sprung-Reset; Kamera-Offset `.48`; GD-Türme: `n≤9`, `step 26/amp 50`, Landeboden `lastX+150`; Reset in `resetRun()`/`hitPlayer()`; `drawGrinch(c,grinchX,grinchY,t,close)` in `drawWorld()` (Bodenschatten auf `GROUND_Y`, angezogene Beine in der Luft), Offscreen-Augen/Warnbalken + rote Rand-Vignette in `draw()`; DOM-Warnung `#rn-grinch-warn` + CSS `.rn-grinch-warn` (in `updateHud()` gecacht als `_hud.grinch`; Texte inkl. „Grinch springt hoch!“ / „Grinch vor dir“) |
| Freigabe-Sperre | `canPlayRunner()` = aktuelles Minigame `runner` oder `isAdminUser()`; `openRunner()` blockt öffentlich vor Freigabe mit Toast (`mgFmtDateTime(startAt)`) und setzt `#runner` auf `#start` zurück; Admin-Test über `#admin-minigames` („Jetzt spielen“) oder `#runner`; Standardplan `MG_DEFAULT_STATE.startAt = 2026-12-22T12:00:00+01:00` (davor `prev='dodge'`) |
| `openRunner()` / `closeRunner()` | Modal öffnen/schließen, Hash `#runner`, Return-Hash `runnerReturnHash`, `copyRunnerLink()`, schließt ggf. das Dodge-Modal; `body.dodge-modal-open` + `body.dodge-active` werden mitgenutzt |
| Launcher `#dodge-fab` | öffnet das aktuelle Minigame (`openCurrentMinigame()`), zwei Icons `.fab-ico-dodge`/`.fab-ico-runner`, `data-game`, Label via `updateMinigameFab()`; Direktlinks `#dodge`, `#runner`, `#minigame`; `file://`-Weiterleitung angepasst |
| `TF_MINIGAME` / `loadMinigameState()` | aktueller Minigame-Zustand (Standard: `runner` ab `2026-12-22T12:00+01:00`, davor `dodge`); lädt `GET /minigame`, Fallback `tf-minigame-state` lokal; `currentMinigame()`, `applyMinigameState()`, Timer für geplanten Wechsel; `isAdminUser()`, `canPlayRunner()`, `mgFmtDateTime()` |
| Admin `#admin-minigames` / Modul `MG` | Minigame-Verwaltung (Mod-Login, `rb-wide`, Sidebar unter Weitere Admin-Seiten): Status, Karten Dodge-Training/Pixel Runner (Aktuell/Geplant), „Als aktuelles Minispiel setzen“ (Startzeitpunkt `datetime-local`, Standard nächste 12:00 `nextNoon()` / Sofort), „Jetzt spielen“ (Admin-Test auch vor Freigabe), Verlauf, Reset; nutzt `GET/POST /minigame?key=…`, lokaler Fallback bei altem Worker |
| CSS | `.rn-touch`, `#rn-canvas` (inkl. `image-rendering:pixelated`), `#rn-best`, `#rn-coins`, `#rn-combo`, `.rn-medal`, `.rn-rank`, `.rn-pb`, `.rn-run-stats`, `.dodge-fab .fab-ico*`, Minigame-Admin `.mg-*` (direkt nach dem Dodge-CSS-Block); `body.dodge-active` blendet Schnee-/Xmas-Deko der Seite aus und schaltet `backdrop-filter` des Modals ab; `body.dodge-active .xmas-lights/.xmas-hero/#xmas-ambient` ausgeblendet |
| Worker-Routen | `/endless` (Endlos-Bestenliste nach Punkten: GET/Archiv/`?ghost=1`/POST start/POST submit mit Ghost, KV `endless:w:<woche>:<hash>`, Token `en1.`), `/runner` (Legacy: Wochen-Bestenliste nach Zeit, KV `runner:w:…`), `/minigame` (öffentlich GET; Verwaltung GET/POST mit `key`, KV `minigame:state:v1`) |

## Dodge-Training (12.12.2026)

| Element | Zweck |
| --- | --- |
| `#dodge-fab` | festes Icon rechts unter dem Einstellungen-Zahnrad, außerhalb des Headers |
| `#dodge-modal`, `#dodge-modal-box` | Modal-Container für das Spiel |
| `openDodge()` / `closeDodge()` | Modal öffnen (Markup injizieren, `DodgeGame.init()`) bzw. schließen (`stop()`, Deko zurück) |
| `dodgeGameMarkup()` | HUD, Canvas, Overlay, Buffs, globale Bestenliste mit Countdown und Preis, lokale Liste in `<details>` |
| `DodgeGame` | IIFE mit rAF-Loop, Spieler, Hazards, Powerups, Partikeln, Pause und Cleanup |
| `DODGE_ENDPOINT` | Worker `/dodge` für die globale Wochen-Bestenliste |
| `loadGlobal()` / `renderGlobal()` | Wochenboard laden, Top 20 rendern, Vorwochensieger, Fehler-Fallback auf lokale Liste |
| `updateCountdown()` | Sekündlicher Countdown bis Wochenende (`#dg-count`), lädt bei 0 automatisch neu |
| `saveRun()` / `submitGlobal()` | Lokal speichern und Score per `POST /dodge` global eintragen (mit Run-Token + Guard-Telemetrie) |
| `scanGuardEnv()` / `guardIntegrityIssues()` / `guardBlockReason()` / `showBlocked()` | KI-/Bot-Schutz: Umgebungsprüfung (WebDriver, Automatisierungs-Objekte in window/document, `webdriver`-Getter-Manipulation, Headless, Software-Grafik); andere Navigator-Patches nur weich; blockiert Start mit „Nur für Menschen“ |
| `guardTick()` | Prüft während des Runs alle 600 ms auf harte Automatisierungsmerkmale und beendet den Lauf |
| `onDocPointerGuard()` | Seitenweite Pointer-Diagnose (`pressure=0` wird nur gezählt, blockiert nicht mehr) |
| `guardKeyDown()` / `guardKeyUp()` / `guardPointer()` | Erfasst echte Eingaben und Pointer-Sprünge (>220 px) |
| `guardTrapHit()` + `#dg-trap-btn` / `#dg-trap-input` | Versteckter Honeypot im Modal; Klick/Fokus/Eingabe markiert Automatisierung |
| `guardTelemetry()` / `evaluateAI()` | Bewertet Lauf (synthetische Events, harte Umweltmerkmale, extreme Maus-Sprünge, fehlende Steuerung); `guardSession` wird je Versuch zurückgesetzt, Telemetrie v2 mit konservativen Werten |
| `requestGuardToken()` | Holt beim Run-Start das signierte Einmal-Run-Token vom Worker (`POST /dodge {action:"start"}`) |
| `#dg-canvas`, `.dg-*` | Arena (16:10, mobil 1:1), HUD, Buffs, Overlays, Tabelle |
| `tf-dodge-scores` / `tf-dodge-name` | lokale Top 20 bzw. letzter Spielername |
| `body.dodge-active` | blendet Schnee, Baum, Geschenke und Schneeboden während des Runs aus |
| `body.dodge-modal-open` | sperrt den Seiten-Scroll und blendet das Icon aus |
| `meta[name="app-version"]` + Head-Script | Versionsschutz: vergleicht mit `version.json` und lädt bei Abweichung mit `?v=` neu; `file://`-Kopien werden beim Dodge-Start auf die Live-Seite umgeleitet |
| `Anwendung/version.json` | wird vom Pages-Workflow aus `app-version` erzeugt |
| Frostnova | `maxR` 100–170 px, `maxR`-Warnkreis, außerhalb des Kreises sicher |
| Powerups | Heal, Schild (ein Treffer), Zeitlupe, Punkte, Tempo; Chips in `#dg-buffs` |

## Feedback & Editor

| Zeile | Element | Zweck |
| --- | --- | --- |
| 224 | `FEEDBACK_ENDPOINT` | Worker-Basis-URL |
| 225 | `CUSTOM_CONTENT_ENDPOINT` | Worker `/content` |
| 536 | `FB_CATS` | Kategorien des Formulars |
| 546 / 560 | `openFeedback()` / `closeFeedback()` | Modal (öffentlich, ohne Key) |
| 607 | `initAdminFeedback()` | Liste per `GET /?key=…` |
| 666 | `customContent` | Overrides aus dem Editor |
| 675 | `initAdminEditor()` | Live-Editor, speichert per `POST /content` |

## Worker-Routen (Cloudflare)

| Route | Methode | Auth | Zweck |
| --- | --- | --- | --- |
| `/` | POST | nein | Feedback einsenden (Discord-DM + KV) |
| `/` | GET `?key=` | **MOD_KEY** | Feedback-Liste (JSON) |
| `/content` | GET | nein | alle bearbeiteten Seiten |
| `/content` | POST | `key` im Body | Seite speichern (`pageId`, `html`) |
| `/content` | DELETE | `key` im Body | Seite zurücksetzen (`pageId`) |
| `/dodge` | GET (optional `?week=YYYY-MM-DD`) | nein | Dodge-Wochenbestenliste (Top 50, Vorwoche, Start/Ende, Preis) bzw. Wochenarchiv |
| `/dodge` | POST `{action:"start"}` | nein (Rate-Limit 60/h/IP) | KI-/Bot-Schutz: signiertes Run-Token (HMAC, IP-gebunden, 30 min, Einmal-Nonce) |
| `/dodge` | POST | Run-Token + Rate-Limit je IP | Dodge-Score `{name, score, time, token, guard}` prüfen (Guard v1 und v2 akzeptiert; nur eindeutige Fälle werden abgelehnt) und als Wochenbestwert eintragen |
| `/runner` | GET | nein | Pixel-Runner-Wochenbestenliste (Top 50 nach Zeit aufsteigend, Vorwoche, Woche/Ende/Serverzeit/Preis); `?week=YYYY-MM-DD` Archiv (KV `runner:w:<woche>:<nameHash>`) |
| `/runner` | POST `{action:"start"}` | nein (Rate-Limit 60/h/IP) | signiertes Run-Token `rn1.` (HMAC, IP-gebunden, 30 min, Einmal-Nonce) |
| `/runner` | POST | Run-Token + Rate-Limit je IP | Lauf `{name, score, time, token, guard}` prüfen (Guard v2, Zeit ≤ Token-Alter + 1,5 s, Score 1–200.000, Zeit 0,1–3600 s) und schnellste Wochenzeit je Spieler speichern (Legacy) |
| `/endless` | GET | nein | Pixel-Runner-**Endlos**-Bestenliste: Top 50 nach Punkten (Rang: Punkte ↓, Distanz ↓, Zeit ↓), Preise P1 3.000.000 / P2 2.000.000 / P3 1.000.000 Silver, Vorwoche, Woche/Ende/Serverzeit; `?week=YYYY-MM-DD` Archiv; `?ghost=1` → `{ghost:{name,score,time,distance,samples}}` des Wochen-Platz-1 |
| `/endless` | POST `{action:"start"}` | nein (Rate-Limit 60/h/IP) | signiertes Run-Token `en1.` (HMAC `:endless-guard:v1`, IP-gebunden, 30 min, Einmal-Nonce) |
| `/endless` | POST | Run-Token + Rate-Limit 30/h/IP | Lauf `{name, score, time, distance, coins, combo, passages, deaths, token, guard, ghost?}` prüfen (`bad_score`, `bad_time`, `bad_stats`, `implausible_distance` (distance ≤ time×8+60), `implausible_score`, `time_exceeds_token`, `guard_token_used`), Ghost auf max. 4000 Proben `[t,x,y,face]` normalisieren, Wochenbestwert je Spieler (KV `endless:w:<woche>:<nameHash>`, TTL `DG_KEY_TTL`) speichern und Bestenliste zurückgeben |
| `/minigame` | GET | nein (mit `?key` Verwaltung) | öffentlich `{current, active, prev, startAt, serverNow}`; mit Mod-Key vollständiger Zustand + Spieleliste (KV `minigame:state:v1`) |
| `/minigame` | POST `?key=<mod-key>` | Mod-Key | `{action:"set", game:"dodge"\|"runner", startAt?, by?}` (Zukunft = geplant, sonst sofort) oder `{action:"reset"}`; Verlauf max. 20 |

## Daten & Konstanten

| Zeile | Konstante | Inhalt |
| --- | --- | --- |
| 223 | `BRAINSTORM_SHEET_URL` | Google Sheet für Brainstorm |
| 843 | `HS` | Disarray-Stufen je Spieleranzahl |
| 844 | `BM_DATA` | Battlemounts mit Disarray-Punkten |
| 845 | `PT` | Party-Größen |
| 846 | `MC_TEXT` | Einleitungstext Melee Clap |
| 848 | `SVG_TERR` | SVG-Grafiken für Territorien |
| 855 | `N` | sichtbare Navigation |
| 856 | `N_ALL` | komplette Navigation inkl. Unterseiten |
| 858 | `WEAPON_CATS` | Waffenkategorien, Farbklassen, Waffenlisten |
| 866 | `BM_CATS` | Battlemount-Kategorien |
| 872 | `WEAPON_CONTEXT` | Beschreibung je Waffe |
| 909 | `BM_CONTEXT` | Beschreibung je Battlemount |
| 926 | `P` | Seiten-Renderer |
| 1179 | `I` | Init-Funktionen |

## Externe Quellen

| Quelle | Verwendung |
| --- | --- |
| `docs.google.com/spreadsheets/…15bIvKIilpQZ8gCeoDKQvLAUTdTOk1y8v` | Brainstorm-Sheet |
| `cool-morning-ff55.lukashamann4.workers.dev` | Feedback (POST öffentlich, GET nur mit Key) |
| `…workers.dev/content` | Editor-Inhalte (POST/DELETE mit Key) |
| `albionzvz.com/g/the-fallen` (+ `/compositions/…`, `/vods`) | Composition, Sets, VODs |
| `youtube-nocookie.com/embed/Hd-rx34yN5Q` | Erklärvideo |

## Speicher im Browser

| Key | Speicher | Inhalt |
| --- | --- | --- |
| `feedbackModKey` | sessionStorage | Mod-Key, gesetzt beim Login |
| `isAdmin` | sessionStorage | Admin-Sitzung |
| `tf-settings` | localStorage | Einstellungen |
| `th` | localStorage | Theme-Kurzform für den Bootstrap |
| `fb-draft` | localStorage | Entwurf im Feedback-Formular |
| `review_data`, `review_logs` | localStorage | Nachbesprechung |

## Typische Änderungen – wo anfassen?

| Vorhaben | Stelle |
| --- | --- |
| Text auf einer Seite | jeweilige View in `P` (Tabelle oben) |
| neuer Menüpunkt | `N_ALL` (856), ggf. `N` (855), neue View in `P` (926), optional Init in `I` (1179) |
| Battlemount-Punkte | `BM_DATA` (844), `HS` (843) |
| Waffe ergänzen | `WEAPON_CATS` (858) + `WEAPON_CONTEXT` (872) |
| Glossar-Begriff | `GL_CAT` (796) |
| Feedback-Kategorien | `FB_CATS` (536) |
| Farben/Design | CSS-Variablen im `<style>`-Block (29–184) |
| neue Einstellung | `DEFAULT_SETTINGS` (231), `renderSettings()` (426), `applySettings()` (251) |
| Moderator-Anmeldung | `adminLogin()` (765) |
