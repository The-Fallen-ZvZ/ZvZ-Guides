# Funktionen

Übersicht der Bereiche, die in `Anwendung/index.html` (v1.71.02) vorhanden sind. Quelle: Struktur der Datei selbst.

## Guide-Bereiche

| Bereich | Inhalt |
| --- | --- |
| ZvZ-Basics | Grundlagen des ZvZ |
| Comps | Comp-Übersicht mit Ablaufbeschreibungen |
| Rollen | Rollenvorgaben |
| Waffen & Battlemounts | Waffenliste, Battlemount-Bereich |
| Battlemounts | Detailansicht der Battlemounts (Q/W/E/F) |
| Buffs und Debuffs | Buff-/Debuff-Übersicht |
| Disarray | Disarray-Erklärung |
| Call-Glossar | Begriffe für Calls |
| Lootsplit & Regear | Lootsplit- und Regear-Berechnung |
| Regear-Lager | Bestand, Soll und Historie der Hideout-Tabs (öffentlich, Schreiben nur Leitung) |
| Erklärvideos | Videos inkl. Transkripte und YouTube-Links |
| VODs | VOD-Review-Bereich |
| Regelwerk | Regeln für Gildenmitglieder |
| Nachbesprechung | Auswertung nach dem Fight |
| Erweiterte Ansicht | Detailansicht |

## Werkzeuge

- **Suche** – durchsucht die Inhalte der Seite
- **Einstellungen** – gespeichert unter `tf-settings` in `localStorage` (u. a. Theme dunkel/hell/System, Rahmenbreite, Radius, Winterschnee, Schneestärke und Weihnachtsdeko)
- **Weihnachtsdeko** – dichte Lichterkette, Winterfest-Banner mit Countdown, Weihnachtsbaum mit Albion-Stern und Funkeln, Geschenke und Schneeboden; separat abschaltbar
- **Silvester-Overlay** – Vollbild-Overlay mit Countdown bis Mitternacht, Canvas-Feuerwerk und Neujahrsgruß ab 00:00; standardmäßig aus. Einschalten in **Einstellungen → Darstellung → „Silvester-Overlay“** (pro Gerät, öffnet sofort, erscheint bei jedem Seitenaufruf) oder für alle Besucher über `SILVESTER_AKTIV = true` im Skriptblock `SILVESTER-OVERLAY` (nur 31.12./01.01.); Vorschau über `?silvester=1` bzw. `?silvester=neu`. Ein- und Ausblenden sind überblendet (`silFadeIn`/`silBoxIn`/`silFadeOut`). Nach dem Schließen laufen die Raketen dezent auf der normalen Seite weiter (Canvas `#sil-fw.page-fw`, `z-index:40`); erst das Ausschalten in den Einstellungen beendet das Feuerwerk ganz (`Silvester.shutdown()`).
- **Dodge-Training** – Canvas-Minigame mit Meteor, Frostnova, Feuerwand, Giftpool und Powerups, früheres Minigame; **globale Wochen-Bestenliste** über den Worker (`/dodge`) mit 7-Tage-Countdown (Montag 00:00 bis Montag 00:00 Europe/Berlin) und 5.000.000 Silver für Platz 1, lokale Bestenliste als Zweitliste/Absicherung
- **Pixel Runner (Jump & Run)** – Canvas-Minigame im Winter-/Weihnachtslook mit **Kursmodus (Lernen)** und **Endlosmodus (konstante Schwierigkeit, globale Bestenliste)**: Der Kurs ist ~21.600 px lang, mit Gräben, Eiszapfen, Eisplattformen, horizontalen/vertikalen Schneeflocken-Sägeblättern, bröckelndem Eis, Zickzack-Turm, zwei Mauer-Puzzles sowie am Ende einer **reinen Eis-Block-Passage** (8 Plattformen) und einem **Geometry-Dash-Luftparcours** (6 Plattformen) bis zur Zielflagge (Ziel 21440); 16 Checkpoints, 150 Weihnachtskugeln mit Combo bis ×9, Medaillen S–C (S≤125 s, A≤160 s, B≤200 s), persönlicher Bestzeit-Geist. Im Endlosmodus (kein Ziel, fester Schwierigkeitsgrad auf Kurs-Endniveau, HUD/Banner „Passage“) kommen endlose Passagen aus **33 Modulen** (Boden-Gauntlets, Crumble-Brücken, Eis-Block-Passagen, Geometry-Dash-Türme, Mauern, Säge-Korridore, lange Kombi-Passagen sowie 26 neue: Treppen, Stepping-Stones, Zickzack, Doppel-Säulen, Doppel-Säge, Crumble-Brücke, Eisgarten, Stachel-Brücke, Pendel-Sägen, Inseln, Kletter-Mauer, Talfahrt, Slalom, Stachelfeld, Tunnel, Crumble-Treppe, Graben-Kette, Kompakt-Turm, Eis-Korridor, Sägeschlange, Präzision, Doppelmauer, Sprint, Himmelsbrücke, Hürden, Lochsprünge) – deutlich schwerer (schnellere Sägen, engere Lücken). **Ab 100 s Überlebenszeit im Endlosmodus bricht die „Höllenweihnacht“ los:** komplettes Inferno-Theme (Blutsonne, Feuerwand, Lava, Glut, Blitze, Krampus-Santa, verkohlte Welt, Feuerräder-Sägen, brennende Brakteere) plus zusätzliche Gefahren. **Neue Mehr-Mechaniken-Bestenliste** (`/endless`): Punkte = Distanz(m)×10 + Kugeln×75 + Combo×200 + Passagen×300 − Fehler×150, Preise **Platz 1 3 Mio., Platz 2 2 Mio., Platz 3 1 Mio. Silver** (6 Mio. gesamt), **globaler Platz-1-Geist** (Positionsproben des Wochen-Ersten, täglich gecacht, im Spiel als „👑 #1“ mitlaufend), Game-Over-Breakdown + Speichern. **Powerups wirft der Pixel-Santa beim Vorbeiflug ab** (fallen mit Schwerkraft, prallen an Plattformen/Mauern ab, müssen eingesammelt werden): **❤️ Leben** (+1 Herz bis max. 5), **🛡️ Schutzschild** (fängt den nächsten Schaden durch Eiszapfen/Säge ab – nicht bei Fall ins Aus oder Grinch-Treffer, der immer ein Leben kostet und an den letzten Checkpoint setzt), **🧲 Magnet** (zieht 10 s Kugeln im Umkreis an) – alles im Pixel-Weihnachtslook. **Grinch-Verfolger von links** mit konstanter Geschwindigkeit 175 px/s (nicht wegdrückbar, Spieler 265 px/s, rückwärts max. 2 s; springt hoch, wenn man in der Luft über ihm ist – Überspringen wird bestraft). Steuerung A/D ←/→, W/↑/Leertaste, R, Esc + Touch-Buttons. **Kreativ-Modus (nur Admin, `#admin-minigames` oder Start-Overlay):** kein Schaden/kein Leben-Verlust, Canvas-Badge „🧪 KREATIV“, keine Wertung/Speicherung. **Öffentlich erst ab 22.12.2026 12:00 spielbar, vorher nur für Admins testbar.** Siehe [[02_Projekte/HTML-App/Dokumentation/Minigames|Minigames]]
- **Minigame-Launcher** – das runde Icon rechts oben öffnet das **aktuelle Minigame** (Standard: Dodge-Training bis 22.12.2026 12:00, danach Pixel Runner); Direktlinks `#dodge`, `#runner`, `#minigame`
- **Gildenwappen** – Silber-Schild von AlbionZvZ im Header, auf dem Splash, im Winterfest-Banner und auf beiden Geschenkboxen; zusätzlich als Favicon
- **Feedback** – Feedback-Button mit Modal (Kategorie, Unterkategorie, Nachricht)
- **Changelog & Ideen** – Versionshistorie mit Download-Buttons je Version, Ideen-Bereich

## Moderatorenbereich

- **Live-Editor** – Inhalte direkt bearbeiten
- **Brainstorm (Waffen & BMs)** – Arbeitsfläche, u. a. mit eingebettetem Google Sheet
- **Changelog & Ideen** – Verwaltung der Einträge
- **Feedback-Übersicht** – eingegangenes Feedback (Login geschützt)
- **Minigames** – aktuelles Minigame verwalten/auswählen (Dodge-Training oder Pixel Runner), sofort oder zu einem Startzeitpunkt (z. B. heute 12:00), Verlauf und Reset; Worker-Route `/minigame`, lokaler Fallback. Siehe [[02_Projekte/HTML-App/Dokumentation/Minigames|Minigames]]
- **Roster-Brain** – Live-Anmeldungen zuweisen, „Build the Group" nach Wunsch und Historie; die finale Zuweisung auf AlbionZvZ wird stündlich in die Discord-Nachricht übernommen. Siehe [[02_Projekte/HTML-App/Dokumentation/Moderator-Roster|Moderator-Roster]]
- **Statistik** – Übersicht (7/30/90/Alles), Tode der letzten 3 Tage und **Battles** mit Gegner-Filter, Ergebnis und Battleboard-Link. Todeswarnungen im Discord nennen die exakten Tode des jeweiligen Fights. Siehe [[02_Projekte/HTML-App/Dokumentation/Moderator-Roster|Moderator-Roster]]

## Technischer Rahmen

- Eine einzige HTML-Datei mit eingebettetem CSS und JavaScript
- Persistenz im Browser über `localStorage`
- Keine Build-Tools, keine externen Abhängigkeiten außer eingebetteten Videos
