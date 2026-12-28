
# Zielbild zur Weiterentwicklung des ISiK Kontaktmodell bis April 2027

Status: Diskussionsentwurf

Letzte Änderung: 28.12.2026

Dieses Dokument beschreibt identifizierte Fragestellungen und ein Zielbild für die Weiterentwicklung des ISiK Kontakt- (Encounter) und Fallmodells bis April 2027. Es handelt sich nicht um eine beschlossene Fachspezifikation.

Kommentare und Rückmeldungen sind ausdrücklich erwünscht.

## Ausgangslage

ISiK Stufe 6 verfügt bereits über ein differenziertes Kontakt- und Fallmodell, das FHIR-Profile der Ressourcen-Typen Encounter und Account einschließt.

<https://gemspec.gematik.de/ig/fhir/isik/basis/6.0.0/Abbildung-des-Konstrukts-Fall.html>

Im Rahmen von Implementierungen in Krankenhäusern, Diskussionen mit der Medizininformatik-Initiative (MII), Rückmeldungen aus den Datenintegrationszentren (DIZ) sowie Erfahrungen aus der Spezifikationsarbeit wurden verschiedene offene Fragestellungen identifiziert.

Dabei geht es nicht nur um einzelne Modellierungsdetails, sondern zunehmend um die Frage, welches langfristige fachliche und technische Zielbild ISiK für die Abbildung von Fällen, Kontakten und Versorgungsepisoden verfolgen soll.

Dieses Dokument beschreibt die Themenfelder, die bis April 2027 untersucht und entschieden werden sollen, sowie ein realistisches Vorgehensmodell für die Weiterentwicklung.

## Grundannahmen

Folgende Grundannahmen gelten zunächst als gesetzt und sollen im Rahmen dieser Arbeiten nicht erneut grundsätzlich diskutiert werden:

- Die Trennung zwischen Encounter (Kontakt) und Account (Abrechnungsfall) bleibt bestehen.
- Die im deutschen Krankenhauswesen verwendete Fallnummer ist eine Abrechnungsnummer.
- Die Fallnummer wird über den Account repräsentiert und umfasst regelmäßig mehrere Encounter.
- Eine Fallnummer darf nicht als `Encounter.identifier` verwendet werden.
   - Revision und erneute Prüfung nötig: Mit einer potentiellen Einführung des Einrichtungskontakts wird diese Annahme in dieser absoluten Form in Frage gestellt (Hintergrund: 2. AG Encounter - s.u.).
- Die grundlegende Orientierung am bestehenden ISiK-6-Fallmodell bleibt erhalten.

## Strategische Grundsatzfragen

### 1. Rolle der EpisodeOfCare

#### Ausgangslage

Derzeit existiert kein EpisodeOfCare-Profil in ISiK.

Das bestehende Fallmodell adressiert primär:

- **Aufenthalt/Besuch/Kontakt (Encounter)** - hier weiter als "Kontakte" bezeichnet
- **Abrechnungszusammenhänge oder Abrechnungsfall (Account)**

Nicht eindeutig adressiert werden dagegen medizinische Zusammenhänge, die sich über mehrere Encounter und gegebenenfalls mehrere Accounts erstrecken.

Beispiele:

- chronische Erkrankungen
- langfristige Behandlungspfade
- Wiederaufnahmen
- sektorübergreifende Versorgung
- medizinische Fallzusammenhänge unabhängig vom Abrechnungsfall

#### Fragestellung

Soll EpisodeOfCare künftig Teil des ISiK-Zielmodells werden?

#### Mögliche Optionen

**Option A**

Keine Einführung eines EpisodeOfCare-Profils.

Account und Encounter bleiben die zentralen Konzepte des Fallmodells.

**Option B**

Einführung eines EpisodeOfCare-Profils als zusätzliches fachliches Konzept zur Abbildung medizinischer Zusammenhänge jenseits des Abrechnungsfalls.


#### Ziel bis April 2027

Es soll entschieden werden,

- ob EpisodeOfCare Bestandteil des ISiK-Zielmodells werden soll,
- welche fachliche Rolle EpisodeOfCare einnimmt,
- welche Beziehungen zu Encounter, Account und Diagnosen spezifiziert werden müssen.

#### Ergebnis

Basierend auf Diskussionen mit der Industrie, Krankenhäusern und der MII wurde die Entscheidung getroffen, die EpisodeOfCare zunächst nicht in ISiK aufzunehmen.

Gründe:
- Die Strukturierung nach Versorgungsepisoden wird in Krankenhäusern aktuell nicht gelebt.
- Es gibt eine einzelne Interessensbekundung zu einem entsprechenden Profil von Seiten eines Krankenhauskonzerns und sonst keine konkrete Bedarfsmeldung von Herstellern oder Krankenhäusern.

### 2. Rolle des Einrichtungskontakts

#### Ausgangslage

Die zukünftige Rolle des Einrichtungskontakts ist aus Sicht der ISiK-Spezifikationsarbeit bislang nicht abschließend geklärt.

Das bestehende Modell unterscheidet heute zwischen:

- Account
- Einrichtungskontakt
- Abteilungskontakt
- Versorgungsstellenkontakt

Während Abteilungskontakte und Versorgungsstellenkontakte einen unmittelbar nachvollziehbaren Versorgungskontext beschreiben, ist aus Sicht der Weiterentwicklung von ISiK zu prüfen, welchen eigenständigen fachlichen Mehrwert der Einrichtungskontakt gegenüber dem bereits vorhandenen Account liefert.

Dabei handelt es sich ausdrücklich nicht um eine Kritik an bestehenden Implementierungen oder bisherigen ISiK-Versionen. Vielmehr soll überprüft werden, ob die fachliche Bedeutung des Einrichtungskontakts ausreichend klar definiert ist und langfristig spezifikatorisch begründet werden kann.

#### Arbeitsdefinition des Einrichtungskontakts

Laut MII handelt es sich bei dem Einrichtungskontakt um einen "Kontakt auf oberster Ebene, der den gesamten Aufenthalt/Besuch in einer Gesundheitseinrichtung repräsentiert". (Quelle: MII, https://medizininformatik-initiative.github.io/kerndatensatz-basis/2027.0.0-ballot/de/StructureDefinition-mii-pr-fall-kontakt-gesundheitseinrichtung.html#kontakthierarchien-und-kontaktebenen) 

Eine weitere Definition wurde der zuvor genannten gegenübergestellt: Der Kontakt mit der Typen-Ausprägung "Einrichtungskontakt" kann als Behandlungszusammenhang verstanden werden (von Aufnahme bis Entlassung), inklusive vor- und nachstationärer Kontakte. 

In der 2. AG haben verschiedene Teilnehmer darauf hingewiesen, dass im Fall der letzten Definition jedoch eine Abgrenzung zur EpisodeOfCare nötig sei.


#### Fragestellungen

- Welche Informationen gehören fachlich ausschließlich auf den Einrichtungskontakt?
- Welche Informationen sind bereits über den Account ableitbar?
- Welche Anwendungsfälle benötigen zwingend einen Einrichtungskontakt?
   - Wiederaufnahme s.u.
- Ist der Einrichtungskontakt für Fallakte, Berechtigungen und Suchstrategien erforderlich?
- Ist der Einrichtungskontakt langfristig Bestandteil des fachlichen Zielmodells?

#### Funktionen des Einrichtungskontakts


Eine wesentliche Funktion des Einrichtungskontakts diene der Nachvollziehbarkeit von Wiederaufnahmen: 
Ohne verschiedene Einrichtungskontakte sei es nicht möglich, eine Wiederaufnahme als solche zu erkennen (Quelle: AG Encounter - 2. Sitzung).

#### Weitere Hinweise rund um den Einrichtungskontakt (und weitere Kontaktebenen)

Folgende Hinweise stellen Diskussionsstände dar und sind keine angenommenen Änderungsvorschläge.

Hinweise aus AG Encounter - 2. Sitzung: 
- Eine Definition des **Einrichtungskontakts als Behandlungsfall (von Aufnahme bis Entlassung), inklusive vor- und nachstationärer Kontakte** sei sinnvoll (Hinweis zur möglichen Überarbeitung der o.g. Begriffsdefinition).
- Die Fallnummer als `Encounter.identifier` solle nicht verboten werden; diese sei in vielen Quellsystemen identisch und diese schließe eine Verwendung für den Account nicht per se aus.
   - CAVE: der Ausschluss einer Fallnummer als Encounter.identifier war als "nicht verhandelbare Tatsache" postuliert worden (s.o.). Eine Prüfung bleibt hier in jedem Fall notwendig.
- In einem KIS würden **ambulante Besuche als Versorgungsstellenkontakt** dokumentiert (betrifft auch "Geltungsbereich" - s.u.). Zugleich gebe es ambulante Fälle, die lange offen blieben (über die Abrechnungsperiode hinaus). Zugleich sei die Semantik von Versorgungsstellenkontakten unklar.
- *Organization* und *Location* (FHIR-Ressourcen) müssten bei der Debatte berücksichtigt werden.
- Es bestehe ein Bedarf, dass Kontakte (auch Versorgungsstellen- nach Einrichtungskontakt) miteinander verknüpft werden könnten, um einfache Abfragen zu ermöglichen. Dies ist im aktuellen Stand des MII-Modells entsprechend abgebildet.

#### Ziel bis April 2027

Es soll eine belastbare Entscheidungsvorlage erarbeitet werden, ob:

**Option A**

Der Einrichtungskontakt weiterhin eine eigenständige und klar abgegrenzte Ebene des ISiK-Zielmodells darstellt.

**Option B**

Der Einrichtungskontakt weiterhin zulässig bleibt, aber nicht mehr als zentrale Ebene des Zielmodells betrachtet wird.

**Option C**

Der Einrichtungskontakt normativ festgelegt wird (ggf. als eigenständiges Profil).

**Option D**

Langfristig alternative Modellierungsansätze verfolgt werden sollen.

#### Bedeutung für die weitere Arbeit

Die Klärung der o.g. Fragen und die Optionen beeinflussen:
- Encounter-Hierarchien
- partOf-Regeln
- Profilstruktur
- Definition der Fallakte
- Nutzung von Locations
- Umgang mit "fehlenden" Encounter-Ebenen

### 3. Geltungsbereich des ISiK-Kontakt- und Fallmodells

#### Ausgangslage

Das bestehende ISiK-Kontakt- und Fallmodell wurde primär aus Sicht klassischer Krankenhaus-Informationssysteme entwickelt.

Zunehmend stellt sich jedoch die Frage, wie mit Versorgungsformen umzugehen ist, die organisatorisch mit Krankenhäusern verbunden sind, aber nicht dem klassischen stationären Versorgungskontext entsprechen.

Hierzu gehören insbesondere:

- Medizinische Versorgungszentren (MVZ)
- ambulante Krankenhausleistungen
- organisatorisch getrennte ambulante Subsysteme
- sektorübergreifende Versorgungskontexte

#### Fragestellungen

- Welche Versorgungsformen sollen durch das ISiK-Kontakt- und Fallmodell grundsätzlich adressiert werden?
   - Tendenz (aus 1. und 2. AG): ambulante Fälle im Scope; MVZ out of Scope.
- Wo verläuft die fachliche Grenze zwischen Krankenhausversorgung und anderen Versorgungsformen?
- Soll das Encounter-Modell auch ambulante Krankenhausstrukturen und MVZ-Kontexte explizit berücksichtigen?
   - Denkbar und sinnvoll erscheint, dass auch MVZ-Kontexte "berücksichtigt" werden, aber explizit *nicht* als Elemente, die von ISiK als Schnittstellen abzudecken sind, sondern als bewusste Grenzziehung und Problemhinweis; so wäre es sinnvoll, klar zu kennzeichnen, in welchen Fällen (Journeys) Patientendaten in einem Krankenhaus nicht über ISiK abrufbar wären, sofern sie in einem MVZ erfasst werden.
- Reicht das bestehende Modell aus oder entstehen zusätzliche Anforderungen an Encounter, Account oder EpisodeOfCare?

#### Ziel bis April 2027

Festlegung des fachlichen Geltungsbereichs des ISiK-Kontaktmodells als Grundlage für alle weiteren Modellierungsentscheidungen.

## Fachliche Problemstellungen

Ein Grundsatzproblem für ein fachliches Modell zum Kontakt im Kontext von ISiK besteht darin zu klären, welche Abfragen überhaupt über einen Kontakt-Bezug statt über einen ausschließlichen Patientenbezug zu stellen sind (analog für Nachrichten).
Dieses Grundsatzproblem ließe sich auch entlang der Domänen ([FHIR Resources - hier Modules](https://www.hl7.org/fhir/index.html)) systematisieren; d.h. es sollte ermittelt werden, für welche typischen Abfragen aus den Domänen Administration, klinische Kerndaten und Behandlungsprozesse, Medikation (Verordnungen, Abgaben und Verabreichungen), Diagnosen sowie Abrechnung ein Kontakt-Bezug gegenüber einem reinen Patientenbezug zu bevorzugen ist. 

Beispiel für den Nutzen eines Kontakt-Bezugs: Abfrage standortspezifischer Daten und mit Kontakt-Bezug nach Status (z.B. "aktiv").

Diese Fragestellung lässt sich auch auf die Problembereiche der folgenden spezifischeren, fachlichen Fragestellungen übertragen.

Hintergrund dazu ist, dass in ISiK aus der Perspektive einer möglichst umfassenden Auffindbarkeit von Informationen (insbesondere einer hohen Richtig-positiv-Rate / eines hohen Recalls) i.d.R. eine patientenbasierte (und nicht kontaktbasierte) Abfrage für das Abrufen klinischer Sachverhalte als geeignet erscheint.


### Ambulantes Konsil bzw. Notaufnahme während stationärem Aufenthalt

#### Ziel

Klärung der Modellierung von Versorgungssituationen (anhand von Szenarien), in denen während eines stationären Aufenthaltes weitere organisatorische Einheiten beteiligt werden.

#### Zu klärende Fragen

- Bleibt der stationäre Aufenthalt durchgängig bestehen?
- Entsteht ein zusätzlicher ambulanter Kontakt?
- Wie wird die Gesamtverweildauer bestimmt?
- Wie werden Konsile und Notaufnahmekontakte eingeordnet?

#### Zielbild


Das Modell soll sicherstellen, dass zusätzliche Kontakte nicht fälschlich als Wechsel der Fallart (stationär → ambulant) interpretiert werden.

#### Hinweis

Sofern es um die Referenzierung zwischen Kontaktebenen geht, sollte ein Fachkonzept die Heterogenität der Quellsysteme mitbedenken und in diesem Sinne eine geeignete Form der Flexibilität in der Ausgestaltung der Ebenen und Referenzen vorsehen. Dabei sollten insbesondere Abfrage-Mechanismen erörtert werden, die unterschiedliche Arten der Referenz-Varianten unterstützen.

Vgl. dazu auch Ergebnisse des Workshops im Rahmen der [FHIR Terminology and Community Days](https://github.com/gematik/workshop-isik-encounter-cologne-2026/blob/main/output.md). Hier wurden einige Fragen im Sinne einer Szenarien-basierten Problemanalyse weiter konkretisiert; auch diese Analysen sollten im Zuge der weiteren fachlichen Ausarbeitung ggf. erneut zu Rate gezogen werden.

### Wiederaufnahme

#### Ziel

Einheitliche Modellierung von Wiederaufnahmen im DRG-Kontext.

#### Zu klärende Fragen

- Nutzung derselben Fallnummer?
- Zusammenführung von Accounts?
- Nutzung von `Account.relatedAccount`?
- Auswirkungen auf Fallaktenbildung und Suchstrategien?

#### Zielbild

ISiK soll eine konsistente und interoperable Empfehlung für Wiederaufnahmen bereitstellen.

### Fachabteilungswechsel bei gleichbleibender Location

#### Ziel

Klärung der Modellierung organisatorischer (und ggf. auch physischer) Bewegungen innerhalb eines Aufenthaltes.

#### Zu klärende Fragen

- Wie wird "Bewegung" verstanden? Ggf. nicht zu verwechseln mit Fachabteilungswechsel (Oberbegriff und Spezialfall?).
- Auf welcher Ebene werden Locations geführt?
- Wie wird ein Fachabteilungswechsel ohne Bettwechsel modelliert?
- Welche Auswirkungen ergeben sich durch EncounterHistory in FHIR R5/R6?

#### Zielbild

Eine konsistente und nachvollziehbare Modellierung von fachlicher Zuständigkeit und physischem Aufenthaltsort (ggf. unter Berücksichtigung von R5/R6).

#### Hinweis

Da die Zuständigkeit mehrerer Organisationen - sowohl für einen Patienten als auch für einen Standort - in bestimmten Fällen die Regel sein sollte (z.B. Tumorboard mit resultierenden, parallelen Versorgungsabläufen zwischen Onkologie und Radiologie), sollte in diesem Kontext auch die mögliche Polyhierarchie zwischen Standorten und Organisationen im Kontext des Patientenkontakts bedacht werden.

### Diagnosen

#### Ausgangspunkt

Eine zentrale Grundsatzfrage betrifft den Lebenszyklus von Diagnosen.

#### Zu klärende Frage

Sind Diagnosen grundsätzlich:

- Kontakt-bezogene Instanzen

oder

- langlebige medizinische Fakten?

#### Zielrichtung

Zu prüfen ist insbesondere, ob Conditions grundsätzlich wiederverwendbare medizinische Sachverhalte darstellen sollten.

Mögliche Vorteile:

- Unterstützung von ePA-Szenarien
- EHDS-Kompatibilität
- Vermeidung von Dubletten
- Vereinfachung von Patient Summaries

Parallel muss der fachliche Kontext eines Aufenthaltes erhalten bleiben.

### Fallakte

#### Ziel

Definition einer standardisierten Sicht auf den Umfang einer Fallakte.

#### Zu klärende Fragen

- Welche Ressourcen gehören zu einer Fallakte?
- Wie werden diese ermittelt?
- Welche Suchstrategien werden empfohlen?

Relevante Anwendungsfälle:

- Datenmigration
- Entlassbriefschreibung
- SMART-on-FHIR
- Berechtigungsmanagement

## Technisches Zielbild

### Dreiebenenmodell

Das bestehende dreistufige Modell bleibt zunächst fachlicher Referenzpunkt:

```text
Einrichtungskontakt
└─ Abteilungskontakt
   └─ Versorgungsstellenkontakt
```

Bis April 2027 soll geprüft werden,

- ob diese Struktur langfristig bestätigt wird,
- welche Ebenen verpflichtend sind,
- wie mit fehlenden Ebenen umzugehen ist.

Dabei sind IST-Zustand und Zielmodell bewusst voneinander zu trennen.

### Heterogene Datenverfügbarkeit

Die Diskussionen der vergangenen Jahre haben gezeigt, dass die Datenlage zwischen den Standorten teilweise erheblich variiert.

Folgende Fragestellungen sollen untersucht werden:

- Welche Ebenen sind tatsächlich verfügbar?
- Welche Ebenen müssen rekonstruiert werden?
- Welche Mindestanforderungen sind für Interoperabilität erforderlich?
- Soll die Erzeugung fehlender Ebenen empfohlen werden?

Dabei soll ausdrücklich vermieden werden, das Zielmodell ausschließlich aus aktuellen Einschränkungen einzelner Systeme abzuleiten.

### Profilstruktur

Es soll geprüft werden, ob langfristig drei getrennte Encounter-Profile sinnvoller sind als ein gemeinsames Profil.

#### Zu untersuchende Variante

- Encounter Einrichtungskontakt
- Encounter Abteilungskontakt
- Encounter Versorgungsstellenkontakt

#### Motivation

- Klarere Dokumentation
- Eindeutigere Regeln
- Weniger Redundanzen
- Präzisere Must-Support-Festlegungen

### Spezifikation der Kontaktebenen

Für alle relevanten Elemente soll festgelegt werden:

- Auf welcher Ebene das Element erwartet wird
- Auf welcher Ebene das Element zulässig ist
- Auf welcher Ebene das Element vermieden werden sollte

Insbesondere zu prüfen:

- Location
- Fachabteilungsschlüssel
- Diagnosenbezug
- Account-Referenzen
- Referenzen auf Organisationen
- Encounter.period
- Fachdisziplinen
- Konsile

Aber potentiell auch:
- Prozeduren
- Vitalzeichen

#### Hinweis

Zugleich sollte in Erwägung gezogen werden, dass im Sinne einer Implementierbarkeit, die der Heterogenität der Quellsysteme Rechnung trägt, bestimmte Vorgaben (z.B. Referenzen zwischen Encounter-Ebenen bzw. Diagnosen zu bestimmter Kontaktebene) nicht unnötig spezifisch sein sollten; vielmehr sollte die Wiederauffindbarkeit ggf. über geeignete Abfragemechanismen (statt über detaillierte Profil-Constraints) hergestellt werden.

### partOf und Hierarchien

Zu klären sind insbesondere:

- Soll partOf bei vorhandenen Hierarchien verpflichtend sein?
- Darf eine Ebene ausgelassen werden?
- Wie werden überlappende Kontakte modelliert?
- Wie werden verschachtelte Kontakte modelliert?

Aktuelle Arbeitshypothese:

- Die bestehende dreistufige Hierarchie bleibt Zielmodell.
- Direkte Beziehungen von Versorgungsstellenkontakten auf Einrichtungskontakte sollen vermieden werden.
- Fehlende Abteilungskontakte sollten nach Möglichkeit ergänzt bzw. erzeugt werden.

## Zusammenfassung

Die Arbeiten konzentrieren sich auf drei übergreifende Architekturfragen:

1. Soll EpisodeOfCare künftig als eigenes Konzept zur Abbildung medizinischer Versorgungsepisoden Bestandteil von ISiK werden?
   - Abgelehnt: Nein, EpisodeOfCare wird nach dem Stand der Diskussion der 1. "AG Encounter" vom 10.9.2026 zunächst nicht weiterverfolgt.
2. Welche langfristige Rolle soll der Einrichtungskontakt innerhalb des ISiK-Kontakt- und Fallmodells neben dem Account einnehmen?
   - Tendenz: Fürsprache zur Kontaktebene "Einrichtungskontakt" durch Vertreter von Software-Herstellern und MII-Vertreter (2. AG)
3. Welchen fachlichen Geltungsbereich soll das ISiK-Kontakt- und Fallmodell künftig abdecken, insbesondere hinsichtlich MVZs, ambulanter Krankenhausversorgung und sektorübergreifender Versorgungskontexte?
   - Tendenz: ambulante Fälle in Scope; MVZs out of Scope (2. AG; Letzteres insbesondere durch DKG-Vertreter geäußert)

Von der Beantwortung dieser drei Fragen hängen wesentliche Teile der zukünftigen Encounter-Modellierung und der Weiterentwicklung des ISiK-Kontakt- und Fallkonzepts ab. Insbesondere die Detailfragen zu Wiederaufnahmen, Diagnosen, Hierarchien, Profilstruktur, Locations und Fallakten können erst auf Basis dieser strategischen Entscheidungen abschließend spezifiziert werden.
