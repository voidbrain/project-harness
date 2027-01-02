// F-174-T19: a job of ci.yml that runs tests looks after them, in every way a workflow is written here; a form that
// cannot be read is said. Invented workflows. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { withoutLook } from '../core/tools/tighter.mjs';

function look(t, workflow, files = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'look '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, '.github/workflows'), { recursive: true });
  for (const [name, text] of Object.entries({ '.github/workflows/ci.yml': workflow, ...files }))
    (mkdirSync(dirname(join(dir, name)), { recursive: true }), writeFileSync(join(dir, name), text));
  const said = [];
  const problems = withoutLook(dir, (w) => said.push(w));
  return { problems, said };
}
const LOOK =
  '      - name: Nothing of the tests is left\n        if: always()\n        run: node tools/nothing-left.mjs .\n';
const job = (run, { name = 'unit', after = '', head = '' } = {}) =>
  `jobs:\n  ${name}:\n    runs-on: ubuntu-latest\n${head}    steps:\n      - uses: actions/checkout@v1\n      - name: It\n        run: ${run}\n${after}`;
const NO_LOOK = /ci\.yml runs tests and no look after them/;

test('each command that runs tests asks for the look, and is content with it', (t) => {
  for (const run of [
    'npm test',
    'npm t',
    'npm run test:unit',
    'npm run -s test',
    'npm run --silent test',
    'npm --prefix web test',
    'npx ng test --watch=false',
    'npx playwright test --workers=1',
    'node --test tools/a.test.mjs',
    'node --import ./a.mjs --test',
    'node tools/heavy.mjs -- node --test a.mjs',
    'pytest -q',
    'python3 -m pytest',
    'uv run pytest',
    'npx vitest run',
    'yarn test',
    'pnpm run test',
    'CI=1 npx jest',
    'npm run build && npm test',
    '|\n          npm run build\n          npm test',
    '>\n          npm run build &&\n          npm test',
    '"npm test"',
  ]) {
    assert.match(look(t, job(run)).problems.join(), NO_LOOK, run);
    assert.deepEqual(look(t, job(run, { after: LOOK })), { problems: [], said: [] }, run);
  }
});

test('a script of package.json that runs tests under another name is one', (t) => {
  const files = {
    'package.json': JSON.stringify({
      scripts: { verify: 'npm run lint && npm run web', web: 'playwright test', lint: 'eslint .', 'test:all': 'x' },
    }),
  };
  assert.match(look(t, job('npm run verify'), files).problems.join(), NO_LOOK);
  assert.match(look(t, job('node tools/part.mjs 1 4 test:all'), files).problems.join(), NO_LOOK);
  assert.deepEqual(look(t, job('npm run lint'), files).problems, []);
});

test('a command that runs no tests asks nothing', (t) => {
  for (const run of [
    'npx playwright install --with-deps chromium',
    'npm install vitest',
    'test -f package.json',
    'npm run lint',
    'echo done # then npm test',
  ])
    assert.deepEqual(look(t, job(run)), { problems: [], said: [] }, run);
});

test('each way to write a job is read, and the job is named', (t) => {
  for (const [what, text] of [
    ['a comment behind the name', job('npm test').replace('unit:', 'unit: # the small ones')],
    ['a quoted name', job('npm test').replace('unit:', '"unit":')],
    ['four spaces', job('npm test').replace(/^ +/gm, (s) => ' '.repeat(s.length < 8 ? s.length * 2 : 14))],
    ['a list that is not moved in', job('npm test').replace(/^ {6}( *)/gm, '    $1')],
    ['a run first', 'jobs:\n  unit:\n    steps:\n      - run: npm test\n'],
    ['Windows line ends', job('npm test').replaceAll('\n', '\r\n')],
  ]) {
    const { problems } = look(t, text);
    assert.equal(problems.length, 1, what);
    assert.match(problems[0], NO_LOOK, what);
    assert.match(problems[0], /\bunit\b/, what);
  }
  const two = `${job('npm test', { after: LOOK })}  pages:\n    steps:\n      - run: npx playwright test\n`;
  assert.match(look(t, two).problems.join(), /\bpages\b/);
});

test('a look counts only when it runs whenever the tests ran, and when it can fail', (t) => {
  const on = (cond, more = '') => LOOK.replace('always()', cond).replace(/$/, more);
  const is = (after, head = '') =>
    look(t, job('npm test', { after }).replace('      - name: It\n', `      - name: It\n${head}`)).problems.length;
  for (const cond of [
    'always() && false',
    "always() && github.ref == 'refs/heads/main'",
    'failure()',
    'success()',
    'false || always() && false',
  ])
    assert.equal(is(on(cond)), 1, cond);
  for (const cond of ['${{ always() }}', '"always()"', '!cancelled()', 'success() || failure()', 'always() # also red'])
    assert.equal(is(on(cond)), 0, cond);
  // the same condition as the tests: where they do not run, nothing is left
  const same = "needs.plan.outputs.code == 'true'";
  assert.equal(is(on(`always() && ${same}`), `        if: ${same}\n`), 0);
  assert.equal(is(on('always()', '        continue-on-error: true\n')), 1);
  assert.equal(is(LOOK.replace('left.mjs .', 'left.mjs . || true')), 1);
  assert.equal(is(LOOK.replace('node tools', 'echo node tools')), 1);
});

test('a form that is not read is said, never passed', (t) => {
  for (const [what, text] of [
    ['a job in one line', 'jobs:\n  unit: { steps: [{ run: npm test }] }\n'],
    ['all jobs in one line', 'jobs: { unit: { steps: [{ run: npm test }] } }\n'],
    ['steps in one line', 'jobs:\n  unit:\n    steps: [{ run: npm test }]\n'],
    ['a step in one line', 'jobs:\n  unit:\n    steps:\n      - { run: npm test }\n'],
    ['steps from elsewhere', 'jobs:\n  unit:\n    steps: *all\n'],
    ['a job from elsewhere', 'jobs:\n  unit:\n    <<: *all\n'],
    ['no jobs', 'name: CI\n'],
    ['a field moved in too far', 'jobs:\n  unit:\n    steps:\n      - name: It\n          run: npm test\n'],
    ['tabs', 'jobs:\n\tunit:\n\t\tsteps:\n\t\t\t- run: npm test\n'],
  ])
    assert.match(look(t, text).problems.join(), /ci\.yml.*cannot be read/, what);
});

test('a job that hands its work on is followed in this repository, and said elsewhere', (t) => {
  const calls = (where) => `jobs:\n  unit:\n    uses: ${where}\n`;
  const near = look(t, calls('./.github/workflows/unit.yml'), { '.github/workflows/unit.yml': job('npm test') });
  assert.match(near.problems.join(), /unit\.yml runs tests and no look after them/);
  const gone = look(t, calls('./.github/workflows/unit.yml'));
  assert.match(gone.problems.join(), /unit\.yml.*cannot be read/);
  const far = look(t, calls('other/place/.github/workflows/unit.yml@v1'));
  assert.deepEqual(far.problems, []);
  assert.match(far.said.join(), /unit.*other\/place/);
});

test('a job on Windows is not asked: the look needs lsof', (t) => {
  assert.deepEqual(look(t, job('npm test').replace('ubuntu', 'windows')).problems, []);
});

test("every job of the template's own workflow that runs tests looks after them", (t) => {
  const workflow = readFileSync(new URL('../angular/.github/workflows/ci.yml', import.meta.url), 'utf8');
  assert.deepEqual(look(t, workflow), { problems: [], said: [] });
});

// F-174-T23: more runners, Windows jobs and ways to write a workflow
test('more ways to start tests are tests, and what only looks like one is not', (t) => {
  for (const run of [
    'bash -c "npm test"',
    "sh -c 'npm test'",
    'timeout 60 npm test',
    'npx nx test',
    'npx c8 node --test',
    './gradlew test',
  ]) {
    assert.match(look(t, job(run)).problems.join(), NO_LOOK, run);
    assert.deepEqual(look(t, job(run, { after: LOOK })), { problems: [], said: [] }, run);
  }
  const files = { 'package.json': JSON.stringify({ scripts: { ci: 'vitest run' } }) };
  for (const run of ['npm ci', 'vitest --version', 'gradle build -x test'])
    assert.deepEqual(look(t, job(run), files).problems, [], run);
});

test('a composite action of the repository that runs tests is one', (t) => {
  const action = (run) => `runs:\n  using: composite\n  steps:\n    - shell: bash\n      run: ${run}\n`;
  const workflow = `jobs:\n  unit:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: ./.github/actions/unit\n`;
  const at = { '.github/actions/unit/action.yml': action('npm test') };
  assert.match(look(t, workflow, at).problems.join(), NO_LOOK);
  assert.deepEqual(look(t, `${workflow}${LOOK}`, at), { problems: [], said: [] });
  assert.deepEqual(look(t, workflow, { '.github/actions/unit/action.yml': action('npm run lint') }).problems, []);
});

test('a Windows job is known by a list of labels and by a matrix of systems', (t) => {
  const on = (runsOn, head = '') => job('npm test', { head }).replace('ubuntu-latest', runsOn);
  assert.deepEqual(look(t, on('[self-hosted, windows]')).problems, []);
  const matrix = (os) => `    strategy:\n      matrix:\n        os: ${os}\n`;
  assert.deepEqual(look(t, on('${{ matrix.os }}', matrix('[windows-latest, windows-2022]'))).problems, []);
  assert.deepEqual(look(t, on('${{ matrix.os }}', matrix('\n          - windows-latest'))).problems, []);
  assert.equal(look(t, on('${{ matrix.os }}', matrix('[ubuntu-latest, windows-latest]'))).problems.length, 1);
  const where = LOOK.replace('always()', "always() && runner.os != 'Windows'");
  assert.deepEqual(look(t, job('npm test', { after: where })), { problems: [], said: [] });
});

test('a job that may run elsewhere than on Windows is asked for the look (F-174-T23)', (t) => {
  const on = (runsOn, head = '') => job('npm test', { head }).replace('ubuntu-latest', runsOn);
  const matrix = (text) => `    strategy:\n      matrix:\n${text}`;
  for (const [what, text] of [
    [
      'a matrix that adds another system',
      on('${{ matrix.os }}', matrix('        os: [windows-latest]\n        include:\n          - os: ubuntu-latest\n')),
    ],
    [
      'a matrix whose list of Windows is not the one it runs on',
      on('${{ matrix.bed }}', matrix('        os: [windows-latest]\n        bed: [ubuntu-latest]\n')),
    ],
    ['a group with windows in its name', on('{ group: windows team, labels: linux }')],
    ['a choice', on("${{ inputs.shed && windows || 'ubuntu-latest' }}")],
  ])
    assert.match(look(t, text).problems.join(), NO_LOOK, what);
  assert.deepEqual(look(t, on('${{ matrix.bed }}', matrix('        bed: [windows-latest]\n'))).problems, []);
});

test('a script named ci is one where the program has no such command (F-174-T23)', (t) => {
  const files = { 'package.json': JSON.stringify({ scripts: { ci: 'vitest run' } }) };
  for (const run of ['yarn ci', 'npm run ci']) assert.match(look(t, job(run), files).problems.join(), NO_LOOK, run);
});

test('an anchor and a tab after spaces are read', (t) => {
  for (const [what, text] of [
    ['an anchor on a job', job('npm test').replace('unit:', 'unit: &unit')],
    ['an anchor on steps', job('npm test').replace('steps:', 'steps: &steps')],
    ['a tab after a colon', job('npm test').replace('run: ', 'run:\t')],
    ['a tab after a dash', job('npm test').replace('- name', '-\tname')],
    ['a tab after spaces', job('|\n          npm run build\n  \t      npm test')],
  ]) {
    const { problems } = look(t, text);
    assert.equal(problems.length, 1, what);
    assert.match(problems[0], NO_LOOK, what);
  }
});

test('a long line of options is read at once', (t) => {
  const from = performance.now();
  assert.deepEqual(look(t, job(`npm${' -C -!'.repeat(27)}`)).problems, []);
  assert.ok(performance.now() - from < 1000, 'it took a second or more');
});

test('a job counts as one on Windows only when it surely is (F-174-T23)', (t) => {
  const on = (runsOn, head = '') => job('npm test', { head }).replace('ubuntu-latest', runsOn);
  const matrix = (text) => `    strategy:\n      matrix:\n${text}`;
  const OS = '${{ matrix.os }}';
  for (const [what, text] of [
    [
      'a list that is worked out',
      on(OS, matrix('        os: ${{ fromJSON(\'["windows-latest","ubuntu-latest"]\') }}\n')),
    ],
    ['a matrix that is worked out', on(OS, '    strategy:\n      matrix: ${{ fromJSON(needs.a.outputs.windows) }}\n')],
    [
      'a quoted key',
      on(OS, matrix('        os: [windows-latest]\n        include:\n          - "os": ubuntu-latest\n')),
    ],
    ['a label for both', on('windows-and-linux')],
    ['a label for both in a list', on('[self-hosted, windows-and-linux]')],
    ['a label for both in a matrix', on(OS, matrix('        os: [windows-or-linux]\n'))],
  ])
    assert.match(look(t, text).problems.join(), NO_LOOK, what);
  for (const text of [on('windows-2022'), on('"windows-latest"'), on(OS, matrix('        "os": [windows-latest]\n'))])
    assert.deepEqual(look(t, text).problems, [], text);
});
