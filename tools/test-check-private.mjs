// F-173-T12: secrets, personal data and real places never reach a repository. Run with: npm run test:tools.
// Every sample is invented and written in pieces, so no scanner takes this file for a leak.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const TOOL = fileURLToPath(new URL('../core/tools/check-private.mjs', import.meta.url));
const RANDOM = 'q7Zk2MvXw9Tb4Rn' + 'Lc8Yd3HsJf6Pg5Aeq7Zk2MvXw9Tb';
const SAMPLES = {
  'private key': '-----BEGIN ' + 'OPENSSH PRIVATE KEY-----\\n' + RANDOM,
  'GitHub token': 'ghp' + '_' + RANDOM.slice(0, 36),
  'Anthropic key': 'sk-' + 'ant-' + 'api03-' + RANDOM.slice(0, 40),
  'AWS key': 'AKIA' + 'Q7RZ2QKX4TB7RNZL',
  'Telegram token': '123456789' + ':AA' + RANDOM.slice(0, 33),
  'e-mail address': 'someone.real' + '@' + 'gmail.com',
  'private network address': '192.168' + '.7.23',
  'tailnet name': 'my-mac.tail1a2b3' + '.ts.net',
  'real place': '{ "lat": 45.' + '712345, "lng": 11.' + '812345 }',
};

function project(t, files, settings = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'harness private '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const put = (f, text) => {
    mkdirSync(dirname(join(dir, f)), { recursive: true });
    writeFileSync(join(dir, f), text);
  };
  put('.harness.json', JSON.stringify({ version: '15.0.0', private: settings }));
  mkdirSync(join(dir, 'tools'));
  copyFileSync(TOOL, join(dir, 'tools/check-private.mjs'));
  for (const [f, text] of Object.entries(files)) put(f, text);
  for (const a of [
    ['init', '-q'],
    ['add', '-A'],
  ])
    spawnSync('git', a, { cwd: dir });
  const r = spawnSync(process.execPath, ['tools/check-private.mjs'], { cwd: dir, encoding: 'utf8' });
  return { code: r.status, out: r.stdout + r.stderr };
}

for (const [kind, sample] of Object.entries(SAMPLES))
  test(`F-173-T12: ${kind} is refused by file and line, and never printed`, (t) => {
    const r = project(t, { 'src/a.txt': `one\ntwo ${sample}\n` });
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, new RegExp(`src/a\\.txt:2: ${kind}`));
    assert.ok(!r.out.includes(sample), 'the hit itself stays out of the log');
  });

test('F-173-T12: invented addresses, public places and code that only looks alike pass', (t) => {
  const r = project(
    t,
    {
      'a.md': 'me@example.com, 127.0.0.1, 192.0.2.7, a@b.test, git@github.com:o/r.git, x@users.noreply.github.com\n',
      'map.ts': 'const rome = { lat: 41.890251, lng: 12.492373 };\nconst box = [1.234567, 2.345678];\n',
      'keys.ts': `'${'ghp' + '_' + 'ab'.repeat(18)}', '${'-----BEGIN ' + 'PRIVATE KEY-----'}'\n`,
      'v.txt': 'version 10.2.3, sha 0123456789abcdef0123456789abcdef01234567\n',
    },
    { places: [{ name: 'Colosseum, Rome', lat: 41.8902, lng: 12.4922, km: 1 }] },
  );
  assert.equal(r.code, 0, r.out);
});

test('F-173-T12: an exception names its file, its kind and why; one that covers nothing is refused', (t) => {
  const file = { 'docs/net.md': `the lab router is 192.168${'.7.23'}\n` };
  const allow = (a) => ({ allow: [a] });
  const entry = { file: 'docs/net.md', kind: 'private network address', count: 1, reason: 'a sample from the manual' };
  const fine = project(t, file, allow(entry));
  assert.equal(fine.code, 0, fine.out);
  assert.match(project(t, file, allow({ ...entry, reason: '' })).out, /needs a reason/);
  assert.match(project(t, file, allow({ ...entry, count: 2 })).out, /allows 2, found 1/);
  assert.match(project(t, { 'a.md': 'x\n' }, allow(entry)).out, /allows 1, found 0/);
  const key = { 'k.txt': SAMPLES['private key'] };
  assert.match(
    project(t, key, allow({ file: 'k.txt', kind: 'private key', count: 1, reason: 'x' })).out,
    /a secret is never allowed/,
  );
});
