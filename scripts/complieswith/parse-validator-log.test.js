/*
*
* Copyright 2026, gematik GmbH
*
* Licensed under the Apache License, Version 2.0 (the "License");
* you may not use this file except in compliance with the License.
* You may obtain a copy of the License at
*
*     http://www.apache.org/licenses/LICENSE-2.0
*
* Unless required by applicable law or agreed to in writing, software
* distributed under the License is distributed on an "AS IS" BASIS,
* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
* See the License for the specific language governing permissions and
* limitations under the License.
*
* *******
*
* For additional notes and disclaimer from gematik and in case of changes
* by gematik, find details in the "Readme" file.
*/

'use strict';

/**
 * Test für den CompliesWith-Parser (PTDATA-2430, AC 1 und AC 4).
 *
 * Fixture: Ausschnitt eines echten Rohlogs (Lauf 40784252460) mit vier Sektionen:
 *   ISiKAllergieUnvertraeglichkeit  2 Verstöße
 *   ISiKDiagnose                    5 Verstöße
 *   ISiKImplantat                   0 Verstöße
 *   ISiKKontaktGesundheitseinrichtung 2 Verstöße
 *
 * Ausführen: node --test scripts/complieswith/parse-validator-log.test.js
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const {
  buildClaimIndex,
  buildIssues,
  countCompliesWithMessages,
  parseCompliesWithEntries,
} = require('./parse-validator-log');

const FIXTURE_DIR = path.join(__dirname, 'fixtures');
const rawLog = fs.readFileSync(path.join(FIXTURE_DIR, 'validation-raw.multi-violation.log'), 'utf8');
const metadataList = JSON.parse(fs.readFileSync(path.join(FIXTURE_DIR, 'claim-index.multi-violation.json'), 'utf8'));
const claimIndex = buildClaimIndex(metadataList);

const EXPECTED_PAIRS = {
  'StructureDefinition-ISiKAllergieUnvertraeglichkeit.json': [
    'https://fhir.gevko.de/StructureDefinition/EMDAF_PR_AllergyIntolerance',
    'https://fhir.kbv.de/StructureDefinition/KBV_PR_Base_AllergyIntolerance',
  ],
  'StructureDefinition-ISiKDiagnose.json': [
    'http://hl7.eu/fhir/base/StructureDefinition/condition-eu-core',
    'http://hl7.eu/fhir/eps/StructureDefinition/condition-obl-eu-eps',
    'http://hl7.eu/fhir/hdr/StructureDefinition/condition-obl-eu-hdr',
    'https://www.medizininformatik-initiative.de/fhir/core/modul-diagnose/StructureDefinition/Diagnose',
    'https://fhir.kbv.de/StructureDefinition/KBV_PR_Base_Condition_Diagnosis',
  ],
  'StructureDefinition-ISiKKontaktGesundheitseinrichtung.json': [
    'http://hl7.eu/fhir/hdr/StructureDefinition/encounter-eu-hdr',
    'https://www.medizininformatik-initiative.de/fhir/core/modul-fall/StructureDefinition/KontaktGesundheitseinrichtung',
  ],
};
const EXPECTED_MESSAGE_COUNT = Object.values(EXPECTED_PAIRS).reduce((sum, list) => sum + list.length, 0);

test('Anzahl der Einträge entspricht der Anzahl der "does not comply"-Meldungen im Rohlog', () => {
  const entries = parseCompliesWithEntries(rawLog, claimIndex);
  assert.equal(countCompliesWithMessages(rawLog), EXPECTED_MESSAGE_COUNT);
  assert.equal(entries.length, EXPECTED_MESSAGE_COUNT);
});

test('je Paar (ISiK-Profil, Zielprofil) genau ein Eintrag, alle verletzten Zielprofile erfasst', () => {
  const entries = parseCompliesWithEntries(rawLog, claimIndex);
  const keys = entries.map((entry) => `${entry.file}::${entry.comparedProfile}`);
  assert.equal(new Set(keys).size, keys.length, 'doppelte Paare gefunden');

  for (const [file, comparedProfiles] of Object.entries(EXPECTED_PAIRS)) {
    const actual = entries.filter((entry) => entry.file === file).map((entry) => entry.comparedProfile).sort();
    assert.deepEqual(actual, [...comparedProfiles].sort(), `Zielprofile für ${file}`);
  }
  assert.equal(entries.filter((entry) => entry.file === 'StructureDefinition-ISiKImplantat.json').length, 0);
  assert.ok(entries.every((entry) => entry.profile !== 'Unbekanntes Profil'), 'Quellprofil nicht aufgelöst');
});

test('Details enthalten nur die slice-Zeilen des eigenen Eintrags, keine Folge-Meldungen', () => {
  const entries = parseCompliesWithEntries(rawLog, claimIndex);
  for (const entry of entries) {
    assert.ok(entry.details.length > 0, `keine Details für ${entry.comparedProfile}`);
    for (const detail of entry.details) {
      assert.ok(/^slice (error|warn):/.test(detail), `unerwartete Detailzeile: ${detail}`);
      assert.ok(!/^(Error|Warning|Information) @/.test(detail), `Validator-Meldung in Details: ${detail}`);
    }
  }
  const diagnoseEuCore = entries.find(
    (entry) => entry.comparedProfile === 'http://hl7.eu/fhir/base/StructureDefinition/condition-eu-core'
  );
  assert.equal(diagnoseEuCore.details.length, 3);
});

test('Einträge werden nach (ISiK-Profil, Zielprofil) dedupliziert', () => {
  const entries = parseCompliesWithEntries(`${rawLog}\n${rawLog}`, claimIndex);
  assert.equal(entries.length, EXPECTED_MESSAGE_COUNT);
});

test('ohne Claim-Index bleibt die Anzahl erhalten, Quellprofil wird als unbekannt markiert', () => {
  const entries = parseCompliesWithEntries(rawLog, new Map());
  assert.equal(entries.length, EXPECTED_MESSAGE_COUNT);
  assert.ok(entries.every((entry) => entry.profile === 'Unbekanntes Profil'));
});

test('gleiches Zielprofil in verschiedenen Sektionen bleibt auch ohne Claim-Index getrennt', () => {
  const target = 'https://example.org/StructureDefinition/claimed';
  const section = (file) => [
    `-- /work/complieswith-validation/${file} ---------`,
    '*FAILURE*: 1 errors, 0 warnings, 0 notes',
    `  Error @ StructureDefinition: This profile does not comply with claimed profile '${target}' because: x {SD_EXTENSION_COMPLIES_WITH_ERROR}`,
    '    slice error: x',
    '---------',
  ].join('\n');
  const log = `${section('StructureDefinition-A.json')}\n\n${section('StructureDefinition-B.json')}\n`;
  assert.equal(parseCompliesWithEntries(log, new Map()).length, 2);
});

// ---- Elementpfad je Einzelmeldung (PTDATA-2517) ----------------------------------

function findEntry(entries, file, comparedProfile) {
  return entries.find((entry) => entry.file === file && entry.comparedProfile === comparedProfile);
}

test('je slice-Zeile genau eine Einzelmeldung mit Schweregrad und Text', () => {
  const entries = parseCompliesWithEntries(rawLog, claimIndex);
  for (const entry of entries) {
    const sliceLines = entry.details.filter((detail) => /^slice \w+:/.test(detail));
    assert.equal(entry.issues.length, sliceLines.length, `Anzahl Einzelmeldungen für ${entry.comparedProfile}`);
  }
  const total = entries.reduce((sum, entry) => sum + entry.issues.length, 0);
  assert.equal(total, 66);
  const warnings = entries.flatMap((entry) => entry.issues).filter((issue) => issue.severity === 'warning');
  assert.equal(warnings.length, 2);
});

test('Pfad aus dem Meldungstext (Kardinalität, Slicing)', () => {
  const entries = parseCompliesWithEntries(rawLog, claimIndex);
  const emdaf = findEntry(entries, 'StructureDefinition-ISiKAllergieUnvertraeglichkeit.json', 'https://fhir.gevko.de/StructureDefinition/EMDAF_PR_AllergyIntolerance');
  const meta = emdaf.issues.find((issue) => issue.text.includes("on the path AllergyIntolerance.meta "));
  assert.equal(meta.path, 'AllergyIntolerance.meta');
  const slice = emdaf.issues.find((issue) => issue.text.startsWith('Mismatch in slicing at AllergyIntolerance.extension:Druckkennzeichen'));
  assert.equal(slice.path, 'AllergyIntolerance.extension:Druckkennzeichen_Allergien_Unvertraeglichkeiten');
});

test('Pfad aus der Sammelzeile für Constraint- und Typ-Meldungen, gleiche Texte der Reihe nach', () => {
  const entries = parseCompliesWithEntries(rawLog, claimIndex);
  const euCore = findEntry(entries, 'StructureDefinition-ISiKDiagnose.json', 'http://hl7.eu/fhir/base/StructureDefinition/condition-eu-core');
  const constraint = euCore.issues.find((issue) => issue.text.startsWith('The constraint'));
  assert.equal(constraint.path, 'Condition.bodySite');

  const emdaf = findEntry(entries, 'StructureDefinition-ISiKAllergieUnvertraeglichkeit.json', 'https://fhir.gevko.de/StructureDefinition/EMDAF_PR_AllergyIntolerance');
  const typeIssues = emdaf.issues.filter((issue) => /^The type '/.test(issue.text));
  assert.equal(typeIssues.length, 3);
  // ":null" (Choice ohne Slice-Namen) wird entfernt
  assert.ok(typeIssues.every((issue) => issue.path === 'AllergyIntolerance.onset[x]'));
});

test('Meldungen ohne Pfad: Warnungen, die der Validator nicht in die Sammelzeile schreibt', () => {
  const entries = parseCompliesWithEntries(rawLog, claimIndex);
  const withoutPath = entries.flatMap((entry) => entry.issues).filter((issue) => !issue.path);
  assert.equal(withoutPath.length, 2);
  assert.ok(withoutPath.every((issue) => issue.severity === 'warning' && /cannot be expanded/.test(issue.text)));
});

test('buildIssues: Zuordnung über die Sammelzeile, auch bei gleichem Text an zwei Elementen', () => {
  const aggregate = "at A.x: The constraint 'c' is defined in the claimed profile, but missing, at A.y: The constraint 'c' is defined in the claimed profile, but missing";
  const issues = buildIssues([
    "slice error: The constraint 'c' is defined in the claimed profile, but missing",
    "slice error: The constraint 'c' is defined in the claimed profile, but missing",
  ], aggregate);
  assert.deepEqual(issues.map((issue) => issue.path), ['A.x', 'A.y']);
});

test('buildIssues: ohne Pfad in Sammelzeile und Text bleibt der Pfad null', () => {
  const issues = buildIssues(["slice warn: The ValueSet 'v' cannot be expanded"], 'something else');
  assert.deepEqual(issues, [{ severity: 'warning', path: null, text: "The ValueSet 'v' cannot be expanded" }]);
});

test('buildIssues: ohne slice-Zeilen gilt die Sammelzeile als eine Meldung', () => {
  const issues = buildIssues([], "The min value of '0' on the path X.y does not comply with the value '1' from the claimed profile");
  assert.equal(issues.length, 1);
  assert.equal(issues[0].path, 'X.y');
  assert.deepEqual(buildIssues([], ''), [{
    severity: 'error',
    path: null,
    text: 'This profile does not comply with the claimed profile (no further details in the validator log)',
  }]);
});

test('buildIssues: ohne slice-Zeilen Pfad aus dem Präfix "at X:" der Sammelzeile', () => {
  const issues = buildIssues([], "at Condition.bodySite: The constraint 'c' is defined in the claimed profile, but missing");
  assert.equal(issues.length, 1);
  assert.equal(issues[0].path, 'Condition.bodySite');
});

test('buildIssues: Pfad aus "Mismatch in slicing rules at X:"', () => {
  const issues = buildIssues([
    "slice error: Mismatch in slicing rules at Observation.category: the discriminator 'Observation.category:VALUE' was not found",
    "slice error: Mismatch in slicing rules at Observation.value[x]: 'open' when the claimed profile has 'closed'",
  ], '');
  assert.deepEqual(issues.map((issue) => issue.path), ['Observation.category', 'Observation.value[x]']);
});
