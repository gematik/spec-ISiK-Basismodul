### Operation Encounter-everything

Die Operation `$everything` auf der Ressource Encounter liefert alle Daten, die ein Server zu einem Kontakt vorhält, in einem einzigen Ergebnis-Bundle. Grundlage ist die [Core-Definition der Operation Encounter-everything](https://hl7.org/fhir/R4/operation-encounter-everything.html) (OperationDefinition `http://hl7.org/fhir/OperationDefinition/Encounter-everything`).

Die Operation ist im [CapabilityStatement der Rolle Stammdaten](CapabilityStatement-ISiKCapabilityStatementStammdatenRolle.html) mit der Verbindlichkeit SHALL gefordert. Auf dieser Seite werden die Festlegungen für ISiK zusammengefasst.

#### Aufruf

Die Core-Definition sieht die Operation auf Instance-Level vor:

`GET [base]/Encounter/[id]/$everything`

**Beispiel:**

`GET [base]/Encounter/546214321/$everything`

#### Parameter

Die Core-Definition sieht folgende optionale Eingabeparameter vor:

| Name | Kardinalität | Typ | Bedeutung |
|---|---|---|---|
| `_since` | 0..1 | instant | Nur Ressourcen, die nach diesem Zeitpunkt geändert wurden |
| `_type` | 0..* | code | Kommagetrennte Liste der Ressourcentypen, die zurückgegeben werden sollen |
| `_count` | 0..1 | integer | Seitengröße für das Paging der Ergebnismenge |

ISiK trifft derzeit keine Festlegung dazu, welche dieser Parameter ein Akteur unterstützen muss. Die Unterstützung der Parameter ist damit für den Server optional.

Anders als bei [Patient-everything](UebergreifendeFestlegungen_Operation_PatientEverything.html) gibt es keine Parameter `start` und `end`.

Rückgabe ist ein Bundle vom Typ `searchset`.

#### Ergebnismenge

Im Kontext von ISiK werden auf Basis der Core-Definition folgende Festlegungen getroffen:

1. Ein Akteur MUSS alle Ressourcen zurückgeben, die laut seinem CapabilityStatement über seine API abrufbar sind und die Teil der [Encounter-CompartmentDefinition](https://hl7.org/fhir/R4/compartmentdefinition-encounter.html) sind.
2. Im Kontext von ISiK werden assoziierte Encounter über die Verknüpfung mit demselben Abrechnungsfall dargestellt (siehe [Abbildung des Konstrukts "Fall"](Abbildung-des-Konstrukts-Fall.html)). Aus diesem Grund MÜSSEN alle Ressourcen enthalten sein, die auf Encounter verweisen, welche mit demselben Abrechnungsfall (`Encounter.account.identifier`) verknüpft sind. Auf diese Encounter wird dieselbe Logik wie in Punkt 1 und den folgenden Punkten angewendet.
3. Zusätzlich zum Encounter-Compartment sind Ressourcen OHNE Fallbezug einzubeziehen, die demselben Patienten zugeordnet sind:
    - AllergyIntolerance
4. Es MÜSSEN alle Ressourcen inkludiert werden, die aus den oben identifizierten Ressourcen referenziert werden, einschließlich Binaries und Attachments.

#### Begrenzung der Ergebnismenge

Ein ISiK-Akteur darf sinnvolle Limits für die Einschränkung der Ergebnismenge definieren. Beispiele sind die Forcierung von Paging über den Parameter `_count` oder die Einschränkung des Zeitraums der zurückgegebenen Ressourcen über den Parameter `_since`. Hierbei sollten die Hinweise und Vorgaben der Festlegungen zu [Performance](UebergreifendeFestlegungen_Performance.html) und zum [Paging](UebergreifendeFestlegungen_Rest.html#paging) beachtet werden.

#### Siehe auch

- [Operation Patient-everything](UebergreifendeFestlegungen_Operation_PatientEverything.html)
