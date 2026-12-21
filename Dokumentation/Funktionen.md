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
- **Pixel Runner (Jump & Run)** – Canvas-Minigame im Winter-/Weihnachtslook mit **Kurs- und Endlosmodus** (Endlos startet auf Kurs-Endniveau und eskaliert in Stufen mit wechselnden, längeren Passagen: Boden-Gauntlets, Crumble-Brücken, Geometry-Dash-Luftparcours, Mauer-Klettern, Säge-Korridore, lange Kombi-Passagen), **Leben-Powerups** drastisch reduziert (+1 Herz bis max. 5; Kurs nur 35 % Chance auf 1, Endlos nur selten nach Mindestabstand): Pixel-Art-Charakter mit Weihnachtsmütze läuft durch einen ~15.700 px langen Kurs mit Gräben, Eiszapfen, Eisplattformen, horizontalen/vertikalen Schneeflocken-Sägeblättern und bröckelndem Eis bis zur Zielflagge; dabei jagt ein **Grinch-Verfolger von links** (läuft mit konstanter Geschwindigkeit 175 px/s immer vorwärts, auch in der Luft und beim Rückwärtslaufen, nicht wegdrückbar; Spieler 265 px/s; Rückwärtslaufen max. 2 Sekunden, Stillstand wird bestraft); Zickzack-Plattformen und zwei Mauer-Puzzles mit Rechts-Links-Sprüngen; 3 Leben, 14 Checkpoints, 134 Weihnachtskugeln mit Combo bis ×9, Bestzeit-Geist, Medaillen S–C, persönliche Statistik, schnellste Zeit zählt; **globale Wochen-Bestenliste** über den Worker (`/runner`), lokale Bestenliste; Steuerung A/D ←/→, W/↑/Leertaste, R, Esc + Touch-Buttons. **Öffentlich erst ab 22.12.2026 12:00 spielbar, vorher nur für Admins testbar.** Siehe [[02_Projekte/HTML-App/Dokumentation/Minigames|Minigames]]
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
