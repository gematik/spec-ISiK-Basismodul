# ADR: Abweichungen zwischen IHE MHD und ISiK in DocumentReference.context

Datum: 2026-12-09  

Status: Vorgeschlagen  

Ticket: PTDATA-2349

## Kontext

Das Profil `ISiKDokumentenMetadaten` gibt in seiner Beschreibung an, auf dem Profil [MHD DocumentReference Comprehensive UnContained References Option](https://profiles.ihe.net/ITI/MHD/4.2.0/StructureDefinition-IHE.MHD.UnContained.Comprehensive.DocumentReference.html) (Version 4.2.0) zu basieren. Technisch leitet es von der FHIR-Core-Ressource `DocumentReference` ab; die Abhängigkeit auf das MHD-Paket wurde entfernt. Die Kompatibilität zu MHD wird damit nicht durch Ableitung erzwungen, sondern muss inhaltlich sichergestellt und dokumentiert werden.

Mit [PR #1310](https://github.com/gematik/spec-ISiK-Basismodul/pull/1310) (Stufe 6) und [PR #1309](https://github.com/gematik/spec-ISiK-Basismodul/pull/1309) (Stufe 5) wurde `context.practiceSetting` von 1..1 auf 0..1 gelockert und das Binding von required auf extensible geändert (PTDATA-2287). Anlass waren Herstellerrückmeldungen, dass häufig kein passender Code im gebundenen ValueSet vorliegt. Dabei wurde die Frage aufgeworfen, ob ISiK in `context` grundsätzlich strenger sein sollte als das MHD-Profil für ITI-105 (Simplified Publish), und umgekehrt, ob die Lockerung die beanspruchte MHD-Kompatibilität beeinträchtigt.

Zu entscheiden ist, ob die Abweichungen im Element `context` akzeptiert werden oder ob das ISiK-Profil an MHD angeglichen wird.

### Vergleichsbasis

MHD definiert mehrere DocumentReference-Profile mit unterschiedlichen Anforderungen. Für ISiK sind relevant:

| MHD-Profil | Verwendung in MHD | Bezug zu ISiK |
|---|---|---|
| SimplifiedPublish | Request von ITI-105 | Interaktion „Dokumentenbereitstellung“ |
| Minimal | Basis für ITI-67, ohne weitere Optionen | Interaktion „Dokumentenabfrage“ |
| UnContained Comprehensive | Comprehensive Metadata Option mit UnContained Reference Option; enthält die für XDS erforderlichen Metadaten | in der Profilbeschreibung als Basis genannt |

Verglichen wurden die StructureDefinitions (Snapshot) von MHD 4.2.0 mit `ISiKDokumentenMetadaten` auf `main-stufe-6` (Stand 2026-12-09). `main-stufe-5` ist in `context` identisch profiliert. Die aktuelle MHD-Version 4.2.5 unterscheidet sich in `context` nicht von 4.2.0. SimplifiedPublish und Minimal sind in `context` identisch und werden gemeinsam dargestellt. Zur Einordnung ist zusätzlich das Profil [EPAMHDDocumentReference](https://gemspec.gematik.de/ig/fhir/epa-mhd/1.1.2/StructureDefinition-epa-mhd-document-reference.html) (1.1.2) aufgeführt, das von MHD Minimal ableitet.

### Unterschiede im Element context

MS = Must Support. MHD definiert Must Support bei Elementen mit Mindestkardinalität 0 als „Required if known“ (R2) gemäß ITI TF-2 Appendix Z: Der Sender muss das Element befüllen, wenn ihm die Information vorliegt; der Empfänger darf es ignorieren. Bei Mindestkardinalität größer 0 ist das Element verpflichtend (R).

| Element | MHD SimplifiedPublish / Minimal | MHD UnContained Comprehensive | ePA-MHD 1.1.2 | ISiK |
|---|---|---|---|---|
| `context` | 0..1 | 1..1 | 0..1 MS | 1..1 MS |
| `context.encounter` | 0..* | 0..* | 0..0 | 0..1 MS; `reference` 1..1 MS |
| `context.event` | 0..*, Binding example | 0..*, Binding example | 0..* MS, Binding required (ePA) | 0..*, Binding required (IHE-D); `coding` 1..1 mit `system` und `code` 1..1 |
| `context.period` | 0..1 MS | 0..1 MS | 0..1 MS | 0..1, kein MS |
| `context.facilityType` | 0..1 MS, Binding example | 1..1 MS, Binding example | 1..1 MS, Binding required (ePA) | 1..1 MS, Binding required (IHE-D) |
| `context.practiceSetting` | 0..1 MS, Binding example | 1..1 MS, Binding example | 0..1 MS, Binding required (ePA) | 0..1 MS, Binding extensible (IHE-D) |
| `context.sourcePatientInfo` | 0..1 MS | 1..1 MS | 0..1 MS | 0..1, kein MS; wird laut Leitfaden nicht verwendet |
| `context.related` | 0..* | 0..* | 0..* MS | 0..* (nicht profiliert) |

Daraus ergeben sich drei Gruppen von Unterschieden:

**1. ISiK ist lockerer als MHD UnContained Comprehensive**

| Nr. | Element | Abweichung | Bisher dokumentiert |
|---|---|---|---|
| L1 | `context.practiceSetting` | 0..1 statt 1..1 | nein (nur im Element-Kommentar und in den Release Notes) |
| L2 | `context.sourcePatientInfo` | 0..1 statt 1..1, kein MS | ja (Profilbeschreibung, Leitfaden Dokumentenbereitstellung) |
| L3 | `context.period` | kein MS (gilt auch gegenüber SimplifiedPublish und Minimal) | nein |

**2. ISiK ist strenger als MHD SimplifiedPublish / Minimal**

| Nr. | Element | Einschränkung |
|---|---|---|
| S1 | `context` | 1..1 statt 0..1 |
| S2 | `context.facilityType` | 1..1 statt 0..1 |
| S3 | `context.encounter` | höchstens eine Referenz; `reference` (literale Referenz) verpflichtend |
| S4 | `context.event` | genau ein Coding mit `system` und `code` je Event |

S1 und S2 entsprechen MHD UnContained Comprehensive.

**3. Nationale Terminologie**

| Nr. | Element | Einschränkung |
|---|---|---|
| T1 | `context.facilityType` | Binding required auf `IHEXDShealthcareFacilityTypeCode` |
| T2 | `context.practiceSetting` | Binding extensible auf `IHEXDSpracticeSettingCode` |
| T3 | `context.event` | Binding required auf `IHEXDSeventCodeList` |

MHD gibt für diese Elemente nur Beispiel-Bindings vor und überlässt die Festlegung der Terminologie der jeweiligen Community.

### Auswirkungen auf Interoperabilität und MHD-Kompatibilität

**ISiK-Instanz an einen MHD-Empfänger (Dokumentenabfrage, Weitergabe)**

- Gegenüber MHD Minimal und SimplifiedPublish: Jede ISiK-konforme Belegung von `context` ist auch dort gültig. Die Gruppen 2 und 3 sind reine Einschränkungen. Keine Beeinträchtigung.
- Gegenüber MHD UnContained Comprehensive: Instanzen ohne `practiceSetting` (L1) oder ohne `sourcePatientInfo` (L2) sind nicht konform. Da `sourcePatientInfo` in ISiK nicht verwendet wird, galt dies bereits vor PTDATA-2287 für praktisch alle ISiK-Instanzen. Die Lockerung von `practiceSetting` hat die formale Kompatibilität zu Comprehensive also nicht erstmals aufgehoben, sondern um ein Element erweitert.
- Weitergabe an ein XDS-Repository: `practiceSettingCode`, `healthcareFacilityTypeCode` und `sourcePatientId` sind für eine XDS Document Source Pflichtmetadaten (ITI TF-3, Tabelle 4.3.1-3); `sourcePatientInfo` ist dort optional. Fehlen sie, muss das weitergebende System sie ergänzen. `sourcePatientId` lässt sich aus dem Patientenbezug ableiten, `practiceSettingCode` nicht in jedem Fall.
- Weitergabe an die ePA: Das ePA-MHD-Profil verlangt `facilityType`, aber nicht `practiceSetting`; L1 ist dort unkritisch. `context.encounter` ist in der ePA nicht zulässig und muss bei der Weitergabe entfernt werden.
- L3: Ein ISiK-Client ist nicht verpflichtet, einen bekannten Leistungszeitraum in `context.period` anzugeben, wie es MHD von einer Document Source verlangt (R2). Ein ISiK-Server ist nicht verpflichtet, `context.period` zu speichern und zurückzugeben; dies verstößt nicht gegen MHD, da ein Empfänger R2-Elemente ignorieren darf, kann aber zu Informationsverlust führen.

**MHD-Instanz an einen ISiK-Server (Dokumentenbereitstellung)**

- Ein generischer MHD-Client, der nur SimplifiedPublish erfüllt, wird abgewiesen, wenn `context` oder `facilityType` fehlen (S1, S2), Codes außerhalb der IHE-D-ValueSets verwendet werden (T1, T3), mehrere Encounter oder nur eine logische Encounter-Referenz angegeben sind (S3) oder ein Event mehrere Codings enthält (S4).
- S1, S2 und T1 lassen sich von jedem Client erfüllen: `facilityType` kann laut Profil auf `KHS` gesetzt werden, wenn nichts anderes bekannt ist. Für Dokumente, die von Patienten oder Angehörigen stammen (z. B. aus einem Patientenportal), enthält das ValueSet den Code `PAT` („Patient außerhalb der Betreuung“).
- T2 ist seit PTDATA-2287 kein Hindernis mehr (extensible, optional).
- S3 und S4 betreffen optionale Elemente und folgen ISiK-weiten Festlegungen (auflösbare Encounter-Referenz) bzw. der eindeutigen Auswertbarkeit des Event-Codes.

**Zwischenergebnis**

In `context` ist ISiK vollständig kompatibel zu MHD Minimal und SimplifiedPublish im Sinne von „jede ISiK-Instanz ist MHD-konform“. Die Aussage, das Profil basiere auf UnContained Comprehensive, trifft für `context` nur mit den Ausnahmen L1 bis L3 zu, von denen bisher nur L2 als Abweichung ausgewiesen ist.

## Optionen

### Option A: Abweichungen akzeptieren und vollständig dokumentieren

Das Profil bleibt in `context` unverändert. Die Kompatibilitätsaussage wird präzisiert: ISiK-Instanzen sind konform zu MHD Minimal; gegenüber UnContained Comprehensive bestehen die Abweichungen L1 bis L3. Diese werden in der Profilbeschreibung und auf der Seite „Kompatibilität“ vollständig aufgeführt und begründet.

- Pro: Keine Änderung für Hersteller; die in PTDATA-2287 abgestimmte Lockerung bleibt bestehen. Konsistent mit dem ePA-MHD-Profil (`practiceSetting` 0..1, `facilityType` 1..1). Die Kompatibilitätsaussage wird überprüfbar.
- Contra: ISiK-Instanzen erfüllen die Comprehensive Metadata Option nicht ohne Nachbearbeitung; bei Weitergabe an XDS muss `practiceSettingCode` ggf. ergänzt werden.

### Option B: Angleichung an MHD UnContained Comprehensive

`practiceSetting` wird wieder 1..1 (Binding bleibt extensible), `sourcePatientInfo` wird 1..1 MS, `period` wird MS.

- Pro: Die Aussage „basiert auf UnContained Comprehensive“ trifft für `context` ohne Ausnahme zu; ISiK-Instanzen sind ohne Nachbearbeitung für XDS-on-FHIR geeignet. Für Dokumente ohne fachlichen Kontext steht im ValueSet der Code `PAT` zur Verfügung; durch das extensible Binding sind auch andere Codes möglich.
- Contra: Nimmt die Entscheidung aus PTDATA-2287 nach kurzer Zeit zurück. `sourcePatientInfo` ist einrichtungsintern redundant zu `subject` und wurde bewusst ausgeschlossen. Neue Pflichtfelder sind für bestätigte Systeme eine inkompatible Änderung.

### Option C: Angleichung an MHD SimplifiedPublish / Minimal

`context` und `facilityType` werden 0..1; ISiK ist in den Kardinalitäten nicht strenger als SimplifiedPublish.

- Pro: Jeder MHD-Client, der die IHE-D-Terminologie verwendet, kann Dokumente bereitstellen.
- Contra: `facilityType` ist in XDS und in der ePA Pflicht und müsste bei jeder Weitergabe ergänzt werden. Clients der Dokumentenabfrage können sich nicht mehr auf das Vorhandensein verlassen. Der Nutzen ist gering, da das Element mit `KHS` bzw. `PAT` stets befüllbar ist.

### Vergleich

| Option | Profiländerung | Konform zu MHD Minimal | Konform zu MHD Comprehensive (context) | Aufwand Hersteller |
|---|---|---|---|---|
| A | keine (nur Dokumentation) | ja | nein (L1 bis L3 dokumentiert) | keiner |
| B | ja, verschärfend | ja | ja | hoch |
| C | ja, lockernd | ja | nein (zusätzlich `context`, `facilityType`) | gering |

## Entscheidung

Vorschlag (zur Abstimmung):

- Option A. Die Abweichungen in `context` werden akzeptiert und vollständig dokumentiert.
- L1 (`practiceSetting` 0..1) wird akzeptiert: Die Angabe ist nicht in allen Fällen verfügbar, das ePA-MHD-Profil verfährt ebenso, und MHD Minimal wird erfüllt.
- L2 (`sourcePatientInfo`) bleibt wie bisher akzeptiert: Im einrichtungsinternen Austausch ist der Patient über `subject` eindeutig bestimmt.
- L3 (`period` ohne MS) wird für Stufe 5 und 6 akzeptiert. Die Aufnahme als Must Support ist für die nächste Stufe zu prüfen, da sie eine neue Anforderung an Server darstellt.
- S1 bis S4 und T1 bis T3 bleiben bestehen. Sie sind zulässige Einschränkungen von MHD, entsprechen bei `context` und `facilityType` dem Comprehensive-Profil und der ePA und sind von jedem Client erfüllbar. Damit ist auch die in PTDATA-2287 offene Frage beantwortet, ob ISiK bei `facilityType` strenger sein darf als SimplifiedPublish.
- Option B wird verworfen, da der Gewinn (formale Comprehensive-Konformität) den Aufwand für Hersteller und die Rücknahme von PTDATA-2287 nicht rechtfertigt. Option C wird verworfen, da sie für XDS und ePA benötigte Metadaten optional macht.

Offene Punkte vor Annahme:

- Abstimmung mit IHE Deutschland, insbesondere ob die Kompatibilitätsaussage auf „konform zu MHD Minimal, mit dokumentierten Abweichungen zu Comprehensive“ präzisiert werden soll.
- Abstimmung mit den Herstellern in der Arbeitsgruppe Dokumentenaustausch.
- Grund für das auskommentierte Must Support an `context.period` (seit der Übernahme des Moduls unverändert) klären.
- Empfehlung im Leitfaden, `practiceSetting` wenn möglich zu befüllen und für patientenseitig bereitgestellte Dokumente `PAT` zu verwenden.

## Konsequenzen

- Keine Änderung an Kardinalitäten, Must-Support-Flags oder Bindings; bestätigte Systeme sind nicht betroffen.
- Die Profilbeschreibung von `ISiKDokumentenMetadaten` (Abschnitt „Abweichungen vom IHE-Profil“) und die Seite „Kompatibilität“ des Leitfadens werden um L1 und L3 ergänzt und die Kompatibilitätsaussage wird präzisiert. Die Änderung wird als `documentation` in den Release Notes für Stufe 5 und 6 vermerkt.
- Systeme, die ISiK-Dokumente an ein XDS-Repository weitergeben, müssen `practiceSettingCode` und `sourcePatientId` ggf. ergänzen; bei Weitergabe an die ePA ist `context.encounter` zu entfernen. Dies wird im Leitfaden als Hinweis aufgenommen.
- Die formale Konformität zur MHD Comprehensive Metadata Option wird für `context` nicht beansprucht.
- Abweichungen außerhalb von `context` (u. a. `category`, `docStatus`, `content.attachment.data`/`url`) sind nicht Gegenstand dieses ADR. Die hier festgelegte Vergleichsbasis (Minimal als Untergrenze, Comprehensive als Orientierung) kann für eine entsprechende Prüfung übernommen werden.

## Anhänge (optional)

- MHD 4.2.0: [SimplifiedPublish](https://profiles.ihe.net/ITI/MHD/4.2.0/StructureDefinition-IHE.MHD.SimplifiedPublish.DocumentReference.html), [Minimal](https://profiles.ihe.net/ITI/MHD/4.2.0/StructureDefinition-IHE.MHD.Minimal.DocumentReference.html), [UnContained Comprehensive](https://profiles.ihe.net/ITI/MHD/4.2.0/StructureDefinition-IHE.MHD.UnContained.Comprehensive.DocumentReference.html)
- [EPAMHDDocumentReference 1.1.2](https://gemspec.gematik.de/ig/fhir/epa-mhd/1.1.2/StructureDefinition-epa-mhd-document-reference.html)
- `Resources/input/fsh/Dokumentenaustausch/ISiKDokumentenMetadaten.fsh`
- [PR #1310](https://github.com/gematik/spec-ISiK-Basismodul/pull/1310), [PR #1309](https://github.com/gematik/spec-ISiK-Basismodul/pull/1309) (PTDATA-2287)
- [MHD 4.2.0, Abschnitt „Must Support“](https://profiles.ihe.net/ITI/MHD/4.2.0/index.html) und [ITI TF-2 Appendix Z](https://profiles.ihe.net/ITI/TF/Volume2/ch-Z.html) (Definition R2)
- [ITI TF-3, Tabelle 4.3.1-3](https://profiles.ihe.net/ITI/TF/Volume3/ch-4.3.html) (Pflichtmetadaten sendender XDS-Akteure)
- Terminologie: Paket `de.ihe-d.terminology#3.0.1`
