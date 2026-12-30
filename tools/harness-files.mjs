// F-173-T05: writes the two lists that let a project see offline what it changed: core/tools/harness-files.json (the
// hash of every file a stamp copies) and, in core/tools/rules-enforced.json, `version`, `safety` and `expected` (the
// rules of core/AGENTS.md). check:template fails when either is stale: node tools/harness-files.mjs
import { existsSync, readFileSync, readdirSync, realpathSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { END, START, ruleId, rulesOf } from '../core/tools/check-rules.mjs';
import { hashOf, prose } from '../core/tools/tighter.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const HASHES = 'core/tools/harness-files.json';
const ANSWERS = 'core/tools/rules-enforced.json';
const read = (path) => readFileSync(join(root, path), 'utf8');
const text = (value) => `${JSON.stringify(value, null, 2)}\n`;

function stamps(dir = '.', out = []) {
  for (const name of readdirSync(join(root, dir))) {
    if (['node_modules', '.git', 'docs'].includes(name)) continue;
    const path = join(dir, name);
    if (statSync(join(root, path)).isDirectory()) stamps(path, out);
    else if (name === '.harness.fragment.json') out.push(path);
  }
  return out;
}

/** Both files as they should be: { path: text }. */
export function harnessLists() {
  const version = read('VERSION').trim();
  const sources = new Set();
  for (const file of ['core/.harness.json', ...stamps()])
    for (const source of Object.values(JSON.parse(read(file)).copied ?? {}))
      for (const s of [source].flat()) sources.add(s);
  sources.delete(HASHES); // it cannot hold its own hash
  // what every project copies, whatever its stack
  const core = Object.values(JSON.parse(read('core/.harness.json')).copied).filter((s) => s !== HASHES);
  const answers = JSON.parse(read(ANSWERS));
  const agents = read('core/AGENTS.md');
  const ids = (part) =>
    rulesOf(part)
      .filter((r) => !/\{\{|^…$/.test(r))
      .map(ruleId);
  const next = {
    ...answers,
    version,
    open: Object.values(answers.rules).filter((e) => e.by === 'open').length,
    safety: ids(agents.slice(agents.indexOf(START), agents.indexOf(END))),
    expected: ids(agents),
    // sentences of the template that rule outside a list: a project's own go in a list
    prose: agents
      .split('\n')
      .filter((l) => prose(l, []).length)
      .map((l) => l.trim()),
  };
  const answered = text(next);
  const hash = (s) => hashOf(s === ANSWERS ? answered : read(s));
  return {
    [ANSWERS]: answered,
    [HASHES]: text({
      version,
      core: core.sort(),
      checks: Object.fromEntries(
        ['core', 'angular', 'solution']
          .filter((s) => existsSync(join(root, s, 'package-scripts.json')))
          .map((s) => [
            s,
            Object.keys(JSON.parse(read(`${s}/package-scripts.json`))).filter((n) => /^check:(?!fast$)/.test(n)),
          ]),
      ),
      files: Object.fromEntries([...sources].sort().map((s) => [s, hash(s)])),
      // a workflow with whatever commit its actions are pinned to: a project's Dependabot moves those (tighter.mjs)
      pinned: Object.fromEntries(
        [...sources]
          .sort()
          .filter((s) => s.includes('/.github/workflows/'))
          .map((s) => [s, hashOf(read(s), true)]),
      ),
    }),
  };
}

/** Whether a list is this release's. A pin that Dependabot moved here since is no reason to write it again: the release
 * does, and check:rules asks GitHub about the pin. */
export function isCurrent(path, now, should) {
  if (path !== HASHES || now === should) return now === should;
  const plain = (list) => {
    const d = JSON.parse(list);
    for (const s of Object.keys(d.pinned ?? {})) delete d.files[s];
    return JSON.stringify(d);
  };
  const { pinned = {} } = JSON.parse(should);
  const { files = {} } = JSON.parse(now);
  return plain(now) === plain(should) && Object.keys(pinned).every((s) => /^[0-9a-f]{16}$/.test(files[s]));
}

if (realpathSync(process.argv[1] ?? '') === realpathSync(fileURLToPath(import.meta.url)))
  for (const [path, content] of Object.entries(harnessLists()))
    for (const to of [path, path.replace('core/', '')]) writeFileSync(join(root, to), content);
