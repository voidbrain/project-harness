// F-173-T26: each instruction a script can see is refused when somebody breaks it. Every case is a project that follows
// the rule and one change that breaks it. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { COUNTS, RULES, instructionProblems } from '../core/tools/check-instructions.mjs';
import { bareLengths, untrackedReads } from '../angular/tools/instruction-angular.mjs';
import {
  BASE,
  FLOW,
  HOME,
  R,
  STAMP,
  REVIEW,
  SCENES,
  T,
  broken,
  effort,
  git,
  json,
  names,
  problems,
  put,
  record,
  step,
} from './instructions-fixture.mjs';

// rule: [what breaks it] and, where it matters, what is close to it and passes
const CASES = {
  'record-kept': [{ [`${R}/F-001.json`]: null, [`${R}/F-001.md`]: null }],
  'opened-kept': [{ [`${R}/F-001.json`]: record('F-001', { opened: '2026-03-04' }) }],
  'frozen-archive': [
    { 'docs/archive/evidence-2026.md': '# Evidence\n\nOld.\nNew.\n' },
    { 'docs/archive/plans/old.md': '# Old\n' },
  ],
  'note-in-its-file': [{ [`${R}/F-001.md`]: '# F-001\n\n## Notes\n\n2026-01-03: more.\n\n2026-01-02: opened.\n' }],
  // F-173-T54: the cases of both are in test-step-hours.mjs; here each has one breach
  'step-hours': [
    {
      '.harness.json': json({
        ...STAMP,
        verification: { fullJob: 'full' },
        rules: { stepHours: { limit: 3, measure: 'm' } },
      }),
      [`${T}/F-001-T02.json`]: step('F-001-T02', { status: 'planned', ...effort({ agentHours: 4 }) }),
    },
  ],
  'step-hours-list': [
    { '.harness.json': json({ ...STAMP, verification: { fullJob: 'full' }, rules: { stepHours: { limit: 3 } } }) },
  ],
  'record-size': [{ [`${R}/F-001.md`]: `# F-001\n\n${'word '.repeat(1400)}\n` }],
  'record-links': [
    { [`${R}/F-001.md`]: '# F-001\n\n[gone](gone.md)\n' },
    { [`${R}/F-001.md`]: '\n| a | b |\n\ntext\n' },
  ],
  'record-of-closed-steps': [
    { [`${T}/F-001-T01.json`]: step('F-001-T01', { ...effort({ actualAgentHours: 1 }), status: 'closed' }) },
  ],
  'repair-closed': [
    {
      [`${R}/B-001.json`]: null,
      [`${R}/B-001.md`]: null,
      'docs/archive/backlog-2026.md': '# Closed\n\n## Closed 2026-01-05\n\n### B-001\n\nMerged on green CI.\n',
    },
  ],
  'estimate-kept': [
    { [`${T}/F-001-T01.json`]: step('F-001-T01', effort({ baselineAgentHours: 5 })) },
    {
      [`${T}/F-001-T01.json`]: step('F-001-T01', { ...effort({ agentHours: 0 }), status: 'closed' }),
      [`${T}/F-001-T02.json`]: step('F-001-T02', { areas: ['shop'] }),
    },
  ],
  'closed-in-words': [
    {
      [`${T}/B-001-T09.json`]: step('B-001-T09', {
        areas: ['shop'],
        status: 'implemented',
        acceptance: ['Closed as done.'],
      }),
    },
  ],
  'bug-test-first': [
    {
      [`${T}/B-001-T01.json`]: step('B-001-T01', {
        areas: ['shop'],
        status: 'implemented',
        acceptance: ['Test: test/a.test.ts'],
      }),
      'test/a.test.ts': 'x\n',
      'src/a.ts': 'x\n',
    },
  ],
  'mock-named': [{ 'docs/design/shop-look/a.html': 'x\n' }],
  'design-folders': [{ 'docs/design/loose-page.md': 'x\n' }],
  'mock-owner-check': [
    {
      [`${R}/F-001.json`]: record('F-001', { mock: 'docs/design/x.html' }),
      [`${T}/F-001-T01.json`]: step('F-001-T01', { ...effort(), capabilities: ['ui'] }),
    },
  ],
  'step-area': [{ [`${T}/F-001-T02.json`]: step('F-001-T02') }],
  'page-after-code': [
    {
      [`${T}/F-001-T02.json`]: step('F-001-T02', {
        areas: ['shop'],
        dependsOn: ['F-001-T01'],
        ownerLink: 'README.md',
        effort: { basis: 'x', ownerKind: 'procedure' },
      }),
    },
  ],
  'broad-claim': [{ [`${T}/F-001-T02.json`]: step('F-001-T02', { areas: ['shop'], resources: ['src/**'] }) }],
  'agents-md-claim': [
    {
      'AGENTS.md': '# Rules\n\n- One.\n',
      [`${T}/F-001-T01.json`]: step('F-001-T01', { ...effort(), resources: ['AGENTS.md'], prs: [{ pr: 5 }] }),
    },
  ],
  'decision-page': [
    { 'docs/decisions/two.md': '# Two\n\nWe do it.\n' },
    { 'docs/decisions/one.md': BASE['docs/decisions/one.md'].replace('A shop.', 'A ship.') },
  ],
  'review-report': [
    { 'docs/reviews/architecture/2026-01-05.md': REVIEW.replace('abcdef1', 'today') },
    { 'docs/reviews/architecture/2026-01-05.md': REVIEW.replace('**Adopt**', 'nice') },
    { 'docs/reviews/token/2026-01-05.md': REVIEW.replace('| A |', '| A | B |').replace('Disposition', 'Opinion') },
    { 'docs/reviews/skills/2026-01-05.md': '# Skills\n\nBaseline abcdef1.\n' },
  ],
  'audit-report': [
    { 'docs/audits/2026-01-09-shop.md': '# Audit\n' },
    { 'docs/audits/2026-01-02-full.md': '# Audit\n\nFindings: two.\n' },
    {
      'docs/audits/2026-01-09-shop.md': '# Audit\n\n| Finding | Reference |\n|---|---|\n| A | some page |\n',
      'docs/audits/2026-01-09-shop.audit.json': json({ report: 'docs/audits/2026-01-09-shop.md' }),
    },
  ],
  'audit-baseline': [{ 'docs/audits/2026-01-02-full.audit.json': json({ baseline: 'ab'.repeat(20) }) }],
  'doc-length': [{ 'README.md': 'line\n'.repeat(201) }],
  'doc-shipped-only': [{ 'README.md': '# Invented\n\nSoon (F-001-T02).\n' }],
  'own-folder-path': [{ 'docs/a.md': `see ${HOME}x\n` }],
  'page-names-exist': [
    { 'README.md': '# Invented\n\nRun `node tools/gone.mjs` first.\n' },
    { 'docs/agents/shop.md': 'Then\n\n`npm run gone`.\n' },
    { 'AGENTS.md': '# Rules\n\nRead [the guide](docs/gone.md).\n' },
  ],
  'skill-source': [
    { '.claude/skills/apply-harness/SKILL.md': '---\nname: apply-harness\n---\n' },
    { '.claude/skills/shop/SKILL.md': '---\nname: shop\nsource: https://example.com/shop\n---\n' },
  ],
  'outside-skill-command': [{ 'tools/a.sh': 'npx modern-web-guidance@latest search a\n' }],
  'printed-token': [{ 'tools/a.sh': 'echo "$GH_TOKEN"\n' }],
  'impact-page': [{ 'docs/agents/impact-map.md': 'by hand\n', 'tools/impact-map.mjs': 'process.exit(1)\n' }],
  'held-out-scenario': [{ 'tools/behaviour.mjs': SCENES.replace("ask: 'a'", "ask: 'easier'") }],
  'bounded-tests': [{ 'package.json': json({ scripts: { test: 'node --test' } }) }],
  'lost-error': [{ 'src/app/a.ts': 'try {\n  save();\n} catch {}\n' }],
  'fixed-wait': [{ 'e2e/a.spec.ts': `${BASE['e2e/a.spec.ts']}await page.waitFor${'Timeout'}(500);\n` }],
  'one-run-per-head': [
    { '.github/workflows/a.yml': 'on:\n  push:\n  pull_request:\njobs:\n  a:\n    steps:\n      - run: x\n' },
    { '.github/workflows/a.yml': 'on: pull_request_target\njobs:\n  a:\n    steps:\n      - run: x\n' },
    { '.github/workflows/ci.yml': FLOW.replace('branches: [main]', "branches: ['**']") },
  ],
  'full-marker': [
    { '.github/workflows/ci.yml': FLOW.replace('    needs: [test]\n', '') },
    { '.github/workflows/ci.yml': FLOW.replace('${{ needs.test.result }}', 'success') },
    { '.github/workflows/ci.yml': FLOW.replace('ci-${{ github.ref }}', 'ci') },
  ],
  'planner-step': [
    { '.github/workflows/ci.yml': FLOW.replace('git show origin/main:', 'cat ') },
    { '.github/workflows/ci.yml': FLOW.replace('          fetch-depth: 0\n', '          depth: 1\n') },
    { '.github/workflows/ci.yml': FLOW.replace('git show HEAD^1:', 'cat ') },
    {
      '.github/workflows/ci.yml': FLOW.replace(
        '    if: always()',
        "    if: needs.test.outputs.records_only != 'true' && always()",
      ),
    },
  ],
  'template-forms': [{ 'src/app/a.html': '<input [(ngModel)]="name">\n' }],
  'root-service': [{ 'src/app/a.ts': "@Injectable({ providedIn: 'root' })\nexport class A {}\n" }],
  'two-way-model': [
    { 'src/app/a.ts': 'export class A {\n  open = input(false);\n  openChange = output<boolean>();\n}\n' },
  ],
  'length-unit': [{ 'src/app/a.ts': 'const t = `<i [style.width]="wide()"></i>`;\nclass A { wide = signal(3); }\n' }],
  'axe-per-route': [
    { 'src/app/app.routes.ts': "export const routes = [\n  { path: 'shop' },\n  { path: 'bank' },\n];\n" },
    { 'e2e/a.spec.ts': 'nothing\n' },
  ],
  'routes-read': [
    { 'src/app/app.routes.ts': null, 'web/src/app.ts': "import '@angular/router';\nprovideRouter(routes);\n" },
  ],
  'pages-checked': [
    { '.harness.json': json({ ...STAMP, pageCheck: undefined }) },
    { '.harness.json': json({ ...STAMP, pageCheck: { ...STAMP.pageCheck, routes: [] } }) },
    { 'e2e/a.spec.ts': 'nothing\n' },
  ],
};

test('a project that follows the instructions passes', (t) => {
  assert.deepEqual(problems(t, { 'docs/a.md': 'More.\n' }), []);
  // close to a breach, and none
  assert.deepEqual(
    problems(t, {
      'docs/reviews/architecture/2026-01-05.md': REVIEW,
      'docs/decisions/one.md': `${BASE['docs/decisions/one.md'].replace('A shop.', 'A ship.')}\nAmended 2026-03-04.\n`,
      [`${T}/F-001-T01.json`]: step('F-001-T01', {
        ...effort({ agentHours: 0, basis: 'A guess. No actual: nobody measured.' }),
        status: 'closed',
      }),
      [`${T}/F-001-T02.json`]: step('F-001-T02', { areas: ['shop'] }),
      'src/app/a.ts': 'const t = `<i [style.width.px]="wide()"></i>`;\nclass A { wide = signal(3); }\n',
      'docs/b.md': 'see /Users/you/x and /home/runner/y\n',
    }),
    [],
  );
});
for (const [name, breaches] of Object.entries(CASES))
  test(`${name}: its breach is refused`, (t) => {
    for (const [i, files] of breaches.entries())
      assert.ok(names(problems(t, files)).includes(name), `${name}, breach ${i + 1}`);
  });
test('every rule has a breach here, and the list of answers names no rule that is gone', () => {
  assert.deepEqual(
    [...Object.keys(CASES), 'effect-reads-first', 'page-follows'].sort(),
    RULES.map((r) => r.name).sort(),
  );
  const { procedures } = JSON.parse(
    readFileSync(new URL('../core/tools/rules-enforced.json', import.meta.url), 'utf8'),
  );
  const asked = new Set(RULES.flatMap((r) => r.asks));
  for (const id of asked)
    assert.equal(procedures[id]?.by, 'check', `${id} is refused by a rule and answered otherwise`);
  for (const [id, e] of Object.entries(procedures))
    if (/check-instructions/.test(e.check ?? ''))
      assert.ok(asked.has(id), `${id} names check-instructions, and no rule`);
});

test('page-follows: a tool that a page names gets other options, in a real branch, and the page stays', (t) => {
  const main = {
    'tools/a.mjs': "const f = ['--json'];\n",
    'README.md': '# Invented\n\nRun `node tools/a.mjs --json`.\n',
  };
  const change = { 'tools/a.mjs': "const f = ['--json', '--all'];\n" };
  assert.deepEqual(names(problems(t, change, main)), ['page-follows']);
  assert.match(problems(t, change, main).join(), /README\.md: line 3 names tools\/a\.mjs/);
  assert.deepEqual(names(problems(t, { ...change, 'README.md': `${main['README.md']}Add --all.\n` }, main)), []);
});

test('a bug is repaired after its failing test: the test alone first, or a commit that says it fails', (t) => {
  const done = {
    [`${T}/B-001-T01.json`]: step('B-001-T01', {
      areas: ['shop'],
      status: 'implemented',
      acceptance: ['Test: test/a.test.ts'],
    }),
  };
  const both = { 'test/a.test.ts': 'x\n', 'src/a.ts': 'x\n' };
  const said = (...commits) => names(instructionProblems(broken(t, commits), undefined));
  assert.deepEqual(said(['test', { 'test/a.test.ts': 'x\n' }], ['fix', { ...done, 'src/a.ts': 'x\n' }]), []);
  assert.deepEqual(said(['test(B-001-T01): fails', both], ['fix', done]), []);
  assert.deepEqual(said(['fix', { ...done, ...both }]), ['bug-test-first']);
});

test('what stood before is counted, only goes down, and a new rule is taken in once', (t) => {
  const dir = broken(t, [], { 'docs/a.md': `${HOME}x\n${HOME}y\n` });
  assert.match(instructionProblems(dir).join(), /docs\/a\.md: a path into one person's folder/);
  assert.deepEqual(instructionProblems(dir, undefined, { write: true }), []);
  assert.deepEqual(JSON.parse(readFileSync(join(dir, COUNTS), 'utf8'))['own-folder-path'], { 'docs/a.md': 2 });
  assert.deepEqual(instructionProblems(dir), []);
  const warnings = [];
  put(dir, { 'docs/a.md': `${HOME}x\n` });
  assert.deepEqual(instructionProblems(dir, undefined, { warn: (w) => warnings.push(w) }), []);
  assert.match(warnings.join(), /has 1 now, 2 listed: node tools\/check-instructions\.mjs --write/);
  put(dir, { 'docs/a.md': `${HOME}x\n`.repeat(3) });
  assert.match(instructionProblems(dir, undefined, { write: true }).join(), /\(3, 2 allowed\) \[own-folder-path\]/);
});

test('routes that are not found are counted once and left; their file is named together with the page check', (t) => {
  const app =
    "import { provideRouter } from '@angular/router';\nexport const routes = [\n  { path: 'shop' },\n];\nprovideRouter(routes);\n";
  const checked = BASE['e2e/a.spec.ts'];
  const stamp = (pageCheck) => ({ '.harness.json': json({ ...STAMP, pageCheck, verification: { fullJob: 'full' } }) });
  // the project after its upgrade: the finding stands in the list, and the two other rules have found nothing
  const known = { 'routes-read': { 'web/src/app.ts': 1 }, 'pages-checked': {}, 'axe-per-route': {} };
  const main = { 'src/app/app.routes.ts': 'export {};\n', 'web/src/app.ts': app, [COUNTS]: json(known) };
  const said = (change, e2e) => {
    const dir = broken(t, [], { ...main, ...stamp(undefined), 'e2e/a.spec.ts': 'nothing\n' });
    put(dir, { 'src/app/app.routes.ts': null });
    git(dir, 'add', '-A');
    git(dir, 'commit', '-qm', 'main');
    git(dir, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
    put(dir, { ...change, ...(e2e ? { 'e2e/a.spec.ts': e2e } : {}) });
    return instructionProblems(dir, undefined, { write: true });
  };
  assert.deepEqual(said({ 'docs/a.md': 'More.\n' }), [], 'left in the list');
  const named = { ...STAMP.pageCheck, routesIn: 'web/src/app.ts' };
  assert.deepEqual(names(said(stamp({ routesIn: 'web/src/app.ts' }))), ['axe-per-route', 'pages-checked']);
  assert.deepEqual(said(stamp(named), checked), []);
});

test('an effect reads its signals before a guard', () => {
  const ts = createRequire(import.meta.url)('typescript');
  const reads = (body) =>
    untrackedReads(
      ts,
      'a.ts',
      `class A { on = signal(1); name = input(''); r?: B; readonly web = true; constructor() { effect(() => { ${body} }); } }`,
    ).map((r) => r.signal);
  assert.deepEqual(reads('if (this.r) this.r.on = this.on();'), ['on']);
  assert.deepEqual(reads('this.r?.set(this.on());'), ['on']);
  assert.deepEqual(reads('if (!this.r) return; this.r.on = this.on();'), ['on']);
  assert.deepEqual(reads('this.r && this.r.set(this.on());'), ['on']);
  for (const good of [
    'const on = this.on(); if (this.r) this.r.on = on;',
    'if (this.name()) this.r = this.on();',
    'const n = this.name(); if (!n) return; go(this.on());',
    'if (this.r) untracked(() => this.on());',
    'if (this.r) later(() => this.on());',
    'if (this.web) go(this.on());',
    "if (typeof window === 'undefined') return; go(this.on());",
  ])
    assert.deepEqual(reads(good), [], good);
});

test('a length without a unit is a number, not a string that has one', () => {
  assert.deepEqual(bareLengths(`<i [style.height]="5" [style.top]="row * 24"></i>`), ['height', 'top']);
  assert.deepEqual(
    bareLengths(`<i [style.left]="n.x + '%'" [style.width]="css()" [style.top]="0" [style.height.px]="5"></i>`),
    [],
  );
});

test('check:rules runs it in a project, and the command says what is refused', (t) => {
  // an invented project: this repository's own records are read by check:rules in CI, not by a test
  const run = (files) => {
    const dir = broken(t, [['change', files]]);
    cpSync(new URL('../core/tools', import.meta.url), join(dir, 'tools'), {
      recursive: true,
      filter: (path) => !/behaviour\.mjs$/.test(path), // the invented project has its own
    });
    // a project names what it copied: that is judged in the harness
    const copied = Object.fromEntries(readdirSync(join(dir, 'tools')).map((f) => [`tools/${f}`, `core/tools/${f}`]));
    const stamp = JSON.parse(readFileSync(join(dir, '.harness.json'), 'utf8'));
    writeFileSync(join(dir, '.harness.json'), json({ ...stamp, copied }));
    return spawnSync(process.execPath, ['tools/check-instructions.mjs'], { cwd: dir, encoding: 'utf8' });
  };
  const good = run({ 'src/a.txt': 'x\n' });
  assert.equal(good.status, 0, good.stderr);
  const bad = run({ [`${R}/F-001.json`]: null, [`${R}/F-001.md`]: null });
  assert.equal(bad.status, 1);
  assert.match(bad.stdout + bad.stderr, /\[record-kept\]/);
  assert.ok(existsSync(new URL(`../${COUNTS}`, import.meta.url)));
  assert.match(
    readFileSync(new URL('../core/tools/check-rules.mjs', import.meta.url), 'utf8'),
    /instructionProblems\(/,
  );
});
