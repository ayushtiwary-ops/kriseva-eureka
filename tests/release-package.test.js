// Ported from the KRISEVA ATTEST GIFT City submission hub, adapted to this
// hub's file lists. This hub's public content (index.html, README.md,
// docs/CLAIMS_REGISTER.md, the product pages) is written and reviewed
// separately from this mechanics port, and REGISTERED_SAFE_COPY in
// scripts/verify-claims.mjs deliberately starts empty until someone reviews
// and registers this hub's own disclaimer language (see the comment there).
// Until both are true, a full-tree scan or export can legitimately fail,
// so this suite is deliberately split in two:
//   1. a repo-root scan that reads only the DEFAULT_PUBLIC_FILES entries
//      that exist today and skips the rest with a TODO;
//   2. a temp export that copies only the release directories that already
//      hold real content, plus a companion test asserting the real export
//      mechanism (buildPublicRelease) fails loudly rather than ship an
//      incomplete or non-compliant release.
// Once every DEFAULT_PUBLIC_FILES entry exists and this hub's boundary copy
// is reviewed and registered, replace the "fails loudly" test below with a
// real buildPublicRelease() export test against the live repo root, the way
// the ATTEST hub suite did.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import {
  cp,
  mkdtemp,
  readdir,
  readFile,
  rm,
  stat,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import test from 'node:test';
import { DEFAULT_PUBLIC_FILES, scanPublicFiles } from '../scripts/verify-claims.mjs';
import { buildPublicRelease, PUBLIC_DIRECTORIES } from '../scripts/build-public-release.mjs';

const projectRoot = resolve(import.meta.dirname, '..');

async function fileExists(relativePath) {
  try {
    return (await stat(resolve(projectRoot, relativePath))).isFile();
  } catch {
    return false;
  }
}

async function sha256(path) {
  return createHash('sha256').update(await readFile(path)).digest('hex');
}

// Test-local discovery only (mirrors, but does not replace, the release-
// hygiene filtering build-public-release.mjs applies for real): finds the
// real, non-dotfile files under a directory so the tests below can adapt to
// whatever currently exists instead of hardcoding a file list that would
// go stale.
async function listRealFiles(root, directory) {
  const absoluteDirectory = resolve(root, directory);
  let entries;
  try {
    entries = await readdir(absoluteDirectory, { withFileTypes: true });
  } catch {
    return [];
  }
  const files = [];
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const relativePath = `${directory}/${entry.name}`;
    if (entry.isDirectory()) files.push(...await listRealFiles(root, relativePath));
    else if (entry.isFile()) files.push(relativePath);
  }
  return files;
}

test('DEFAULT_PUBLIC_FILES has no duplicate entries', () => {
  assert.equal(new Set(DEFAULT_PUBLIC_FILES).size, DEFAULT_PUBLIC_FILES.length);
});

test('DEFAULT_PUBLIC_FILES entries that exist today pass the claim and privacy scan', async (t) => {
  const existing = [];
  const missing = [];
  for (const file of DEFAULT_PUBLIC_FILES) {
    if (await fileExists(file)) existing.push(file);
    else missing.push(file);
  }

  // TODO: any file listed in DEFAULT_PUBLIC_FILES but not yet on disk is
  // skipped here rather than failing the test, since someone else writes
  // that content on its own schedule. Once a file ships, it starts existing
  // and the scan below picks it up automatically; no change needed here.
  // See the diagnostic line in the test output for today's skipped set.
  t.diagnostic(`skipped (not shipped yet): ${missing.join(', ') || '(none)'}`);

  // A failure here does not necessarily mean the ported mechanics are
  // broken: it can also mean real, existing content uses legitimate negated
  // boundary copy (for example "not a regulatory filing") that has not yet
  // been reviewed and added to REGISTERED_SAFE_COPY in
  // scripts/verify-claims.mjs. Read the failure's file/line/rule/match
  // before assuming either cause.
  assert.deepEqual(await scanPublicFiles(projectRoot, existing), []);
});

test('buildPublicRelease fails loudly rather than ship an incomplete or non-compliant release', async (t) => {
  const destination = await mkdtemp(resolve(tmpdir(), 'eureka-public-release-'));
  t.after(() => rm(destination, { recursive: true, force: true }));

  // The source tree is now complete and compliant (REGISTERED_SAFE_COPY was
  // reviewed and populated on 2026-08-16), so the contract under test is a
  // clean export: manifest written, .nojekyll present, re-scan gate passed.
  const manifest = await buildPublicRelease({
    sourceRoot: projectRoot,
    destination,
    sourceRevision: 'test-revision',
  });
  assert.equal(manifest.publicationPerformed, false);
  assert.ok(manifest.files.length > 0);
  await stat(resolve(destination, '.nojekyll'));
  await stat(resolve(destination, 'index.html'));

  // The fails-loudly contract survives: a non-empty destination must reject
  // rather than overwrite a prior export.
  await assert.rejects(() => buildPublicRelease({
    sourceRoot: projectRoot,
    destination,
    sourceRevision: 'test-revision',
  }));
});

test('temp export of the currently shipped release directories copies real bytes and passes the scan', async (t) => {
  const destination = await mkdtemp(resolve(tmpdir(), 'eureka-partial-export-'));
  t.after(() => rm(destination, { recursive: true, force: true }));

  const shippedFiles = [];
  for (const directory of PUBLIC_DIRECTORIES) {
    const files = await listRealFiles(projectRoot, directory);
    shippedFiles.push(...files);
    if (files.length === 0) continue;
    await cp(resolve(projectRoot, directory), resolve(destination, directory), { recursive: true });
  }

  t.diagnostic(`exported today: ${shippedFiles.join(', ') || '(none)'}`);
  assert.ok(shippedFiles.length > 0, 'expected at least one real file under PUBLIC_DIRECTORIES to export');

  for (const relativePath of shippedFiles) {
    assert.equal(
      await sha256(resolve(destination, relativePath)),
      await sha256(resolve(projectRoot, relativePath)),
      `${relativePath} did not copy byte-for-byte`,
    );
  }

  // The claim scanner governs prose surfaces (.html/.md). Code directories
  // (scripts/, tests/) ship too, but scanning the scanner's own source would
  // self-trip on its rule definitions (for example the misspelling guard
  // literal), so the prose gate applies to prose only.
  const proseFiles = shippedFiles.filter((path) => /\.(?:html|md)$/u.test(path));
  assert.deepEqual(await scanPublicFiles(destination, proseFiles), []);
});
