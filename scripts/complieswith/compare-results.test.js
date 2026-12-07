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
 * Tests für die Vergleichslogik (PTDATA-2431, Einzelmeldungen PTDATA-2517).
 * Ausführen: node --test scripts/complieswith/compare-results.test.js
 */

const test = require('node:test');
const assert = require('node:assert/strict');

const {
  buildCompactResult,
  diffResults,
  environmentChanges,
  embedPersistedResult,
  extractPersistedResult,
  stripPersistedResult,
  renderDiffSection,
  renderIssueCountSection,
  totalIssueCount,
  countIssues,
} = require('./compare-results');

const P = 'https://gematik.de/fhir/isik/StructureDefinition/ISiKPatient';
const D = 'https://gematik.de/fhir/isik/StructureDefinition/ISiKDiagnose';
const EU_PATIENT = 'http://hl7.eu/fhir/base/StructureDefinition/patient-eu-core';
const EU_COND = 'http://hl7.eu/fhir/base/StructureDefinition/condition-eu-core';
const MII_COND = 'https://www.medizininformatik-initiative.de/fhir/core/modul-diagnose/StructureDefinition/Diagnose';

function result(pairs, meta = {}) {
  return buildCompactResult({
    entries: pairs.map(([profile, comparedProfile]) => ({ profile, comparedProfile, details: ['x'] })),
    meta: { runId: 1, commit: 'abcdef1234567890', timestamp: '2026-10-29T10:00:00Z', ...meta },
  });
}

function resultWithCounts(pairs, meta = {}) {
  return buildCompactResult({
    entries: pairs.map(([profile, comparedProfile, count]) => ({
      profile,
      comparedProfile,
      issues: Array.from({ length: count }, (_, i) => ({ severity: 'error', path: `X.e${i}`, text: `t${i}` })),
    })),
    meta: { runId: 1, commit: 'abcdef1234567890', timestamp: '2026-10-29T10:00:00Z', ...meta },
  });
}

test('buildCompactResult: ein Paar je (Profil, Zielprofil), sortiert, ohne Details', () => {
  const r = result([[D, MII_COND], [D, EU_COND], [D, EU_COND]]);
  assert.deepEqual(r.pairs, [[D, EU_COND, 2], [D, MII_COND, 1]]);
  assert.equal(r.commit, 'abcdef1234567890');
  assert.equal(JSON.stringify(r).includes('details'), false);
});

test('diffResults: neu / behoben / unverändert nach Paar, Detailänderungen zählen nicht', () => {
  const reference = result([[D, EU_COND], [D, MII_COND]]);
  const current = result([[D, EU_COND], [P, EU_PATIENT]]);
  const diff = diffResults(current, reference);
  assert.deepEqual(diff.added, [{ profile: P, comparedProfile: EU_PATIENT, issueCount: 1 }]);
  assert.deepEqual(diff.removed, [{ profile: D, comparedProfile: MII_COND, issueCount: 1 }]);
  assert.deepEqual(diff.unchanged, [{ profile: D, comparedProfile: EU_COND, issueCount: 1 }]);
});

test('diffResults: identische Ergebnisse ergeben nur unverändert', () => {
  const a = result([[D, EU_COND], [D, MII_COND]]);
  const b = result([[D, MII_COND], [D, EU_COND]]);
  const diff = diffResults(a, b);
  assert.equal(diff.added.length, 0);
  assert.equal(diff.removed.length, 0);
  assert.equal(diff.unchanged.length, 2);
});

test('Persistierung im Kommentar: embed/extract Roundtrip, Ersetzen statt Anhängen', () => {
  const r1 = result([[D, EU_COND]], { runId: 11 });
  const r2 = result([[D, EU_COND], [P, EU_PATIENT]], { runId: 12 });
  const body1 = embedPersistedResult('<!-- marker -->\n### Report\n', r1);
  assert.deepEqual(extractPersistedResult(body1), r1);

  const body2 = embedPersistedResult(body1, r2);
  assert.deepEqual(extractPersistedResult(body2), r2);
  assert.equal((body2.match(/complieswith-result:/g) || []).length, 1);
  assert.equal(stripPersistedResult(body2).includes('complieswith-result'), false);
  assert.ok(stripPersistedResult(body2).includes('### Report'));
});

test('extractPersistedResult: fehlender oder kaputter Block liefert null', () => {
  assert.equal(extractPersistedResult('### Report ohne Ergebnis'), null);
  assert.equal(extractPersistedResult('<!-- complieswith-result:%%%nicht-base64%%% -->'), null);
});

test('URLs mit "-->" beschädigen den HTML-Kommentar nicht', () => {
  const r = result([[D, 'http://example.org/weird-->profile']]);
  const body = embedPersistedResult('### Report', r);
  assert.deepEqual(extractPersistedResult(body), r);
});

test('environmentChanges meldet geänderten Validator und geänderte Dependency-Versionen', () => {
  const reference = result([], { validatorUrl: 'https://example.org/v1.jar', dependencies: { 'hl7.fhir.eu.eps': '0.1.0-ci', 'kbv.basis': '1.8.0' } });
  const current = result([], { validatorUrl: 'https://example.org/v2.jar', dependencies: { 'hl7.fhir.eu.eps': '0.2.0-ci', 'kbv.basis': '1.8.0' } });
  const changes = environmentChanges(current, reference);
  assert.equal(changes.length, 2);
  assert.ok(changes[0].includes('Validator'));
  assert.ok(changes[1].includes('hl7.fhir.eu.eps'));
  assert.deepEqual(environmentChanges(current, current), []);
  const withoutDeps = result([], { validatorUrl: 'https://example.org/v2.jar' });
  assert.deepEqual(environmentChanges(current, withoutDeps), [], 'Referenz ohne Dependency-Angaben darf keine Meldungen erzeugen');
});

test('renderDiffSection: mit Baseline und vorigem Lauf', () => {
  const base = result([[D, EU_COND]], { runId: 100, commit: '1111111aaaaaaa', runUrl: 'https://example.org/runs/100' });
  const previous = result([[D, EU_COND], [P, EU_PATIENT]], { runId: 101, commit: '2222222bbbbbbb' });
  const current = result([[D, EU_COND], [P, EU_PATIENT]], { runId: 102 });
  const md = renderDiffSection({ current, base, baseRef: 'main-stufe-6', previous, isPullRequest: true });
  assert.ok(md.includes('### Vergleich'));
  assert.ok(md.includes('Gegenüber Basis `main-stufe-6`'));
  assert.ok(md.includes('Commit `1111111`'));
  assert.ok(md.includes('[Lauf 100](https://example.org/runs/100)'));
  assert.ok(md.includes('- Neu: **1**'));
  assert.ok(md.includes(`${P} → ${EU_PATIENT}`));
  assert.ok(md.includes('Gegenüber vorigem Lauf dieses PRs'));
  assert.ok(md.includes('- Neu: **0**'));
});

test('renderDiffSection: fehlende Referenzen werden explizit benannt', () => {
  const current = result([[D, EU_COND]]);
  const md = renderDiffSection({ current, base: null, baseRef: 'main-stufe-6', previous: null, isPullRequest: true });
  assert.ok(md.includes('keine Baseline gefunden'));
  assert.ok(md.includes('erster Lauf, kein voriger Lauf'));
  const push = renderDiffSection({ current, base: null, baseRef: 'main-stufe-6', previous: null, isPullRequest: false });
  assert.equal(push.includes('vorigem Lauf dieses PRs'), false);
});

test('countIssues: issues bevorzugt, sonst slice-Detailzeilen, mindestens 1', () => {
  assert.equal(countIssues({ issues: [{}, {}, {}] }), 3);
  assert.equal(countIssues({ details: ['slice error: a', 'slice warn: b', 'Zuordnung nicht eindeutig'] }), 2);
  assert.equal(countIssues({ details: ['Keine zusätzlichen Detailzeilen im Validator-Log gefunden.'] }), 1);
  assert.equal(countIssues({}), 1);
});

test('buildCompactResult: Einträge desselben Paars (z. B. Unbekanntes Profil) addieren ihre Einzelmeldungen', () => {
  const r = resultWithCounts([['Unbekanntes Profil', EU_COND, 3], ['Unbekanntes Profil', EU_COND, 4]]);
  assert.deepEqual(r.pairs, [['Unbekanntes Profil', EU_COND, 7]]);
  assert.equal(totalIssueCount(r), 7);
});

test('buildCompactResult: Zahl der Einzelmeldungen je Paar, Summe über totalIssueCount', () => {
  const r = resultWithCounts([[D, EU_COND, 3], [D, MII_COND, 5]]);
  assert.deepEqual(r.pairs, [[D, EU_COND, 3], [D, MII_COND, 5]]);
  assert.equal(totalIssueCount(r), 8);
});

test('Ergebnis in v1 (Paare ohne Zahl) bleibt lesbar, Summe unbekannt', () => {
  const v1 = { v: 1, pairs: [[D, EU_COND], [D, MII_COND]] };
  assert.equal(totalIssueCount(v1), null);
  const current = resultWithCounts([[D, EU_COND, 3], [D, MII_COND, 5]]);
  const diff = diffResults(current, v1);
  assert.equal(diff.unchanged.length, 2);
  assert.deepEqual(diff.countChanged, [], 'ohne Referenzzahl keine Zähländerung');
  const md = renderDiffSection({ current, base: v1, baseRef: 'main-stufe-6', previous: null, isPullRequest: true });
  assert.ok(md.includes('- Einzelmeldungen: 8 (Referenz ohne Zählung der Einzelmeldungen)'));
});

test('diffResults/renderDiffSection: Fortschritt innerhalb eines Paars wird sichtbar', () => {
  const base = resultWithCounts([[D, EU_COND, 5], [D, MII_COND, 2]], { runId: 100 });
  const current = resultWithCounts([[D, EU_COND, 3], [D, MII_COND, 2]], { runId: 101 });
  const diff = diffResults(current, base);
  assert.equal(diff.added.length, 0);
  assert.equal(diff.removed.length, 0);
  assert.deepEqual(diff.countChanged, [{ profile: D, comparedProfile: EU_COND, issueCount: 3, referenceIssueCount: 5 }]);
  const md = renderDiffSection({ current, base, baseRef: 'main-stufe-6', previous: null, isPullRequest: true });
  assert.ok(md.includes('- Einzelmeldungen: 5 (vorher 7, -2)'));
  assert.ok(md.includes('- Unveränderte Paare mit geänderter Zahl der Einzelmeldungen: 1'));
  assert.ok(md.includes(`${D} → ${EU_COND}: 5 → 3`));
});

test('renderIssueCountSection: Tabelle je Paar mit Gesamtsumme', () => {
  const md = renderIssueCountSection(resultWithCounts([[D, EU_COND, 3], [P, EU_PATIENT, 1]]));
  assert.ok(md.includes('### Einzelmeldungen je Paar'));
  assert.ok(md.includes(`| ISiKDiagnose | ${EU_COND} | 3 |`));
  assert.ok(md.includes(`| ISiKPatient | ${EU_PATIENT} | 1 |`));
  assert.ok(md.includes('| **Gesamt** | **2 Paare** | **4** |'));
  assert.equal(renderIssueCountSection(resultWithCounts([])), '');
});
