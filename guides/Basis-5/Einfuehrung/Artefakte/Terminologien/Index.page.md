## {{page-title}}

### Terminologien aus externen Packages

#### KBV-ValueSets für Allergien und Unverträglichkeiten

Das Profil ISiKAllergieUnvertraeglichkeit bindet zwei ValueSets der KBV mit der Bindungsstärke 'preferred':

| Element | ValueSet |
| --- | --- |
| `AllergyIntolerance.code.coding:snomed-ct` | `https://fhir.kbv.de/ValueSet/KBV_VS_AllergyIntolerance_Substance_SNOMED_CT` |
| `AllergyIntolerance.reaction.manifestation.coding:snomed-ct` | `https://fhir.kbv.de/ValueSet/KBV_VS_AllergyIntolerance_Manifestation_SNOMED_CT` |

Beide ValueSets sind nicht im ISiK-Package enthalten. Sie stammen aus dem Package `kbv.all.terminology.allergyintolerance` (Version 1.0.0). Dieses Package wird über den Zentralen Terminologieserver (ZTS) des BfArM bereitgestellt und ist nicht über Simplifier oder packages.fhir.org beziehbar. Werkzeuge, die Abhängigkeiten ausschließlich aus diesen Registries laden, finden die ValueSets daher nicht. Validatoren melden in diesem Fall, dass die ValueSets nicht gefunden wurden (z.B. `Terminology_TX_ValueSet_NotFound`).

Das Package kann wie folgt bezogen werden:

1. Auf der Website des ZTS (<https://terminologien.bfarm.de>) den Downloadbedingungen des Packages zustimmen. Der ZTS stellt daraufhin ein Token aus. Alternativ kann das Token über die Token-API des ZTS angefordert werden.
2. Das Package mit diesem Token über die Package-API des ZTS herunterladen. Die Package-API ist kompatibel zur NPM-API.
3. Das Package dem verwendeten Werkzeug bereitstellen, z.B. durch Ablage im lokalen FHIR-Package-Cache oder durch direkte Angabe beim Aufruf des Validators.

Die Schnittstellen des ZTS sind unter <https://terminologien.bfarm.de/fhirpackages.html> beschrieben. Beispiele für die Einbindung stellt die gematik unter <https://github.com/gematik/zts-api-client-examples> bereit.


<!--
## Verwendete ValueSets
Übersicht aller ValueSets, für die in diesem Modul ein ensprechendes Binding spezifiziert ist.
<fql>
from StructureDefinition

for differential.element

where binding.exists()
select Pfad:id, 'Stärke':binding.strength, ValueSet:binding.valueSet

</fql>

## ValueSets, die in diesem Modul spezifiziert werden

<fql>
from ValueSet
select Name:name, Beschreibung:description, CodeSystems:compose.include.system, Konzepte:compose.include.concept.select('</br>' + code + ' "' + display + '"'), Canonical:url

</fql>

## CodeSystems, die in diesem Modul spezifiziert werden

<fql>
from CodeSystem
select Name:name, Beschreibung:description,  Konzepte:concept.select('</br>' + code + ' "' + display + '"'), Canonical:url

</fql>
-->