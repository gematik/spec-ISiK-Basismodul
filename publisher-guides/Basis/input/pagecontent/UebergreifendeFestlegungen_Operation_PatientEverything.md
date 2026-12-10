### Operation Patient-everything

Die Operation `$everything` auf der Ressource Patient liefert alle Daten, die ein Server zu einem Patienten vorhält, in einem einzigen Ergebnis-Bundle. Grundlage ist die [Core-Definition der Operation Patient-everything](https://hl7.org/fhir/R4/operation-patient-everything.html) (OperationDefinition `http://hl7.org/fhir/OperationDefinition/Patient-everything`).

Die Operation ist im [CapabilityStatement der Rolle Stammdaten](CapabilityStatement-ISiKCapabilityStatementStammdatenRolle.html) mit der Verbindlichkeit SHALL gefordert. Auf dieser Seite werden die Festlegungen für ISiK zusammengefasst.

#### Aufruf

Ein ISiK-Akteur MUSS nur das Instance-Level unterstützen, nicht jedoch die Type-Level-Operation:

| Ebene | Aufruf | Unterstützung in ISiK |
|---|---|---|
| Instance-Level | `GET [base]/Patient/[id]/$everything` | MUSS |
| Type-Level | `GET [base]/Patient/$everything` | nicht gefordert |

**Beispiel:**

`GET [base]/Patient/123456789/$everything`

#### Parameter

Die Core-Definition sieht folgende optionale Eingabeparameter vor:

| Name | Kardinalität | Typ | Bedeutung |
|---|---|---|---|
| `start` | 0..1 | date | Beginn des Zeitraums, bezogen auf das Versorgungsdatum (nicht auf das Datum der Dokumentation) |
| `end` | 0..1 | date | Ende des Zeitraums, bezogen auf das Versorgungsdatum |
| `_since` | 0..1 | instant | Nur Ressourcen, die nach diesem Zeitpunkt geändert wurden |
| `_type` | 0..* | code | Kommagetrennte Liste der Ressourcentypen, die zurückgegeben werden sollen |
| `_count` | 0..1 | integer | Seitengröße für das Paging der Ergebnismenge |

ISiK trifft derzeit keine Festlegung dazu, welche dieser Parameter ein Akteur unterstützen muss. Die Unterstützung der Parameter ist damit für den Server optional.

Rückgabe ist ein Bundle vom Typ `searchset`.

#### Ergebnismenge

Die Core-Definition legt die Ergebnismenge wie folgt fest: "The server SHOULD return at least all resources that it has that are in the patient compartment for the identified patient(s), and any resource referenced from those, including binaries and attachments."

Im Kontext von ISiK ist das so zu interpretieren, dass ein Akteur alle Ressourcen zurückgeben MUSS, die

- laut seinem CapabilityStatement über seine API abrufbar sind und
- Teil der [Patient-CompartmentDefinition](https://hl7.org/fhir/R4/compartmentdefinition-patient.html) sind.

Dazu gehören auch alle Ressourcen, die von diesen Ressourcen referenziert werden, einschließlich Binaries und Attachments.

#### Begrenzung der Ergebnismenge

Ein ISiK-Akteur darf sinnvolle Limits für die Einschränkung der Ergebnismenge definieren. Beispiele sind die Forcierung von Paging über den Parameter `_count` oder die Einschränkung des Zeitraums der zurückgegebenen Ressourcen über den Parameter `_since`. Hierbei sollten die Hinweise und Vorgaben der Festlegungen zu [Performance](UebergreifendeFestlegungen_Performance.html) und zum [Paging](UebergreifendeFestlegungen_Rest.html#paging) beachtet werden.

#### Siehe auch

- [Operation Encounter-everything](UebergreifendeFestlegungen_Operation_EncounterEverything.html)
