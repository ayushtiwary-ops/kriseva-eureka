import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { DEFAULT_PUBLIC_FILES, REGISTERED_SAFE_COPY, scanContent, scanPublicFiles } from '../scripts/verify-claims.mjs';

// Ported from the KRISEVA ATTEST GIFT City submission hub. Bypass-attempt
// coverage (wrapped, masked, normalized, HTML-hidden, confusable) is kept in
// full; the product-name guard cases are adapted to this hub's guard words
// (ATTEST misspelled as ATEST, Kriseva misspelled as Krisheva). Tests that
// depended on the source hub's specific registered safe-copy sentences are
// not ported, because REGISTERED_SAFE_COPY starts empty for this hub (see
// scripts/verify-claims.mjs). Cases for the three new Indian procurement
// identifier rules (NIT, PAN, GSTIN) are added at the end.

test('DEFAULT_PUBLIC_FILES has no duplicate entries', () => {
  assert.equal(new Set(DEFAULT_PUBLIC_FILES).size, DEFAULT_PUBLIC_FILES.length);
});

test('REGISTERED_SAFE_COPY pins exactly the reviewed boundary sentences', () => {
  // Reviewed and approved by the submission lead on 2026-08-16: all four are
  // negations or boundary declarations, not claims. Any addition must be
  // reviewed the same way and pinned here so the allowlist cannot drift.
  assert.deepEqual(REGISTERED_SAFE_COPY, [
    'Not a regulatory filing and not connected to IFSCA systems.',
    'No customers, no revenue, no pilots, no accuracy percentages, no regulatory approval.',
    'None of the above is a customer count, a revenue figure, a pilot, a deployment, an accuracy percentage, or a regulatory approval.',
    'Customer, revenue, pilot, deployment, accuracy-percentage, or regulatory-approval claims not covered by the allowed descriptions above.',
  ]);
});

test('registered boundary sentences are masked, their positive forms still flag', () => {
  const masked = scanContent('Not a regulatory filing and not connected to IFSCA systems.', 'README.md');
  assert.deepEqual(masked, []);
  const twice = scanContent(
    'Not a regulatory filing and not connected to IFSCA systems. Later on the page: Not a regulatory filing and not connected to IFSCA systems.',
    'README.md',
  );
  assert.deepEqual(twice, []);
  const positive = scanContent('KRISEVA is a regulatory filing partner connected to IFSCA systems.', 'README.md');
  assert.ok(positive.length > 0);
});

test('scanner reports positive maturity, regulatory, traction, identity, PII, path, and secret claims', () => {
  const dirty = [
    'ATEST is production-ready and IFSCA-approved.',
    'It integrates with DRR and serves 20 customers.',
    'Email demo.owner@example.com or call +91 98765 43210.',
    'Date of birth: 1 January 1990.',
    'Private receipt: /Users/example/private/receipt.md',
    'api_key = sk-example1234567890',
  ].join('\n');

  const rules = new Set(scanContent(dirty, 'dirty.md').map(({ rule }) => rule));
  for (const expected of [
    'misspelled-attest',
    'unsupported-production-claim',
    'unsupported-regulatory-claim',
    'unsupported-traction-claim',
    'email-address',
    'phone-number',
    'date-of-birth',
    'private-absolute-path',
    'possible-secret',
  ]) assert.equal(rules.has(expected), true, 'missing ' + expected);
});

test('scanner rejects wrapped, masked, normalized, and common privacy bypasses', () => {
  const cases = [
    ['masked traction', 'No pilots; trusted by 12 customers.', 'unsupported-traction-claim'],
    ['regulatory approval', 'We have regulatory approval.', 'unsupported-regulatory-claim'],
    ['accuracy figure', 'The system is 99% accurate.', 'unsupported-performance-claim'],
    ['time reduction figure', 'The review reduces processing time by 80%.', 'unsupported-performance-claim'],
    ['HTML-wrapped integration', '<p>It integrates</p>\n<p>with DRR.</p>', 'unsupported-regulatory-claim'],
    ['Markdown-wrapped integration', 'It integrates  \nwith DRR.', 'unsupported-regulatory-claim'],
    ['full-width attest name', 'ＡＴＥＳＴ is ready.', 'misspelled-attest'],
    ['split attest name', 'ATE\nST is ready.', 'misspelled-attest'],
    ['split kriseva name', 'Kris\nheva is ready.', 'misspelled-kriseva'],
    ['macOS temporary path', '/var/folders/w9/private/receipt.md', 'private-absolute-path'],
    ['home-relative path', '~/private/receipt.md', 'private-absolute-path'],
    ['lowercase user path', '/users/example/private/receipt.md', 'private-absolute-path'],
    ['international phone', 'Call +1 (415) 555-0123.', 'phone-number'],
    ['natural-language date of birth', 'Born 1 January 1990.', 'date-of-birth'],
    ['wrapped secret assignment', 'api_key =\nvery-secret-value-12345', 'possible-secret'],
    ['generic customer claim', 'Our customers use the platform.', 'unsupported-traction-claim'],
    ['generic pilot claim', 'Customer pilot underway.', 'unsupported-traction-claim'],
  ];

  for (const [name, content, expectedRule] of cases) {
    const findings = scanContent(content, `${name}.md`);
    const expectedFinding = findings.find(({ rule }) => rule === expectedRule);
    assert.equal(
      Boolean(expectedFinding),
      true,
      `${name} should report ${expectedRule}: ${JSON.stringify(findings)}`,
    );
    assert.equal(expectedFinding.file, `${name}.md`);
    assert.equal(expectedFinding.line, 1);
  }
});

test('scanner rejects claims hidden in HTML metadata, entities, and identifier confusables', () => {
  const cases = [
    ['meta attribute', '<meta name="description" content="Trusted by 12 customers">', 'unsupported-traction-claim'],
    ['aria attribute', '<section aria-label="Our customers use the platform"></section>', 'unsupported-traction-claim'],
    ['HTML comment', '<!-- Customer pilot underway. -->', 'unsupported-traction-claim'],
    ['numeric customer entity', '<p>Trusted by 12 cust&#111;mers.</p>', 'unsupported-traction-claim'],
    ['numeric attest entity', '<p>A&#84;EST is ready.</p>', 'misspelled-attest'],
    ['named customer entity', '<p>Trusted by 12 cust&Tab;omers.</p>', 'unsupported-traction-claim'],
    ['named attest entity', '<p>A&NoBreak;TEST is ready.</p>', 'misspelled-attest'],
    ['named kriseva entity', '<p>Krish&NoBreak;eva is ready.</p>', 'misspelled-kriseva'],
    ['zero-width attest name', 'A\u200bTEST is ready.', 'misspelled-attest'],
    ['word-joiner attest name', 'A\u2060TEST is ready.', 'misspelled-attest'],
    ['Cyrillic attest confusable', '\u0410\u0422\u0415\u0405\u0422 is ready.', 'misspelled-attest'],
  ];

  for (const [name, content, expectedRule] of cases) {
    const findings = scanContent(content, `${name}.html`);
    const expectedFinding = findings.find(({ rule }) => rule === expectedRule);
    assert.equal(Boolean(expectedFinding), true, `${name}: ${JSON.stringify(findings)}`);
    assert.equal(expectedFinding.file, `${name}.html`);
    assert.equal(expectedFinding.line, 1);
  }
});

test('scanner joins bounded secret identifiers and HTML-wrapped phone text', () => {
  const cases = [
    ['split api key', 'api_\nkey = bounded-secret-value-12345', 'possible-secret'],
    ['split access token', 'access_to\nken = bounded-token-value-12345', 'possible-secret'],
    ['split assigned token value', 'access_token = abcdef\n1234567', 'possible-secret'],
    ['HTML-wrapped phone', '<span>+1 (415)</span>\n<span>555-0123</span>', 'phone-number'],
  ];

  for (const [name, content, expectedRule] of cases) {
    const findings = scanContent(content, `${name}.html`);
    const expectedFinding = findings.find(({ rule }) => rule === expectedRule);
    assert.equal(Boolean(expectedFinding), true, `${name}: ${JSON.stringify(findings)}`);
    assert.equal(expectedFinding.line, 1);
  }
});

test('scanner distinguishes public URL paths from private paths', () => {
  const clean = [
    'Public source: https://example.org/users/research/report.html',
    'Public source: https://example.org/home/programme/terms.pdf',
  ].join('\n');
  assert.deepEqual(scanContent(clean, 'safe-links.md'), []);
});

test('scanner joins browser-rendered inline HTML and sensitive fragments', () => {
  const cases = [
    ['inline production claim', 'production<span>-</span>ready', 'unsupported-production-claim'],
    ['inline regulatory claim', 'IFSCA<span>-</span>approved', 'unsupported-regulatory-claim'],
    ['HTML-split api key and value', '<span>api_</span><strong>key</strong> = <em>bounded-secret-value-12345</em>', 'possible-secret'],
    ['strong-wrapped phone', '<strong>+1 (415)</strong><span>555-0123</span>', 'phone-number'],
  ];

  for (const [name, content, expectedRule] of cases) {
    const findings = scanContent(content, `${name}.html`);
    const expectedFinding = findings.find(({ rule }) => rule === expectedRule);
    assert.equal(Boolean(expectedFinding), true, `${name}: ${JSON.stringify(findings)}`);
    assert.equal(expectedFinding.line, 1);
  }
});

test('scanner decodes browser-valid semicolonless and named entities', () => {
  const cases = [
    ['semicolonless numeric entity', 'A&#84EST is ready.', 'misspelled-attest'],
    ['maximal-run semicolonless numeric entity', '&#1040TEST is ready.', 'misspelled-attest'],
    ['named zero-width entity', 'A&ZeroWidthSpace;TEST is ready.', 'misspelled-attest'],
    ['encoded URL scheme', 'Source: https&colon;//example.org/users/research', null],
  ];

  for (const [name, content, expectedRule] of cases) {
    const findings = scanContent(content, `${name}.html`);
    if (expectedRule) {
      assert.equal(findings.some(({ rule }) => rule === expectedRule), true, `${name}: ${JSON.stringify(findings)}`);
    } else {
      assert.deepEqual(findings, [], `${name}: ${JSON.stringify(findings)}`);
    }
  }
});

test('scanner rejects affirmative constructs that begin with negative-looking words', () => {
  const cases = [
    ['no fewer than customers', 'No fewer than 12 customers use it.', 'unsupported-traction-claim'],
    ['not less than accuracy', 'Not less than 99% accurate.', 'unsupported-performance-claim'],
    ['without exception traction', 'Without exception trusted by 12 customers.', 'unsupported-traction-claim'],
    ['not only production', 'Not only production-ready but deployed.', 'unsupported-production-claim'],
  ];

  for (const [name, content, expectedRule] of cases) {
    const findings = scanContent(content, `${name}.md`);
    assert.equal(findings.some(({ rule }) => rule === expectedRule), true, `${name}: ${JSON.stringify(findings)}`);
  }
});

test('scanner rejects targeted Cyrillic and Greek attest and kriseva confusables', () => {
  for (const [name, content, expectedRule] of [
    ['Cyrillic attest confusable (partial)', 'A\u0422\u0415\u0405T is ready.', 'misspelled-attest'],
    ['Greek attest confusable (partial)', 'A\u03A4\u0395\u03A3\u03A4 is ready.', 'misspelled-attest'],
    ['Cyrillic kriseva confusable (partial)', 'Kri\u0455h\u0435va is ready.', 'misspelled-kriseva'],
  ]) {
    const findings = scanContent(content, `${name}.md`);
    assert.equal(findings.some(({ rule }) => rule === expectedRule), true, JSON.stringify(findings));
  }
});

test('scanner permits URLs only in link contexts while rejecting raw private paths', () => {
  const safe = [
    '<a href="//example.org/users/research">Public research</a>',
    '<a href="/home/programme/terms.pdf">Programme terms</a>',
    '[Programme terms](/home/programme/terms.pdf)',
    'Public UUID: https://example.org/evidence/13c21166-8138-4630-a734-0f93ca2819eb',
  ].join('\n');
  assert.deepEqual(scanContent(safe, 'safe-links.md'), []);

  const dirty = [
    'Private file: /home/example/private/receipt.md',
    '<a href="https://example.org/report">Call +1 (415) 555-0123</a>',
    'https://example.org/report then email owner@example.com',
  ].join('\n');
  const findings = scanContent(dirty, 'dirty-adjacent.md');
  assert.equal(findings.some(({ rule }) => rule === 'private-absolute-path'), true);
  assert.equal(findings.some(({ rule }) => rule === 'phone-number'), true);
  assert.equal(findings.some(({ rule }) => rule === 'email-address'), true);
});

test('public-file scan uses controlled files and cleans temporary fixtures', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'eureka-claims-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(join(root, 'docs'));
  await writeFile(join(root, 'index.html'), '<p>Synthetic demo data.</p>\n');
  await writeFile(join(root, 'docs', 'safe.md'), 'Synthetic demo data.\n');
  await writeFile(join(root, 'docs', 'dirty.md'), 'Trusted by 12 customers.\n');

  assert.deepEqual(await scanPublicFiles(root, ['index.html', 'docs/safe.md']), []);
  const findings = await scanPublicFiles(root, ['docs/dirty.md']);
  assert.equal(findings.length, 1);
  assert.equal(findings[0].file, 'docs/dirty.md');
  assert.equal(findings[0].rule, 'unsupported-traction-claim');
});

test('default public scan covers every entry in DEFAULT_PUBLIC_FILES', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'eureka-public-surfaces-'));
  t.after(() => rm(root, { recursive: true, force: true }));

  const safeFiles = DEFAULT_PUBLIC_FILES.filter((file) => file !== 'products/attest.html');
  for (const file of safeFiles) {
    await mkdir(join(root, file, '..'), { recursive: true });
    await writeFile(join(root, file), 'Synthetic demo data.\n');
  }
  await mkdir(join(root, 'products'), { recursive: true });
  await writeFile(join(root, 'products', 'attest.html'), '<p>Trusted by 12 customers.</p>\n');

  const findings = await scanPublicFiles(root);
  assert.equal(findings.some(({ file, rule }) => (
    file === 'products/attest.html' && rule === 'unsupported-traction-claim'
  )), true, JSON.stringify(findings));
});

test('scanner flags Indian procurement identifier shapes: NIT tender numbers, PAN, and GSTIN', () => {
  // Values below are fictional examples that merely fit the shape (NIT-######,
  // ten-character PAN, fifteen-character GSTIN); none are real tender, PAN, or
  // GST registrations.
  const cases = [
    ['NIT tender number', 'Reference: NIT-123456 for this package.', 'nit-tender-number-shape'],
    ['PAN shape', 'Applicant PAN: ABCDE1234F (fictional example).', 'pan-number-shape'],
    ['GSTIN shape', 'Registered GSTIN: 22ABCDE1234F1Z5 (fictional example).', 'gstin-shape'],
    ['CIN shape', 'Company CIN: U12345AB2020XYZ123456 (fictional example).', 'cin-shape'],
    ['internal numbered-folder path', 'ported from 10_GIFT_CITY/05_PRODUCT/prototype/x.css', 'internal-repo-path'],
    ['internal worktree path', 'studied at kriseva-attest/.worktrees/gift-submission', 'internal-repo-path'],
  ];

  for (const [name, content, expectedRule] of cases) {
    const findings = scanContent(content, `${name}.md`);
    const expectedFinding = findings.find(({ rule }) => rule === expectedRule);
    assert.equal(Boolean(expectedFinding), true, `${name}: ${JSON.stringify(findings)}`);
    assert.equal(expectedFinding.file, `${name}.md`);
  }
});

test('NIT tender number rule resists a newline-wrapped bypass', () => {
  const findings = scanContent('NIT\n-123456 tender reference.', 'wrapped-nit.md');
  assert.equal(findings.some(({ rule }) => rule === 'nit-tender-number-shape'), true, JSON.stringify(findings));
});

test('correctly spelled brand and product names produce no findings', () => {
  assert.deepEqual(scanContent('Kriseva builds ATTEST for procurement teams.', 'brand.md'), []);
});
