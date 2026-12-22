# ADR: Multiple Appointment-Repositories within one hospital – authority over and synchronisation of appointments

> Translated with AI from the German original ([adr-synchronisation-termin-repositories.md](adr-synchronisation-termin-repositories.md)) on 2026-12-11. In case of doubt, the German original prevails. Quotations from the implementation guide are translated as well; the linked IG pages are in German.

Date: 2026-11-04  

Status: Proposed  

Ticket: PTDATA-2398 (predecessors: PTDATA-1977, PTDATA-2004)

## Notes on terminology

- **Appointment-Repository, Appointment-Requestor, Appointment-Consumer** translate the actor names Termin-Repository, Termin-Requestor and Termin-Consumer of the ISiK implementation guide (IG) Terminplanung (appointment scheduling). The IG itself uses the German names.
- **Leading** ("terminführend", literally "appointment-leading") denotes the system that holds the source of truth for schedules and appointments.
- **Schedule** is used in the sense of the FHIR resource Schedule. The German IG calls it "Kalender" (calendar).
- **Schedule authority** translates "Kalenderhoheit", the principle proposed in this ADR.
- **HIS** stands for hospital information system (German: KIS).
- **Confirmation procedure** translates "Bestätigungsverfahren", the ISiK conformance assessment operated by gematik.
- **Stufe** is an ISiK release level (Stufe 6 is the current one, Stufe 7 the next).

## Context

### Initial situation

The IG Terminplanung defines the actors Appointment-Repository, Appointment-Requestor and Appointment-Consumer. Normative requirements apply exclusively to the Appointment-Repository ([Akteure](https://gemspec.gematik.de/ig/fhir/isik/terminplanung/6.0.0/Akteure.html)). The page [Architekturoptionen](https://gemspec.gematik.de/ig/fhir/isik/terminplanung/6.0.0/Architekturoptionen.html) describes two example architectures:

1. **HIS as the leading system**: The HIS is usually the Appointment-Repository, the patient portal is Appointment-Requestor and Appointment-Consumer.
2. **Patient portal as the leading system**: The patient portal maintains its own schedules and books directly. The HIS is "still to be regarded as an Appointment-Repository as well, since the capacities of the healthcare providers are kept here". The IG closes with the sentence: "With this variant, a bidirectional synchronisation of the patient portal and the HIS would have to be carried out continuously."

The IG makes no further statement on this synchronisation. The corresponding diagram "Übersicht Akteure (2)" (`Material/Terminplanung/Übersicht Termin Akteure (2).drawio.png`) shows two Appointment-Repositories (internal appointment management system and external leading system) connected by a bidirectional arrow, without any interaction being assigned to this arrow. The only other hint is the remark on interaction 5 ([Interaktionen](https://gemspec.gematik.de/ig/fhir/isik/terminplanung/6.0.0/Interaktionen.html)): "It should be noted that within this action a leading Appointment-Repository can take on the role of the Appointment-Requestor and mirror the newly created appointment into a further Appointment-Repository."

### Trigger

In December 2025 a portal vendor asked (PTDATA-1977) which system is Appointment-Repository and which is Appointment-Requestor in variant 2, whether the interactions also apply to this variant, which interaction is to be used for the synchronisation and what "leading" means. The internal answer was, in essence: the leading system is the one in which the source of truth for schedules and appointments resides. Both systems can be both. The defined interactions apply to the synchronisation, in particular `$book`. These clarifications were not incorporated into the IG (PTDATA-2004 cancelled).

Beyond the patient portal case, having multiple Appointment-Repositories in one hospital is the rule rather than the exception: radiology (RIS), functional diagnostics, operating theatre planning, physiotherapy or an affiliated medical care centre (MVZ) often maintain their own appointment schedules in their own systems, while the HIS holds the encounters and part of the schedules.

### Problem statement

The following points are not regulated in the IG and lead to differing interpretations among vendors and hospitals:

1. **The term "leading"** is used but not defined. In variant 2, moreover, both systems are Appointment-Repositories with overlapping responsibility (the portal books directly, the HIS holds capacities).
2. **Granularity of authority**: It is open whether authority over appointments applies system-wide, per schedule (Schedule) or per appointment (Appointment).
3. **Synchronisation mechanism**: direction (uni- or bidirectional), trigger (push via Subscription or pull via search), interactions to be used, behaviour in case of conflicts (double booking, concurrent modification), initial load and recovery after an outage.
4. **Identity of an appointment across system boundaries**: `Appointment.id` is server-local. `Appointment.identifier` is not profiled in ISiKTermin (no Must Support). Correlating mirrored appointments is therefore not possible in an interoperable way.
5. **References in copies**: A mirrored appointment references `slot` and `participant.actor` (Patient, Practitioner, Location) of the leading system. These references cannot readily be resolved in the target system.
6. **Role contradiction**: The Appointment-Requestor is defined as a system "without permanent persistence". An Appointment-Repository that, according to interaction 5, "takes on the role of the Appointment-Requestor" contradicts this definition.
7. **Conformance**: It is open whether and to what extent a repository-to-repository synchronisation should be subject to the confirmation procedure. So far the procedure tests only the server side of the Appointment-Repository.

### Constraints and assumptions

- The IG already provides all technical building blocks needed for a synchronisation: `$book` (including a repeated call retaining the `id` when rescheduling, asynchronous execution, status `pending`), PATCH on Appointment, search on Appointment, Slot and Schedule including `_lastUpdated`, Subscriptions with the topics `appointment-update` and `appointment-cancel` (profile ISiKSubscriptionTermin, mandatory role according to ADR-002) as well as the generic topics `Resource/Appointment`, `Resource/Slot`, `Resource/Schedule`, the tag `external` from `common-meta-tag-de` in `ISiKTermin.meta.tag` for marking externally created resources, the creation of Patient resources according to the Basismodul (base module), and the topic `patient-merge`.
- The confirmation procedure cannot test client behaviour (requestor, subscriber). Normative requirements on clients can be formulated but not certified.
- Stufe 6 is largely complete. Changes for Stufe 6 must be small and non-breaking. New normative requirements are a topic for Stufe 7.
- The decision must be agreed with the stakeholders (HIS and portal vendors, hospitals) (follow-up according to the ticket).

## Options

### Option 1: Status quo with scope exclusion

The IG clarifies that synchronisation between multiple Appointment-Repositories is out of scope for ISiK. Variant 2 of the architecture options is supplemented with a corresponding note or removed.

- PRO:
  - No specification or implementation effort.
  - No extension of the confirmation procedure.
- CON:
  - The vendor's question remains unanswered. Vendors and hospitals solve the problem in a proprietary way, which contradicts the goal of ISiK.
  - The distribution of roles in variant 2 remains vague, the role contradiction (point 6) persists.
  - The diagram "Übersicht Akteure (2)" continues to suggest a specified repository-to-repository relationship.

### Option 2: Architectural principle "schedule authority" and non-normative guidance based on existing interactions

The IG defines the principle of schedule authority and describes non-normatively how multiple Appointment-Repositories are kept consistent using the existing interactions. No new profiles, operations or roles are introduced.

Principles:

- **P1 Schedule authority**: For every schedule (Schedule) and the time slots (Slot) it contains, there is exactly one leading Appointment-Repository. Appointments that occupy slots of this schedule are created, modified and cancelled exclusively in the leading repository. "Leading" is thus defined per schedule rather than per system. A system can be leading for some schedules and merely a mirror for others. This resolves variant 2: portal and HIS are both Appointment-Repositories, each for its own schedules. Overlapping authority of two systems over the same resource (e.g. the same treatment room) is not supported. If an appointment occupies several slots (`ISiKTermin.slot` is multi-valued), all of them must belong to schedules of the same leading repository. Appointments spanning schedules of different leading repositories are not supported (see open points). Authority can be assigned per individual schedule or rule-based for groups of schedules (e.g. all schedules of healthcare providers in the HIS). The assignment of schedules to leading repositories is not kept in a central directory: the leading repository is the one in which the Schedule is originally created and maintained. The assignment itself is made by the hospital at the organisational level and implemented in the configuration of the systems involved. The IG does not yet provide a machine-readable indication of authority (see open points).
- **P2 Write path only via the leading repository**: A system that wants to create, reschedule, amend or cancel an appointment on a schedule it does not lead acts as an Appointment-Requestor towards the leading repository and uses `$book` (new booking, rescheduling), PATCH (cancellation, additional information) and patient creation according to the IG. It does not write to its own copy first.
- **P3 Read path and mirroring**: Other repositories may keep appointments they do not lead as copies (display, resource planning, encounter preparation). Copies are updated event-driven via Subscription (`appointment-update`, `appointment-cancel`, alternatively `Resource/Appointment`). The topics `appointment-update` and `appointment-cancel` report modifications and cancellations, but not newly created appointments. For appointments created directly in the leading repository to reach the copy as well, the topic `Resource/Appointment` or a periodic search-based reconciliation is additionally required (see open points). The initial load and recovery after an outage are performed via search, e.g. `Appointment?_lastUpdated=ge<timestamp>` or `Appointment?slot.schedule=<Schedule>`. After a notification, the resource is read again from the leading repository (procedure according to the ISiK Subscription IG).
- **P4 Identity**: The leading repository assigns `Appointment.identifier` (business identifier). Copies adopt this identifier unchanged and can thus be correlated across systems. Copies carry `meta.tag` = `external` from `common-meta-tag-de`. Stating the originating system in `meta.source` is recommended.
- **P5 Conflicts**: The leading repository is authoritative. Copies do not resolve conflicts. A write request on a copy is rejected by the mirroring system (OperationOutcome) or forwarded to the leading repository. The slot status resides exclusively in the leading repository. Between an event in the leading repository and the update of the copy, the copy may be temporarily outdated. It only converges once the notification has been processed (eventual consistency). The state in the leading repository is always the binding one.
- **P6 Patient identity**: The patient must be resolvable in both systems. The existing requirements for handing over or creating a Patient resource apply. Mirroring systems are to take the topic `patient-merge` into account.
- **P7 Capacities**: If a system holds capacities (Schedule, Slot) for resources whose schedule is led by another system, these capacities are either not bookable (copy via `Resource/Schedule` and `Resource/Slot`) or the schedules are partitioned disjointly. Mirrored Schedule and Slot resources should be recognisable as copies in the same way as appointment copies (P4), e.g. by stating the originating system in `meta.source`.

Required changes to the IG:

- Architekturoptionen (architecture options): definition of "leading", rewording of variant 2 along P1 to P7, replacement of the diagram "Übersicht Akteure (2)" with a diagram showing schedule authority and assigning the interactions to the arrow between the repositories.
- Akteure (actors): clarification that the roles Appointment-Requestor and Appointment-Consumer are assigned per interaction and that an Appointment-Repository can assume these roles towards another repository. The statement "no permanent persistence" describes the pure Appointment-Requestor or Appointment-Consumer. It does not preclude an Appointment-Repository that assumes these roles towards another repository from storing the received appointments permanently as a non-authoritative copy (P3).
- Interaktionen (interactions): note on P2 and P3 at interactions 5, 6, 7 and 8.
- ISiKTermin: `identifier` as Must Support (Stufe 7, since it is a new requirement) or initially as a SHOULD recommendation in the text.

Assessment:

- PRO:
  - Answers the vendor's question completely and consistently with the internal answer from PTDATA-1977.
  - No new profiles, operations or roles. All building blocks exist; the Subscription obligation from ADR-002 is the prerequisite for the event-driven read path.
  - Can be implemented for Stufe 6 as a purely editorial change.
  - Avoids the conflict problem by design (one writer per schedule) rather than by conflict resolution.
- CON:
  - Non-normative and therefore not testable. Interoperability only arises if vendors follow the guidance.
  - Without `identifier` as Must Support, correlation (P4) remains a recommendation.
  - Presupposes that hospitals assign schedule authority unambiguously at the organisational level. Scenarios with resources shared across several leading systems are excluded.
  - Resolving references in copies (Slot, Practitioner, Location) remains an implementation matter for the mirroring system.

### Option 3: Normative role "Appointment-Synchronisation" at the Appointment-Repository

The principles from option 2 are cast normatively as a separate, optional role at the actor Appointment-Repository (analogous to the role Appointment Subscription ("Termin Subscription") from ADR-002), with its own CapabilityStatement.

Possible requirements:

- The repository MUST assign `Appointment.identifier`, adopt it for copies and support the search `Appointment?identifier=`.
- Copies MUST be marked with `meta.tag` = `external`. Write access to copies MUST be rejected with HTTP 422 and an OperationOutcome.
- The repository MUST, as a subscriber, support the topics `appointment-update` and `appointment-cancel`, pick up newly created appointments via `Resource/Appointment` or a periodic search-based reconciliation, and support resynchronisation via `_lastUpdated`.
- The repository MUST, as a requestor, be able to execute `$book` and PATCH against another repository.

- PRO:
  - Interoperable, partly testable synchronisation. The server side (identifier search, marking, rejection) can be tested in the confirmation procedure.
  - Clear product requirement for HIS and portal vendors.
- CON:
  - Client behaviour (subscriber, requestor) cannot be certified; part of the role remains declarative.
  - Considerable specification and coordination effort, not suitable for Stufe 6.
  - Increases the implementation effort for repositories, including those that never mirror in practice.
  - Requires a prior stakeholder decision on option 2, since option 3 builds on the same principles.

### Option 4: Facade instead of synchronisation

Each hospital offers exactly one ISiK appointment endpoint (HIS or integration platform), which forwards requests to the respective leading system based on Schedule or HealthcareService. Appointments exist exactly once, in the respective leading system; the facade itself holds no copies.

- PRO:
  - No replication, no conflicts, no identity problem, as long as no backend needs to keep appointments of other systems itself.
  - Fully transparent for Appointment-Requestor and Appointment-Consumer; the existing requirements apply unchanged.
- CON:
  - The routing component lies outside the ISiK scope; the effort shifts to the hospital's integration layer.
  - Cross-system views (all appointments of a patient) require aggregation at runtime; performance categories are hard to meet.
  - If a backend needs the appointments of another system itself (e.g. the HIS for encounter preparation), copies arise again, which are to be mirrored according to option 2. The facade then does not replace the synchronisation but merely unifies access for clients.
  - Also presupposes schedule authority (P1) and is therefore not an alternative to option 2 but a deployment variant of it.

### Option 5: Generic bidirectional master-master synchronisation

The IG specifies how two repositories lead the same schedules on an equal footing and reconcile changes mutually.

- PRO:
  - Corresponds to the wording of the current variant 2 ("bidirectional synchronisation").
- CON:
  - Requires conflict resolution (concurrent booking of the same slot, rescheduling in both systems), reservation or locking protocols and version reconciliation. There is no basis for this in FHIR R4 REST or in ISiK; the known scheduling profiles of HL7 (Argonaut Scheduling) and IHE are likewise based on requestor-server models without repository-to-repository reconciliation.
  - Double bookings cannot be ruled out without distributed locking; the risk is borne by the patient.
  - Specification and implementation effort are out of all proportion to the number of real-world use cases (cf. the assessment in PTDATA-1977: "practical relevance partly low").

This option is rejected.

### Comparison

| Criterion | Option 1 | Option 2 | Option 3 | Option 4 | Option 5 |
| --- | --- | --- | --- | --- | --- |
| Answers the vendor's question | no | yes | yes | partly | yes |
| New normative requirements | none | none (possibly `identifier` MS) | role, CapabilityStatement | none | extensive |
| Testable in the confirmation procedure | – | no | server side | – | hardly |
| Feasible in Stufe 6 | yes | yes | no | yes | no |
| Specification effort | low | low | high | low | very high |
| Vendor effort | none | low (existing building blocks) | medium | medium (integration) | high |
| Conflict risk of double booking | unregulated | ruled out by design | ruled out by design | ruled out | high |

## Decision

Proposal for discussion with the stakeholders (not yet decided):

1. **Stufe 6**: Implement option 2. The principle of schedule authority is defined in the architecture options, variant 2 is reworded along P1 to P7, the diagram "Übersicht Akteure (2)" is replaced, and the actor definitions are supplemented with the per-interaction assignment of roles. The changes are editorial and non-breaking.
2. **Stufe 7**: Include `ISiKTermin.identifier` as Must Support. Examine option 3 as a candidate for an optional role as soon as feedback from practice on option 2 is available.
3. Option 4 is mentioned in the guidance as a permissible deployment variant but is not specified. Options 1 and 5 are not pursued further.

Open points for the stakeholder discussion (follow-up ticket):

- Is the restriction "exactly one leading repository per schedule" viable in practice, in particular for shared resources (rooms, large medical devices)?
- How frequent are appointments that occupy slots from schedules of different leading repositories (e.g. physician in the HIS, large device in the RIS), and is it sufficient not to support this case?
- How is the assignment of schedules to leading repositories indicated, and how does a client find the leading repository of a schedule? Is the organisational assignment combined with marking the copies sufficient, or is a machine-readable indication needed (e.g. the tag `external` on mirrored Schedule and Slot resources as well)?
- Should the topic `Resource/Appointment` or the specific topics `appointment-update` and `appointment-cancel` be recommended for mirroring? The former also covers newly created appointments, the latter are already mandatory in ADR-002.
- Should the facade (option 4) be recommended more strongly for external clients, so that they address only one endpoint per hospital and do not have to choose between several Appointment-Repositories themselves?
- Identifier system for `Appointment.identifier`: base URL of the leading repository or a naming scheme defined by ISiK?
- Handling of unresolvable references in copies: `display` as a minimum requirement, or an obligation to adopt the referenced resources?
- Need for a normative role (option 3) from the vendors' point of view.

## Consequences

If the proposal is implemented:

- For the first time, the IG makes a clear statement on multiple Appointment-Repositories. The answer given to the vendor in PTDATA-1977 is anchored traceably in the specification.
- The term "leading" receives a definition (schedule authority). The contradiction between the requestor definition and the mirroring remark in interaction 5 is resolved.
- No new requirements arise for the confirmation procedure in Stufe 6. Until further notice, interoperability of the synchronisation rests on a recommendation.
- Vendors receive a reference pattern that can be implemented entirely with existing building blocks. For portals that maintain their own schedules, it follows that they must themselves fulfil the requirements for an Appointment-Repository (including the Subscription role).
- Scenarios with true master-master leadership of the same schedules are explicitly not supported. Hospitals must assign schedule authority at the organisational level.
- Including `identifier` as Must Support in Stufe 7 is a new requirement for all Appointment-Repositories and is to be identified as such in the release notes.

## Appendices (optional)

- Ticket PTDATA-2398, predecessors PTDATA-1977 (vendor enquiry, December 2025) and PTDATA-2004 (cancelled)
- IG Terminplanung 6.0.0 (in German): [Architekturoptionen](https://gemspec.gematik.de/ig/fhir/isik/terminplanung/6.0.0/Architekturoptionen.html), [Akteure](https://gemspec.gematik.de/ig/fhir/isik/terminplanung/6.0.0/Akteure.html), [Interaktionen](https://gemspec.gematik.de/ig/fhir/isik/terminplanung/6.0.0/Interaktionen.html), [Operation $book](https://gemspec.gematik.de/ig/fhir/isik/terminplanung/6.0.0/Operations.html)
- ADR-002 Subscriptions for representing an appointment update (`ADR/Terminplanung/adr-subscription.md`)
- Diagrams: `Material/Terminplanung/Übersicht Termin Akteure (1).drawio.png`, `Material/Terminplanung/Übersicht Termin Akteure (2).drawio.png`
- Source of the IG page: `publisher-guides/Terminplanung/input/pagecontent/Architekturoptionen.md`

### Sketch of the flow according to option 2

```plantuml
@startuml
participant "Repository A\n(leading for schedule K)" as A
participant "Repository B\n(mirror for schedule K)" as B
actor "User in B" as U

== Initial load ==
B -> A: GET Appointment?slot.schedule=K&_lastUpdated=ge<t>
A --> B: Bundle (appointments with identifier)
B -> B: create copies, meta.tag=external

== Booking from B on schedule K ==
U -> B: create appointment
B -> A: POST Appointment/$book (as Appointment-Requestor)
A --> B: Appointment (booked, identifier)
B -> B: create or update copy

== New appointment created in A ==
A -> B: Notification (Resource/Appointment)\nalternatively: periodic search-based reconciliation by B
B -> A: GET Appointment/<id>
A --> B: Appointment
B -> B: create copy, meta.tag=external

== Modification in A ==
A -> B: Notification (appointment-update / appointment-cancel)
B -> A: GET Appointment/<id>
A --> B: Appointment
B -> B: update copy
@enduml
```
