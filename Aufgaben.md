# Aufgaben – HTML-App

## Erledigt

- [x] Ordnerstruktur im Vault angelegt (`00_KI-System` … `05_Archiv`)
- [x] Leere Projekt- und Dokumentationsnotizen erstellt
- [x] [[AGENTS]] mit den Arbeitsregeln für OpenCode befüllt
- [x] `.gitignore` im Ordner `HTML-App` angelegt (siehe [[Technische-Notizen]])
- [x] Bestehende HTML-Datei als `Anwendung/index.html` abgelegt (v1.71.02, unverändert, Prüfsumme geprüft)
- [x] Sicherung des Originals in `Backups/The-Fallen_2026-11-11_original.html`
- [x] Git-Repository in `02_Projekte/HTML-App` angelegt (Branch `main`)
- [x] Erste Sicherung committet: `4f25e32` – „Erste vollständige Projektsicherung“ (11 Dateien)
- [x] Repository in GitHub Desktop geöffnet und gepusht (`origin/main` = `0d8350f`)
- [x] Versehentliches Unter-Repo `HTML-App/HTML-App` entfernt
- [x] Root-Duplikat `index.html` entfernt – Website wird aus `Anwendung/` gebaut
- [x] GitHub Pages aktiv (`https://the-fallen-zvz.github.io/ZvZ-Guides/`), Deploy über GitHub Actions
- [x] Rollen-Intro mit Link zur AlbionZvZ-Composition ergänzt

## Offen

- [ ] OpenCode mit dem Vault als Arbeitsverzeichnis öffnen und [[AGENTS]] beachten lassen
- [ ] Erste Teständerung an einer einzelnen Funktion durchführen und prüfen
- [ ] [[Bedienungsanleitung]] und [[Fehler]] mit Inhalten füllen
- [x] [[02_Projekte/HTML-App/Dokumentation/Regear-Lager|Regear-Lager]] umsetzen (HTML + Worker; Deploy/Secrets offen)
- [ ] Cloudflare-Worker deployen und Leitungs-Codes setzen (`LEAD_RELGOK`, `LEAD_AMAYANA`, `LEAD_TAKUMOTO`)
- [ ] Worker-Version `2026-12-02-9` deployen (Regear öffentlich lesbar, Schreiben nur Leitung, Comp-Zeilen mit Icons, UTF-8-Fix, mehrere Discord-Kanäle, Embed-Karten, Rechte-Check, Todeszahlen pro Battle, Einmal-Bericht, `/battles`, Multi-Killboard, Massenfilter 15–60)
- [ ] Nach dem Deploy prüfen: `/health` zeigt `2026-12-02-9`; `GET /regear` ohne Key liefert 200; `GET /discord/check?key=…` zeigt `ok:true` für beide Kanäle
- [ ] `GET /alerts?guild=…&report=1&force=1` postet die korrigierten Todeskarten in beide Kanäle
- [ ] Regear-Sollwerte und Rüstungsteile mit Relgok/Takumoto/Amayana abstimmen

## Hinweise

- Der Ordner `Backups/` ist über `.gitignore` von der Versionierung ausgenommen.
- `.obsidian/` bleibt unangetastet – OpenCode darf nur die Projektdateien bearbeiten.
- Vor der ersten Programmieränderung die HTML-Datei sichern.
