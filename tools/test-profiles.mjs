// Self-contained MCP/solution contract fixtures; no real consumers, accounts, network or desktop applications.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const source = fileURLToPath(new URL('../core/tools/', import.meta.url));
const env = {
  ...process.env,
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'fixture',
  GIT_AUTHOR_EMAIL: 'fixture@example.com',
  GIT_COMMITTER_NAME: 'fixture',
  GIT_COMMITTER_EMAIL: 'fixture@example.com',
};
const write = (file, value) => {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, typeof value === 'string' ? value : JSON.stringify(value, null, 2) + '\n');
};
const temp = (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'harness profiles '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
};
const git = (dir, ...args) =>
  execFileSync('git', ['-C', dir, ...args], { env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const commit = (dir) => {
  git(dir, 'add', '.');
  git(dir, 'commit', '-qm', 'fixture');
  return git(dir, 'rev-parse', 'HEAD');
};
const install = (dir) => {
  mkdirSync(join(dir, 'tools'), { recursive: true });
  for (const f of ['mcp.mjs', 'mcp-catalog.json', 'solution.mjs']) cpSync(join(source, f), join(dir, 'tools', f));
};
const run = (dir, tool, args = [], preload) => {
  const r = spawnSync(
    process.execPath,
    [...(preload ? ['--import', preload] : []), join(dir, 'tools', tool), ...args],
    { cwd: dir, env, encoding: 'utf8' },
  );
  return { code: r.status, out: r.stdout, err: r.stderr };
};
const selection = (id, extra = {}) => ({
  schemaVersion: 1,
  recommendations: [
    { id, reason: 'Needed for fixture workflow', lastChecked: '2026-10-31', required: false, ...extra },
  ],
});
const record = (id, { status = 'Open', links = '', title = 'Fixture workflow', human = 'No' } = {}) =>
  `### ${id}\n\n**${title}**\n\n| Signal | Priority | Status | Effort |\n|---|---|---|---|\n| ${{ Open: '🔴', Closed: '🔵', Implemented: '🟡' }[status]} | 🔶 P2 | ${status} | 🟡 Medium |\n\n${human === 'No' ? '💻' : '🧑'} **→ Human action required: ${human}**<br />A fixture next step.\n\n| | |\n|---|---|\n| **Issue** | A fixture. |\n| **Reproduce** | Read fixture. |\n| **Check** | Observe fixture. |\n\n<details>\n<summary>History</summary>\n\n**Next action / closure evidence:** A scoped fixture action.\n\n**Estimates:** Fixture estimate, 2026-10-31.\n\n| Field | Value |\n|---|---|\n| PR / evidence | Fixture |\n| Opened | 2026-10-31 |\n| Verification | Pending |\n| Reviewed | 2026-10-31 |\n${links ? `| Components | ${links} |\n` : ''}\n</details>\n\n---\n`;
function solution(t, componentRecord = record('F-001')) {
  const parent = temp(t),
    home = join(parent, 'coordination'),
    component = join(parent, 'component');
  for (const [dir, name] of [
    [home, 'coordination'],
    [component, 'component'],
  ]) {
    mkdirSync(dir);
    git(dir, 'init', '-qb', 'main');
    git(dir, 'remote', 'add', 'origin', `https://github.com/fixture/${name}.git`);
  }
  install(home);
  const manifest = {
    schemaVersion: 1,
    name: 'Fixture solution',
    repository: 'fixture/coordination',
    ref: 'main',
    repositories: [
      {
        id: 'component',
        repository: 'fixture/component',
        path: '../component',
        ref: 'main',
        backlog: 'docs/BACKLOG.md',
      },
    ],
  };
  write(join(home, '.harness.json'), {
    stacks: ['core', 'solution'],
    solution: { role: 'coordinator', manifest: '.solution.json' },
  });
  write(join(home, '.solution.json'), manifest);
  write(
    join(home, 'docs/BACKLOG.md'),
    '# Backlog\n\n' + record('F-001', { links: 'component:F-001', complete: '~70%', human: 'Procedure' }),
  );
  write(join(component, 'docs/BACKLOG.md'), '# Backlog\n\n' + componentRecord);
  const sha = commit(component);
  commit(home);
  return { home, component, manifest, sha };
}
test('optional helpers leave an unconfigured single project unchanged', (t) => {
  const d = temp(t);
  install(d);
  write(join(d, '.harness.json'), {});
  assert.equal(run(d, 'mcp.mjs', ['check']).code, 0);
  assert.equal(run(d, 'solution.mjs', ['check']).code, 0);
  assert.equal(run(d, 'mcp.mjs', ['recommend']).code, 0);
});
test('MCP recommendations detect stack signals, retain reasons and never imply a live connection', (t) => {
  const d = temp(t);
  install(d);
  write(join(d, 'package.json'), {
    dependencies: { '@angular/core': '22.2.0' },
    devDependencies: { '@playwright/test': '1.64.1' },
  });
  const r = run(d, 'mcp.mjs', ['recommend', '--offline']);
  assert.equal(r.code, 0);
  assert.match(r.out, /angular: Angular workspace/);
  assert.match(r.out, /playwright:/);
  assert.match(r.out, /connection unverified/);
  assert.match(r.out, /cached guidance/);
});
test('OpenCRE recommendation stays revision-pinned, public-read by default and manually configured', (t) => {
  const d = temp(t);
  install(d);
  write(join(d, '.harness.json'), { integrations: selection('opencre') });
  const check = run(d, 'mcp.mjs', ['check']);
  assert.equal(check.code, 0, check.err);
  const recommendation = run(d, 'mcp.mjs', ['recommend']);
  assert.equal(recommendation.code, 0, recommendation.err);
  assert.match(recommendation.out, /OWASP\/OpenCRE\/tree\/ace5f0bdc4031ed805fd550d13f6a5931a91606d/);
  assert.match(recommendation.out, /leave OPENCRE_MCP_AUTH_TOOLS unset/);
  assert.match(recommendation.out, /public REST GET endpoints directly/);
  const config = run(d, 'mcp.mjs', ['config', '--server=opencre', '--client=vscode']);
  assert.notEqual(config.code, 0);
  assert.match(config.err, /no portable launch command is assumed/);
});
test('MCP metadata rejects unknown IDs, missing reason/date, ranges and credential-bearing endpoints', (t) => {
  const d = temp(t);
  install(d);
  for (const config of [
    selection('unknown'),
    selection('angular', { reason: '' }),
    selection('angular', { lastChecked: 'yesterday' }),
    selection('angular', { version: 'latest' }),
    selection('github', { endpoint: 'https://user:password@example.com/mcp' }),
    selection('github', { endpoint: 'https://example.com/mcp?token=secret' }),
    selection('github', { endpoint: 'http://example.com/mcp' }),
    selection('angular', { command: 'untrusted' }),
  ]) {
    write(join(d, '.harness.json'), { integrations: config });
    assert.notEqual(run(d, 'mcp.mjs', ['check']).code, 0);
  }
  write(join(d, '.harness.json'), { integrations: selection('angular') });
  assert.equal(run(d, 'mcp.mjs', ['check']).code, 0);
});
test('MCP config emits client-specific snippets and exact versions without changing files', (t) => {
  const d = temp(t);
  install(d);
  write(join(d, '.harness.json'), { integrations: selection('github') });
  const before = readFileSync(join(d, '.harness.json'), 'utf8');
  for (const client of ['claude-code', 'gemini', 'cline', 'vscode', 'codex']) {
    const r = run(d, 'mcp.mjs', ['config', '--server=github', `--client=${client}`]);
    assert.equal(r.code, 0, r.err);
    assert.match(r.err, /Not installed or connected/);
    if (client === 'codex') assert.match(r.out, /\[mcp_servers.github\]/);
    else {
      const entry = JSON.parse(r.out)[client === 'vscode' ? 'servers' : 'mcpServers'].github;
      assert(entry);
      if (client === 'gemini') assert.equal(entry.httpUrl, 'https://api.githubcopilot.com/mcp/');
      else assert.equal(entry.url, 'https://api.githubcopilot.com/mcp/');
    }
  }
  assert.equal(readFileSync(join(d, '.harness.json'), 'utf8'), before);
  assert.notEqual(run(d, 'mcp.mjs', ['config', '--server=github', '--client=codex', '--offline']).code, 0);
  write(join(d, '.harness.json'), { integrations: selection('playwright') });
  assert.notEqual(run(d, 'mcp.mjs', ['config', '--server=playwright', '--client=cline']).code, 0);
  write(join(d, '.harness.json'), { integrations: selection('playwright', { version: '1.2.3' }) });
  const r = run(d, 'mcp.mjs', ['config', '--server=playwright', '--client=cline']);
  assert.match(r.out, /@playwright\/mcp@1.2.3/);
  assert.notEqual(run(d, 'mcp.mjs', ['config', '--server=playwright', '--client=cline', '--offline']).code, 0);
});
test('Angular snippets require locked workspace installation and support local-only mode', (t) => {
  const d = temp(t);
  install(d);
  write(join(d, '.harness.json'), { integrations: selection('angular') });
  assert.notEqual(run(d, 'mcp.mjs', ['config', '--server=angular', '--client=vscode']).code, 0);
  write(join(d, 'node_modules/@angular/cli/bin/ng.js'), '// not executed');
  write(join(d, 'node_modules/@angular/cli/package.json'), { version: '22.2.0' });
  const r = run(d, 'mcp.mjs', ['config', '--server=angular', '--client=vscode', '--offline']);
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /--read-only/);
  assert.match(r.out, /--local-only/);
});
test('explicit registry search uses current name-search metadata, never auto-selects it, and has offline fallback', (t) => {
  const d = temp(t);
  install(d);
  const mock = join(d, 'mock.mjs');
  write(
    mock,
    `globalThis.fetch=async url=>{if(!url.includes('version=latest&search=angular'))throw Error('wrong registry query');return new Response(JSON.stringify({servers:[{server:{name:'fixture/angular',version:'1.0.0',description:'fixture'}}],metadata:{nextCursor:'more'}}));};`,
  );
  const r = run(d, 'mcp.mjs', ['search', '--query=angular'], mock);
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /Live registry snapshot/);
  assert.match(r.out, /fixture\/angular/);
  assert.match(r.out, /not an exhaustive catalogue/);
  assert.notEqual(run(d, 'mcp.mjs', ['search', '--query=ab'], mock).code, 0);
  assert.notEqual(run(d, 'mcp.mjs', ['search', '--query=angular', '--offline'], mock).code, 0);
});
// F-122: the dashboard is retired; check reads every backlog at its commit and keeps no completion percentage.
const readJson = (home, args = [], preload) => {
  const r = run(home, 'solution.mjs', ['check', '--json', ...args], preload);
  return { ...r, json: r.out ? JSON.parse(r.out) : null };
};
const recordOf = (json, repo, id) => json.repositories.find((r) => r.id === repo).records.find((r) => r.id === id);
test('check reads the coordinator and component backlogs at their commits without modifying them', (t) => {
  const { home, component, sha } = solution(t);
  const before = readFileSync(join(component, 'docs/BACKLOG.md'), 'utf8');
  const r = readJson(home);
  assert.equal(r.code, 0, r.err);
  assert.equal(r.json.repositories[1].revision, sha);
  assert.deepEqual(recordOf(r.json, 'solution', 'F-001').refs, ['component:F-001']);
  assert.equal(recordOf(r.json, 'component', 'F-001').effort, '🟡 Medium');
  assert.doesNotMatch(r.out, /~\d+%/);
  assert.equal(readFileSync(join(component, 'docs/BACKLOG.md'), 'utf8'), before);
});
test('F-059: the reader takes the human cue from a generated summary table', (t) => {
  const generated = record('F-001', { human: 'Decision' })
    .replace(
      '| Signal | Priority | Status | Effort |\n|---|---|---|---|',
      '| Signal | Priority | Status | Effort | Remaining | Procedures | Decisions |\n|---|---|---|---|---|:---:|:---:|',
    )
    .replace('| 🟡 Medium |\n', '| 🟡 Medium | 2 h | — | 🧑 |\n')
    .replace('🧑 **→ Human action required: Decision**<br />', '🧑 **→** ');
  const { home } = solution(t, generated);
  const r = readJson(home);
  assert.equal(r.code, 0, r.err);
  assert.equal(recordOf(r.json, 'component', 'F-001').human, 'Decision');
});
test('B-156: the reader takes a waiting owner step (⏳ before the face) like the face', (t) => {
  const generated = record('F-001', { human: 'Decision' })
    .replace(
      '| Signal | Priority | Status | Effort |\n|---|---|---|---|',
      '| Signal | Priority | Status | Effort | Remaining | Procedures | Decisions |\n|---|---|---|---|---|:---:|:---:|',
    )
    .replace('| 🟡 Medium |\n', '| 🟡 Medium | 2 h | — | ⏳ 🤔 |\n')
    .replace('🧑 **→ Human action required: Decision**<br />', '🧑 **→** ');
  const { home } = solution(t, generated);
  const r = readJson(home);
  assert.equal(r.code, 0, r.err);
  assert.equal(recordOf(r.json, 'component', 'F-001').human, 'Decision');
});
test('F-063: the reader takes a generated summary whose Status carries the colour', (t) => {
  const generated = record('F-001', { human: 'Both', status: 'Implemented' })
    .replace(
      '| Signal | Priority | Status | Effort |\n|---|---|---|---|',
      '| Status | Priority | Effort | Remaining | Procedures | Decisions |\n|---|---|---|---|:---:|:---:|',
    )
    .replace(
      /\| (🟡) \| ([^|]+) \| (Implemented) \| 🟡 Medium \|\n/,
      '| $1 $3 | $2 | 🟣 Very large | 9 h | 🧑 | 🧑 |\n',
    )
    .replace('🧑 **→ Human action required: Both**<br />', '🧑 **→** ');
  assert.match(generated, /🟡 Implemented/);
  const { home } = solution(t, generated);
  const r = readJson(home);
  assert.equal(r.code, 0, r.err);
  const read = recordOf(r.json, 'component', 'F-001');
  assert.deepEqual([read.status, read.human, read.effort], ['Implemented', 'Both', '🟣 Very large']);
});
test('8.0.0: the reader still reads a component on a 7.x generated ledger and an authored Yes', (t) => {
  const legacy = record('F-001', { human: 'Yes' })
    .replace(
      '| Signal | Priority | Status | Effort |\n|---|---|---|---|',
      '| Status | Priority | Effort | Remaining | Human action |\n|---|---|---|---|:---:|',
    )
    .replace(/\| (🔴) \| ([^|]+) \| (Open) \| 🟡 Medium \|\n/, '| $1 $3 | $2 | 🟡 Medium | 2 h | 🧑 Yes |\n')
    .replace('🧑 **→ Human action required: Yes**<br />', '🧑 **→** ');
  const { home } = solution(t, legacy);
  const r = readJson(home);
  assert.equal(r.code, 0, r.err);
  assert.equal(recordOf(r.json, 'component', 'F-001').human, 'Yes');
  const { home: authored } = solution(t, record('F-001', { human: 'Yes' }));
  const a = readJson(authored);
  assert.equal(a.code, 0, a.err);
  assert.equal(recordOf(a.json, 'component', 'F-001').human, 'Yes');
});
test('missing, wrong-origin and mismatched-ref sources remain Unknown and fail visibly', (t) => {
  const { home, component, manifest } = solution(t);
  manifest.repositories[0].path = '../missing';
  write(join(home, '.solution.json'), manifest);
  let r = readJson(home);
  assert.notEqual(r.code, 0);
  assert.equal(r.json.repositories[1].available, false);
  assert.match(r.err, /component: checkout unavailable/);
  manifest.repositories[0].path = '../component';
  write(join(home, '.solution.json'), manifest);
  git(component, 'remote', 'set-url', 'origin', 'https://github.com/fixture/wrong.git');
  assert.notEqual(run(home, 'solution.mjs', ['check']).code, 0);
  git(component, 'remote', 'set-url', 'origin', 'https://github.com/fixture/component.git');
  manifest.repositories[0].ref = 'missing-ref';
  write(join(home, '.solution.json'), manifest);
  r = run(home, 'solution.mjs', ['check']);
  assert.notEqual(r.code, 0);
  assert.match(r.err, /HEAD differs/);
});
test('qualified references reject unknown repositories, duplicate IDs and missing records', (t) => {
  const { home } = solution(t);
  for (const refs of ['unknown:F-001', 'component:F-999', 'component:F-001, component:F-001']) {
    write(join(home, 'docs/BACKLOG.md'), record('F-001', { links: refs }));
    assert.notEqual(run(home, 'solution.mjs', ['check']).code, 0);
  }
});
test('archives resolve closed links while a reopened active record takes precedence', (t) => {
  const { home, component, manifest } = solution(t);
  manifest.repositories[0].archives = ['docs/archive/closed.md'];
  write(join(home, '.solution.json'), manifest);
  write(join(component, 'docs/archive/closed.md'), record('F-001', { status: 'Closed', complete: '~100%' }));
  write(join(component, 'docs/BACKLOG.md'), '# Empty\n');
  commit(component);
  let r = readJson(home);
  assert.equal(r.code, 0, r.err);
  let read = recordOf(r.json, 'component', 'F-001');
  assert.deepEqual([read.file, read.archived, read.status], ['docs/archive/closed.md', true, 'Closed']);
  write(join(component, 'docs/BACKLOG.md'), record('F-001', { title: 'Reopened workflow' }));
  commit(component);
  r = readJson(home);
  assert.equal(r.code, 0, r.err);
  read = recordOf(r.json, 'component', 'F-001');
  assert.deepEqual([read.title, read.archived, read.status], ['Reopened workflow', false, 'Open']);
});
test('the reader keeps older ID/Item summaries and rejects unsupported table-only ledgers', (t) => {
  const legacy =
    '### F-001\n\n| Signal | ID | Priority | Status | Item |\n|---|---|---|---|---|\n| 🔴 | F-001 | 🔶 P2 | Open | Older workflow |\n\n---\n';
  const { home, component } = solution(t, legacy);
  let r = readJson(home);
  assert.equal(r.code, 0, r.err);
  const read = recordOf(r.json, 'component', 'F-001');
  assert.deepEqual([read.title, read.effort], ['Older workflow', 'Unknown']);
  write(join(component, 'docs/BACKLOG.md'), '| Signal | ID | Item |\n|---|---|---|\n| 🔴 | F-001 | Unsupported |\n');
  commit(component);
  r = run(home, 'solution.mjs', ['check']);
  assert.notEqual(r.code, 0);
  assert.match(r.err, /unsupported record headings|no supported record headings/);
});
test('remote component snapshots resolve the ref once then read exact SHA; authorization failures stay unknown', (t) => {
  const { home, sha } = solution(t);
  const mock = join(home, 'mock.mjs');
  const content = Buffer.from('# Backlog\n' + record('F-001')).toString('base64');
  write(
    mock,
    `globalThis.fetch=async url=>{if(url.includes('/contents/.harness.json'))return new Response('{}',{status:404});if(url.endsWith('/commits/main'))return new Response(JSON.stringify({sha:'${sha}'}));if(url.includes('/contents/docs/BACKLOG.md?ref=${sha}'))return new Response(JSON.stringify({encoding:'base64',content:'${content}'}));throw Error('unpinned or unexpected request');};`,
  );
  let r = readJson(home, ['--remote'], mock);
  assert.equal(r.code, 0, r.err);
  assert.equal(r.json.repositories[1].revision, sha);
  write(mock, "globalThis.fetch=async()=>new Response('{}',{status:403});");
  r = readJson(home, ['--remote'], mock);
  assert.notEqual(r.code, 0);
  assert.equal(r.json.repositories[1].available, false);
  assert.match(r.err, /HTTP 403/);
});

test('solution MCP selections inherit with explicit project overrides and missing context stays usable', (t) => {
  const d = temp(t);
  install(d);
  write(join(d, '.solution.json'), { integrations: selection('github') });
  write(join(d, '.harness.json'), {
    solution: { role: 'component', manifest: '.solution.json' },
    integrations: selection('github', { disabled: true }),
  });
  let r = run(d, 'mcp.mjs', ['recommend']);
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /selected by project \(disabled\)/);
  assert.notEqual(run(d, 'mcp.mjs', ['config', '--server=github', '--client=codex']).code, 0);
  write(join(d, '.harness.json'), { solution: { role: 'component', manifest: '.solution.json' } });
  r = run(d, 'mcp.mjs', ['recommend']);
  assert.match(r.out, /selected by solution/);
  write(join(d, '.harness.json'), {
    solution: { role: 'component', manifest: 'missing.json' },
    integrations: selection('angular'),
  });
  r = run(d, 'mcp.mjs', ['check']);
  assert.equal(r.code, 0, r.err);
  assert.match(r.err, /Inherited recommendations are unknown/);
});
test('dirty snapshots read the working copy and say so', (t) => {
  const { home, component } = solution(t);
  write(join(component, 'docs/BACKLOG.md'), record('F-001', { title: 'Uncommitted change' }));
  const r = readJson(home);
  assert.equal(r.code, 0, r.err);
  assert.equal(r.json.repositories[1].dirty, true);
  assert.equal(recordOf(r.json, 'component', 'F-001').title, 'Uncommitted change');
});

test('coordinator feature branches work, spoofed GitHub origins do not', (t) => {
  const { home, component } = solution(t);
  git(home, 'switch', '-qc', 'feature/coordination');
  write(join(home, 'docs/CONTRACT.md'), 'New contract');
  commit(home);
  assert.equal(run(home, 'solution.mjs', ['check']).code, 0);
  git(component, 'remote', 'set-url', 'origin', 'https://evilgithub.com/fixture/component.git');
  const r = run(home, 'solution.mjs', ['check']);
  assert.notEqual(r.code, 0);
  assert.match(r.err, /origin does not match/);
});

test('component metadata checks and own snippets survive malformed optional solution context', (t) => {
  const d = temp(t);
  install(d);
  write(join(d, '.solution.json'), '{broken');
  write(join(d, '.harness.json'), {
    solution: { role: 'component', manifest: '.solution.json' },
    integrations: selection('github'),
  });
  const check = run(d, 'mcp.mjs', ['check']);
  assert.equal(check.code, 0, check.err);
  const config = run(d, 'mcp.mjs', ['config', '--server=github', '--client=codex']);
  assert.equal(config.code, 0, config.err);
  assert.match(config.err, /context unavailable/i);
});
test('misspelled safety and source flags fail rather than being ignored', (t) => {
  const d = temp(t);
  install(d);
  write(join(d, '.harness.json'), { integrations: selection('github') });
  assert.notEqual(run(d, 'mcp.mjs', ['config', '--server=github', '--client=codex', '--offine']).code, 0);
  const { home } = solution(t);
  assert.notEqual(run(home, 'solution.mjs', ['check', '--remtoe']).code, 0);
});
test('mixed headed and unheaded legacy tables are rejected rather than dropping records', (t) => {
  const { home, component } = solution(t);
  write(
    join(component, 'docs/BACKLOG.md'),
    '| Signal | ID | Item |\n|---|---|---|\n| 🔴 | F-002 | Hidden work |\n\n' + record('F-001'),
  );
  commit(component);
  const r = run(home, 'solution.mjs', ['check']);
  assert.notEqual(r.code, 0);
  assert.match(r.err, /unsupported|unheaded/i);
});
test('clean local snapshots read committed content at the reported SHA', (t) => {
  const { home, component } = solution(t);
  const file = join(component, 'docs/BACKLOG.md'),
    mock = join(home, 'fs-mock.mjs');
  // B-142: the mock's code is a constant; the file and its new content come from data next to it.
  write(
    join(home, 'fs-mock.json'),
    JSON.stringify({ file, content: record('F-001', { title: 'Uncommitted mid-read mutation' }) }),
  );
  write(
    mock,
    `import fs from 'node:fs'; import {syncBuiltinESMExports} from 'node:module'; const {file: target, content} = JSON.parse(fs.readFileSync(new URL('./fs-mock.json', import.meta.url), 'utf8')); const read=fs.readFileSync; fs.readFileSync=function(file,...args){if(String(file)===target)fs.writeFileSync(file,content);return read.call(this,file,...args);};syncBuiltinESMExports();`,
  );
  const r = readJson(home, [], mock);
  assert.equal(r.code, 0, r.err);
  assert.equal(recordOf(r.json, 'component', 'F-001').title, 'Fixture workflow');
});

test('coordinator checks own invalid recommendations while research and independent component checks remain usable', (t) => {
  const d = temp(t);
  install(d);
  const mock = join(d, 'mock.mjs');
  write(mock, `globalThis.fetch=async()=>new Response(JSON.stringify({servers:[]}));`);
  write(join(d, '.harness.json'), '{broken');
  assert.equal(run(d, 'mcp.mjs', ['search', '--query=angular'], mock).code, 0);
  write(join(d, '.solution.json'), { integrations: selection('unknown') });
  write(join(d, '.harness.json'), { solution: { role: 'coordinator', manifest: '.solution.json' } });
  assert.notEqual(run(d, 'mcp.mjs', ['check']).code, 0);
  write(join(d, '.harness.json'), {
    solution: { role: 'component', manifest: '.solution.json' },
    integrations: selection('github'),
  });
  assert.equal(run(d, 'mcp.mjs', ['check']).code, 0);
  assert.equal(run(d, 'mcp.mjs', ['config', '--server=github', '--client=codex']).code, 0);
  for (const args of [
    ['check', '--offline', '--offline'],
    ['recommend', '--query=angular'],
    ['config', '--server=github', '--client=codex', '--offline=false'],
  ])
    assert.notEqual(run(d, 'mcp.mjs', args).code, 0);
});

test('offline snippets reject network endpoint overrides even for a local-runtime catalogue entry', (t) => {
  const d = temp(t);
  install(d);
  write(join(d, '.harness.json'), { integrations: selection('fusion', { endpoint: 'https://cad.example.com/mcp' }) });
  assert.notEqual(run(d, 'mcp.mjs', ['config', '--server=fusion', '--client=codex', '--offline']).code, 0);
  write(join(d, '.harness.json'), { integrations: selection('fusion', { endpoint: 'http://127.0.0.1:8123/mcp' }) });
  assert.equal(run(d, 'mcp.mjs', ['config', '--server=fusion', '--client=codex', '--offline']).code, 0);
});

test('component file paths are checked in their owning checkout, not unrelated coordinator symlinks', (t) => {
  const { home, component, manifest } = solution(t);
  const outside = temp(t);
  symlinkSync(outside, join(home, 'docs/component-archive'));
  manifest.repositories[0].archives = ['docs/component-archive/closed.md'];
  write(join(home, '.solution.json'), manifest);
  write(join(component, 'docs/component-archive/closed.md'), record('F-002', { status: 'Closed', complete: '~100%' }));
  commit(component);
  const r = run(home, 'solution.mjs', ['check']);
  assert.equal(r.code, 0, r.err);
});

test('solution reader accepts historical signal completion columns without keeping them', (t) => {
  const historical = record('F-001')
    .replace('| Status | Effort |', '| Status | Effort | Complete |')
    .replace('| 🟡 Medium |', '| 🟡 Medium | ~70% |');
  const { home, component } = solution(t, historical);
  const before = readFileSync(join(component, 'docs/BACKLOG.md'), 'utf8');
  const r = readJson(home);
  assert.equal(r.code, 0, r.err);
  assert.doesNotMatch(r.out, /~70%/);
  assert.equal(recordOf(r.json, 'component', 'F-001').effort, '🟡 Medium');
  assert.equal(readFileSync(join(component, 'docs/BACKLOG.md'), 'utf8'), before);
});

// F-095-T02, F-124: one owner-set order across the solution, as JSON, validated offline.
const orderFile = (items) =>
  JSON.stringify(
    {
      items: items.map((s) => {
        const [, ref, note] = /^\d+\. (\S+)(?: — (.+))?$/.exec(s);
        return note ? { ref, note } : { ref };
      }),
    },
    null,
    2,
  ) + '\n';
const orderJson = (items) => JSON.stringify({ items }, null, 2) + '\n';
test('F-095-T02, F-124: check validates the solution order JSON offline: shape, manifest IDs and duplicates', (t) => {
  const { home, manifest } = solution(t);
  write(join(home, '.solution.json'), { ...manifest, order: 'docs/solution-order.json' });
  write(
    join(home, 'docs/solution-order.json'),
    orderFile(['1. component:F-001 — the first outcome', '2. solution:F-001', '3. component:F-002-T01']),
  );
  commit(home);
  let r = run(home, 'solution.mjs', ['check']);
  assert.equal(r.code, 0, r.err);
  // Offline: an unavailable component does not stop the order check, and the order is checked without it.
  rmSync(join(dirname(home), 'component'), { recursive: true, force: true });
  r = run(home, 'solution.mjs', ['check']);
  assert.doesNotMatch(r.err, /order/i, r.err);
  for (const [content, problem] of [
    [orderJson([{ ref: 'other:F-001' }]), /order: other:F-001: unknown repository other/],
    [orderJson([{ ref: 'component:F-1' }]), /order: component:F-1: write <repo>:<B-\/F-ID> or <repo>:<STEP-ID>/],
    [orderJson([{ ref: 'component:F-001' }, { ref: 'component:F-001' }]), /order: component:F-001: listed twice/],
    [
      orderJson([{ ref: 'component:F-001', rank: 1 }]),
      /order: item 1: write \{"ref": "<repo>:<ID>", "note": "optional"\}/,
    ],
    [orderJson(['component:F-001']), /order: item 1: write \{"ref"/],
    [orderJson([{ ref: 'component:F-001', note: 3 }]), /order: item 1: write \{"ref"/],
    [
      JSON.stringify([{ ref: 'component:F-001' }]),
      /order: docs\/solution-order\.json: write \{"items": \[\{"ref": "<repo>:<ID>", "note": "optional"\}\]\}/,
    ],
    ['{ "items": [', /order: docs\/solution-order\.json is not valid JSON/],
  ]) {
    write(join(home, 'docs/solution-order.json'), content);
    r = run(home, 'solution.mjs', ['check']);
    assert.equal(r.code, 1);
    assert.match(r.err, problem, r.err);
  }
  // A missing order file is reported with the other problems, not instead of them.
  rmSync(join(home, 'docs/solution-order.json'));
  r = run(home, 'solution.mjs', ['check']);
  assert.match(r.err, /order: docs\/solution-order\.json is missing or not a file/);
  assert.match(r.err, /component: checkout unavailable/);
  write(join(home, '.solution.json'), { ...manifest, order: '../outside.json' });
  r = run(home, 'solution.mjs', ['check']);
  assert.equal(r.code, 1);
  assert.match(r.err, /traversal/);
});

test('F-124: a Markdown order is refused with the migrate command; migrate-order writes the JSON and points the manifest at it', (t) => {
  const { home, manifest } = solution(t);
  const markdown = (items) =>
    `# Solution order\n\nRules stay here.\n\n<!-- order:start -->\n${items.join('\n')}\n<!-- order:end -->\n`;
  write(join(home, '.solution.json'), { ...manifest, order: 'docs/SOLUTION-ORDER.md' });
  write(
    join(home, 'docs/SOLUTION-ORDER.md'),
    markdown(['1. component:F-001 — pending: component#12; the first outcome', '2. solution:F-001']),
  );
  commit(home);
  let r = run(home, 'solution.mjs', ['check']);
  assert.equal(r.code, 1);
  assert.match(
    r.err,
    /order: docs\/SOLUTION-ORDER\.md is a Markdown list; the order is JSON now: run node tools\/solution\.mjs migrate-order/,
  );
  r = run(home, 'solution.mjs', ['migrate-order']);
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /Wrote docs\/solution-order\.json \(2 items\) and set order in \.solution\.json/);
  assert.deepEqual(JSON.parse(readFileSync(join(home, 'docs/solution-order.json'), 'utf8')), {
    items: [{ ref: 'component:F-001', note: 'pending: component#12; the first outcome' }, { ref: 'solution:F-001' }],
  });
  assert.equal(JSON.parse(readFileSync(join(home, '.solution.json'), 'utf8')).order, 'docs/solution-order.json');
  // The Markdown file keeps its prose for the owner to move; the order no longer reads it.
  assert.match(readFileSync(join(home, 'docs/SOLUTION-ORDER.md'), 'utf8'), /Rules stay here\./);
  assert.equal(run(home, 'solution.mjs', ['check']).code, 0);
  // Nothing to migrate: already JSON, or a list that does not parse.
  r = run(home, 'solution.mjs', ['migrate-order']);
  assert.equal(r.code, 1);
  assert.match(r.err, /order is already JSON/);
  write(join(home, '.solution.json'), { ...manifest, order: 'docs/SOLUTION-ORDER.md' });
  write(join(home, 'docs/SOLUTION-ORDER.md'), markdown(['- component:F-001']));
  r = run(home, 'solution.mjs', ['migrate-order']);
  assert.equal(r.code, 1);
  assert.match(r.err, /- component:F-001: write a numbered item/);
});

// F-095-T03: the reader keeps what the owner view needs and reports a layout it cannot read.
const generatedRecord = (id, { summary, steps = '' } = {}) =>
  `### <a id="${id.toLowerCase()}"></a>[✨ ${id}](#top)\n\n**Generated ${id}**\n\n${
    summary ??
    '| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |\n|---|---|---|---|---|---|:---:|:---:|:---:|\n| 🔴 Open | 🔶 P2 | 🟡 Medium | 3.5 h | [F-002-T01](#f-002-t01) | — | ⏳ | — | 🤔 |'
  }\n\n💻 **→** Next: from tasks.\n\n| | |\n|---|---|\n| **Issue** | A fixture. |\n| **Reproduce** | Read fixture. |\n| **Check** | Observe fixture. |\n\n**Feature steps**\n\n${steps}\n\n---\n`;
const stepsTable =
  '| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Who |\n|---|---|---|---|---|---|---|---|:---:|\n' +
  '| 🟢 Small | <a id="f-001-t01"></a>F-001-T01 — First step | 1 h | 0 h | 1 h | Planned | [api:F-009-T02](https://github.com/o/api/blob/HEAD/docs/BACKLOG.md#f-009-t02) | [F-001-T02](#f-001-t02) | ⏳ 🤖 |\n' +
  '| 🟡 Medium | <a id="f-001-t02"></a>F-001-T02 — Second step | 2.5 h | 0 h | 2.5 h | Planned | [F-001-T01](#f-001-t01), `web:F-003-T01` | — | ⏳ 🧑‍🔧 |\n' +
  '| 🟡 Medium | **Total** | 3.5 h | 0 h | 3.5 h | 0 of 2 completed | | | |';
test('F-095-T03: the reader keeps priority, remaining, prerequisites, owner cells and the steps table', (t) => {
  const { home } = solution(t, generatedRecord('F-001', { steps: stepsTable }));
  const r = run(home, 'solution.mjs', ['check', '--json']);
  assert.equal(r.code, 0, r.err);
  const component = JSON.parse(r.out).repositories.find((x) => x.id === 'component');
  const [rec] = component.records;
  assert.equal(rec.id, 'F-001');
  assert.equal(rec.status, 'Open');
  assert.equal(rec.priority, '🔶 P2');
  assert.equal(rec.remaining, '3.5 h');
  assert.deepEqual(rec.dependsOn, ['F-002-T01']);
  assert.equal(rec.agent, '⏳');
  assert.equal(rec.human, 'Decision');
  assert.deepEqual(
    rec.steps.map((s) => [s.id, s.status, s.remaining, s.who, s.dependsOn]),
    [
      ['F-001-T01', 'Planned', '1 h', '⏳ 🤖', ['api:F-009-T02']],
      ['F-001-T02', 'Planned', '2.5 h', '⏳ 🧑‍🔧', ['F-001-T01', 'web:F-003-T01']],
    ],
  );
  // The authored four-column layout reads too, with what it has.
  const authored = solution(t, record('F-002')).home;
  const a = JSON.parse(run(authored, 'solution.mjs', ['check', '--json']).out).repositories[1].records[0];
  assert.deepEqual([a.priority, a.remaining, a.steps], ['🔶 P2', '—', []]);
});
test('F-095-T03: an unknown heading, summary column or status is a reported problem, never an empty backlog', (t) => {
  for (const [backlog, problem] of [
    [
      '### F-001: Colon heading\n\n**Title**\n\n---\n',
      /component: unsupported record heading "### F-001: Colon heading"/,
    ],
    [
      generatedRecord('F-001', {
        summary:
          '| Status | Priority | Size | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |\n|---|---|---|---|---|---|:---:|:---:|:---:|\n| 🔴 Open | 🔶 P2 | 🟡 Medium | 3.5 h | — | — | 🤖 | — | — |',
      }),
      /component:F-001: unknown summary column "Size"/,
    ],
    [
      record('F-001', { status: 'Open' }).replace('| Open |', '| Parked |'),
      /component:F-001: (unknown status|unsupported summary)/,
    ],
  ]) {
    const { home } = solution(t, '# Backlog\n\n' + backlog);
    const r = readJson(home);
    assert.equal(r.code, 1, r.out);
    assert.match(r.err, problem, r.err);
    assert.equal(r.json.repositories[1].available, false);
  }
});
test('F-095-T03: a backlog over 1 MB is read through the blob API at the resolved commit', (t) => {
  const { home, sha } = solution(t);
  const mock = join(home, 'mock.mjs');
  const content = Buffer.from('# Backlog\n' + record('F-001', { title: 'Large backlog' })).toString('base64');
  write(
    mock,
    `globalThis.fetch=async url=>{if(url.includes('/contents/.harness.json'))return new Response('{}',{status:404});if(url.endsWith('/commits/main'))return new Response(JSON.stringify({sha:'${sha}'}));if(url.includes('/contents/docs/BACKLOG.md?ref=${sha}'))return new Response(JSON.stringify({encoding:'none',content:'',sha:'b'.repeat(40),size:2000000}));if(url.endsWith('/git/blobs/'+'b'.repeat(40)))return new Response(JSON.stringify({encoding:'base64',content:'${content}'}));throw Error('unexpected '+url);};`,
  );
  const r = readJson(home, ['--remote'], mock);
  assert.equal(r.code, 0, r.err);
  assert.equal(recordOf(r.json, 'component', 'F-001').title, 'Large backlog');
});
test('F-095-T03 review: headings in code or archives, reference boundaries and step statuses', (t) => {
  // A heading in a fenced block, or one that names no B-/F- ID, is not a record heading problem.
  const fenced = '```\n### F-002 example\n```\n\n### UTF-8 and SHA-256 handling\n\n' + record('F-001');
  let { home } = solution(t, fenced);
  let r = run(home, 'solution.mjs', ['check', '--json']);
  assert.equal(r.code, 0, r.err);
  // References stop at ID boundaries; a URL is not a reference; an uppercase repository prefix is reported.
  const bounded = (cell) =>
    generatedRecord('F-001', {
      summary: `| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |\n|---|---|---|---|---|---|:---:|:---:|:---:|\n| 🔴 Open | 🔶 P2 | 🟡 Medium | 3.5 h | ${cell} | — | ⏳ | — | — |`,
    });
  ({ home } = solution(
    t,
    bounded('BF-0012, `api:F-009-T021`, https://x.example/issues/F-123, [F-002-T01](#f-002-t01)'),
  ));
  r = run(home, 'solution.mjs', ['check', '--json']);
  assert.equal(r.code, 0, r.err);
  assert.deepEqual(JSON.parse(r.out).repositories[1].records[0].dependsOn, ['F-002-T01']);
  ({ home } = solution(t, bounded('`API:F-009`')));
  r = run(home, 'solution.mjs', ['check']);
  assert.equal(r.code, 1);
  assert.match(r.err, /component:F-001: write the repository of "API:F-009" in lowercase/);
  // A step status the generated ledger never writes is reported.
  ({ home } = solution(
    t,
    generatedRecord('F-001', { steps: stepsTable.replace('| 1 h | Planned |', '| 1 h | Frobbed |') }),
  ));
  r = run(home, 'solution.mjs', ['check']);
  assert.equal(r.code, 1);
  assert.match(r.err, /component:F-001: F-001-T01 has unknown step status "Frobbed"/);
});

// F-096-T05: a component with built views commits no ledger; the coordinator reads its published view at the resolved
// commit, or rebuilds it from the component's sources with its own copied tool, and says which.
function builtComponent(t) {
  const fixture = solution(t);
  const { component } = fixture;
  write(join(component, '.harness.json'), {
    workItems: {
      enabled: true,
      views: 'built',
      layout: 'docs/work/layout.json',
      records: 'docs/work/records',
      tasks: 'docs/work/tasks',
      profiles: 'docs/agents/model-profiles.json',
    },
  });
  write(join(component, 'docs/work/layout.json'), {
    version: 1,
    segments: [{ text: '# Backlog\n\n' }, { records: 'all' }],
  });
  write(join(component, 'docs/work/records/F-001.md'), record('F-001', { title: 'Rebuilt title' }));
  write(join(component, '.gitignore'), 'docs/BACKLOG.md\n');
  git(component, 'rm', '-q', '--cached', 'docs/BACKLOG.md');
  rmSync(join(component, 'docs/BACKLOG.md'));
  const sha = commit(component);
  return { ...fixture, sha };
}
test('F-096-T05: the coordinator reads a published view at the resolved commit and names it', (t) => {
  const { home, component, sha } = builtComponent(t);
  // A publication of this commit on backlog-views, as work-items publish writes it.
  git(component, 'checkout', '-q', '-b', 'views');
  write(join(component, 'docs/BACKLOG.md'), '# Backlog\n\n' + record('F-001', { title: 'Published title' }));
  git(component, 'add', '-f', 'docs/BACKLOG.md');
  git(
    component,
    'commit',
    '-qm',
    `Backlog views for ${sha}\n\nBuilt by work-items publish from ${sha}; do not edit this branch.`,
  );
  const published = git(component, 'rev-parse', 'HEAD');
  git(component, 'update-ref', 'refs/remotes/origin/backlog-views', published);
  git(component, 'checkout', '-q', 'main');
  git(component, 'branch', '-q', '-D', 'views');
  const r = readJson(home);
  assert.equal(r.code, 0, r.err);
  assert.equal(recordOf(r.json, 'component', 'F-001').title, 'Published title');
  assert.equal(r.json.repositories[1].view, `view published on backlog-views at ${published.slice(0, 12)}`);
});
test('F-096-T05: without a publication the coordinator rebuilds the view with its own tool, or reports it', (t) => {
  const { home, sha } = builtComponent(t);
  let r = readJson(home);
  assert.equal(r.code, 1);
  assert.match(
    r.err,
    /component: built views: no publication of [0-9a-f]{40} on backlog-views and no tools\/work-items\.mjs/,
  );
  assert.equal(r.json.repositories[1].available, false);
  for (const f of ['finished-steps.mjs', 'work-items.mjs']) cpSync(join(source, f), join(home, 'tools', f));
  r = readJson(home);
  assert.equal(r.code, 0, r.err);
  assert.equal(recordOf(r.json, 'component', 'F-001').title, 'Rebuilt title');
  assert.equal(r.json.repositories[1].view, `view rebuilt from sources at ${sha.slice(0, 12)}`);
});
// F-140-T01: from 13.0.0 an unset workItems.views means built; a component stamped with an older release committed it.
test('F-140-T01: a component on 13.0.0 or later with views unset is read as built views; an older one as committed', (t) => {
  const { home, component } = builtComponent(t);
  const stamp = (version) => {
    const { views: _views, ...workItems } = JSON.parse(
      readFileSync(join(component, '.harness.json'), 'utf8'),
    ).workItems;
    write(join(component, '.harness.json'), { version, workItems });
    commit(component);
  };
  stamp('13.0.0');
  let r = readJson(home);
  assert.match(r.err, /component: built views: no publication of [0-9a-f]{40} on backlog-views/);
  stamp('12.10.0');
  r = readJson(home);
  assert.doesNotMatch(r.err, /built views/);
});
// F-140-T01 (review): a .harness.json that holds JSON null names no views and no version: committed, as before.
test('F-140-T01: a component whose .harness.json is null reads its committed ledger, never a TypeError', (t) => {
  const { home, component } = solution(t);
  write(join(component, '.harness.json'), 'null\n');
  commit(component);
  const r = readJson(home);
  assert.equal(r.code, 0, r.err);
  assert.equal(recordOf(r.json, 'component', 'F-001').effort, '🟡 Medium');
});
// B-194-T01: a project with workItems.views "live" commits and publishes no ledger: the coordinator rebuilds it from
// the record and step sources with its own copied tool, never reads a publication, and a remote read says so.
const liveViews = (component) => {
  const stamp = JSON.parse(readFileSync(join(component, '.harness.json'), 'utf8'));
  write(join(component, '.harness.json'), { ...stamp, workItems: { ...stamp.workItems, views: 'live' } });
  return commit(component);
};
test('B-194-T01: a live-views component is rebuilt from its sources, never read from a publication', (t) => {
  const { home, component } = builtComponent(t);
  const sha = liveViews(component);
  // A stale publication of this very commit is still on backlog-views: live views never read it.
  git(component, 'checkout', '-q', '-b', 'views');
  write(join(component, 'docs/BACKLOG.md'), '# Backlog\n\n' + record('F-001', { title: 'Published title' }));
  git(component, 'add', '-f', 'docs/BACKLOG.md');
  git(component, 'commit', '-qm', `Backlog views for ${sha}\n\nBuilt by work-items publish from ${sha}.`);
  git(component, 'update-ref', 'refs/remotes/origin/backlog-views', git(component, 'rev-parse', 'HEAD'));
  git(component, 'checkout', '-q', 'main');
  for (const f of ['finished-steps.mjs', 'work-items.mjs']) cpSync(join(source, f), join(home, 'tools', f));
  const r = readJson(home);
  assert.equal(r.code, 0, r.err);
  assert.equal(recordOf(r.json, 'component', 'F-001').title, 'Rebuilt title');
  assert.equal(r.json.repositories[1].view, `view rebuilt from sources at ${sha.slice(0, 12)}`);
});
test('B-194-T01: a coordinator with live views is read from its own sources', (t) => {
  const { home } = solution(t);
  const stamp = JSON.parse(readFileSync(join(home, '.harness.json'), 'utf8'));
  write(join(home, '.harness.json'), {
    ...stamp,
    workItems: {
      enabled: true,
      views: 'live',
      layout: 'docs/work/layout.json',
      records: 'docs/work/records',
      tasks: 'docs/work/tasks',
      profiles: 'docs/agents/model-profiles.json',
    },
  });
  write(join(home, 'docs/work/layout.json'), { version: 1, segments: [{ text: '# Backlog\n\n' }, { records: 'all' }] });
  write(
    join(home, 'docs/work/records/F-001.md'),
    record('F-001', { links: 'component:F-001', title: 'Live coordinator' }),
  );
  write(join(home, '.gitignore'), 'docs/BACKLOG.md\n');
  git(home, 'rm', '-q', '--cached', 'docs/BACKLOG.md');
  rmSync(join(home, 'docs/BACKLOG.md'));
  for (const f of ['finished-steps.mjs', 'work-items.mjs']) cpSync(join(source, f), join(home, 'tools', f));
  commit(home);
  const r = readJson(home);
  assert.equal(r.code, 0, r.err);
  assert.equal(recordOf(r.json, 'solution', 'F-001').title, 'Live coordinator');
  assert.deepEqual(recordOf(r.json, 'solution', 'F-001').refs, ['component:F-001']);
});
test('B-194-T01: remotely, a live-views component is named, not read as a missing ledger', (t) => {
  const { home, component } = builtComponent(t);
  const sha = liveViews(component);
  const mock = join(home, 'mock.mjs');
  const stamp = Buffer.from(JSON.stringify({ workItems: { enabled: true, views: 'live' } })).toString('base64');
  write(
    mock,
    `globalThis.fetch=async url=>{const j=(x)=>new Response(JSON.stringify(x));
if(url.endsWith('/commits/main'))return j({sha:'${sha}'});
if(url.includes('/contents/.harness.json?ref=${sha}'))return j({encoding:'base64',content:'${stamp}'});
throw Error('unexpected '+url);};`,
  );
  const r = readJson(home, ['--remote'], mock);
  assert.equal(r.code, 1);
  assert.match(
    r.err,
    /component: live views: no committed or published ledger at [0-9a-f]{40}; read it from a local checkout/,
  );
  assert.equal(r.json.repositories[1].available, false);
});
test('F-096-T05: remotely, the published view of the resolved commit is read through GitHub', (t) => {
  const { home, sha } = builtComponent(t);
  const mock = join(home, 'mock.mjs');
  const view = Buffer.from('# Backlog\n' + record('F-001', { title: 'Remote published' })).toString('base64');
  const stamp = Buffer.from(JSON.stringify({ workItems: { enabled: true, views: 'built' } })).toString('base64');
  const pub = 'c'.repeat(40);
  write(
    mock,
    `globalThis.fetch=async url=>{const j=(x)=>new Response(JSON.stringify(x));
if(url.endsWith('/commits/main'))return j({sha:'${sha}'});
if(url.includes('/contents/.harness.json?ref=${sha}'))return j({encoding:'base64',content:'${stamp}'});
if(url.includes('/commits?sha=backlog-views'))return j([{sha:'${'d'.repeat(40)}',commit:{message:'Backlog views for ${'e'.repeat(40)}'}},{sha:'${pub}',commit:{message:'Backlog views for ${sha}\\n\\nBuilt'}}]);
if(url.includes('/contents/docs/BACKLOG.md?ref=${pub}'))return j({encoding:'base64',content:'${view}'});
if(url.endsWith('/git/commits/${sha}'))return j({tree:{sha:'${'1'.repeat(40)}'}});
if(url.endsWith('/git/commits/${pub}'))return j({tree:{sha:'${'2'.repeat(40)}'}});
if(url.endsWith('/git/trees/${'1'.repeat(40)}'))return j({truncated:false,tree:[{path:'README',type:'blob',sha:'${'3'.repeat(40)}'},{path:'docs',type:'tree',sha:'${'4'.repeat(40)}'}]});
if(url.endsWith('/git/trees/${'2'.repeat(40)}'))return j({truncated:false,tree:[{path:'README',type:'blob',sha:'${'3'.repeat(40)}'},{path:'docs',type:'tree',sha:'${'5'.repeat(40)}'}]});
if(url.endsWith('/git/trees/${'4'.repeat(40)}'))return j({truncated:false,tree:[{path:'work',type:'tree',sha:'${'6'.repeat(40)}'}]});
if(url.endsWith('/git/trees/${'5'.repeat(40)}'))return j({truncated:false,tree:[{path:'work',type:'tree',sha:globalThis.FORGED?'${'7'.repeat(40)}':'${'6'.repeat(40)}'},{path:'BACKLOG.md',type:'blob',sha:'${'8'.repeat(40)}'}]});
throw Error('unexpected '+url);};`,
  );
  let r = readJson(home, ['--remote'], mock);
  assert.equal(r.code, 0, r.err);
  assert.equal(recordOf(r.json, 'component', 'F-001').title, 'Remote published');
  assert.equal(r.json.repositories[1].view, `view published on backlog-views at ${pub.slice(0, 12)}`);
  // A publication whose tree is not the source tree plus the ledger is not that commit's view (review of F-096-T05).
  write(mock, 'globalThis.FORGED=true;' + readFileSync(mock, 'utf8'));
  r = readJson(home, ['--remote'], mock);
  assert.equal(r.code, 1);
  assert.match(r.err, /component: built views: no publication of [0-9a-f]{40} on backlog-views/);
  assert.equal(r.json.repositories[1].available, false);
});
test('F-096-T05 review: a forged local publication is not trusted; an invalid stamp is named', (t) => {
  const { home, component, sha } = builtComponent(t);
  git(component, 'checkout', '-q', '--orphan', 'views');
  git(component, 'rm', '-rq', '--cached', '.');
  write(join(component, 'docs/BACKLOG.md'), '# Backlog\n\n' + record('F-001', { title: 'Forged title' }));
  git(component, 'add', '-f', 'docs/BACKLOG.md');
  git(component, 'commit', '-qm', `Backlog views for ${sha}`);
  git(component, 'update-ref', 'refs/remotes/origin/backlog-views', git(component, 'rev-parse', 'HEAD'));
  git(component, 'checkout', '-q', '-f', 'main');
  for (const f of ['finished-steps.mjs', 'work-items.mjs']) cpSync(join(source, f), join(home, 'tools', f));
  let r = readJson(home);
  assert.equal(r.code, 0, r.err);
  assert.equal(recordOf(r.json, 'component', 'F-001').title, 'Rebuilt title');
  write(join(component, '.harness.json'), '{ not json');
  commit(component);
  r = readJson(home);
  assert.equal(r.code, 1);
  assert.match(r.err, /component: \.harness\.json at [0-9a-f]{40} is not valid JSON/);
});

// Step and summary rows of a generated ledger, for the prerequisite tests below.
const stepRow = (id, title, status, who, deps = '—') =>
  `| 🟢 Small | <a id="${id.toLowerCase()}"></a>${id} — ${title} | 1 h | 0 h | 1 h | ${status} | ${deps} | — | ${who} |`;
const steps = (...rows) =>
  '| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Who |\n|---|---|---|---|---|---|---|---|:---:|\n' +
  rows.join('\n');
const summary = (status, agent, procedures = '—', decisions = '—') =>
  `| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |\n|---|---|---|---|---|---|:---:|:---:|:---:|\n| ${status} | 🔶 P2 | 🟢 Small | 1 h | — | — | ${agent} | ${procedures} | ${decisions} |`;

// F-099, B-060, B-130: the manifest's emoji, labels and coordinator id are checked; references use the configured id.
test('F-099, B-060, B-130: a bad emoji, label or coordinator id is refused; a reference names the configured id', (t) => {
  const { home, manifest } = solution(t);
  for (const [bad, problem] of [
    [{ emoji: '' }, /solution: emoji must be a short string/],
    [{ label: '' }, /solution: label must be a short string/],
    [{ label: 'Comp [x](http://e)' }, /solution: label must be a short string/],
    [{ id: ['coordinator'] }, /id must be a string/],
    [{ id: 'Bad Id' }, /Invalid\/duplicate repository ID/],
    [{ id: 'component' }, /Invalid\/duplicate repository ID/],
  ]) {
    write(join(home, '.solution.json'), { ...manifest, ...bad });
    const r = run(home, 'solution.mjs', ['check']);
    assert.equal(r.code, 1, JSON.stringify(bad));
    assert.match(r.err, problem);
  }
  write(join(home, '.solution.json'), { ...manifest, id: 'coordinator' });
  write(
    join(home, 'docs/BACKLOG.md'),
    '# Backlog\n\n' + record('F-001', { links: 'missing:F-001', human: 'Procedure' }),
  );
  assert.match(run(home, 'solution.mjs', ['check']).err, /coordinator:F-001: unknown component missing/);
});

// B-131: a Components error names the entry; an archive's legacy tables are kept.
test('B-131: the Components error names a step where a record ID is expected, a repeated ID and a malformed entry', async () => {
  const { records } = await import(join(source, 'solution.mjs'));
  const components = (links) => () => records(record('F-001', { links }), 'coordination', 'docs/BACKLOG.md');
  assert.throws(
    components('nerv:F-120, nerv:F-120-T09'),
    /coordination:F-001: Components lists the step nerv:F-120-T09 where a record ID is expected \(nerv:F-120\)/,
  );
  assert.throws(components('nerv:F-120, nerv:F-120'), /coordination:F-001: Components lists nerv:F-120 twice/);
  assert.throws(
    components('nerv:F-120, F-121'),
    /coordination:F-001: Components entry "F-121" is not a repository-qualified record ID \(repo:F-000\)/,
  );
  assert.equal(records(record('F-001', { links: 'nerv:F-120, grover:B-002' }), 'c', 'f').get('F-001').refs.length, 2);
});
test('B-131: an archive keeps its legacy record tables without failing; the active backlog still refuses them', async () => {
  const { records } = await import(join(source, 'solution.mjs'));
  const legacy =
    '## Closed 27–29 October 2026, before the record layout\n\n| Signal | ID | Priority | Status | Item | Resolution |\n|:---:|---|---|---|---|---|\n| 🔵 | B-001 | ◻️ P1 | Closed | Legacy row | Resolved |\n\n## Closed 2026-11-20\n\n';
  const archived = records(legacy + record('F-007', { status: 'Closed' }), 'c', 'docs/archive/backlog-2026.md', true);
  assert.deepEqual([...archived.keys()], ['F-007']);
  assert.throws(
    () => records(legacy + record('F-007'), 'c', 'docs/BACKLOG.md'),
    /unheaded IDs have no supported record headings/,
  );
});

// B-132: B-131's pre-scan read `false?.steps` for a prerequisite in an unavailable repository and stopped the tool.
test('B-132: a prerequisite in an unavailable repository is reported, never a crash', (t) => {
  const component =
    '# Backlog\n\n' +
    generatedRecord('F-001', {
      summary: summary('🔴 Open', '🤖'),
      steps: steps(stepRow('F-001-T01', 'After work elsewhere', 'Planned', '⏳ 🤖', '`absent:F-009-T01`')),
    });
  const { home, manifest } = solution(t, component);
  write(join(home, '.solution.json'), {
    ...manifest,
    repositories: [
      ...manifest.repositories,
      { id: 'absent', repository: 'fixture/absent', path: '../absent', ref: 'main', backlog: 'docs/BACKLOG.md' },
    ],
  });
  commit(home);
  const c = run(home, 'solution.mjs', ['check', '--offline']);
  assert.doesNotMatch(c.err, /Cannot read properties/);
  assert.match(c.out, /^Solution /m);
  assert.match(c.err, /absent: checkout unavailable/);
});

// F-109-T01: the Angular template's axe helper runs one pass per route and fails on serious and critical violations,
// reporting moderate ones. Here jsdom stands in for the browser; a project passes its own driver's open and evaluate.
test('F-109-T01: axe per route fails a page with a missing form label and passes a clean page', async (t) => {
  const jsdom = await import('jsdom').catch((err) => {
    if (['ERR_MODULE_NOT_FOUND', 'MODULE_NOT_FOUND'].includes(err?.code) && /jsdom/.test(err.message)) return null;
    throw err;
  });
  if (!jsdom) return t.skip('jsdom not installed: run npm ci in the harness first');
  const { JSDOM } = jsdom;
  const { axeRoutes, axeReport } = await import(
    join(fileURLToPath(new URL('../angular/tools/', import.meta.url)), 'axe-routes.mjs')
  );
  const pages = {
    '/': '<!doctype html><html lang="en"><head><title>Home</title></head><body><main><h1>Home</h1><p>Invented text.</p></main></body></html>',
    '/form':
      '<!doctype html><html lang="en"><head><title>Form</title></head><body><main><h1>Form</h1><input type="text"></main></body></html>',
  };
  let window;
  const driver = {
    open: async (route) => (window = new JSDOM(pages[route], { runScripts: 'outside-only' }).window),
    evaluate: async (expression) => window.eval(expression),
  };
  const clean = await axeRoutes(['/'], driver);
  assert.deepEqual(
    clean.map((r) => [r.route, r.failing.length]),
    [['/', 0]],
  );
  assert.equal(axeReport(clean).failed, false);
  const results = await axeRoutes(['/', '/form'], driver);
  const form = results.find((r) => r.route === '/form');
  assert.ok(
    form.failing.some((v) => v.id === 'label' && ['serious', 'critical'].includes(v.impact)),
    JSON.stringify(form),
  );
  const report = axeReport(results);
  assert.equal(report.failed, true);
  assert.match(report.text, /^\/form: label \((serious|critical)\): .*input/m);
  assert.doesNotMatch(report.text, /^\/: /m);
});
test('F-109-T01: axe per route reports moderate and minor violations without failing', async () => {
  const { axeReport, verdict } = await import(
    join(fileURLToPath(new URL('../angular/tools/', import.meta.url)), 'axe-routes.mjs')
  );
  const v = verdict('/list', [
    { id: 'region', impact: 'moderate', help: 'Content in landmarks', targets: ['p'] },
    { id: 'invented-minor', impact: 'minor', help: 'Invented', targets: ['span'] },
  ]);
  assert.deepEqual([v.failing.length, v.reported.length], [0, 2]);
  const report = axeReport([v]);
  assert.equal(report.failed, false);
  assert.match(report.text, /^\/list: reported region \(moderate\): p/m);
});

// F-109-T02: the Angular CI snippet runs the axe pass as its own step in the browser job, after the browser install,
// and the other browser tests without it, so each runs once; a suite without an @axe test still passes.
test('F-109-T02: the Angular CI browser job runs the @axe tests as their own step', () => {
  const ci = readFileSync(fileURLToPath(new URL('../angular/.github/workflows/ci.yml', import.meta.url)), 'utf8');
  const job = ci.slice(ci.indexOf('\n  e2e:'));
  const install = job.indexOf('npx playwright install');
  const axe = job.indexOf('npx playwright test --grep @axe --pass-with-no-tests');
  assert.ok(install > 0 && axe > install, 'an axe step after the browser install in the e2e job');
  assert.match(
    job,
    /npx playwright test --grep-invert @axe --pass-with-no-tests/,
    'a suite whose only test is the axe one',
  );
  assert.doesNotMatch(job, /npx playwright test --workers=1/, 'no second full run');
});

// F-106-T01: the dependency audit reads `npm audit --omit=dev --audit-level=high --json`; warn by default, enforce or
// off by `audit.dependencies`; an answer it cannot read is unknown, never clean. A fake npm prints invented payloads.
function dependencyAudit(t, payload, { code = 0, setting } = {}) {
  const dir = temp(t);
  mkdirSync(join(dir, 'tools'));
  cpSync(join(source, 'dependency-audit.mjs'), join(dir, 'tools/dependency-audit.mjs'));
  write(join(dir, 'package.json'), { name: 'fixture', version: '1.0.0' });
  if (setting !== undefined) write(join(dir, '.harness.json'), { audit: { dependencies: setting } });
  write(join(dir, 'audit.out'), typeof payload === 'string' ? payload : JSON.stringify(payload));
  write(
    join(dir, 'bin/npm'),
    `#!/bin/sh\necho "$@" > "${join(dir, 'npm.args')}"\ncat "${join(dir, 'audit.out')}"\nexit ${code}\n`,
  );
  execFileSync('chmod', ['+x', join(dir, 'bin/npm')]);
  const r = spawnSync(process.execPath, [join(dir, 'tools/dependency-audit.mjs')], {
    cwd: dir,
    env: { ...env, PATH: `${join(dir, 'bin')}:${process.env.PATH}` },
    encoding: 'utf8',
  });
  const args = (() => {
    try {
      return readFileSync(join(dir, 'npm.args'), 'utf8').trim();
    } catch {
      return null;
    }
  })();
  return { code: r.status, out: `${r.stdout}${r.stderr}`, args };
}
const auditReport = (counts, vulnerabilities = {}) => ({
  auditReportVersion: 2,
  vulnerabilities,
  metadata: {
    vulnerabilities: { info: 0, low: 0, moderate: 0, high: 0, critical: 0, ...counts },
  },
});
test('F-106-T01: dependency audit: none and moderate only pass; high and critical warn by default', (t) => {
  let r = dependencyAudit(t, auditReport({}));
  assert.equal(r.code, 0, r.out);
  assert.equal(r.args, 'audit --omit=dev --audit-level=high --json');
  assert.match(r.out, /no high or critical finding in production dependencies/);
  r = dependencyAudit(t, auditReport({ moderate: 2 }, { 'left-pad': { severity: 'moderate' } }));
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /no high or critical finding in production dependencies \(2 moderate\)/);
  for (const severity of ['high', 'critical']) {
    r = dependencyAudit(t, auditReport({ [severity]: 1 }, { 'fixture-lib': { severity } }), { code: 1 });
    assert.equal(r.code, 0, r.out);
    assert.match(
      r.out,
      new RegExp(`^! Dependency audit: 1 ${severity} in production dependencies: fixture-lib \\(${severity}\\)`, 'm'),
    );
  }
});
test('F-106-T01: dependency audit: enforce fails on high or critical and on unknown; off does not run npm', (t) => {
  let r = dependencyAudit(t, auditReport({ critical: 1 }, { 'fixture-lib': { severity: 'critical' } }), {
    code: 1,
    setting: 'enforce',
  });
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /1 critical in production dependencies: fixture-lib \(critical\)/);
  r = dependencyAudit(t, auditReport({ moderate: 1 }), { setting: 'enforce' });
  assert.equal(r.code, 0, r.out);
  r = dependencyAudit(t, auditReport({ high: 1 }), { code: 1, setting: 'off' });
  assert.equal(r.code, 0, r.out);
  assert.equal(r.args, null);
  assert.match(r.out, /Dependency audit: off/);
});
test('F-106-T01: dependency audit: a registry error or malformed output is unknown, never clean', (t) => {
  const error = { error: { code: 'ENOTFOUND', summary: 'request to https://registry.npmjs.org failed' } };
  for (const [payload, why] of [
    [error, /ENOTFOUND/],
    ['not json at all', /could not read/],
    [{ auditReportVersion: 2 }, /could not read/],
  ]) {
    let r = dependencyAudit(t, payload, { code: 1 });
    assert.equal(r.code, 0, r.out);
    assert.match(r.out, /^! Dependency audit unknown: /m);
    assert.match(r.out, why);
    assert.doesNotMatch(r.out, /no high or critical/);
    r = dependencyAudit(t, payload, { code: 1, setting: 'enforce' });
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /^! Dependency audit unknown: /m);
  }
});
test('F-106-T01 review: a missing lockfile reads unknown and says to create one, in one sentence', (t) => {
  const r = dependencyAudit(
    t,
    { error: { code: 'ENOLOCK', summary: 'This command requires an existing lockfile.' } },
    { code: 1 },
  );
  assert.equal(r.code, 0, r.out);
  assert.match(
    r.out,
    /^! Dependency audit unknown: ENOLOCK: This command requires an existing lockfile\. Create one \(npm install\) and run it again; it is not clean until it reads\.$/m,
  );
  assert.doesNotMatch(r.out, /\.\.|online/);
});
test('F-106-T01: dependency audit: an unknown audit.dependencies value is refused', (t) => {
  for (const setting of ['Warn', 'strict', true]) {
    const r = dependencyAudit(t, auditReport({}), { setting });
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /audit\.dependencies must be "warn", "enforce" or "off"/);
  }
});
test('B-139: dependency audit reads an answer over 1 MB and reports its critical finding', (t) => {
  const vulnerabilities = { 'fixture-lib': { severity: 'critical', via: [] } };
  for (let i = 0; i < 4000; i++)
    vulnerabilities[`fixture-moderate-${i}`] = { severity: 'moderate', via: ['x'.repeat(300)] };
  const payload = JSON.stringify(auditReport({ critical: 1, moderate: 4000 }, vulnerabilities));
  assert.ok(payload.length > 1024 * 1024, 'the invented answer is over 1 MB');
  let r = dependencyAudit(t, payload, { code: 1 });
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /1 critical in production dependencies: fixture-lib \(critical\)/);
  r = dependencyAudit(t, payload, { code: 1, setting: 'enforce' });
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /1 critical in production dependencies: fixture-lib \(critical\)/);
});
