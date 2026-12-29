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
  'OpenAI key': 'sk-' + 'proj-' + RANDOM.slice(0, 40),
  'older OpenAI key': 'sk-' + RANDOM.slice(0, 43),
  'GitLab token': 'gl' + 'pat-' + RANDOM.slice(0, 24),
  'Stripe key': 'sk_' + 'live_' + RANDOM.slice(8, 40),
  'npm token': 'npm' + '_' + RANDOM.slice(0, 36),
  'Hugging Face token': 'hf' + '_' + RANDOM.slice(0, 34),
  'Tailscale key': 'tskey-' + 'auth-' + RANDOM.slice(8, 40),
  'signed token': 'eyJ' + 'hbGciOiJIUzI1NiJ9' + '.eyJ' + 'zdWIiOiIxMjM0NTY3' + '.' + RANDOM.slice(0, 30),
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

const PHONE = 'R58' + 'M41QZ' + '7KT';
for (const [form, text] of Object.entries({
  'a JSON field': `{ "serialNumber": "${PHONE}" }`,
  'a label in prose': `Serial number: ${PHONE}`,
  'an S/N label': `S/N: ${PHONE}`,
  'an adb command': `adb -s ${PHONE} shell`,
  'an iPhone identifier': '00008' + '110-' + '000A71E92C' + '38801E',
}))
  test(`F-173-T12: a device serial in ${form} is refused by file and line, and never printed`, (t) => {
    const r = project(t, { 'src/a.txt': `one\ntwo ${text}\n` });
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /src\/a\.txt:2: device serial/);
    assert.ok(!r.out.includes(text) && !r.out.includes(PHONE), 'the hit itself stays out of the log');
  });

test('F-173-T12: invented serials and code that only names one pass', (t) => {
  const r = project(t, {
    'a.md': 'serial: 0123456789ABCDEF, S/N: XXXXXXXX0000, adb -s emulator-5554 shell\n',
    'b.ts': 'const serial = readSerialNumber(device);\nconst serialNumber: string = row.serialNumber;\n',
    'c.txt': 'id 0b9f2c1e-7a55-4c1d-9a3e-2f6b8d7c1a90\n',
  });
  assert.equal(r.code, 0, r.out);
});

test('F-173-T12: invented addresses, public places and code that only looks alike pass', (t) => {
  const r = project(
    t,
    {
      'a.md': 'me@example.com, 127.0.0.1, 192.0.2.7, a@b.test, git@github.com:o/r.git, x@users.noreply.github.com\n',
      'map.ts': 'const rome = { lat: 41.' + '890251, lng: 12.' + '492373 };\n',
      'box.ts': 'const box = [1.234567, 2.345678];\n',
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

for (const [form, text] of Object.entries({
  'over two lines': '  lat: 45.' + '71234,\n  lng: 11.' + '81234,\n',
  'as a pair': 'const home = [45.' + '71234, 11.' + '81234];\n',
  'longitude first': 'lng: 11.' + '81234, lat: 45.' + '71234\n',
  'at four decimals': 'const home = [45.' + '7123, 11.' + '8123];\n',
  'in a link to a map': 'https://maps.example.com/?q=45.' + '71234,11.' + '81234\n',
  'as GeoJSON': '{ "coordinates": [11.' + '81234, 45.' + '71234] }\n',
}))
  test(`F-173-T12: a real place ${form} is refused`, (t) => {
    const r = project(t, { 'a.ts': text });
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /a\.ts:1: real place/);
  });

test('F-173-T12: a list of points counts each place once', (t) => {
  const point = (n) => `{ "lat": 45.${'7123' + n}, "lon": 11.${'8123' + n} }`;
  const r = project(t, { 'a.json': `[${point(1)}, ${point(2)}, ${point(3)}]\n` });
  assert.equal(r.out.match(/real place/g).length, 3, r.out);
});

test('F-173-T12: a tailnet address and a committed .env are refused; their examples pass', (t) => {
  const r = project(t, { 'a.md': '100.' + '87.12.9\n', '.env': 'PORT=1\n' });
  assert.match(r.out, /a\.md:1: private network address/);
  assert.match(r.out, /^\.env: a file with a machine's settings/m);
  assert.match(project(t, { '.env.local': 'export A=1\n' }).out, /^\.env\.local: /m);
  const fine = project(t, {
    'a.md': '100.64.0.7\n',
    '.env.example': 'PORT=1\n',
    '.env.defaults': 'PORT=1\n',
    '.env.test.example': 'PORT=1\n',
    'mesh.ts': 'const position = [12.34567, 3.45678]; const geometry = [1.23456, 2.34567];\n',
    'b.ts': 'const path = [12.345678, 3.456789];\n',
  });
  assert.equal(fine.code, 0, fine.out);
});
