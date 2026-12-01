# Chestlog-Format (verifiziert)

Stand: 27.11.2026 · Quelle: `message222.txt` (100 Zeilen, Testlog einer anderen Kiste)

## Datei

- **Tab-getrennt**, alle Felder in `"..."`, eine Kopfzeile.
- **6 Spalten:** `Date`, `Player`, `Item`, `Enchantment`, `Quality`, `Amount`.
- Zeilen stehen **neueste zuerst**.
- 100 Zeilen = genau **eine Seite** (bestätigt das Seitenlimit).
- **Kein Komplett-Export:** Gildeninsel- und Gildentruhen liefern den Log nur seitenweise über „Copy" (~100 Zeilen). Mehrere Seiten aneinanderhängen; die Seite erkennt Kopfzeilen und dedupliziert. Der „Export log"-Eintrag aus Drittanbieter-Dokus hat sich am Gildeninsel-Chest nicht bestätigt (Test 01.12.2026).

```text
"Date"	"Player"	"Item"	"Enchantment"	"Quality"	"Amount"
"11/27/2026 05:06:13"	"Relgok"	"Elder's Bridgewatch Cape"	"1"	"1"	"1"
"11/23/2026 19:32:49"	"Takumoto04"	"Travertine Block"	"0"	"1"	"-2240"
```

## Felder

| Feld | Format | Bedeutung |
| --- | --- | --- |
| `Date` | `MM/DD/YYYY HH:MM:SS` (US, 24 h) | lokale Clientzeit, **keine Zeitzone** |
| `Player` | Text | Akteur der Buchung |
| `Item` | englischer Name mit Tierpräfix | z. B. `Elder's …`, `Adept's …` |
| `Enchantment` | `0`–`4` | Verzauberung |
| `Quality` | `1`–`5` | Qualität |
| `Amount` | Ganzzahl, signiert | `+` Einlage, `−` Entnahme |

## Am Testlog verifiziert

| Prüfung | Ergebnis |
| --- | --- |
| Zeilen | 100 (eine Seite) |
| Unique Items | 45 |
| Item-Mapping über `LocalizedNames.EN-US` | **45 / 45 exakt im Dump** |
| Enchantment | 0, 1, 2, 3 (0–4 möglich) |
| Quality | 1–5 |
| Amount | −6.751 bis +8.991; Stacks üblich |
| Sortierung | absteigend, 62 verschiedene Sekunden |
| Exakte Duplikate | 0 |
| Netto negative Positionen | **24 von 48** → Log startet nicht bei 0 |

Beispiele für das Mapping:

| Log-Name | Unique Name |
| --- | --- |
| `Elder's Bridgewatch Cape` | `T8_CAPEITEM_FW_BRIDGEWATCH` |
| `Adept's Tome of Insight` | `T4_SKILLBOOK_STANDARD` |
| `Expert's Royal Helmet` | `T5_HEAD_PLATE_ROYAL` |
| `Master's Rift Glaive` | `T6_2H_GLAIVE_CRYSTAL` |
| `Silver Candelabrum` | `TREASURE_SILVERWARE_RARITY3` |
| `Travertine Block` | Ressource aus dem Dump |

## Parser-Regeln

1. **Echte TSV-Logik mit Quotes**, nicht `split('\t')` – sonst bleiben Anführungszeichen an den Feldern.
2. **Kopfzeile überall erkennen** und entfernen; bei Mehrseiten-Paste wiederholt sie sich.
3. **Datum explizit parsen:** `MM/dd/yyyy` (US). Bei deutschem Client zusätzlich `dd.MM.yyyy` und `dd/MM/yyyy` erkennen.
4. **Aufsteigend sortieren**, dann `Amount` summieren – die Datei kommt neueste zuerst.
5. **Item-Mapping:** exakter EN-Name → Dump; Fallback DE-Name; sonst `unbekannt` und manuell zuordnen.
6. **Key:** `UniqueName` + `@Enchantment` (z. B. `T8_2H_LONGBOW@1`); `Quality` separat speichern.
7. **Dedupe:** Hash der vollen Zeile. Bei identischen Buchungen in derselben Sekunde zusätzlich einen Occurrence-Zähler, damit zwei echte Stacks nicht zu einem werden.
8. **Mengen als Ganzzahl** lesen; keine Tausenderpunkte.
9. **Zeit unverändert** als lokale Zeit speichern; ohne Zeitzone nicht nach UTC umrechnen.

## Konsequenzen für die App

- **Icons:** `https://render.albiononline.com/v1/item/{UniqueName}@{ench}.png?size=64&quality={q}`.
- **Bestand:** über Quality aggregieren; die Detailansicht zeigt die Quality-Verteilung.
- **Historie:** `by` = Uploader (Leitung), `player` = Akteur aus dem Log. Getrennt anzeigen.
- **Ohne Basis:** nur Journal, kein Bestand. Die 24 negativen Positionen im Testlog beweisen, dass die Summe allein nicht der Truheninhalt ist.
- **Unbekannte Items:** nach einem Patch können neue Namen auftauchen; dann als `unbekannt` anzeigen und manuell mappen.

## Offene Punkte

1. **Datumsformat bei deutschem Client** – vermutlich `DD.MM.YYYY`; im Import eine Umschaltung anbieten.
2. **Zeitzone/Server** – das Log enthält keine; `Europe/Berlin` annehmen und die Zeit unverändert anzeigen.
3. **Identische Buchungen in derselben Sekunde** – Occurrence-Zähler statt einfachem Hash.
4. **Item-Namen nach Patches** – Fallback auf manuelles Mapping.

[[02_Projekte/HTML-App/Dokumentation/Regear-Lager|Regear-Lager]] · [[02_Projekte/HTML-App/Projektübersicht|Projektübersicht]]
