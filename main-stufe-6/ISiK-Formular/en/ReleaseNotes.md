# Release Notes - ISiK Formularmodul Implementation Guide v6.0.0

ISiK Formularmodul Implementation Guide

Version 6.0.0 - ballot 

* [**Table of Contents**](toc.md)
* **Release Notes**

## Release Notes

### Version 6.0.1

Datum: t.b.d.

* `documentation` Hinweis zum Status auf der Einführungsseite angepasst: Der Implementierungsleitfaden wird in der vorliegenden Form nicht weiter gepflegt.
* `documentation` Bekannte Limitationen des Leitfadens auf der Einführungsseite ergänzt.
* `fix` Interaktion FormularDaten-Rückübermittlung: Der Verweis auf das nicht veröffentlichte Profil `FormularDatenRueckuebermittlungBundle` wurde durch das Profil `ISiKBerichtBundle` ersetzt.

### Version 6.0.0

Datum: 01.07.2026

Mit Inkrafttreten der Stufe 6 werden auch sämtliche nachfolgend aufgeführten Änderungen verbindlich. **Hinweis:** Dies ändert nichts daran, dass das Formularmodul in Stufe 6 als Ganzes nicht normativ bindend ist.

### Version 6.0.0-rc1 (Benehmensherstellung)

Datum: 10.06.2026

* `improve` QA-Verbesserungen: IG-Publisher-Parameter hinzugefügt, ignoreWarnings.txt eingeführt, Umstellung auf deutsche Display-Validierung [https://github.com/gematik/spec-ISiK-Basismodul/pull/1190](https://github.com/gematik/spec-ISiK-Basismodul/pull/1190)
* `fix` CapabilityStatement FormDefinitionsVerwalter korrigiert [https://github.com/gematik/spec-ISiK-Basismodul/pull/1190](https://github.com/gematik/spec-ISiK-Basismodul/pull/1190)
* `improve` TI-M Beispielszenario ausführlicher beschrieben und aktuelle Vorabveröffentlichung verlinkt [https://github.com/gematik/spec-ISiK-Basismodul/pull/1230](https://github.com/gematik/spec-ISiK-Basismodul/pull/1230)
* `documentation` Aktualisierung der In-Scope/Out-of-Scope Tabelle in den übergreifenden Festlegungen [https://github.com/gematik/spec-ISiK-Basismodul/pull/1207](https://github.com/gematik/spec-ISiK-Basismodul/pull/1207)

### Version 6.0.0-rc

Datum: 02.04.2026

* `improve` Das pattern auf `Patient` im subjectType von FormularDefinition wurde entfernt, damit auch weitere Use Cases mit dem Modul umsetzbar sind. Die Anforderungen und Einschränkungen, die in diesem IG für ISiK-Formulare definiert sind, beziehen sich trotzdem weiterhin auf Formulare mit subjectType `Patient`.
* `improve` Das Akteursmodell wurde um zwei neue optionale Akteure erweitert: `FormularDatenExtraktor` und `FormularDatenVorbeleger`. Diese eigenständigen Akteure können Teilfunktionen (Extraktion bzw. Vorbelegung) aus dem FormularRenderer auslagern. Dies ermöglicht schlankere Renderer-Implementierungen, insbesondere im mobilen Umfeld oder für Szenarien ohne direkten Leistungserbringer-Infrastrukturzugriff (z.B. TI-Messenger).
* `improve` Neues Beispielszenario für den TI-Messenger (TI-M) hinzugefügt: Die Seite Beispielszenarien beschreibt, wie das Formularmodul im Kontext des TI-Messengers genutzt werden kann, inklusive Verlagerung von Vorbelegung und Extraktion in den "TI-M Pro Client".
* `improve` Neue Anforderung an den FormularRenderer: Bei der Rückübermittlung SOLL ein menschenlesbares Narrative erzeugt werden, das alle ausgefüllten Formularinhalte darstellt. Das Narrative kann entweder als `QuestionnaireResponse.text` oder als Bestandteil des Document-Bundles gemäß ISiK-Dokumentenaustausch übermittelt werden. Dies sichert Anzeigefähigkeit in Primärsystemen ohne FHIR-Formular-Unterstützung.
* `improve` Die Interaktion FormularDatenRückübermittlung wurde durch ein neues Profil `FormularDatenRueckuebermittlungBundle` konkretisiert. Das Bundle enthält neben Composition, Patient und Encounter nun zusätzlich die FormularDefinition (optional), die FormularDaten (verpflichtend) sowie ggf. extrahierte FHIR-Ressourcen (FormularDatenExtrakt). Primärsysteme müssen die strukturierten Anteile in der aktuellen Stufe noch nicht übernehmen, sollten das Bundle jedoch vollständig persistieren.
* `improve` Neue Festlegungen zur Versionierung von Formulardefinitionen: FormularDefinitionen SOLLTEN nach dem SemVer-Verfahren versioniert werden. Major-, Minor- und Patch-Inkremente sind mit klarer Semantik bezüglich Rückwärtskompatibilität definiert.
* `improve` Der Abschnitt zur MDR-Relevanz von Formularen (Best Practice) wurde inhaltlich überarbeitet und präzisiert: Es wird erklärt, unter welchen Bedingungen eine anzeigende oder berechnende Software unter die EU-Medizinprodukteverordnung fällt. Die zugehörige Extension wurde umbenannt (`ISiKMDRRelevanzFormularExtension` → `ISiKMpFormularExtension`) und als Modifier-Extension modelliert.
* `improve` Neue Seite mit expliziten Implementierungsanforderungen (SHALL/SHOULD/MAY) für Akteure, die nicht über CapabilityStatements abgebildet werden: FormularLauncher (Fremdaufruf-Parameter), FormularDefinitionsErsteller (Gültigkeitsprüfung generierter Questionnaires) und FormularRenderer (Stand-Alone-Launch, Rendering, Vorbelegung).
* `improve` Performance und Paging-Anforderungen in den übergreifenden Festlegungen eingebracht (gilt für alle Module) [https://github.com/gematik/spec-ISiK-Basismodul/pull/1068](https://github.com/gematik/spec-ISiK-Basismodul/pull/1068)
* `fix` Schwächung der Verpflichtung zur Umsetzung des Suchparameters '_tag' von `SHALL` zu `MAY` - analog zu TC 5.1.2 [https://github.com/gematik/spec-ISiK-Basismodul/pull/1040](https://github.com/gematik/spec-ISiK-Basismodul/pull/1040)
* `improve` Verpflichtende Einführung des Suchparameters `_lastUpdated` [https://github.com/gematik/spec-ISiK-Basismodul/pull/1053](https://github.com/gematik/spec-ISiK-Basismodul/pull/1053)
* `improve` Implicit Rules auf 0..0 beschränkt [https://github.com/gematik/spec-ISiK-Basismodul/pull/1075](https://github.com/gematik/spec-ISiK-Basismodul/pull/1075)

### Version 5.1.1

Datum: 17.12.2025

* `documentation` Fehlende Comments und shorts für Must-Support Elemente hinzugefügt [https://github.com/gematik/spec-ISiK-Basismodul/pull/918](https://github.com/gematik/spec-ISiK-Basismodul/pull/918)

### Version 5.1.0

Datum: 23.10.2025

* `improve` enableWhen-Element mit MS versehen, wurde initial vergessen aber in Beispielen und Beschreibungen genannt [https://github.com/gematik/spec-ISiK-Basismodul/pull/896](https://github.com/gematik/spec-ISiK-Basismodul/pull/896)
* `documentation` Satz zur Nutzung der Labor-Profile verschoben in den korrekten IG (ICU) - [https://github.com/gematik/spec-ISiK-Basismodul/pull/867](https://github.com/gematik/spec-ISiK-Basismodul/pull/867)
* `improve` Separierung, Vervollständigung und Dokumentation von Beispiel-Questionnaires
* `improve` id-Elemente sind in **allen** Profilen dokumentiert und als bedingtes Pflicht-/MS-Feld gekennzeichnet. [https://github.com/gematik/spec-ISiK-Basismodul/pull/799](https://github.com/gematik/spec-ISiK-Basismodul/pull/799)
* `documentation` Rendering der im Modul verwendeten ValueSets [https://github.com/gematik/spec-ISiK-Basismodul/pull/802](https://github.com/gematik/spec-ISiK-Basismodul/pull/802)

### Version 5.0.0

Datum: 26.06.2025

* `improve` Fehlende Begründungen und Kommentare zu Pflichtfeldern hinzugefügt [https://github.com/gematik/spec-ISiK-Basismodul/pull/746](https://github.com/gematik/spec-ISiK-Basismodul/pull/746)
* `improve` Beschreibung der MDR-Relevant Extension wurde hinzugefügt und ausführlicher gestaltet [https://github.com/gematik/spec-ISiK-Basismodul/pull/744](https://github.com/gematik/spec-ISiK-Basismodul/pull/744)
* `improve` Hinweis auf Umgang mit verschiedenen Sprachversionen [https://github.com/gematik/spec-ISiK-Basismodul/pull/747/](https://github.com/gematik/spec-ISiK-Basismodul/pull/747/)

Mit Inkrafttreten der Stufe 5 werden auch sämtliche nachfolgend aufgeführten Änderungen verbindlich.

### Version 5.0.0-rc2 (Benehmensherstellung)

Datum: 5.6.2025

* `improve` Anpassung des Satzes zur Verwendung von Observation Profilen in item.definition [https://github.com/gematik/spec-ISiK-Basismodul/pull/740](https://github.com/gematik/spec-ISiK-Basismodul/pull/740)
* `improve` MS-Flag auf Questionnaire.item.code hinzugefügt [https://github.com/gematik/spec-ISiK-Basismodul/pull/740](https://github.com/gematik/spec-ISiK-Basismodul/pull/740)
* `improve` Questionnaire.version wird 1..1 und Angabe der Version des Questionnaires ist bei Referenzierung verpflichtend anzugeben. Zusätzlich wird der Umgang mit Versionen im SemVer Format textuell erläutert. [https://github.com/gematik/spec-ISiK-Basismodul/pull/74](https://github.com/gematik/spec-ISiK-Basismodul/pull/74)

### Version 5.0.0-rc

Datum: 09.04.2025

* Initialer Release

