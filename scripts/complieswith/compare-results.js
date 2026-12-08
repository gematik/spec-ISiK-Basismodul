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
 * Vergleichslogik für CompliesWith-Ergebnisse (PTDATA-2431).
 *
 * Schlüssel ist das Paar (ISiK-Profil, Zielprofil). Je Paar: neu / behoben /
 * unverändert. Geänderte Detailzeilen bei gleichem Paar gelten als unverändert.
 * Zusätzlich wird je Paar die Zahl der Einzelmeldungen mitgeführt (PTDATA-2517),
 * damit ein Fortschritt innerhalb eines Paars sichtbar ist.
 *
 * Das Ergebnis eines Laufs wird als kompaktes JSON (Paare plus Metadaten) im
 * PR-Kommentar als HTML-Kommentar abgelegt, base64-kodiert, damit kein "-->"
 * aus Profil-URLs den HTML-Kommentar vorzeitig beendet.
 */

const RESULT_MARKER_START = '<!-- complieswith-result:';
const RESULT_MARKER_END = '-->';
// v2: Paare tragen als drittes Element die Zahl der Einzelmeldungen. Ergebnisse
// in v1 (nur [Profil, Zielprofil]) bleiben lesbar; die Zahl ist dann unbekannt.
const RESULT_VERSION = 2;

/**
 * @param {object} params
 * @param {Array<{profile: string, comparedProfile: string, issues?: Array, details?: string[]}>} params.entries
 * @param {object} params.meta runId, runUrl, commit, timestamp, validatorUrl, dependencies
 */
function buildCompactResult({ entries, meta }) {
  // Mehrere Einträge können auf dasselbe Paar fallen (z. B. "Unbekanntes Profil"
  // aus verschiedenen Log-Sektionen); ihre Einzelmeldungen werden addiert.
  const pairsByKey = new Map();
  for (const entry of Array.isArray(entries) ? entries : []) {
    const profile = String(entry.profile || '');
    const comparedProfile = String(entry.comparedProfile || '');
    const key = pairKey(profile, comparedProfile);
    const existing = pairsByKey.get(key);
    if (existing) {
      existing[2] += countIssues(entry);
      continue;
    }
    pairsByKey.set(key, [profile, comparedProfile, countIssues(entry)]);
  }
  const pairs = [...pairsByKey.values()];
  pairs.sort((a, b) => pairKey(a[0], a[1]).localeCompare(pairKey(b[0], b[1]), 'de'));

  return {
    v: RESULT_VERSION,
    runId: meta.runId != null ? String(meta.runId) : '',
    runUrl: meta.runUrl || '',
    commit: meta.commit || '',
    timestamp: meta.timestamp || '',
    validatorUrl: meta.validatorUrl || '',
    dependencies: meta.dependencies && typeof meta.dependencies === 'object' ? meta.dependencies : {},
    pairs,
  };
}

/**
 * Zahl der Einzelmeldungen eines Eintrags. Bevorzugt das Feld "issues"
 * (Parser ab PTDATA-2517, liefert je Eintrag mindestens eine Meldung), sonst
 * die "slice ..."-Detailzeilen älterer validation-details.json. Ein Eintrag
 * steht für mindestens eine Meldung.
 */
function countIssues(entry) {
  if (entry && Array.isArray(entry.issues)) {
    return Math.max(1, entry.issues.length);
  }
  const details = entry && Array.isArray(entry.details) ? entry.details : [];
  return Math.max(1, details.filter((detail) => /^slice \w+:/.test(String(detail))).length);
}

/**
 * Baut ein kompaktes Ergebnis aus einer validation-details.json (z. B. Baseline-Artefakt).
 */
function compactResultFromDetails(details, meta) {
  return buildCompactResult({ entries: details && Array.isArray(details.entries) ? details.entries : [], meta });
}

function pairKey(profile, comparedProfile) {
  return `${profile}\u0000${comparedProfile}`;
}

function pairsToMap(result) {
  const map = new Map();
  for (const pair of result && Array.isArray(result.pairs) ? result.pairs : []) {
    if (!Array.isArray(pair) || pair.length < 2) {
      continue;
    }
    map.set(pairKey(pair[0], pair[1]), {
      profile: pair[0],
      comparedProfile: pair[1],
      issueCount: Number.isInteger(pair[2]) ? pair[2] : null,
    });
  }
  return map;
}

/**
 * @returns {{added: Array, removed: Array, unchanged: Array, countChanged: Array}}
 *   added: Paare, die nur im aktuellen Ergebnis vorkommen (neue Fehler)
 *   removed: Paare, die nur in der Referenz vorkommen (behobene Fehler)
 *   unchanged: Paare in beiden Ergebnissen (issueCount = aktueller Stand)
 *   countChanged: Teilmenge von unchanged, deren Zahl der Einzelmeldungen sich
 *     geändert hat (nur wenn beide Zahlen bekannt sind; referenceIssueCount = Referenz)
 */
function diffResults(current, reference) {
  const currentMap = pairsToMap(current);
  const referenceMap = pairsToMap(reference);
  const added = [];
  const removed = [];
  const unchanged = [];
  const countChanged = [];

  for (const [key, pair] of currentMap) {
    if (!referenceMap.has(key)) {
      added.push(pair);
      continue;
    }
    unchanged.push(pair);
    const referenceCount = referenceMap.get(key).issueCount;
    if (pair.issueCount !== null && referenceCount !== null && pair.issueCount !== referenceCount) {
      countChanged.push({ ...pair, referenceIssueCount: referenceCount });
    }
  }
  for (const [key, pair] of referenceMap) {
    if (!currentMap.has(key)) {
      removed.push(pair);
    }
  }

  const byKey = (a, b) => pairKey(a.profile, a.comparedProfile).localeCompare(pairKey(b.profile, b.comparedProfile), 'de');
  return {
    added: added.sort(byKey),
    removed: removed.sort(byKey),
    unchanged: unchanged.sort(byKey),
    countChanged: countChanged.sort(byKey),
  };
}

/**
 * Summe der Einzelmeldungen eines Ergebnisses; null, wenn für ein Paar keine
 * Zahl vorliegt (Ergebnis in v1).
 */
function totalIssueCount(result) {
  let total = 0;
  for (const pair of pairsToMap(result).values()) {
    if (pair.issueCount === null) {
      return null;
    }
    total += pair.issueCount;
  }
  return total;
}

/**
 * Hinweise, wenn sich Validator oder aufgelöste Dependency-Versionen gegenüber
 * der Referenz geändert haben (Ergebnisse können sich dann ohne Codeänderung verschieben).
 */
function environmentChanges(current, reference) {
  const changes = [];
  if (!current || !reference) {
    return changes;
  }
  if (current.validatorUrl && reference.validatorUrl && current.validatorUrl !== reference.validatorUrl) {
    changes.push(`Validator: \`${reference.validatorUrl}\` → \`${current.validatorUrl}\``);
  }
  const currentDeps = current.dependencies || {};
  const referenceDeps = reference.dependencies || {};
  if (Object.keys(referenceDeps).length === 0 || Object.keys(currentDeps).length === 0) {
    // Referenz oder aktueller Lauf ohne Dependency-Angaben (z. B. Artefakt vor PTDATA-2431):
    // kein Vergleich möglich, keine Scheinmeldungen.
    return changes;
  }
  const names = new Set([...Object.keys(currentDeps), ...Object.keys(referenceDeps)]);
  for (const name of [...names].sort()) {
    const before = referenceDeps[name];
    const after = currentDeps[name];
    if (before === undefined && after !== undefined) {
      changes.push(`Dependency \`${name}\`: neu (${after})`);
    } else if (before !== undefined && after === undefined) {
      changes.push(`Dependency \`${name}\`: entfernt (vorher ${before})`);
    } else if (before !== after) {
      changes.push(`Dependency \`${name}\`: ${before} → ${after}`);
    }
  }
  return changes;
}

function embedPersistedResult(body, result) {
  const encoded = Buffer.from(JSON.stringify(result), 'utf8').toString('base64');
  return `${stripPersistedResult(body).trimEnd()}\n\n${RESULT_MARKER_START}${encoded}${RESULT_MARKER_END}\n`;
}

function extractPersistedResult(body) {
  const text = String(body || '');
  const start = text.indexOf(RESULT_MARKER_START);
  if (start < 0) {
    return null;
  }
  const end = text.indexOf(RESULT_MARKER_END, start);
  if (end < 0) {
    return null;
  }
  const encoded = text.slice(start + RESULT_MARKER_START.length, end).trim();
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64').toString('utf8'));
    return parsed && Array.isArray(parsed.pairs) ? parsed : null;
  } catch {
    return null;
  }
}

function stripPersistedResult(body) {
  const text = String(body || '');
  const start = text.indexOf(RESULT_MARKER_START);
  if (start < 0) {
    return text;
  }
  const end = text.indexOf(RESULT_MARKER_END, start);
  if (end < 0) {
    return text;
  }
  return text.slice(0, start) + text.slice(end + RESULT_MARKER_END.length);
}

function shortCommit(sha) {
  return String(sha || '').slice(0, 7);
}

function describeReference(reference) {
  const parts = [];
  if (reference.commit) {
    parts.push(`Commit \`${shortCommit(reference.commit)}\``);
  }
  if (reference.runId) {
    parts.push(reference.runUrl ? `[Lauf ${reference.runId}](${reference.runUrl})` : `Lauf ${reference.runId}`);
  }
  if (reference.timestamp) {
    parts.push(`vom ${reference.timestamp.slice(0, 10)}`);
  }
  return parts.join(', ');
}

function formatIssueCount(count) {
  return count === 1 ? '1 Meldung' : `${count} Meldungen`;
}

function renderPairList(pairs, limit = 100) {
  const lines = pairs.slice(0, limit).map((pair) => {
    const suffix = Number.isInteger(pair.issueCount) ? ` (${formatIssueCount(pair.issueCount)})` : '';
    return `  - ${pair.profile || 'Unbekanntes Profil'} → ${pair.comparedProfile}${suffix}`;
  });
  if (pairs.length > limit) {
    lines.push(`  - … und ${pairs.length - limit} weitere`);
  }
  return lines.join('\n');
}

function renderCountChangeList(pairs, limit = 100) {
  const lines = pairs.slice(0, limit).map((pair) => (
    `  - ${pair.profile || 'Unbekanntes Profil'} → ${pair.comparedProfile}: ${pair.referenceIssueCount} → ${pair.issueCount}`
  ));
  if (pairs.length > limit) {
    lines.push(`  - … und ${pairs.length - limit} weitere`);
  }
  return lines.join('\n');
}

/**
 * Zeilen zu den Einzelmeldungen gegenüber einer Referenz (Gesamtzahl und
 * Paare mit geänderter Zahl).
 */
function renderIssueCountLines(current, reference, diff) {
  const lines = [];
  const currentTotal = totalIssueCount(current);
  const referenceTotal = totalIssueCount(reference);
  if (currentTotal === null) {
    return lines;
  }
  if (referenceTotal === null) {
    lines.push(`- Einzelmeldungen: ${currentTotal} (Referenz ohne Zählung der Einzelmeldungen)`);
    return lines;
  }
  const delta = currentTotal - referenceTotal;
  const sign = delta > 0 ? '+' : '';
  lines.push(`- Einzelmeldungen: ${currentTotal} (vorher ${referenceTotal}, ${sign}${delta})`);
  if (diff.countChanged.length > 0) {
    lines.push(`- Unveränderte Paare mit geänderter Zahl der Einzelmeldungen: ${diff.countChanged.length}`);
    lines.push(renderCountChangeList(diff.countChanged));
  }
  return lines;
}

/**
 * Tabelle der Einzelmeldungen je Paar mit Gesamtsumme (Markdown).
 * @param {object} current kompaktes Ergebnis
 */
function renderIssueCountSection(current) {
  const pairs = [...pairsToMap(current).values()];
  if (pairs.length === 0) {
    return '';
  }
  const total = totalIssueCount(current);
  const lines = ['### Einzelmeldungen je Paar', ''];
  lines.push('| ISiK-Profil | Zielprofil | Einzelmeldungen |');
  lines.push('|---|---|---:|');
  for (const pair of pairs) {
    const count = pair.issueCount === null ? '?' : String(pair.issueCount);
    lines.push(`| ${escapeTableCell(shortProfileName(pair.profile))} | ${escapeTableCell(pair.comparedProfile)} | ${count} |`);
  }
  lines.push(`| **Gesamt** | **${pairs.length} Paare** | **${total === null ? '?' : total}** |`);
  lines.push('');
  return lines.join('\n');
}

function shortProfileName(profile) {
  const text = String(profile || 'Unbekanntes Profil');
  const slash = text.lastIndexOf('/');
  return slash >= 0 && slash < text.length - 1 ? text.slice(slash + 1) : text;
}

function escapeTableCell(value) {
  return String(value || '').replace(/\|/g, '\\|').replace(/`/g, '\\`');
}

/**
 * Rendert die Diff-Sektion (Markdown) für PR-Kommentar und Job Summary.
 * @param {object} params
 * @param {object} params.current kompaktes Ergebnis des aktuellen Laufs
 * @param {object|null} params.base kompaktes Ergebnis des Basisbranches (null = keine Baseline)
 * @param {string} params.baseRef Name des Basisbranches
 * @param {object|null} params.previous kompaktes Ergebnis des vorigen PR-Laufs (null = erster Lauf)
 * @param {boolean} params.isPullRequest
 */
function renderDiffSection({ current, base, baseRef, previous, isPullRequest }) {
  const lines = ['### Vergleich', ''];

  if (base) {
    const diff = diffResults(current, base);
    lines.push(`**Gegenüber Basis \`${baseRef}\`** (Referenz: ${describeReference(base)}):`);
    lines.push(`- Neu: **${diff.added.length}**`);
    if (diff.added.length > 0) {
      lines.push(renderPairList(diff.added));
    }
    lines.push(`- Behoben: **${diff.removed.length}**`);
    if (diff.removed.length > 0) {
      lines.push(renderPairList(diff.removed));
    }
    lines.push(`- Unverändert: ${diff.unchanged.length}`);
    lines.push(...renderIssueCountLines(current, base, diff));
    const env = environmentChanges(current, base);
    if (env.length > 0) {
      lines.push('- :information_source: Werkzeugbasis gegenüber der Referenz geändert, Verschiebungen sind auch ohne Codeänderung möglich:');
      for (const change of env) {
        lines.push(`  - ${change}`);
      }
    }
  } else {
    lines.push(`**Gegenüber Basis \`${baseRef}\`:** keine Baseline gefunden (kein push-Lauf mit Artefakt auf \`${baseRef}\`). Vergleich nicht möglich; der Job wird deshalb nicht wegen CompliesWith-Fehlern rot.`);
  }
  lines.push('');

  if (isPullRequest) {
    if (previous) {
      const diff = diffResults(current, previous);
      lines.push(`**Gegenüber vorigem Lauf dieses PRs** (${describeReference(previous)}):`);
      lines.push(`- Neu: **${diff.added.length}**`);
      if (diff.added.length > 0) {
        lines.push(renderPairList(diff.added));
      }
      lines.push(`- Behoben: **${diff.removed.length}**`);
      if (diff.removed.length > 0) {
        lines.push(renderPairList(diff.removed));
      }
      lines.push(`- Unverändert: ${diff.unchanged.length}`);
      lines.push(...renderIssueCountLines(current, previous, diff));
      const env = environmentChanges(current, previous);
      if (env.length > 0) {
        lines.push('- :information_source: Werkzeugbasis gegenüber dem vorigen Lauf geändert:');
        for (const change of env) {
          lines.push(`  - ${change}`);
        }
      }
    } else {
      lines.push('**Gegenüber vorigem Lauf dieses PRs:** erster Lauf, kein voriger Lauf zum Vergleich.');
    }
    lines.push('');
  }

  return lines.join('\n');
}

module.exports = {
  RESULT_VERSION,
  buildCompactResult,
  compactResultFromDetails,
  countIssues,
  totalIssueCount,
  diffResults,
  environmentChanges,
  embedPersistedResult,
  extractPersistedResult,
  stripPersistedResult,
  renderDiffSection,
  renderIssueCountSection,
  shortCommit,
};
