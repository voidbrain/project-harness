// F-173-T26: each part of a rule that asks for several things has a breach of its own here, so a part that is switched
// off turns a test red; and what the independent review of #750 asked. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { COUNTS, instructionProblems, settle } from '../core/tools/check-instructions.mjs';
import {
  BASE,
  FLOW,
  HOME,
  R,
  STAMP,
  T,
  broken,
  effort,
  git,
  json,
  names,
  problems,
  put,
  step,
} from './instructions-fixture.mjs';

const CI = '.github/workflows/ci.yml';
/** What one rule says about a change, and what it only warns about. */
const about = (t, name, files, base) =>
  problems(t, files, base)
    .filter((p) => p.endsWith(`[${name}]`))
    .join('\n');
const all = (dir, options = {}) => {
  const warnings = [];
  return { problems: instructionProblems(dir, undefined, { ...options, warn: (w) => warnings.push(w) }), warnings };
};

// ------------------------------------------------------------------------------------------------------------ reports
// Each line of a page is the only one that says its part: without it the page is refused for that part.
const TABLE = ['', '| Concept | Disposition |', '|---|---|', '| A | Adopt |'];
const PAGES = {
  'docs/decisions/two.md': [
    'decision-page',
    { 'who decided': 'Decided by the team.', 'the date': '2026-01-05', 'the rejected options': 'Rejected: a market.' },
    ['# Two', 'We build a shop.'],
  ],
  'docs/reviews/architecture/2026-01-05.md': [
    'review-report',
    {
      'the commit it looked at': 'Baseline abcdef1.',
      'its scope': 'Scope: all.',
      'what it left out': 'Left out: the build.',
      'its findings': 'Findings: one.',
      'its decisions': 'Decision: keep it.',
      'what is next': 'Next: nobody knows.',
    },
    ['# Shop'],
    // the table answers for "its decisions" too, and the word comparison for "its findings"
    (without) => (without === 'its findings' ? TABLE : ['A table comes later: comparison still open.']),
  ],
  'docs/reviews/token/2026-01-05.md': [
    'review-report',
    { 'the measured use (work-usage) or rule load': 'Usage: 5.', 'its sources': 'See https://example.com/a.' },
    ['# Shop'],
    () => TABLE,
  ],
  'docs/reviews/skills/2026-01-05.md': [
    'review-report',
    {
      'an outcome per candidate (project skill, distributable skill, harness proposal, not a skill)': 'A: not a skill.',
    },
    ['# Shop'],
  ],
  '.claude/skills/shop/SKILL.md': [
    'skill-source',
    {
      'its version': 'Pinned to 1.2.3.',
      'the day of its review': 'Reviewed 2026-01-05.',
      'its limits': 'Limits: one.',
      'what to do without it (fallback)': 'Fallback: by hand.',
      'the AST IDs checked': 'Checked: AST01.',
    },
    ['---', 'name: shop', 'source: https://example.com/shop', '---'],
  ],
};
for (const [file, [rule, parts, head, foot = () => []]] of Object.entries(PAGES)) {
  const page = (without) =>
    [
      ...head,
      ...Object.entries(parts).flatMap(([part, line]) => (part === without ? [] : [line])),
      ...foot(without),
      '',
    ].join('\n');
  test(`${rule}: ${file} passes when it is whole, and each part that is gone is named`, (t) => {
    assert.equal(about(t, rule, { [file]: page() }), '');
    for (const part of Object.keys(parts)) {
      const said = about(t, rule, { [file]: page(part) });
      assert.ok(said.includes(part), `${part}: ${said}`);
      for (const other of Object.keys(parts).filter((p) => p !== part))
        assert.ok(!said.includes(other), `${part} is gone, and it names ${other}`);
    }
  });
}
test('review-report: a concept without a table, or without one of the four answers', (t) => {
  const file = 'docs/reviews/token/2026-01-05.md';
  const page = (...table) => ['# Shop', 'Usage: 5.', 'See https://example.com/a.', ...table, ''].join('\n');
  assert.match(about(t, 'review-report', { [file]: page() }), /a table with a Disposition per concept/);
  assert.match(about(t, 'review-report', { [file]: page(...TABLE.slice(0, 3), '| A | Nice |') }), /for "Nice"/);
});

// ---------------------------------------------------------------------------------------------- one breach per condition
const flow = (from, to) => {
  assert.ok(FLOW.includes(from), `the workflow has no "${from}"`);
  return { [CI]: FLOW.replace(from, to) };
};
const PLAN = '      - id: plan\n        continue-on-error: true\n';
const TREE = "        if: github.event_name == 'push'\n        continue-on-error: true\n";
const TOKEN = '        env:\n          GH_TOKEN: ${{ github.token }}\n';
const noMarker = json({ ...STAMP, verification: {} });
const TWO = FLOW.replace('  full:\n', '  look:\n    steps:\n      - run: npm run look\n  full:\n');
// [rule, what it says, the change, main as it was]
const CONDITIONS = [
  ['planner-step', /the plan step needs continue-on-error/, flow(PLAN, '      - id: plan\n')],
  [
    'planner-step',
    /before any step that writes/,
    flow('      - id: plan\n', '      - run: npm ci\n      - id: plan\n'),
  ],
  ['planner-step', /the tree step needs continue-on-error/, flow(TREE, TREE.split('\n')[0] + '\n')],
  ['planner-step', /the tree step needs GH_TOKEN/, flow(TOKEN, '')],
  ['planner-step', /the tree step runs on pushes only/, flow(TREE, TREE.split('\n').slice(1).join('\n'))],
  [
    'full-marker',
    /a local action or GITHUB_ENV/,
    { '.harness.json': noMarker, ...flow('npm test', 'echo A=1 >> $GITHUB_ENV') },
  ],
  [
    'full-marker',
    /a local action or GITHUB_ENV/,
    { '.harness.json': noMarker, ...flow('- run: npm test', '- uses: ./.github/test') },
  ],
  ['full-marker', /says nothing about look/, { [CI]: TWO }],
  ['full-marker', /never reads the result of look/, { [CI]: TWO.replace('needs: [test]', 'needs: [test, look]') }],
  ['full-marker', /no workflow that a person can start/, { '.github/workflows/week.yml': null }],
  [
    'full-marker',
    /no workflow that a schedule starts/,
    { '.github/workflows/week.yml': BASE['.github/workflows/week.yml'].replace(/ {2}schedule:\n.*\n/, '') },
  ],
  ['outside-skill-command', /with --telemetry=false/, { 'tools/a.sh': 'npx modern-web-guidance@1.2.3 search a\n' }],
  ['audit-report', /a published audit is not removed/, { 'docs/audits/2026-01-02-full.md': null }],
  ['doc-shipped-only', /it lists what is not there yet/, { 'README.md': '# Invented\n\nA bank is not yet shipped.\n' }],
  [
    'axe-per-route',
    /does not use tools\/axe-routes\.mjs/,
    { 'tools/axe-routes.mjs': '', 'e2e/a.spec.ts': "test('@axe', () => go('/shop'));\n" },
  ],
  [
    'broad-claim',
    /web\/\*\*/,
    { [`${T}/F-001-T02.json`]: step('F-001-T02', { areas: ['shop'], resources: ['web/**'] }) },
  ],
  [
    'skill-source',
    /does not say its limits/,
    {
      '.claude/skills/shop/SKILL.md':
        '---\nname: shop\n---\n\nReviewed 2026-01-05, AST01, no fallback.\n\n    npm install --prefix ~/x shop-guide@1.2.3\n',
    },
  ],
  [
    'estimate-kept',
    /closed without what it took/,
    {
      [`${T}/F-001-T01.json`]: step('F-001-T01', { ...effort({ agentHours: 0 }), status: 'closed' }),
      [`${T}/F-001-T02.json`]: step('F-001-T02', { areas: ['shop'] }),
    },
    { [`${T}/F-001-T01.json`]: step('F-001-T01', { ...effort({ agentHours: 0 }), status: 'verified' }) },
  ],
  [
    'effect-reads-first',
    /on\(\) is read behind a guard/,
    {
      'src/app/a.ts':
        'class A { on = signal(1); r?: B; constructor() { effect(() => { if (this.r) this.r.on = this.on(); }); } }\n',
    },
  ],
];
for (const [i, [rule, said, files, base]] of CONDITIONS.entries())
  test(`${rule}, condition ${i + 1}: ${said.source.replaceAll('\\', '')}`, (t) => {
    const dir = broken(t, [['change', files]], base);
    // the parser the project would have installed, without a link to another install
    put(dir, {
      'node_modules/typescript/package.json': '{ "name": "typescript", "main": "main.cjs" }',
      'node_modules/typescript/main.cjs': `module.exports = require(${JSON.stringify(createRequire(import.meta.url).resolve('typescript'))});\n`,
    });
    const found = instructionProblems(dir).filter((p) => p.endsWith(`[${rule}]`));
    assert.match(found.join('\n'), said);
  });
test('record-links: a record that waits for a pull request that has merged since is a warning, never a breach', (t) => {
  const dir = broken(t, []);
  put(dir, { 'src/a.ts': 'x\n' });
  git(dir, 'add', '-A');
  git(dir, 'commit', '-qm', 'A shop (#7)');
  git(dir, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
  put(dir, { [`${R}/F-001.md`]: '# F-001\n\nClosed when #7 merges.\n' });
  assert.deepEqual(all(dir).problems, []);
  assert.match(all(dir).warnings.join('\n'), /F-001\.md: #7 has merged, and the record still waits/);
  put(dir, { [`${R}/F-001.md`]: '# F-001\n\nClosed when #8 merges.\n' });
  assert.deepEqual(all(dir), { problems: [], warnings: [] });
});
test('what is close to a breach passes', (t) => {
  assert.deepEqual(
    names(
      problems(t, {
        'docs/STYLE-GUIDE.md': 'line\n'.repeat(400), // a reference, not an entry page
        'tools/a.sh': 'npx modern-web-guidance@1.2.3 search a --telemetry=false\n',
        [`${T}/F-001-T02.json`]: step('F-001-T02', {
          areas: ['shop'],
          resources: ['web/app/**', 'tools/a.mjs'],
        }),
        // a second job that only stands for the others, and a marker that reads all results at once
        [CI]: `${FLOW.replace('"${{ needs.test.result }}" = success', '"${{ contains(needs.*.result, \'failure\') }}" = false')}  required:\n    needs: [test]\n    if: always()\n    steps:\n      - run: test "\${{ needs.test.result }}" = success\n`,
      }),
    ),
    [],
  );
});

// ------------------------------------------------------------------------------------------------ closing and the counts
const CLOSED = (more = {}) => ({
  ...effort({ agentHours: 0, ...more.effort }),
  status: 'closed',
  acceptance: more.acceptance ?? [],
});
const SWEEP = '2026-01-05, closed by NERV (closing sweep): #7 merged; CI on main passed on the first attempt';
test("NERV's closing sweep changes only the step: it passes, and the record is a warning", (t) => {
  const last = (line) => ({ [`${T}/F-001-T01.json`]: step('F-001-T01', CLOSED({ acceptance: [line] })) });
  for (const line of [SWEEP, '2026-01-05, closed (derived closing, F-034-T02): #7 merged, on green CI']) {
    const { problems, warnings } = all(broken(t, [['records: close', last(line)]]));
    assert.deepEqual(problems, []);
    assert.match(warnings.join('\n'), /F-001\.json: every step is closed, and the record is open/);
  }
  // somebody who closes it by hand may change the record in the same pull request
  const hand = { [`${T}/F-001-T01.json`]: step('F-001-T01', CLOSED({ effort: { actualAgentHours: 1 } })) };
  assert.deepEqual(names(all(broken(t, [['close', hand]])).problems), ['record-of-closed-steps']);
});
test('two pull requests that each close one of the last two steps leave main green', (t) => {
  const both = Object.fromEntries(
    ['F-001-T01', 'F-001-T02'].map((id) => [`${T}/${id}.json`, step(id, CLOSED({ acceptance: [SWEEP] }))]),
  );
  const { problems } = all(broken(t, [], both));
  assert.deepEqual(problems, []);
});
test('a count that went down is a warning; one that went up is refused, file by file', (t) => {
  const own = (n) => `${HOME}x\n`.repeat(n);
  const dir = broken(t, [], {
    'docs/a.md': own(2),
    'docs/b.md': own(1),
    [COUNTS]: json({ 'own-folder-path': { 'docs/a.md': 2, 'docs/b.md': 1 } }),
  });
  assert.deepEqual(all(dir), { problems: [], warnings: [] });
  put(dir, { 'docs/b.md': 'clean\n' });
  let r = all(dir);
  assert.deepEqual(r.problems, []);
  assert.match(r.warnings.join(), /docs\/b\.md has 0 now, 1 listed/);
  // one page repaired, another page new: the sum is the same, and it is refused, also by --write
  put(dir, { 'docs/c.md': own(1) });
  assert.match(all(dir).problems.join(), /docs\/c\.md: a path into one person's folder/);
  assert.match(all(dir, { write: true }).problems.join(), /docs\/c\.md/);
  assert.equal(JSON.parse(readFileSync(join(dir, COUNTS), 'utf8'))['own-folder-path']['docs/c.md'], undefined);
  // a page that moved takes its count with it, once the list has the new path: without that main would turn red later
  put(dir, { 'docs/c.md': null, 'docs/a.md': null, 'docs/moved.md': own(2) });
  git(dir, 'add', '-A');
  assert.match(all(dir).problems.join(), /docs\/moved\.md: it was docs\/a\.md: .*check-instructions\.mjs --write/);
  assert.deepEqual(all(dir, { write: true }).problems, []);
  assert.deepEqual(JSON.parse(readFileSync(join(dir, COUNTS), 'utf8'))['own-folder-path'], { 'docs/moved.md': 2 });
  assert.deepEqual(all(dir), { problems: [], warnings: [] });
  // what this branch passes, main passes after it landed, where nothing has moved any more
  git(dir, 'add', '-A');
  git(dir, 'commit', '-qm', 'move');
  git(dir, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
  assert.deepEqual(all(dir), { problems: [], warnings: [] });
});
test('the list itself never rises against main, file by file, whoever wrote it', (t) => {
  const dir = broken(t, []);
  const main = { r: { a: 1, b: 1 } };
  const said = (list, moved) => {
    put(dir, { [COUNTS]: json(list) });
    return settle(dir, { r: {} }, {}, main, { moved }).join();
  };
  assert.match(said({ r: { a: 2 } }), /r: a rose from 1 to 2/);
  assert.match(said({ r: { a: 1, c: 1 } }), /r: c rose from 0 to 1/, 'also when another one went down');
  assert.equal(said({ r: { a: 1 } }), '');
  assert.equal(said({ r: { a: 1, c: 1 } }, new Map([['c', 'b']])), '');
  assert.equal(said({ s: { a: 1 } }), '', 'a new rule is taken in once');
});
test('a subject that only holds the word fail is no failing test', (t) => {
  const both = {
    [`${T}/B-001-T01.json`]: step('B-001-T01', {
      areas: ['shop'],
      status: 'implemented',
      acceptance: ['Test: test/a.test.ts'],
    }),
    'test/a.test.ts': 'x\n',
    'src/a.ts': 'x\n',
  };
  const said = (subject) => names(instructionProblems(broken(t, [[subject, both]])));
  for (const subject of ['fix(B-001-T01): the page fails to load', 'fix: failure of B-001', 'testing B-001 fails'])
    assert.deepEqual(said(subject), ['bug-test-first'], subject);
  for (const subject of ['test(B-001-T01): the page does not load', 'fix(B-001-T01): the page (failing first)'])
    assert.deepEqual(said(subject), [], subject);
});

// ------------------------------------------------------------------------------------------ B-236: a line and its status
const OLD = '2026-01-02, checked: closed as superseded. Nothing is left to check.';
const DONE = (status, more = {}) => ({
  [`${T}/F-001-T01.json`]: step('F-001-T01', { ...effort(), status, acceptance: ['It works', OLD], ...more }),
});
const says = (line) => ({ acceptance: ['It works', OLD, line] });
test('B-236-T01: a new line says an implemented step is closed, and its status says it too', (t) => {
  const said = (status, more) => about(t, 'closed-in-words', DONE(status, more), DONE('implemented'));
  // where four steps of 2026-12-30 said it, and the two other places of a dated line
  for (const more of [
    says('2026-01-05, read on main: closed as superseded. Nothing is left to check.'),
    says('2026-01-05, verified on main: the old name still works. Nothing is left to check.'),
    says('2026-01-05, closed: the test passes.'),
    says('2026-01-05, closed: the old link still works.'),
    says('2026-01-05, read on main: the button works. Closed.'),
    says('2026-01-05, read on main. Nothing remains to check.'),
    says('2026-01-05, read on main. Nothing left to check.'),
    says('2026-01-05, this step is closed: no test is missing.'),
    says('2026-01-05, read on main; nothing remains; the page is as drawn.'),
    says('2026-01-05, read on main: nothing left to do.'),
    says('2026-01-05, read on main: the step can be closed.'),
    { evidence: [{ date: '2026-01-05', text: 'Superseded by F-002-T01.' }] },
    { history: [{ date: '2026-01-05', text: 'The step is closed.' }] },
  ]) {
    assert.match(said('implemented', more), /F-001-T01\.json: .*close the step, or write what is left and who does it/);
    assert.equal(said('closed', more), '', 'closing the step is the way');
  }
  for (const line of [
    '2026-01-05, the owner still has to look at the page; nothing else is left.',
    '2026-01-05, kept implemented: F-002-T01 closed, but the registry is not on main.',
    '2026-01-05, only the word of the owner is missing: with the app closed, does one notification come?',
    '2026-01-05, ran the suite.',
    'The dialog closed as soon as the save was done.',
    '2026-01-05, the dialog can be closed with Escape.',
    '2026-01-05, the step can be closed once the owner has looked.',
    '2026-01-05, nothing is left to do here, but the test of the phone is missing.',
    '2026-01-05, #155 was closed as a duplicate; this one goes on.',
    '2026-01-05, Nothing is left to build; a reader who did not build it closes the step.',
    '2026-01-05, read on main. Nothing is left to check but the look on a phone.',
    '2026-01-05, read on main: all is there but the look on a phone; the step stays implemented for it. Nothing else is left.',
  ])
    assert.equal(said('implemented', says(line)), '', line);
  assert.equal(said('implemented', { title: 'Reworded' }), '', 'a line that main has is not new');
  const built = says('2026-01-05, built with its test. Nothing is left to check.');
  assert.equal(about(t, 'closed-in-words', DONE('implemented', built), DONE('ready')), '', 'it is built in the branch');
});
