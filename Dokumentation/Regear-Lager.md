# Regear-Lager (Hideout)

Stand: 01.12.2026 · **eingebaut** · Deploy und Leitungs-Codes offen

Neue Moderatoren-Seite `#admin-regear`: Bestand der Hideout-Tabs **ZvZ Rekruten** und **ZvZ Abgabe (Mitglieder)**. Die Item-Liste und die Sollmengen legt die Gildenleitung einmalig selbst fest. Laufende Änderungen kommen über ein **Chestlog** (Upload oder Einzelbuchung) und stehen danach als **Historie-Feed** auf der Seite.

> [!success] Umgesetzt
> - `#admin-regear` mit `RL`-Modul in `Anwendung/index.html`
> - Katalog `Anwendung/regear-catalog.json` (4.992 Items, Icons vom offiziellen Renderdienst)
> - Worker `GET/POST /regear`, `POST /regear/auth`; Zustand in `FEEDBACK_TF`
> - Setup, Baseline, Chestlog-Import, Filter/Suche, Historie, Undo, Leitungs-Codes
>
> [!warning] Noch offen
> - Worker deployen und `LEAD_RELGOK`, `LEAD_AMAYANA`, `LEAD_TAKUMOTO` als SHA-256-Hex setzen
> - Wochenlauf mit 7 Tagen und Mehrseiten-Paste an einer echten Gildentruhe testen
> - Sollwerte und Rüstungsteile von der Leitung bestätigen lassen

## Ziel

| Frage | Entscheidung |
| --- | --- |
| Was zeigt die Seite? | Ist- und Sollbestand **je Item**, nicht je starrem Set |
| Wer richtet ein? | Nur Gildenleitung: **Relgok, Takumoto, Amayana** |
| Wer bucht? | Alle Mods (Ausgabe, Einlage, Korrektur); Setup nur Leitung |
| Wie kommt der Bestand rein? | Chestlog-Upload (CSV/TXT/Paste) **oder** Einzelbuchung |
| Was passiert beim Upload? | Neue Log-Zeilen werden erkannt, Vorschau → bestätigen → Bestand fortschreiben + Historie |
| Filter | `Alle Items`, `Waffen`, `Rüstungen`, `Capes & Food`, `Melee Clap`, `Loot`, Suche |
| Bilder | Offizieller Albion-Renderdienst, keine eigenen Screenshots |
| Kein Ziel | Kein Auslesen der Truhe im Spiel, kein Albion-API-Import, kein Zurückschreiben |

**Leitgedanke:** Kein festes „Heiler-Set", sondern eine frei konfigurierte Liste mit Sollmenge pro Item. Die Frage „für wie viele Spieler reicht es?" beantwortet die Seite über die **Soll-Lücken** und eine Deckungsquote.

## Zugriff und Sichtbarkeit

**Standard: nicht öffentlich.** Die Seite liegt im Admin-Bereich, die Daten kommen ausschließlich über `/regear` mit gültigem Mod-Key. Ohne Key antwortet der Worker `401`. Im statischen HTML steht kein Bestand, im `localStorage` wird nichts gespeichert.

Aber: Der Mod-Key ist ein **gemeinsames Passwort**, keine persönliche Anmeldung.

| Punkt | Konsequenz |
| --- | --- |
| Wer den Key hat | sieht und ändert alles – alle Mods, aber auch jedes Mitglied, dem der Key weitergegeben wird |
| `by` im Log | ist eine Angabe, keine kryptografische Identität; technisch fälschbar |
| Key im Browser | liegt in `sessionStorage`, wird als `?key=` gesendet → kann in History, Logs oder über Referrer auftauchen |
| GitHub Pages | die Seite ist öffentlich, die Daten sind es nicht; der Key bleibt ein Cloudflare-Secret |

**Härtung, die ich ohnehin einbaue:**

- `Cache-Control: no-store` auf allen `/regear`-Antworten (kein Cloudflare-/Browser-Cache).
- Key zusätzlich als `Authorization: Bearer …` akzeptieren, damit er nicht zwingend in der URL steht.
- `Referrer-Policy: no-referrer` auf der Seite.
- Keine Bestandsdaten in Fehlermeldungen oder im HTML.

**Optionen, falls euch das nicht reicht:**

| Variante | Aufwand | Wirkung |
| --- | --- | --- |
| **A – gemeinsamer Key** (empfohlen) | keiner | Mitglieder ohne Key sehen nichts; Mods teilen sich den Zugang |
| **B – öffentliche Ampel** | ½ Tag | eigener Endpunkt liefert nur „73 % gedeckt", keine Items und kein Log |
| **C – echte Personen-Rollen** | 1–2 Tage | Cloudflare Access oder Discord-Login; persönliche Tokens, Setup nur für die Leitung, fälschungssichere Historie |

Für euch reicht A. B lohnt sich nur, wenn Mitglieder den Regear-Stand sehen sollen, ohne Details zu verraten. C erst, wenn euch die Nachvollziehbarkeit pro Person wichtig wird.

### Und im Spiel?

Auch in Albion sieht **nicht jeder** das Chestlog:

- **`View Chest Logs`** ist ein eigenes Gildenrecht (seit Percival Patch 2, Juli 2019, von `Manage Banks` getrennt). Üblicherweise haben es Offiziere.
- Zusätzlich kann der **Co-Owner eines Bank-Tabs** dessen Log sehen.
- Ein normales Mitglied mit `User`-Zugriff darf Items nehmen und geben, aber **nicht** das Log öffnen.
- Sichtbar ist nur das Log von Truhen, auf die man Zugriff hat.
- Das Spiel zeigt etwa **100 Zeilen pro Seite** und hält das Log nicht unbegrenzt; kopiert wird über **Log → Copy**.

Damit ist das Website-Log nicht redundant: Es führt die Historie dauerhaft, auch nachdem das Spiel alte Zeilen weggeworfen hat, und es bleibt auf den Mod-Kreis beschränkt.

### Wer darf ändern?

Der Mod-Key bleibt der **Lese-Schlüssel**. Schreiben dürfen nur die drei Leitungs-Codes – serverseitig geprüft, nicht nur im HTML versteckt.

| Variante | HTML-Aufwand | Cloudflare | Autor im Log | Bewertung |
| --- | --- | --- | --- | --- |
| Name nur im UI auswählen | 5 Min. | 0 | nein | **kein Schutz** |
| Ein gemeinsamer Lead-Key | 30 Min. | 0 | nein | einfach, aber nicht personenscharf |
| **Persönliche Codes (Worker-Secrets)** | 1–2 Std. | **0 KV** | **ja** | **empfohlen** |
| Persönliche Codes im KV | 2 Std. | 1 Read/Write | ja, ohne Deploy rotierbar | okay |
| Cloudflare Access | 2–4 Std. | 0 | ja, echte Identität | nur wenn die Seite ohnehin auf Cloudflare liegt |
| Discord-OAuth | ~1 Tag | Session | ja, Rollen aus Discord | später |

**Empfohlener Weg – drei persönliche Codes:**

1. Jeder der drei bekommt einen langen Zufallscode (z. B. 48 Hex-Zeichen).
2. In Cloudflare liegen nur die **SHA-256-Hashes** als Secrets: `LEAD_RELGOK`, `LEAD_AMAYANA`, `LEAD_TAKUMOTO`. Die konkreten Hashes und die lokale, verschlüsselte Ablage stehen in [[00_KI-System/Sicherheit/Leitungs-Codes|Leitungs-Codes]] (außerhalb des öffentlichen Repos).
3. Die Seite fragt einmal pro Gerät **Name + Code** ab und merkt ihn lokal.
4. Jede Schreibaktion sendet `X-Lead-Name` und `X-Lead-Code`; der Worker hasht und vergleicht.
5. `by` im Log kommt aus dem **verifizierten Namen**, nicht aus dem Request-Body.

Das kostet **keine KV-Operationen** und keinen zusätzlichen Request – nur einen SHA-256 pro Schreibvorgang. Die UI blendet Knöpfe für Nicht-Leitung aus, aber der Riegel sitzt im Worker. Der Mod-Key allein darf lesen, nicht korrigieren.

**Grenzen:** Wer den Live-Editor missbrauchen kann, könnte theoretisch Codes im Browser abgreifen. Für euer Vertrauensmodell ist das kein Thema; wenn doch, führt der Weg über Cloudflare Access oder Discord-OAuth mit HttpOnly-Cookie. Codes lassen sich jederzeit durch ein neues Secret ersetzen.

## Item-Bilder – ohne eigenen Screenshot-Aufwand

Albion hat einen offiziellen, öffentlichen Renderdienst. AlbionZvZ nutzt mit hoher Wahrscheinlichkeit genau diesen – niemand screenshottet 1.000 Items.

```
https://render.albiononline.com/v1/item/T8_2H_LONGBOW@1.png?size=64&quality=1
```

| Teil | Bedeutung |
| --- | --- |
| `T8_2H_LONGBOW` | Unique Name aus dem Spiel |
| `@1` | Enchantment 0–4 (Teil der ID) |
| `?size=64` | 1–217 px |
| `?quality=1` | 1 Normal … 5 Masterpiece (für Regear: 1) |

- Getestet am 27.11.2026: **30 von 30** Waffen-IDs liefern `200 image/png`, auch mit `@1`, `@2`, `@3`.
- Die ID wird **nicht geraten**, sondern aus dem offiziellen Item-Dump gezogen (`ao-data/ao-bin-dumps`, 12.255 Einträge; EN/DE-Namen inklusive).
- Im UI: 40-px-Icon, kleiner Badge `8.1` unten rechts, `loading="lazy"`, Fallback-Platzhalter mit Tierzahl bei Netzfehler.
- Kein Download in den Vault nötig; der Browser cached die Icons. Für Offline-Betrieb später optional ein lokaler Icon-Cache.

Beispiele (so sehen sie live aus):

![Longbow 8.1](https://render.albiononline.com/v1/item/T8_2H_LONGBOW@1.png?size=64&quality=1)
![Hallowfall 8.1](https://render.albiononline.com/v1/item/T8_MAIN_HOLYSTAFF_AVALON@1.png?size=64&quality=1)
![Spiked Gauntlets 8.1](https://render.albiononline.com/v1/item/T8_2H_KNUCKLES_SET3@1.png?size=64&quality=1)
![Permafrost Prism 8.1](https://render.albiononline.com/v1/item/T8_2H_ICECRYSTAL_UNDEAD@1.png?size=64&quality=1)

## Datenmodell

Frei konfigurierbare Positionen statt fester Sets:

```json
{
  "version": 42,
  "tabs": {
    "rekruten": {
      "label": "ZvZ Rekruten",
      "items": [
        {
          "id": "T8_2H_LONGBOW@1",
          "name": "Longbow",
          "tier": 8,
          "ench": 1,
          "target": 11,
          "groups": ["melee-clap", "clap-dd"],
          "mode": "regear"
        }
      ]
    },
    "abgabe": {
      "label": "ZvZ Abgabe (Mitglieder)",
      "items": [
        {
          "id": "T8_2H_CLEAVER_HELL@1",
          "name": "Carving Sword",
          "tier": 8,
          "ench": 1,
          "target": null,
          "groups": ["loot"],
          "mode": "loot"
        }
      ]
    }
  },
  "stock": {
    "rekruten": { "T8_2H_LONGBOW@1": 7 }
  },
  "baseline": {
    "rekruten": { "at": "2026-11-27T13:00:00Z", "by": "Relgok" }
  },
  "log": [
    {
      "id": "20261127T142112-a7f3",
      "ts": "2026-11-27T13:21:12Z",
      "tab": "rekruten",
      "type": "import",
      "by": "Relgok",
      "note": "Chestlog KW 48",
      "read": 24,
      "new": 18,
      "duplicates": 6,
      "changes": [
        { "item": "T8_2H_LONGBOW@1", "delta": -2 },
        { "item": "T8_MAIN_HOLYSTAFF_AVALON@1", "delta": 3 }
      ]
    }
  ]
}
```

- `target: null` = reine Bestandsführung ohne Soll (typisch für Loot).
- `mode`: `regear` (Soll + Deckung) oder `loot` (nur Menge).
- `id` enthält Tier und Enchant; `Longbow 8.0` und `Longbow 8.1` sind getrennte Positionen.
- `groups` sind Tags; Filter sind gespeicherte Regeln darüber.
- `stock` ist der aktuelle Ist-Stand, `log` die unveränderliche Historie mit Vorher/Nachher.
- Jede Import-Zeile wird mit Datum, Spieler, Item, Enchantment, Quality und Amount gespeichert; `changes` ist nur die aggregierte Anzeige.
- `baseline` ist die einmalige Bestandsaufnahme mit Zeitstempel; importiert werden nur Log-Zeilen **nach** diesem Zeitpunkt.
- Import-Zeilen werden über einen Hash aus Datum + Spieler + Item + Menge dedupliziert (`regear:seen:<tab>`), damit derselbe Upload nicht doppelt zählt.
- Log-Typen: `setup`, `import`, `out`, `in`, `move`, `count`, `undo`.

## Einmaliges Setup (Gildenleitung)

Ein Assistent unter **Regear → Einrichten**:

1. **Tab wählen** (Rekruten / Abgabe).
2. **Basisitem suchen und hinzufügen** – z. B. „Longbow"; im Picker **Tier T4–T8** und **Verzauberung 0–4** per Segment wählen. Icon und Name aktualisieren live. Jede Setup-Zeile hat danach eigene Tier- und Enchant-Selects.
   Alternativ **Liste einfügen**: eine Zeile pro Item im Format `Name;Tier;Ench;Soll;Gruppe`, z. B. `Longbow;8;1;11;melee-clap`. Vorschau, Fehlerzeilen und Duplikat-Schutz inklusive.
3. **Sollmenge** eintragen (`0` = beobachten, leer = kein Soll).
4. **Gruppe/Filter** pro Zeile per Dropdown zuweisen: `Keine`, `Loot`, `Melee Clap`, `Loot + Melee Clap`. Die Kategorie-Filter `Waffen`, `Rüstungen`, `Capes & Food` brauchen keine Gruppe – sie kommen aus dem Item-Typ.
5. **Speichern** → ein `setup`-Eintrag in der Historie, mit Autor.

| Detail | Lösung |
| --- | --- |
| Identität | Beim Login Namen wählen (Relgok/Takumoto/Amayana/…), in `localStorage` merken; der Mod-Key bleibt gemeinsam |
| Rechte | Setup und Schreiben nur für die Leitungs-Allowlist, serverseitig geprüft; andere Mods lesen |
| Tier/Enchant | Picker mit Segmenten T4–T8 und 0–4; bestehende Zeilen per Select änderbar; Key = ID + `@Enchant` |
| Sammel-Liste | `Name;Tier;Ench;Soll;Gruppe` je Zeile; akzeptiert Basisname, vollen Namen oder ID; Vorschau und Fehlerzeilen |
| Tab wechseln | „In den anderen Tab verschieben" bewegt Items + Bestand; Quell-Tab wird geleert, Ziele zusammengeführt; Historien-Eintrag |
| Bulk | CSV-Import der Soll-Liste, „Duplizieren", „Soll = Comp-Anzahl × Faktor" |
| Katalog | 4.992 Items aus dem Dump (EN/DE); die Auswahl zeigt für Ausrüstung T4–T8, für Mounts/Loot die vorhandenen Stufen |
| Änderbarkeit | Jederzeit; Soll-Änderungen werden geloggt, Bestand bleibt unberührt |

## Startvorschlag aus der Melee-Clap-Comp

Die Leitung muss nichts bei null anfangen. Als **Vorschlag** (nicht automatisch übernommen): Referenz-Comp mit 41 Slots, Soll = `ceil(Comp-Anzahl × 1,5)`, mindestens 2. Die Zahlen sind editierbar.

| Item | ID (T8) | In der Comp | Vorschlag Soll |
| --- | --- | --- | --- |
| Longbow | `T8_2H_LONGBOW` | 7 | 11 |
| Demonfang (Offhand) | `T8_MAIN_DAGGER_HELL` | 7 | 11 |
| Hallowfall | `T8_MAIN_HOLYSTAFF_AVALON` | 6 | 9 |
| Exalted Staff | `T8_2H_HOLYSTAFF_CRYSTAL` | 2 | 3 |
| 1H Mace | `T8_MAIN_MACE` | 4 | 6 |
| 1H Hammer | `T8_MAIN_HAMMER` | 1 | 2 |
| Great Arcane Staff | `T8_2H_ARCANESTAFF` | 1 | 2 |
| 1H Arcane Staff | `T8_MAIN_ARCANESTAFF` | 2 | 3 |
| Malevolent Locus | `T8_2H_ENIGMATICORB_MORGANA` | 2 | 3 |
| Carving Sword | `T8_2H_CLEAVER_HELL` | 1 | 2 |
| Damnation Staff | `T8_2H_CURSEDSTAFF_MORGANA` | 1 | 2 |
| Incubus Mace | `T8_MAIN_MACE_HELL` | 1 | 2 |
| Realmbreaker | `T8_2H_AXE_AVALON` | 1 | 2 |
| Shadowcaller | `T8_MAIN_CURSEDSTAFF_AVALON` | 1 | 2 |
| Spiked Gauntlets | `T8_2H_KNUCKLES_SET3` | 1 | 2 |
| Dreadstorm Monarch | `T8_MAIN_MACE_CRYSTAL` | 1 | 2 |
| Earthrune Staff | `T8_2H_SHAPESHIFTER_KEEPER` | 1 | 2 |
| Staff of Balance | `T8_2H_ROCKSTAFF_KEEPER` | 1 | 2 |
| Stillgaze Staff | `T8_2H_SHAPESHIFTER_CRYSTAL` | 1 | 2 |
| Dawnsong | `T8_2H_FIRE_RINGPAIR_AVALON` | 1 | 2 |
| Permafrost Prism | `T8_2H_ICECRYSTAL_UNDEAD` | 1 | 2 |
| 1H Nature Staff | `T8_MAIN_NATURESTAFF` | 1 | 2 |
| Oathkeepers (Alternative) | `T8_2H_DUALMACE_AVALON` | 1 | 1 |
| Galatine Pair (Alternative) | `T8_2H_DUALSCIMITAR_UNDEAD` | 3 | 3 |
| Heavy Mace (Alternative) | `T8_2H_MACE` | 1 | 2 |
| Icicle Orb (Alternative) | `T8_ARTEFACT_2H_ICEGAUNTLETS_HELL` | 1 | 1 |
| 1H Holy Staff (Alternative) | `T8_MAIN_HOLYSTAFF` | 1 | 1 |
| Grovekeeper (Alternative) | `T8_2H_RAM_KEEPER` | 1 | 1 |
| Venom Basilisk (Battlemount) | `T7_MOUNT_ARMORED_SWAMPDRAGON_BATTLE` | 1 | 1 |

**Rüstung, Capes, Potions, Food** stehen nicht in der Comp-Übersicht (nur Waffen). Diese Positionen muss die Leitung einmal festlegen – üblich sind Kopf/Brust/Schuhe/Cape/Offhand plus 2–3 Potions und Food je Spieler. Die Seite schlägt nichts davon automatisch vor.

## Chestlog-Upload (Buchungsjournal, kein Bestandsfoto)

Wichtig: Das Albion-Chestlog ist ein **Journal aus Einlagen und Entnahmen**, kein aktueller Bestand. Eine Zeile enthält Zeit, Spieler, Item, Enchantment, Quality und Menge mit Vorzeichen.

### So kommt es aus dem Spiel

**Gildentruhe / Gildeninsel / öffentliche Truhe:**

1. Truhe öffnen → **Log**.
2. Filter auf `ANY`, Timeframe auf `7 days` für den Wochenlauf (oder `4 weeks`, wenn du die Vergangenheit nachtragen willst).
3. Das **Kopier-Symbol** rechts neben `Amount` kopiert **nur die aktuelle Seite** (etwa 100 Zeilen).
4. Seite 1 kopieren → im Chestlog-Dialog **„Aus Zwischenablage anhängen"** → mit `>` zur nächsten Seite → wieder kopieren und anhängen → bis der Pfeil grau ist.
5. Alternativ alle Seiten untereinander in das Textfeld einfügen oder mehrere `.txt`-Dateien auswählen.

**Kein Komplett-Export:** Der in Drittanbieter-Dokus genannte „Export log"-Eintrag hat sich am Gildeninsel-Chest nicht bestätigt (Test 01.12.2026). Auch die Gildentruhe liefert nur die seitenweise Kopie. Verlass dich nicht auf einen Ein-Klick-Export.

Filter und Timeframe zwischen den Seiten **nicht ändern**. Von neu nach alt kopieren (Seite 1 → 2 → …), dann entstehen höchstens Doppelungen, keine Lücken. Die Seite entfernt doppelte Zeilen und wiederholte Kopfzeilen automatisch.

Das Log reicht maximal 4 Wochen zurück. Für den **Bestand** reicht eine einmalige Zählung als Basis plus der Wochenlauf; die komplette 4-Wochen-Historie braucht nur, wer die Vergangenheit nachtragen will. Neue Buchungen brauchen bis zu 2 Minuten, bis sie erscheinen.

### Mehrseiten-Paste

- Ein Textfeld nimmt beliebig viele Seiten am Stück; jede Kopie wird angehängt.
- Wiederholte Kopfzeilen (`Time Stamp`, `Player`, `Item`, `Amount`) und Seitenzahlen werden erkannt und ignoriert.
- Fortschritt: `Seite 3 erkannt · 287 Zeilen · 11 Duplikate`.
- Alternativ mehrere `.txt`-Dateien auf einmal hochladen; die Seite führt sie in Reihenfolge zusammen.
- Dedupe pro Zeile (Datum + Spieler + Item + Menge), damit Überlappungen an den Seitengrenzen nicht doppelt zählen.

Spalten der Spiel-Copy (tab-getrennt): `Date`, `Player`, `Item`, `Enchantment`, `Quality`, `Amount`. `Amount` ist positiv bei Einlage, negativ bei Entnahme.

Das Format ist am Testlog verifiziert: [[02_Projekte/HTML-App/Dokumentation/Regear-Chestlog-Format|Chestlog-Format]]. Wichtig: **45 von 45 Item-Namen** ließen sich direkt über `LocalizedNames.EN-US` aus dem offiziellen Dump zuordnen – kein manuelles Mapping für Loot nötig. Die Datei kommt **neueste zuerst**, das Datum ist US-Format (`MM/DD/YYYY`), und 100 Zeilen sind genau eine Seite.

### Warum nicht einfach überschreiben?

Das Spiel hält nur eine begrenzte Zahl Zeilen (etwa 100 pro Seite) und wirft ältere irgendwann weg. Ein Upload ist deshalb ein **Delta**, kein Snapshot:

- Dedupe über einen Hash aus Datum + Spieler + Item + Menge.
- Bereits importierte Zeilen werden übersprungen.
- Der Bestand wird je Zeile fortgeschrieben.
- Die Website behält die Historie dauerhaft, auch wenn das Spiel sie nicht mehr zeigt.

### Einmalige Basis

Vor dem ersten Import einmal **Bestand erfassen**: Ist-Zahlen je Position eintragen. Dabei wird `baseline.at` gespeichert. Importiert werden nur Zeilen **nach** diesem Zeitpunkt – sonst wüsste die Seite nicht, von welchem Startwert sie rechnen soll. Ohne Basis bleibt der Bestand als „unsicher" markiert.

Zeilen **vor** der Basis werden ignoriert, weil sie im gezählten Bestand schon stecken. Für den Fall, dass die Basis falsch gesetzt wurde, gibt es im Import-Dialog die bewusste Ausnahme **„Zeilen vor der Basis trotzdem anwenden"**. Sie ist mit einer Warnung versehen: Wer sie bei einer korrekten Basis benutzt, zählt ältere Buchungen doppelt.

### Ablauf

1. **Upload/Paste** der Spiel-Copy.
2. **Vorschau:** `24 Zeilen gelesen · 18 neu · 6 bereits importiert · 5 Items betroffen`, dazu je Item `±Delta`.
3. **Optionen:** unbekannte Items als neue Position übernehmen (Soll 0, Gruppe `Loot`); Zeilen vor der Basis ignorieren (Standard) oder per Ausnahme anwenden, wenn die Basis falsch ist.
4. **Bestätigen** → ein Historien-Eintrag pro Upload, Bestand fortgeschrieben.
5. **Rückgängig** als Gegenbuchung.

### Manuelle Buchungen bleiben

Für Fälle, die nicht im Log stehen (Umbuchung, Korrektur, Sonderfall) gibt es weiterhin `Ausgabe`, `Einlage`, `Korrektur`, `Verschieben`. Auch sie landen im selben Feed.

### „In andere Kiste"

Relgok nimmt ungespielte Items heraus und packt sie woanders hin. Das erscheint im Spiel als Entnahme; die Seite kann sie über Spielernamen + Notiz als **Umbuchung** markieren. Alternativ manuell: Typ `move` mit Ziel (Freitext) → Bestand sinkt, Historie zeigt `→ Andere Kiste`.

## Historie als Chat-Feed

Rechts (Desktop) bzw. einklappbar (Mobile) läuft ein Feed wie ein Chat:

```
(RL) Relgok · heute 14:21
     Chestlog KW 48 · 24 Zeilen, 18 neu, 5 Items betroffen
     −2 Longbow 8.1 · +3 Hallowfall 8.1 · −1 Permafrost      [aufklappen]

(BO) Boerse · heute 14:20
     −1 Longbow 8.1 · Chestlog (automatisch)

(TK) Takumoto · heute 13:58
     +2 Spiked Gauntlets 8.1 · Einlage
```

- **Suchleiste** über Spieler, Itemname, Notiz und Typ; Trefferzähler `x/y`.
- **Chestlog-Importe** sind aufklappbar: **„N Spieler · wer hat was"** zeigt je Spieler die Entnahmen/Einlagen. Der Worker behält die Details für die letzten 50 Importe; ältere Einträge behalten die aggregierten Item-Deltas.
- Jeder Eintrag mit Autor; Notiz optional.
- **Rückgängig** nur für den letzten eigenen Vorgang (10 s), sonst als Gegenbuchung.

## Oberfläche

```
Regear · Hideout            73 % gedeckt · 14 unter Soll     [Chestlog ↑]
[ ZvZ Rekruten  42 ] [ ZvZ Abgabe  118 ]

[Alle Items] [Melee Clap] [Loot] [Nur unter Soll ▢]      [Suche  /]

┌──────────────────────────────────────────────┬─────────────────────┐
│ 🏹 Longbow 8.1          7 / 11  ▓▓▓▓▓░░░  − + │  Historie          │
│ 🛡 Hallowfall 8.1       4 / 9   ▓▓▓░░░░░  − + │  ...                │
│ ⚔ Spiked Gauntlets 8.1 2 / 2   ▓▓▓▓▓▓▓▓  − + │                     │
└──────────────────────────────────────────────┴─────────────────────┘
```

- **Zahlen zuerst:** Ist/Soll groß und `tabular-nums`, Itemname normal, Icon 40 px.
- **Eine Akzentfarbe** für aktive Tabs/Buttons; Status nur grün `#5fd38a`, orange `#ffa94d`, rot `#ff6b6b`.
- Haarlinien statt Schatten, keine Verläufe, keine Torten. Fortschritt als dünner Balken.
- Desktop: Liste + 320-px-Historie. Mobile: gestapelt, Historie als Drawer.
- Kopf: Deckungsquote, Anzahl unter Soll, Stand-Uhrzeit, `Aktualisieren`, `Chestlog`.
- Zeilen: Icon, Name + Badge `8.1`, Ist/Soll, Balken, `−`/`+`; Klick öffnet Detail (Gruppen, letzte Bewegung, Notiz).
- Leerzustand: „Noch keine Positionen – Einrichten" (nur Leitung) bzw. „Noch kein Bestand – Chestlog hochladen".
- Tastatur: `/` Suche, `Esc` schließt, `Enter` bestätigt.
- Deep-Link: `#admin-regear?tab=abgabe&filter=melee-clap&q=longbow`.

## Filter und Suche

| Element | Verhalten |
| --- | --- |
| `Alle Items` | alle Positionen des Tabs |
| `Waffen` | Waffen und Offhands; Kategorie aus Item-ID/Katalog, nicht aus der Gruppe |
| `Rüstungen` | Kopf, Brust und Schuhe |
| `Capes & Food` | Capes, Bag, Mount, Potion, Food, Tome und Sonstiges |
| `Melee Clap` | alle Items mit Gruppe `melee-clap` |
| `Loot` | alle Items mit Gruppe `loot` |
| `+ Filter` | eigene Filter aus Gruppen/Items, von der Leitung gespeichert |
| Suche | Name, ID, Tier, Enchant; `8.1` findet alle 8.1er |
| `Nur unter Soll` | blendet gedeckte Positionen aus → Bedarfsliste |
| Sortierung | größte Lücke, Name, Tier, zuletzt geändert |
| Aktion | **Bedarfsliste kopieren** (Name + fehlende Menge) für Crafting/Einkauf |

Die drei Kategorie-Filter sind **dynamisch**: Sie sortieren jedes bereits zugewiesene Item anhand seiner ID/Katalogkategorie ein, auch wenn es keine passende Gruppe hat.

## Technik

| Route | Methode | Zweck |
| --- | --- | --- |
| `/regear?key=…` | GET | Zustand, Konfiguration, letzte 200 Log-Einträge |
| `/regear?key=…` | POST | `setup`, `out`, `in`, `move`, `count`, `undo` |
| `/regear/import?key=…` | POST | Chestlog anwenden; `dry=1` liefert nur die Vorschau |
| `/regear/export?key=…` | GET | CSV (Bestand oder Historie) |
| `/regear/template?key=…` | GET | CSV-Vorlage mit Soll und Ist |

- KV: `regear:state:v1`, Historie zusätzlich `regear:log:<yyyy-mm>`; letzte 500 Einträge online, ältere als Monats-Snapshot.
- `version` bei jedem Schreiben erhöhen; POST mit `baseVersion` → bei Konflikt `409` + aktueller Zustand.
- Serverseitige Validierung: bekannte ID, `qty ≥ 0`, kein negativer Bestand, Setup nur Allowlist.
- Kein neues KV-Binding, kein Cron, keine neuen Secrets; CORS wie bisher.
- Katalog und Icons clientseitig; der Worker liefert nur Zustand und Log.

## Einbau in `Anwendung/index.html`

| Stelle | Änderung |
| --- | --- |
| CSS | neuer Block `.rl-*` – **nicht** `.rg-*`, das gehört dem Gilde-Tab |
| Sidebar (~1476) | Link **Regear** nach *Statistik*, nur im Admin-Block |
| `go()` (~1509) | `rb-wide` mitnutzen |
| Renderer | `P['admin-regear'] = () => RL.page()` |
| Init | `I['admin-regear'] = () => RL.init()` |
| Modul | `RL` (Regear-Lager); `RG` ist bereits der Gilde-Tab |
| Editor-Ausnahme (~791) | `admin-regear` aus der Live-Editor-Liste nehmen |

Vorher Sicherung nach `Backups/`.

## Todoliste

### Phase 0 – Festlegen (½ Tag)

- [x] Testlog auswerten – Format, Item-Mapping und Seitenlimit sind verifiziert ([[02_Projekte/HTML-App/Dokumentation/Regear-Chestlog-Format|Chestlog-Format]])
- [ ] Gildeninsel/Gildentruhe: seitenweise Kopie + „Aus Zwischenablage anhängen" testen (kein Komplett-Export)
- [ ] Prüfen, ob Relgok das Gildenrecht **`View Chest Logs`** hat (sonst Co-Owner des Tabs)
- [ ] Bestätigen: Delta-Import mit Dedupe, davor eine einmalige Bestandsaufnahme
- [ ] Startliste und Sollmengen von Relgok/Takumoto/Amayana bestätigen lassen
- [ ] Tier-/Enchant-Konvention festlegen (8.0, 8.1, 7.1, gemischt?)
- [ ] Leitung-Allowlist und Namen für den Login festlegen
- [ ] Klären, ob „Abgabe" ein Soll braucht oder nur Ist zählt

### Phase 1 – Katalog und Bilder (1 Tag)

- [ ] Katalog aus dem Item-Dump erzeugen: ID, EN/DE-Name, Tier, Enchant, Kategorie
- [ ] Icon-Helper `icon(id, tier, ench)` + Badge + Lazy-Loading + Fallback
- [ ] Suchindex über Name/ID/Kategorie
- [ ] Test: 30 Waffen-IDs, alle Icons laden

### Phase 2 – Konfiguration (1–2 Tage)

- [ ] Setup-Assistent: Tab, Item hinzufügen, Soll, Gruppen
- [ ] Drei Leitungs-Codes als SHA-256 in Worker-Secrets (`LEAD_RELGOK`, `LEAD_AMAYANA`, `LEAD_TAKUMOTO`)
- [ ] Auth-Prüfung im Worker: `X-Lead-Name` + `X-Lead-Code`, `by` aus dem verifizierten Namen
- [ ] UI: Leitung entsperren, Schreib-Knöpfe für Nicht-Leitung ausblenden
- [ ] Test: Mod-Key allein → `403` bei jeder Schreibaktion
- [ ] CSV-Vorlage und Bulk-Import der Soll-Liste
- [ ] `setup`-Logeintrag mit Autor
- [ ] Startvorschlag Melee Clap als **editierbare** Vorlage (kein Auto-Import)

### Phase 3 – Bestandsansicht (1–2 Tage)

- [ ] Seite, Sidebar-Link, zwei Tabs
- [ ] Item-Zeilen mit Icon, Ist/Soll, Balken, Stepper
- [ ] Deckungsquote, „unter Soll", Sortierung
- [ ] Filter-Chips + Suche + `Nur unter Soll`
- [ ] Bedarfsliste kopieren
- [ ] Leer-, Lade- und Fehlerzustand

### Phase 4 – Chestlog (2 Tage)

- [ ] TSV-Parser für die Spiel-Copy: Datum, Spieler, Item, Enchantment, Quality, Amount (+/−)
- [ ] Mehrseiten-Paste und mehrere Dateien; Kopfzeilen und Seitenzahlen entfernen
- [ ] Fortschritt `Seite X · Y Zeilen · Z Duplikate`
- [ ] Item-Zuordnung inkl. Tier/Enchant/Quality und Mehrdeutigkeiten
- [ ] Dedupe per Hash; nur Zeilen nach `baseline.at` anwenden
- [ ] Vorschau: gelesen / neu / bereits importiert / betroffene Items + Delta
- [ ] Bestand fortschreiben; unbekannte Items optional als Loot-Position aufnehmen
- [ ] Ein Historien-Eintrag pro Upload, Buchungen aufklappbar
- [ ] Rückgängig als Gegenbuchung
- [ ] „Verschieben"/Umbuchung in andere Kiste
- [ ] Manuelle Ausgabe/Einlage/Korrektur weiterhin möglich

### Phase 5 – Historie (½–1 Tag)

- [ ] Chat-Feed mit Avatar, Zeit, Satz, Diff-Chips
- [ ] Aufklappbare Import-Einträge
- [ ] Filter und Suche
- [ ] CSV-Export

### Phase 6 – Feinschliff und Test (1 Tag)

- [ ] Mobile 360 px, Drawer, Tap-Ziele
- [ ] Tastatur und Fokus in Dialogen
- [ ] Konfliktfall `409`
- [ ] `node --check`, Headless-Test der Buchungen und des Imports
- [ ] Doku, Funktionen, CHANGELOG

### Phase 7 – Optional

- [ ] Discord-Warnung, wenn ein Soll längere Zeit unterschritten ist
- [ ] Screenshot-OCR für Chestlogs (nur wenn Relgok wirklich Bilder liefert)
- [ ] Öffentliche Ampel für Mitglieder
- [ ] Weitere Kisten als dritte/vierte Tabs
- [ ] Item-Preise und Regear-Wert in Silber

## Abnahmekriterien

1. Die Leitung kann Items und Sollmengen ohne Code ändern; jede Änderung ist geloggt.
2. Jedes Item zeigt ein Bild, ohne dass jemand Screenshots pflegt.
3. Der Mod-Key allein erlaubt **kein** Schreiben; nur die drei verifizierten Leitungs-Codes dürfen Setup, Import und Korrektur auslösen.
4. Ein Spiel-Chestlog zeigt vor dem Anwenden, wie viele Zeilen neu sind, und schreibt den Bestand genau einmal fort. Derselbe Upload ein zweites Mal ändert nichts – auch dann nicht, wenn mehrere Seiten mit wiederholten Kopfzeilen eingefügt wurden.
5. Ein Upload erzeugt **einen** Historien-Eintrag; die einzelnen Buchungen sind aufklappbar und dem Spieler aus dem Log zugeordnet.
6. Filter `Melee Clap`, `Alle Items` und Suche funktionieren kombiniert.
7. Kein negativer Bestand; Fehlbuchungen nur über Korrektur/Rückgängig.
8. Nach Reload und auf einem zweiten Gerät stimmen Bestand und Historie überein.
9. Bei 360 px ist alles ohne horizontales Scrollen bedienbar.

## Offene Fragen

1. Hat **Relgok** das Gildenrecht `View Chest Logs`? Wenn nicht: Co-Owner des Tabs oder Recht vom Gildenleader setzen lassen.
2. **Datumsformat und Zeitzone:** US-Format (`MM/DD/YYYY`) ist bestätigt. Wie sieht es bei deutschem Client aus, und reicht `Europe/Berlin` als Annahme, da das Log keine Zeitzone enthält?
3. Wie viele Seiten hat das 4-Wochen-Log, und wie oft wird hochgeladen (wöchentlich)?
4. Welche Tier/Enchant-Kombination wird eingelagert – 8.0, 8.1, 7.1?
5. Soll die „Abgabe" ebenfalls Sollmengen haben oder nur den Ist-Bestand zeigen?
6. Dürfen unbekannte Loot-Items automatisch als neue Position angelegt werden?
7. Wer darf außer Relgok/Takumoto/Amayana buchen?

[[02_Projekte/HTML-App/Projektübersicht|Projektübersicht]] · [[02_Projekte/HTML-App/Dokumentation/Moderator-Roster|Moderator-Roster]] · [[02_Projekte/HTML-App/Aufgaben|Aufgaben]]
