// Fixtures for check-tooling.mjs: a formatter check and a linter must exist as npm scripts and run in CI.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const tool = fileURLToPath(new URL('../core/tools/check-tooling.mjs', import.meta.url));
const CI = 'jobs:\n  check:\n    steps:\n      - run: npm run format:check\n      - run: npm run lint\n';
function project(t, files) {
  const dir = mkdtempSync(join(tmpdir(), 'harness tooling '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, 'tools'));
  cpSync(tool, join(dir, 'tools/check-tooling.mjs'));
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), typeof content === 'string' ? content : JSON.stringify(content));
  }
  const r = spawnSync(process.execPath, [join(dir, 'tools/check-tooling.mjs')], { cwd: dir, encoding: 'utf8' });
  return { code: r.status, out: `${r.stdout}${r.stderr}` };
}
const scripts = { 'format:check': 'prettier --check .', lint: 'eslint .' };

test('check-tooling: scripts that exist and run in CI pass', (t) => {
  const r = project(t, { 'package.json': { scripts }, '.github/workflows/ci.yml': CI });
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /"format:check" and "lint" exist and run in CI/);
});

test('check-tooling: a missing linter or formatter fails and names it', (t) => {
  const r = project(t, {
    'package.json': { scripts: { 'format:check': scripts['format:check'] } },
    '.github/workflows/ci.yml': CI,
  });
  assert.equal(r.code, 1);
  assert.match(r.out, /No "lint" npm script: the project has no linter/);
  const none = project(t, { 'package.json': { scripts: {} }, '.github/workflows/ci.yml': CI });
  assert.match(none.out, /No "format:check" npm script: the project has no formatter check/);
  assert.match(project(t, {}).out, /No package\.json/);
});

test('check-tooling: a script no workflow runs, or only in a commented step, fails', (t) => {
  const unused = project(t, {
    'package.json': { scripts },
    '.github/workflows/ci.yml': 'steps:\n  - run: npm run format:check\n  # - run: npm run lint\n',
  });
  assert.equal(unused.code, 1);
  assert.match(unused.out, /No CI workflow runs "npm run lint"/);
  assert.doesNotMatch(unused.out, /format:check"/);
  const prefix = project(t, {
    'package.json': { scripts },
    '.github/workflows/ci.yml': 'steps:\n  - run: npm run format:check\n  - run: npm run lint:docs\n',
  });
  assert.match(prefix.out, /No CI workflow runs "npm run lint"/, 'another script that starts with the name is not it');
  assert.equal(project(t, { 'package.json': { scripts } }).code, 1, 'no workflow at all');
});

test('check-tooling: renamed scripts are read from the stamp', (t) => {
  const r = project(t, {
    '.harness.json': { tooling: { format: 'style', lint: 'ng-lint' } },
    'package.json': { scripts: { style: 'prettier --check .', 'ng-lint': 'ng lint' } },
    '.github/workflows/ci.yml': 'steps:\n  - run: npm run style && npm run ng-lint\n',
  });
  assert.equal(r.code, 0, r.out);
});

test('check-tooling: an exemption needs a recorded reason', (t) => {
  const reason = 'Documentation-only repository: no source code to format or lint.';
  const ok = project(t, { '.harness.json': { tooling: { exempt: reason } } });
  assert.equal(ok.code, 0, ok.out);
  assert.match(ok.out, /exempt from formatter and linter \(Documentation-only/);
  const bare = project(t, { '.harness.json': { tooling: { exempt: 'n/a' } } });
  assert.equal(bare.code, 1);
  assert.match(bare.out, /needs a recorded reason/);
});

test('check-tooling: other package managers and an aggregate script that runs the checks count', (t) => {
  for (const ci of [
    'steps:\n  - run: pnpm format:check && yarn run lint\n',
    'steps:\n  - run: npm run-script format:check\n  - run: yarn lint\n',
  ]) {
    const r = project(t, { 'package.json': { scripts }, '.github/workflows/ci.yml': ci });
    assert.equal(r.code, 0, r.out);
  }
  const aggregate = project(t, {
    'package.json': {
      scripts: { ...scripts, check: 'npm run format:check && npm run verify', verify: 'npm run lint && node test.js' },
    },
    '.github/workflows/ci.yml': 'steps:\n  - run: npm run check\n',
  });
  assert.equal(aggregate.code, 0, aggregate.out);
  const unreached = project(t, {
    'package.json': { scripts: { ...scripts, check: 'npm run format:check' } },
    '.github/workflows/ci.yml': 'steps:\n  - run: npm run check\n',
  });
  assert.match(unreached.out, /No CI workflow runs "npm run lint"/);
});

test('check-tooling: one script for both, and a stamp that cannot be read, fail', (t) => {
  const same = project(t, {
    '.harness.json': { tooling: { format: 'lint' } },
    'package.json': { scripts },
    '.github/workflows/ci.yml': CI,
  });
  assert.match(same.out, /name the same script/);
  const broken = project(t, {
    '.harness.json': '{ not json',
    'package.json': { scripts },
    '.github/workflows/ci.yml': CI,
  });
  assert.equal(broken.code, 1);
  assert.match(broken.out, /not valid JSON/);
});

// F-108-T01: every action a workflow uses is pinned to a full commit SHA, so a moved tag cannot change what CI runs.
const SHA = 'a'.repeat(40);
const pinned = (uses) => `${CI}      - uses: ${uses}\n`;
// tooling.pins "fail" is the default since 12.0.0 (F-108-T09); these fixtures still set it explicitly.
const failPins = { tooling: { pins: 'fail' } };
test('check-tooling: actions pinned to a 40-hex SHA, local actions and docker digests pass', (t) => {
  const r = project(t, {
    'package.json': { scripts },
    '.github/workflows/ci.yml': pinned(`actions/checkout@${SHA} # v7.0.1`),
    '.github/workflows/local.yml': `jobs:\n  a:\n    steps:\n      - uses: ./.github/actions/setup\n      - uses: docker://alpine@sha256:${'b'.repeat(64)}\n  b:\n    uses: o/r/.github/workflows/w.yml@${SHA}\n`,
  });
  assert.equal(r.code, 0, r.out);
});
test('check-tooling: a tag- or branch-pinned action or reusable workflow fails and names it', (t) => {
  const tag = project(t, {
    '.harness.json': failPins,
    'package.json': { scripts },
    '.github/workflows/ci.yml': pinned('actions/checkout@v4'),
  });
  assert.equal(tag.code, 1);
  assert.match(tag.out, /ci\.yml:\d+ uses actions\/checkout@v4/);
  const branch = project(t, {
    '.harness.json': failPins,
    'package.json': { scripts },
    '.github/workflows/ci.yml': `${CI}  reuse:\n    uses: "o/r/.github/workflows/w.yml@main"\n`,
  });
  assert.equal(branch.code, 1);
  assert.match(branch.out, /o\/r\/\.github\/workflows\/w\.yml@main/);
  assert.equal(
    project(t, {
      '.harness.json': failPins,
      'package.json': { scripts },
      '.github/workflows/ci.yml': pinned('docker://alpine:3'),
    }).code,
    1,
  );
});
test('check-tooling: a flow-style uses is checked; a uses line inside a run block is script text (review of #361)', (t) => {
  const flow = project(t, {
    '.harness.json': failPins,
    'package.json': { scripts },
    '.github/workflows/ci.yml': `${CI}      - { uses: a/b@v1 }\n`,
  });
  assert.equal(flow.code, 1);
  assert.match(flow.out, /uses a\/b@v1/);
  assert.doesNotMatch(flow.out, /exist and run in CI/);
  const script = `${CI}      - run: |\n          cat <<EOF\n          uses: x@v1\n          EOF\n      - uses: a/b@${SHA}\n`;
  const r = project(t, { 'package.json': { scripts }, '.github/workflows/ci.yml': script });
  assert.equal(r.code, 0, r.out);
});

// F-108-T09 (deliberate, the next major): an unpinned action fails by default; tooling.pins "warn" keeps 11.1.0's warning.
test('check-tooling: with no tooling.pins setting, an unpinned action fails', (t) => {
  const r = project(t, { 'package.json': { scripts }, '.github/workflows/ci.yml': pinned('actions/checkout@v4') });
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /ci\.yml:\d+ uses actions\/checkout@v4/);
});

test('check-tooling: with tooling.pins "warn", an unpinned action warns and passes', (t) => {
  const r = project(t, {
    '.harness.json': { tooling: { pins: 'warn' } },
    'package.json': { scripts },
    '.github/workflows/ci.yml': pinned('actions/checkout@v4'),
  });
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /^! \.github\/workflows\/ci\.yml:\d+ uses actions\/checkout@v4/m);
  assert.match(r.out, /exist and run in CI/);
});

// Review of #381: a tooling.pins value other than "warn" or "fail" is reported, never read as one of them.
test('check-tooling: an unknown tooling.pins value fails and names the setting', (t) => {
  for (const pins of ['bogus', false, 'Warn']) {
    const r = project(t, {
      '.harness.json': { tooling: { pins } },
      'package.json': { scripts },
      '.github/workflows/ci.yml': pinned(`actions/checkout@${SHA}`),
    });
    assert.equal(r.code, 1, `${JSON.stringify(pins)}: ${r.out}`);
    assert.match(r.out, /tooling\.pins must be "warn" or "fail"/);
  }
});

test('check-tooling: an unpinned action points to the pin update procedure', (t) => {
  const r = project(t, { 'package.json': { scripts }, '.github/workflows/ci.yml': pinned('actions/checkout@v4') });
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /docs\/apply\/reconcile\.md, "Updating GitHub Actions pins"/);
  assert.doesNotMatch(r.out, /Lint and format config/);
});

// F-106-T03: a repository without .github/dependabot.yml gets a note (never a failure): pinned actions never move
// without it. The template's own file updates GitHub Actions weekly, with no npm version updates.
test('check-tooling: a repository without .github/dependabot.yml is noted; with it, no note', (t) => {
  const without = project(t, { 'package.json': { scripts }, '.github/workflows/ci.yml': CI });
  assert.equal(without.code, 0, without.out);
  assert.match(without.out, /^! No \.github\/dependabot\.yml: pinned workflow actions never receive updates/m);
  const dependabot = readFileSync(fileURLToPath(new URL('../core/.github/dependabot.yml', import.meta.url)), 'utf8');
  assert.match(dependabot, /package-ecosystem: github-actions\n\s+directory: \/\n\s+schedule:\n\s+interval: weekly/);
  assert.doesNotMatch(dependabot, /package-ecosystem: npm/);
  const withFile = project(t, {
    'package.json': { scripts },
    '.github/workflows/ci.yml': CI,
    '.github/dependabot.yml': dependabot,
  });
  assert.equal(withFile.code, 0, withFile.out);
  assert.doesNotMatch(withFile.out, /dependabot/);
});

// F-106-T02: CI runs the dependency audit (`deps:audit`): a note while a project has not wired it, a failure once it
// enforces the audit (`audit.dependencies: "enforce"`), nothing when it turned the audit off.
test('check-tooling: a CI that runs deps:audit passes without a note', (t) => {
  const r = project(t, {
    'package.json': { scripts: { ...scripts, 'deps:audit': 'node tools/dependency-audit.mjs' } },
    '.github/workflows/ci.yml': `${CI}      - run: npm run deps:audit\n`,
  });
  assert.equal(r.code, 0, r.out);
  assert.doesNotMatch(r.out, /deps:audit/);
});

test('check-tooling: a CI without deps:audit is noted, fails under enforce, and is quiet when the audit is off', (t) => {
  const files = { 'package.json': { scripts }, '.github/workflows/ci.yml': CI };
  const warn = project(t, files);
  assert.equal(warn.code, 0, warn.out);
  assert.match(warn.out, /^! No CI workflow runs "npm run deps:audit"/m);
  const enforce = project(t, { ...files, '.harness.json': { audit: { dependencies: 'enforce' } } });
  assert.equal(enforce.code, 1, enforce.out);
  assert.match(enforce.out, /✗ No CI workflow runs "npm run deps:audit"/);
  const off = project(t, { ...files, '.harness.json': { audit: { dependencies: 'off' } } });
  assert.equal(off.code, 0, off.out);
  assert.doesNotMatch(off.out, /deps:audit/);
});

test('check-tooling: an unknown audit.dependencies value fails and names the setting', (t) => {
  const r = project(t, {
    'package.json': { scripts },
    '.github/workflows/ci.yml': CI,
    '.harness.json': { audit: { dependencies: 'Enforce' } },
  });
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /audit\.dependencies must be "warn", "enforce" or "off" in \.harness\.json, not "Enforce"/);
});

test('check-tooling: a missing deps:audit step under enforce points to the audit procedure, not the linter one', (t) => {
  const r = project(t, {
    'package.json': { scripts },
    '.github/workflows/ci.yml': CI,
    '.harness.json': { audit: { dependencies: 'enforce' } },
  });
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /See docs\/apply\/write-tools\.md, "Dependency audit"/);
  assert.doesNotMatch(r.out, /Lint and format config/);
});

// F-135-T01: a project carrying the archive check (tools/archive-recap.mjs, copied from core) runs it in CI.
test('check-tooling: a project with the archive check fails until CI runs check:archive-recap', (t) => {
  const recap = { ...scripts, 'check:archive-recap': 'node tools/archive-recap.mjs --check' };
  const tool = { 'tools/archive-recap.mjs': '// copied from core\n' };
  const missing = project(t, { ...tool, 'package.json': { scripts: recap }, '.github/workflows/ci.yml': CI });
  assert.equal(missing.code, 1, missing.out);
  assert.match(missing.out, /No CI workflow runs "npm run check:archive-recap"/);
  const noScript = project(t, { ...tool, 'package.json': { scripts }, '.github/workflows/ci.yml': CI });
  assert.equal(noScript.code, 1, noScript.out);
  assert.match(noScript.out, /No "check:archive-recap" npm script/);
  const ok = project(t, {
    ...tool,
    'package.json': { scripts: recap },
    '.github/workflows/ci.yml': CI + '      - run: npm run check:archive-recap\n',
  });
  assert.equal(ok.code, 0, ok.out);
  const without = project(t, { 'package.json': { scripts }, '.github/workflows/ci.yml': CI });
  assert.equal(without.code, 0, 'a project without the tool is not asked for it: ' + without.out);
});
