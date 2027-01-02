# dsh-essay-rubric-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den PTC-Standardmodus `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Lokales Offline-Plugin (nur lesend)
<!-- /automd:compat -->

## Überblick

`dsh-essay-rubric-check` ist ein lokales, schreibgeschütztes Offline-Plugin für DeepSeek Harness (DSH) für Fachberater, Lehrkräfte und Bewertungsteams. Es liest Aufsatz-Bewertungsraster im JSON- oder YAML-Format (Schülerkopf plus eine Zeile je Kriterium) und prüft mit 6 datengetriebenen Regeln (`ER-001` bis `ER-006`) Vollständigkeit von Kriterien und Niveaustufen, Punktobergrenzen, die rechnerische Summe gegenüber der Kopf-Gesamtpunktzahl, das Vorhandensein von Textbelegen bei bewerteten Zeilen, eindeutige Kriteriennummern sowie Kopfdaten.

![dsh-essay-rubric-check Werkzeugkarte](docs/assets/dsh-essay-rubric-check-tool-card-2026-12-13.png)

## Schnellstart

### 1. Plugin installieren

```bash
dsh plugin --profile <name> add dsh-essay-rubric-check
```

### Nach der Installation zuerst testen

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Mitgeliefertes Beispiel: `samples/quickstart/input/ER-001-unsafe.json`)*

### 2. Offline-Schnellprüfung ausführen

Paket bauen und mitgeliefertes Beispiel (`samples/quickstart/input/ER-001-unsafe.json`) ausführen:

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Erwartete Ausgabe: 1 `warn` (`ER-001`) und 0 `skipped`.

![Schnellstart-Screenshot](docs/assets/quickstart.png)

### 3. In einer DSH-Sitzung aufrufen

```text
Run essay_rubric_check on samples/quickstart/input/ER-001-unsafe.json.
```

## Kernfunktionen

- **6 Konsistenzregeln für Bewertungsraster (`ER-001`–`ER-006`)**: Prüft Kriterien-/Stufenbeschreibungen, Punktobergrenze (`score <= maxScore`), Zeilensumme gegen Kopf-`totalScore` (Toleranz `0.01`), `evidenceQuote` bei bewerteten Zeilen, eindeutige `criterionNo` sowie Schüler- und Rasterversions-Kopfdaten.
- **Datengetriebenes Regelpaket**: Alle Regeln liegen in `rules/essay-rubric-check.yaml` mit Ladezeitprüfung für Zitate und Schweregradgrenze (`derived-from-principle` begrenzt auf `warn`).
- **Transparente Skip-Ausweisung**: Fehlen auswertbare `score`-Zeilen oder `totalScore`, meldet sich `ER-003` mit Begründung in `skipped[]` statt still zu bestehen.
- **Flexible Eingabe & Erhalt der Originalspalten**: Akzeptiert `file`-Pfad oder Inline-`material` und ordnet zweisprachige Spaltenaliase unabhängig von Groß-/Kleinschreibung und Trennzeichen zu.

## Funktionsweise

![dsh-essay-rubric-check Ablaufdiagramm](docs/assets/dsh-essay-rubric-check-flow-v5-light.svg)

1. Lädt das JSON- oder YAML-Bewertungsraster aus `file` oder `material` innerhalb von `maxBytes`.
2. Normalisiert Kopf- und Kriterienfelder unter Beibehaltung originaler Spaltennamen und Zeilennummern.
3. Wertet `ER-001`–`ER-006` aus und schreibt Treffer in `issues[]` sowie nicht ausführbare Prüfungen in `skipped[]`.
4. Gibt einen `markdown`-Bericht, `reportJson` und `summary`-Zähler zurück.

## Befehle, Werkzeuge & Oberfläche

Das Plugin registriert 1 schreibgeschütztes (`R0`) Werkzeug in DeepSeek Harness:

| Werkzeug | Berechtigung | Zweck |
| --- | --- | --- |
| `essay_rubric_check` | `R0` (nur lesend) | Liest lokale JSON/YAML-Aufsatzraster und liefert zeilenweise Abweichungen und Zähler |

Vollständige Parameter, Feldzuordnungen und alle 6 Regeln stehen in [docs/configuration.md](docs/configuration.md).

## Konfiguration

Wichtige Konfigurationsoptionen im Überblick:

| Option | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/essay-rubric-check.yaml` | Pfad zur YAML-Regeldatei relativ zum Plugin-Stammverzeichnis |
| `disabledRules` | `string[]` | `[]` | Deaktivierte Regel-IDs (werden in `skipped` aufgeführt) |
| `onlyRules` | `string[]` | `[]` | Positivliste auszuführender Regel-IDs; leer führt alle aus |
| `skipNotes` | `string` | `""` | Optionaler Hinweis, der jedem `skipped`-Grund angehängt wird |
| `maxBytes` | `number` | `20971520` | Maximale Dateigröße für Material- und Regeldateien (Standard 20 MiB) |

Regelspezifische Optionen und Beispiele finden Sie in [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Nur lesend & offline**: Liest nur übergebene Rasterdateien oder Texte; ändert keine Originale, sendet keine Netzwerkanfragen und sammelt keine Telemetrie.
- **Keine Bewertung der Aufsatzqualität**: Prüft ausschließlich Arithmetik, Vollständigkeit und Zitatpräsenz im Raster, ohne den Aufsatztext zu lesen.
- **Keine Echtheitsprüfung von Zitaten**: `ER-004` prüft nur, ob `evidenceQuote` bei gesetztem `score` ausgefüllt ist; die Echtheit muss menschlich geprüft werden.
- **Eindeutige Nummern für mehrstufige Zeilen**: Vergeben Sie bei Aufteilung einer Dimension auf mehrere Zeilen unterschiedliche `criterionNo` oder deaktivieren Sie `ER-005`.

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den PTC-Standardmodus `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1` (reines ESM)
- **Referenzgrundlage**: *Lehrplanstandards Chinesisch der Oberstufe* und *Bewertungsvorschriften der nationalen Hochschulaufnahmeprüfung*

## Erweiterungen & fortgeschrittene Nutzung

- **Zusätzliche Pflicht-Kopffelder**: Fügen Sie `markedAt` in `ER-006` `fields` einer eigenen YAML-Datei hinzu und verweisen Sie per `rulesFile` darauf.
- **Regelauswahl pro Aufruf**: Übergeben Sie `only` (z. B. `["ER-002", "ER-003"]`) in den Werkzeugparametern.
- **Deinstallation**: `dsh plugin --profile <name> remove dsh-essay-rubric-check` ausführen oder den Eintrag aus dem Profile-Patch entfernen.

## FAQ

**1. Wie prüft `ER-003` die Gesamtpunktzahl?**
`ER-003` summiert `score` über alle Kriterienzeilen und vergleicht die Summe innerhalb einer Toleranz von `0.01` mit `totalScore`; bei fehlenden Werten erfolgt ein Eintrag in `skipped[]`.

**2. Erkennt `ER-004` ein erfundenes Zitat?**
Nein. Da das Plugin den Aufsatz selbst nicht liest, prüft es nur, ob das Belegfeld ausgefüllt ist.

**3. Werden Bewertungsbögen hochgeladen oder zwischengespeichert?**
Nein. Alles läuft lokal im Arbeitsspeicher ohne Netzwerk oder externe Speicherung.

## Ökosystem & Interoperabilität

Dieses Plugin gehört zur PerryLink-DSH-Familie und ergänzt `dsh-learning-gap-check` sowie `dsh-review-reply-check`. Alle 99 Plugins finden Sie in [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

### Lokale Entwicklung & Prüfung

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` führt `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` und `check:lockfile` aus.

### Lizenz

Lizenziert unter [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
