<p align="center">
  <img src="assets/icon-128.png" width="80" height="80" alt="Tab-Tidy-Symbol">
</p>

<h1 align="center">Tab Tidy</h1>

<p align="center">Aus verstreuten Tabs werden übersichtliche Themengruppen.</p>

<p align="center">
  <a href="README.md">简体中文</a> · <a href="README.en.md">English</a> · <strong>Deutsch</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Chrome-102%2B-4285F4?style=flat-square" alt="Chrome 102 oder neuer">
  <img src="https://img.shields.io/badge/Manifest-V3-5F6368?style=flat-square" alt="Manifest V3">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-181717?style=flat-square" alt="MIT-Lizenz"></a>
</p>

<p align="center">
  <a href="#schnellstart">Schnellstart</a> · <a href="#gruppierungseinstellungen">Einstellungen</a> · <a href="#datenschutz-und-berechtigungen">Datenschutz</a> · <a href="https://github.com/jiands233/tab-tidy/issues">Problem melden</a>
</p>

---

**Tab Tidy** ist eine Chrome-Erweiterung mit Unterstützung für DeepSeek, OpenAI-kompatible APIs und Anthropic APIs. Sie gruppiert Web-Tabs im aktuellen Fenster nach Themen, entfernt doppelte Seiten und ermöglicht das Rückgängigmachen. Die Gruppen erscheinen direkt in der nativen Tab-Leiste von Chrome.

Aktuelle Version: **v1.5.1** ([alle Versionen](https://github.com/jiands233/tab-tidy/releases)). Erforderlich sind **Chrome 102+** und ein **API-Key des gewählten Dienstes**; bei lokalen Diensten kann der Key entfallen. Die Erweiterung ruft die konfigurierte API direkt auf, ohne eigenen Proxyserver.

## Schnellstart

1. [Erweiterung v1.5.1 als ZIP herunterladen](https://github.com/jiands233/tab-tidy/releases/download/v1.5.1/tab-tidy-v1.5.1.zip) und entpacken oder dieses Repository klonen.
2. `chrome://extensions` öffnen und den **Entwicklermodus** aktivieren.
3. **Entpackte Erweiterung laden** wählen und den Ordner mit `manifest.json` auswählen.
4. Tab Tidy über die Chrome-Symbolleiste öffnen. Für den voreingestellten DeepSeek-Dienst den Key eingeben und auf **保存** (Speichern) klicken; der Key wird vorher geprüft. Für andere Dienste **使用其他 AI 服务** (Anderen KI-Dienst verwenden) anklicken.
5. Zum gewünschten Fenster wechseln und auf **整理** (Ordnen) klicken.

Standardmäßig werden nur **nicht angeheftete, noch nicht gruppierte HTTP/HTTPS-Tabs im aktuellen Fenster** verarbeitet. Angeheftete Tabs, bestehende Gruppen und interne Browserseiten bleiben erhalten.

## KI-Dienst konfigurieren

**设置** (Einstellungen) öffnen und im Abschnitt **AI 服务** (KI-Dienst) den API-Typ wählen, API-Adresse, Modellname und Key eingeben und auf **保存** (Speichern) klicken. Der Key wird zuvor beim Dienst geprüft; ein ungültiger Key wird nicht gespeichert.

| API-Typ | Beispieladresse | Anfrageformat |
| --- | --- | --- |
| DeepSeek (Standard) | `https://api.deepseek.com` | Chat Completions mit deaktiviertem Denkmodus |
| OpenAI-kompatibel | `https://api.openai.com/v1` oder eine kompatible Dienstadresse | `POST /chat/completions`, Bearer-Authentifizierung |
| Anthropic | `https://api.anthropic.com/v1` oder eine kompatible Dienstadresse | `POST /messages`, Authentifizierung mit `x-api-key` |

Einen vom Dienst unterstützten Modellnamen eingeben; er wird nicht erraten. Beim Speichern wird einmal `/models` aufgerufen, um den Key zu prüfen (ohne Tokenverbrauch): Nur ein eindeutiges 401/403 verhindert das Speichern; Gateways ohne diesen Endpunkt oder vorübergehende Netzwerkfehler blockieren nicht. Die Adresse kann `/v1` oder ein Gateway-Pfadpräfix enthalten; vollständige Endpunktadressen sind ebenfalls möglich. Unterstützt werden nur diese beiden Protokolle, nicht die OpenAI Responses API.

Entfernte Dienste benötigen HTTPS. Lokale Dienste unter `http://localhost:Port/v1` oder `http://127.0.0.1:Port/v1` können HTTP verwenden und den Key weglassen. Beim Speichern eines eigenen Dienstes fordert Chrome bei Bedarf Zugriff auf dessen Host an; bei Ablehnung bleibt die Konfiguration unverändert. Ein leeres Key-Feld behält den gespeicherten Key nur bei gleichem Protokoll und gleicher Adresse. Bei einem Wechsel ist der passende Key erforderlich. Bestehende DeepSeek-Einstellungen bleiben kompatibel.

## Funktionen

| Funktion | Verhalten |
| --- | --- |
| Thematisch gruppieren | Seiten zur gleichen Aufgabe werden websiteübergreifend in nativen Chrome-Gruppen zusammengeführt |
| Duplikate entfernen | Vollständige URLs werden ohne Tracking-Parameter verglichen (das `#`-Fragment bleibt erhalten, `#inbox` und `#sent` gelten also nicht als Duplikate); der aktive Tab wird bevorzugt behalten; im Popup umschaltbar (standardmäßig aktiviert) |
| Namen anpassen | Automatische Sprachwahl nach Inhalt oder eine von acht festgelegten Sprachen; kurze Namen, Themenhierarchie und Emoji möglich |
| Farben wählen | Zehn Farbschemata mit Vorschau; für neue Nutzer sind Grau und Blau voreingestellt |
| Bestehende Gruppen neu ordnen | Gruppen erneut klassifizieren, aufteilen, zusammenführen und benennen; standardmäßig deaktiviert |
| Sicher rückgängig machen | Letzten Vorgang innerhalb von 30 Minuten rückgängig machen; später manuell geänderte Tabs werden übersprungen |

Beispielnamen: `🤖 KI · Sicherheitsforschung`, `💻 Entwicklung · Shell-Grundlagen`, `📚 Lernen · IELTS`. Die tatsächlichen Themen werden aus Tab-Titeln und URL-Pfaden abgeleitet, ohne Seiteninhalte zu lesen.

## Gruppierungseinstellungen

Oben rechts im Popup **设置** (Einstellungen) öffnen. Im Abschnitt **分组** (Gruppierung) anpassen und mit **保存** (Speichern) bestätigen.

| Einstellung | Auswahl |
| --- | --- |
| Sprache der Gruppennamen | Automatisch, vereinfachtes Chinesisch, traditionelles Chinesisch, Englisch, Japanisch, Koreanisch, Deutsch, Französisch, Spanisch |
| Detailgrad | **Ausgewogen**: vermeidet zu viele Unterteilungen; **Detailliert**: unterscheidet konkrete Aufgaben (Standard) |
| Namensstil | Kurzes Thema, Thema · Unterthema, Emoji + Thema (Standard) |
| Farbschema | Dezent (Standard), kühl, Graphit, Wald, Ozean, Sonnenuntergang, Beere, warmes Grau, einfarbig, nach Thema |

Bei automatischer Benennung bestimmt die vorherrschende Sprache der Titel einer Gruppe den Namen; bei Gleichstand gilt die Browsersprache. Übliche Produkt- und Techniknamen bleiben erhalten. Jede Gruppe enthält mindestens zwei Tabs; nicht zuverlässig zuordenbare Seiten können ungruppiert bleiben. Chrome-Gruppen sind flach: `Thema · Unterthema` beschreibt eine Hierarchie nur im Namen.

<details>
<summary>Alle zehn Farbschemata anzeigen</summary>

| Farbschema | Farben |
| --- | --- |
| Dezent | Grau + Blau |
| Kühl | Blau + Cyan + Violett |
| Graphit | Grau + Violett |
| Wald | Grau + Grün |
| Ozean | Blau + Cyan |
| Sonnenuntergang | Orange + Gelb |
| Beere | Violett + Rosa |
| Warmes Grau | Grau + Orange |
| Einfarbig | Eine gewählte Standardfarbe für alle Gruppen |
| Nach Thema | Zum Beispiel Violett für KI, Blau für Entwicklung, Grün fürs Lernen |

Chrome unterstützt neun vordefinierte Gruppenfarben. Ihr Aussehen hängt vom Browserdesign ab; beliebige Hex-Farbwerte werden nicht unterstützt.

</details>

**Nur das Aussehen ändern:** Innerhalb von 30 Minuten nach einem Vorgang in den Einstellungen auf **应用到上次分组** (Auf letzte Gruppen anwenden) klicken. Dafür ist kein weiterer KI-Aufruf nötig. Gruppen mit manuell geänderten Namen, Farben oder Mitgliedern werden übersprungen.

**Bestehende Gruppen neu klassifizieren:** Vor dem Ordnen im Popup **包括已有分组** (Bestehende Gruppen einbeziehen) aktivieren. Dann werden auch nicht angeheftete Web-Tabs bestehender Gruppen auf Duplikate geprüft und klassifiziert. Die Option ist standardmäßig deaktiviert und gilt nur für die aktuelle Popup-Sitzung.

**Doppelte Tabs entfernen:** Im Popup **去重标签页** (Doppelte Tabs entfernen) umschalten (standardmäßig aktiviert; Auswahl wird gespeichert). Wenn deaktiviert, bleiben doppelte Seiten erhalten und werden regulär gruppiert.

## Datenschutz und Berechtigungen

- **Lokale Speicherung:** API-Key und Einstellungen liegen im `chrome.storage.local` des aktuellen Chrome-Profils, ohne Chrome Sync.
- **Direkte Anfragen:** Der API-Key authentifiziert Anfragen an den konfigurierten Dienst. Zur Klassifizierung werden die numerische ID, der Titel, die Domain und der Pfad jedes infrage kommenden Tabs sowie Namensregeln und Browsersprache übertragen. Query-Parameter und URL-Fragmente werden nicht an das Modell gesendet. Bei Verwendung eines Drittanbieter-Gateways werden diese Daten an das Gateway übertragen.
- **Kein Zugriff auf Seiteninhalte:** Die Erweiterung liest oder überträgt keine Seiteninhalte und nutzt keinen eigenen Proxyserver. Titel und Pfade können dennoch sensible Informationen enthalten; prüfen Sie Ihre Tabs vor dem Ordnen.

<details>
<summary>Warum werden diese Berechtigungen benötigt?</summary>

| Berechtigung | Zweck |
| --- | --- |
| `tabs` | Tabinformationen lesen, Tabs verschieben, Duplikate schließen und beim Rückgängigmachen Seiten wieder öffnen |
| `tabGroups` | Native Chrome-Tabgruppen erstellen und ändern |
| `storage` | API-Key, Einstellungen und Vorgangsstatus speichern |
| `https://api.deepseek.com/*` | Voreingestellter DeepSeek-Dienst |
| Optionaler API-Hostzugriff | Beim Speichern eines eigenen Dienstes nur für den gewählten Host angefordert |

</details>

## Häufige Fragen

**Wie mache ich einen Vorgang rückgängig?** Innerhalb von 30 Minuten im Popup auf **撤销** (Rückgängig) klicken. Gruppenmitglieder, Namen, Farben und eingeklappte Zustände werden wiederhergestellt; während dieses Vorgangs geschlossene Duplikate werden erneut geöffnet. Später manuell geänderte Tabs werden übersprungen. Wurde eine ursprüngliche Gruppe gelöscht, kann sich ihre interne ID bei der Wiederherstellung ändern.

**Was passiert bei einem Fehler?** Bei einem KI-Timeout oder ungültigen bzw. abgeschnittenen Antworten wird die Neuordnung nicht angewendet. Während des Wartens können Tabs weiterhin gewechselt oder verschoben werden; abgebrochen wird nur, wenn ein Ziel-Tab geschlossen, angeheftet, in ein anderes Fenster verschoben oder auf eine andere URL navigiert wurde oder wenn zu einem zu schließenden Duplikat gewechselt wurde. Wiederholte Klicks starten keine parallelen Vorgänge. DeepSeek verwendet standardmäßig `deepseek-flash` mit deaktiviertem Denkmodus; andere Dienste verwenden das konfigurierte Modell. Die Wartezeit hängt von Netzwerk, Dienstauslastung und Tabanzahl ab.

**Wie aktualisiere ich die Erweiterung?** Die neue ZIP-Datei herunterladen und über den ursprünglichen Erweiterungsordner entpacken (oder im Klon `git pull` ausführen), die Erweiterung unter `chrome://extensions` neu laden und Popup oder Einstellungen erneut öffnen. Key und Einstellungen bleiben im selben Chrome-Profil erhalten; bei Deinstallation und Neuinstallation ist das nicht garantiert. Quellcode und Chrome Web Store werden getrennt veröffentlicht: Ein GitHub-Update veröffentlicht kein Store-Update.

**Was tun, wenn der API-Key als ungültig gemeldet wird?** Der Dienst hat den Key abgelehnt (vertippt, gelöscht oder abgelaufen). Das Popup kehrt zur Key-Eingabe zurück; im Dashboard des Anbieters einen neuen Key erstellen und speichern. Ein ungültiger Key wird beim Speichern gemeldet und nicht gespeichert. Bei DeepSeek zusätzlich das Guthaben prüfen.

**Ist die Oberfläche dreisprachig?** Die aktuelle Oberfläche ist Chinesisch. Die Sprachlinks oben wechseln die Dokumentation; die Einstellung für die Namenssprache steuert die erzeugten Gruppennamen.

## Entwicklung und Paketierung

Eine Node.js-Version mit Unterstützung für `node --test` verwenden. npm-Abhängigkeiten und ein Build-Schritt sind nicht erforderlich:

```bash
npm test
```

Einstiegspunkte: [Gruppierungsregeln](src/settings.js) · [Aussehen](src/appearance.js) · [Ordnen und Rückgängigmachen](src/organizer.js) · [API-Konfiguration](src/ai-config.js) · [Modellanfragen](src/ai.js) · [Tests](test/). Automatisierte Tests decken Duplikaterkennung, Antwortvalidierung, Key-Prüfung, Farbschemata, Neuordnung, Schutz vor parallelen Vorgängen und Rückgängigmachen ab. Modellantworten werden simuliert; reale API-Latenz und Klassifizierungsqualität werden damit nicht gemessen.

<details>
<summary>Paket und Symbole</summary>

Im Stammverzeichnis des Repositorys ausführen. `git archive` packt nur committete Dateien; `manifest.json` liegt direkt im Stammverzeichnis der ZIP-Datei, wie für GitHub-Releases und den Chrome Web Store erforderlich:

```bash
git archive --format=zip -o tab-tidy.zip HEAD manifest.json popup.html popup.css popup.js options.html options.css options.js assets src
```

Das Erstellen der ZIP-Datei lädt sie nicht automatisch in den Store hoch und veröffentlicht sie nicht.

Symbolquellen sind `assets/icon.svg` (48 und 128 px) sowie die für kleine Größen optimierten `assets/icon-16.svg` und `assets/icon-32.svg`. Nach Änderungen `node scripts/export-icons.mjs` ausführen, um alle PNGs mit dem lokalen Chrome neu zu erzeugen.

</details>

<details>
<summary>Neu in v1.5.1</summary>

- Neues Logo: drei Tabs über einer Tabgruppen-Leiste, gut sichtbar auf hellen und dunklen Symbolleisten.
- Lehnt der Dienst einen gespeicherten Key ab, kehrt das Popup zur Key-Eingabe zurück und nennt den Grund; die Einstellungen zeigen „Key 无效“ (ungültiger Key).

</details>

<details>
<summary>Neu in v1.5.0</summary>

- Schlichter neu gestaltetes Popup und Einstellungen: Die Einstellungen sind eine einzelne Seite; das Popup zeigt nur noch Anzahl, Schalter, Ordnen und Rückgängig.
- API-Keys werden beim Speichern beim Dienst geprüft, sodass ein ungültiger Key sofort gemeldet wird.
- Fehler wie ein ungültiger Key oder fehlende Berechtigung verlinken im Popup direkt zu den Einstellungen.

</details>

<details>
<summary>Neu in v1.4.3</summary>

- Behebt, dass das Popup zu einer schmalen Spalte zusammenfiel und der Text nach wenigen Zeichen umbrach (seit v1.4.1).

</details>

<details>
<summary>Neu in v1.4.2</summary>

- Beim Entfernen von Duplikaten bleibt das `#`-Fragment der URL erhalten; Seiten, die sich nur darin unterscheiden (Gmail, Single-Page-Apps), werden nicht mehr versehentlich geschlossen.
- Das Wechseln oder Verschieben von Tabs während des Wartens auf die KI bricht den Vorgang nicht mehr ab; das Wechseln zu einem zu schließenden Duplikat weiterhin schon.

</details>

<details>
<summary>Neu in v1.4.1</summary>

- Popup und Einstellungen mit Tabumfang, Ergebnisstatistik und Live-Vorschau überarbeitet.
- Gespeicherte und ungespeicherte Änderungen, Key-Anzeige und Bestätigung beim Löschen ergänzt.
- Behoben: Das Speichern der API-Konfiguration verwirft keine ungespeicherten Gruppierungseinstellungen mehr.

</details>

<details>
<summary>Neu in v1.4.0</summary>

- OpenAI Chat Completions und Anthropic Messages mit konfigurierbaren Adressen und Modellen ergänzt.
- Optionaler Hostzugriff, lokale Dienste und Kompatibilität mit bestehenden DeepSeek-Keys.
- Antwortvalidierung, Schutz vor parallelen Vorgängen und sicheres Rückgängigmachen bleiben erhalten.

</details>

<details>
<summary>Neu in v1.3.2</summary>

- Vereinfachtes Popup und Einstellungen mit Bedienelementen, Farbvorschau und Statusmeldungen.
- Graphit, Wald, Ozean, Sonnenuntergang, Beere und warmes Grau ergänzt; insgesamt zehn Farbschemata.
- Bestehende Einstellungen, mehrsprachige Namen, Emoji, optionale Neuordnung und 30 Minuten zum Rückgängigmachen bleiben erhalten.

</details>

## Lizenz

[MIT](LICENSE) © 2026 jiands233
