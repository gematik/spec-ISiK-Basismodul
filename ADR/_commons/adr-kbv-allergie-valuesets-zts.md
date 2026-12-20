# ADR: Einbindung der KBV-Allergie-ValueSets aus dem ZTS

Datum: 2026-12-09  

Status: Vorgeschlagen  

Ticket: PTDATA-2483

## Kontext

Das Profil `ISiKAllergieUnvertraeglichkeit` bindet zwei ValueSets der KBV:

| Element | ValueSet | Stärke Stufe 5 (5.2.0) | Stärke Stufe 6 |
|---|---|---|---|
| `AllergyIntolerance.code.coding:snomed-ct` | `https://fhir.kbv.de/ValueSet/KBV_VS_AllergyIntolerance_Substance_SNOMED_CT` | preferred | extensible |
| `AllergyIntolerance.reaction.manifestation.coding:snomed-ct` | `https://fhir.kbv.de/ValueSet/KBV_VS_AllergyIntolerance_Manifestation_SNOMED_CT` | preferred | extensible |

In Stufe 6 ist `code.coding:snomed-ct` zudem 1..1.

Die ValueSets stammen aus dem Paket `kbv.all.terminology.allergyintolerance#1.0.0`. Dieses Paket ist ausschließlich über den Zentralen Terminologieserver (ZTS) des BfArM erhältlich; der Download setzt einen Account und das Akzeptieren von Download-Bedingungen voraus. In den öffentlichen Registries (packages.simplifier.net, packages.fhir.org) ist es nicht verfügbar (Stand 2026-12-09).

Ein Hersteller hat gemeldet ([Issue #1360](https://github.com/gematik/spec-ISiK-Basismodul/issues/1360)), dass das Spezifikationsbeispiel `ISiKAllergieUnvertraeglichkeitBeispiel1` mit einem auf `de.gematik.isik#5.2.0` gebauten Validator-Plugin (gematik PluginBuilder) zweimal mit `Terminology_TX_ValueSet_NotFound` fehlschlägt.

Befunde:

- Die veröffentlichten Paketmanifeste von `de.gematik.isik#5.2.0` und `de.gematik.isik#6.0.0` deklarieren `kbv.all.terminology.allergyintolerance` nicht, obwohl die Dependency in `package.json` und den `sushi-config.yaml` eingetragen ist.
- Selbst eine korrekt deklarierte Dependency wäre für Hersteller und Tools nicht auflösbar, da das Paket in keiner öffentlichen Registry liegt.
- Der ISiK-Build löst das Paket nur über einen Workaround auf: die Composite Action `.github/actions/run-sushi-with-zts` lädt es vor dem SUSHI-Lauf über `sushi-wrap.sh` in den lokalen Package-Cache. Für Hersteller, Validator-Plugins, FHIR-Server und Simplifier gibt es kein Äquivalent.

Es ist zu entscheiden, wie die KBV-ValueSets so eingebunden werden, dass Hersteller ohne ZTS-Zugang gegen ISiK validieren können.

Randbedingungen:

- Für ISiKAllergieUnvertraeglichkeit wird Kompatibilität mit `KBV_PR_Base_AllergyIntolerance` angestrebt.
- Die ValueSets enthalten SNOMED-CT-Inhalte; die Weitergabe unterliegt den ZTS-Download-Bedingungen und der SNOMED-CT-Lizenz.
- Die Entscheidung betrifft alle Module, da `kbv.all.terminology.allergyintolerance` in sämtlichen `sushi-config.yaml` als Dependency eingetragen ist, und dient als Muster für künftige ZTS-only-Pakete.

## Optionen

### Option A: Dependency korrekt im veröffentlichten Manifest deklarieren

`kbv.all.terminology.allergyintolerance#1.0.0` wird im veröffentlichten Paketmanifest deklariert; der ZTS-Bezug wird im IG dokumentiert.

- Pro: Kleinster Eingriff; Bindungen und KBV-Kompatibilität unverändert; erfüllt die Anfrage aus Issue #1360 wörtlich.
- Contra: Hersteller benötigen weiterhin ZTS-Zugang. Tools, die Dependencies aus öffentlichen Registries auflösen, scheitern bereits beim Laden des Pakets – ggf. gravierender als der heutige `ValueSet_NotFound`.

### Option B: KBV-ValueSets in das ISiK-Paket übernehmen

Die beiden ValueSet-Ressourcen werden unverändert (mit KBV-Canonical und -Version) im ISiK-Paket mitgeliefert.

- Pro: Für Hersteller sofort reibungslos; Bindungen und KBV-Kompatibilität unverändert.
- Contra: Weitergabe muss nach ZTS-Download-Bedingungen und SNOMED-CT-Lizenz zulässig sein. Dieselbe Canonical existiert in zwei Paketen; bei abweichenden Versionen drohen Konflikte. Änderungen der KBV müssen manuell nachgezogen werden.

### Option C: Eigene oder öffentlich verfügbare ValueSets binden

Gebunden wird an ISiK-eigene SNOMED-CT-ValueSets (z. B. intensional per ECL) oder an ValueSets aus einem öffentlich verfügbaren Paket. Die KBV-ValueSets werden im Element-Kommentar als Empfehlung genannt.

- Pro: Keine ZTS-Abhängigkeit; vollständig unter ISiK-Kontrolle.
- Contra: Inhaltliche Abweichung von der KBV möglich; KBV-Kompatibilität nur noch angestrebt. Pflegeaufwand für eigene ValueSets. Sichtbare Spezifikationsänderung, insbesondere bei einem Patch-Release für Stufe 5.

Variante C2: Bindung entfernen und die KBV-ValueSets nur im Kommentar empfehlen. Für Stufe 5 (preferred) ist die Auswirkung auf die Konformität gering; für Stufe 6 (extensible) entfällt damit eine normative Vorgabe.

### Option D: KBV um Veröffentlichung in einer öffentlichen Registry bitten

Die KBV wird gebeten, `kbv.all.terminology.allergyintolerance` auf Simplifier oder packages.fhir.org zu veröffentlichen.

- Pro: Löst das Problem an der Quelle, auch für andere Nutzer der ValueSets; danach genügt Option A.
- Contra: Zeitplan liegt bei der KBV; Lizenzgründe können eine Veröffentlichung verhindern. Allein keine kurzfristige Lösung.

### Vergleich

| Option | Validierung ohne ZTS | KBV-Kompatibilität | Lizenzfrage | Aufwand ISiK |
|---|---|---|---|---|
| A | nein | unverändert | keine | gering |
| B | ja | unverändert | offen | gering |
| C | ja | eingeschränkt | keine (C2) bzw. SNOMED-CT | mittel |
| D | ja | unverändert | bei der KBV | gering |

## Entscheidung

Vorschlag (zur Abstimmung):

- Option B, sofern die Weitergabe der ValueSets nach ZTS-Download-Bedingungen und SNOMED-CT-Lizenz zulässig ist; andernfalls Option C.
- Parallel Option D: Anfrage an die KBV. Sobald das Paket öffentlich verfügbar ist, wird B bzw. C in einer Folgeversion durch eine reguläre Dependency (Option A) ersetzt.
- Option A allein wird verworfen, da sie das Problem der Hersteller nicht löst.
- Umsetzung in Stufe 6; für Stufe 5 ein Patch-Release 5.2.x, da der Fehler dort gemeldet wurde und das Spezifikationsbeispiel betrifft.

Offene Punkte vor Annahme:

- Zulässigkeit der Weitergabe (ZTS-Download-Bedingungen, SNOMED-CT-Lizenz) und Zuständigkeit für die Klärung.
- Definition der KBV-ValueSets (intensional/ECL oder extensional), relevant für den Aufwand von B und C.
- Ob Stufe 5 ein Patch-Release erhält.
- Ursache dafür, dass die Dependency in den veröffentlichten Manifesten von 5.2.0 und 6.0.0 fehlt (unabhängig von der gewählten Option zu beheben).

## Konsequenzen

- Hersteller können `ISiKAllergieUnvertraeglichkeit` ohne ZTS-Zugang validieren; das Spezifikationsbeispiel validiert mit dem Referenzvalidator.
- Bei Option B: ISiK übernimmt die Pflicht, die ValueSets bei KBV-Änderungen zu aktualisieren; mögliche Canonical-Konflikte mit dem KBV-Paket sind in Validierungsumgebungen zu beachten.
- Bei Option C: Abweichungen zur KBV sind im Profil zu dokumentieren; die Kompatibilitätsaussage zu `KBV_PR_Base_AllergyIntolerance` ist zu prüfen.
- Testdaten, Testfälle und Validator-Konfiguration sind an die gewählte Option anzupassen.
- Für künftige ZTS-only-Pakete dient diese Entscheidung als Muster.

## Anhänge (optional)

- [Issue #1360](https://github.com/gematik/spec-ISiK-Basismodul/issues/1360)
- `.github/actions/run-sushi-with-zts/README.md`
- Verwandte Entscheidung: [Gleichlauf von Paketversion und Business-Version der Terminologieressourcen](adr-alignment-of-package-and-business-version.md)
