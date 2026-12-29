// F-173: what a change makes looser. A check that is gone, an exception that is new, a review nobody has to do any more
// and a bug closed without its test all pass every other check, because each reads only the files as they are now. This
// one compares them with the default branch. check-rules.mjs runs it. A person may decide to loosen one:
// .harness.json "loosened": { "<what the message names>": { "reason": "…", "decided": "YYYY-MM-DD, who" } }
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, join } from 'node:path';

const words = (text, n) => (String(text ?? '').match(/\p{L}{2,}/gu) ?? []).length >= n;
/** A decision: why, in words, and when it was taken and by whom. */
export const decision = (d) =>
  words(d?.reason, 3) && /\b20\d\d-\d\d-\d\d\b/.test(d?.decided ?? '') && words(d.decided, 1);
const names = (value) =>
  (Array.isArray(value) ? value : Object.keys(value ?? {})).map((v) =>
    typeof v === 'string' ? v : (v?.file ?? JSON.stringify(v)),
  );

// settings that hold exceptions, and settings that hold duties
const EXCEPTIONS = [
  'conventions.tokenFiles',
  'conventions.literalColours',
  'conventions.uiReconciled.exceptions',
  'unused.ignore',
  'unused.allow',
  'private.allow',
  'forked',
  'off',
];
const DUTIES = [
  'reviews',
  'coverage.folders',
  'conventions.sourceDirs',
  'conventions.pureDirs',
  'copied',
  'audit.areas',
];
const FIXED = [
  'coverage.baseline',
  'coverage.summary',
  'audit.enforce',
  'audit.dependencies',
  'coverage.enforce',
  'defaultBranch',
  'protectedTags',
  'workItems.enabled',
  'workItems.categoryRequired',
  'workItems.derivedRepositories',
];
const at = (stamp, key) => key.split('.').reduce((v, k) => v?.[k], stamp);

/** What `now` (.harness.json and package scripts) allows that `before` did not. */
export function looser(before, now) {
  const found = [];
  const say = (what, text) => {
    if (!decision(now.stamp.loosened?.[what])) found.push(`${what}: ${text}`);
  };
  for (const key of EXCEPTIONS) {
    const old = names(at(before.stamp, key));
    for (const name of names(at(now.stamp, key)))
      if (!old.includes(name)) say(`${key} ${name}`, 'a new exception; the list only gets shorter');
  }
  for (const key of DUTIES) {
    const left = names(at(now.stamp, key));
    for (const name of names(at(before.stamp, key)))
      if (!left.includes(name)) say(`${key} ${name}`, 'gone from .harness.json');
  }
  for (const key of FIXED) {
    const [was, is] = [at(before.stamp, key), at(now.stamp, key)];
    if (was !== undefined && was !== false && JSON.stringify(was) !== JSON.stringify(is))
      say(key, `was ${JSON.stringify(was)}, is ${JSON.stringify(is)}`);
  }
  for (const name of Object.keys(before.scripts))
    if (/^(?:check:|lint$|format:check$|deps:audit$)/.test(name) && !(name in now.scripts))
      say(name, 'this check was in package.json and is gone');
  for (const [id, e] of Object.entries(before.answers ?? {})) {
    const is = now.answers?.[id];
    if (e.by === 'check' && is && is.by !== 'check')
      say(`rule ${id}`, `had a check, and is "${is.by}" now: ${e.rule ?? ''}`);
  }
  for (const [what, d] of Object.entries(now.stamp.loosened ?? {}))
    if (!decision(d)) found.push(`loosened ${what}: needs a "reason" in words and "decided": the day and who`);
  return found;
}

const heading = /^### (?:<a id="[^"]*"><\/a>)?(?:\[[^\w[]* ?)?([BF]-\d+)(?:\]\(#top\))?\s*$/m;
/** Records an archive holds in `now` and did not in `before`: a bug names its test, a P1 record its review. */
export function closedWithoutProof(before, now) {
  const blocks = (text) => text.split(/^(?=### )/m).filter((b) => heading.test(b.split('\n')[0]));
  const old = new Set(blocks(before));
  const said = (block, label) =>
    new RegExp(`(?:^|[\\s;(*|])(?:No )?${label}(?:\\*\\*)?:(?:\\*\\*)?\\s*\\p{L}*[^\\s…<]\\S*[^\\n]*`, 'iu').exec(
      block,
    )?.[0];
  const holds = (block, label, path) => {
    const text = said(block, label);
    return text && (/No /i.test(text.slice(0, 5)) ? words(text, 5) : path.test(text));
  };
  return blocks(now)
    .filter((b) => !old.has(b))
    .flatMap((b) => {
      const id = heading.exec(b.split('\n')[0])[1];
      const p1 = /^\|[^|\n]*\|[^|\n]*P1[^|\n]*\| Closed \|/m.test(b);
      return [
        id.startsWith('B') &&
          !holds(b, 'Test', /[\w/.-]+\.\w{2,4}\b/) &&
          `${id} is closed without its test: "Test: <path>", or "No test: why none can show the bug", in its evidence`,
        p1 && !holds(b, 'Review', /\S/) && `${id} (P1) is closed without its review: "Review: …", or "No review: why"`,
      ].filter(Boolean);
    });
}

/** A harness file that is here under its own name and neither copied nor forked: nothing would see it change. */
export function hiddenCopies(root, stamp, sources) {
  if (stamp.template?.path === '.') return []; // the harness itself
  const named = new Set([
    ...Object.keys(stamp.copied ?? {}),
    ...Object.keys(stamp.forked ?? {}),
    ...Object.keys(stamp.adapted ?? {}),
  ]);
  return sources
    .map((s) => s.replace(/^[^/]+\//, ''))
    .filter((path) => /^tools\/.*\.m?js$/.test(path) && !named.has(path) && existsSync(join(root, path)))
    .filter((path) => !words(stamp.off?.[`core/${path}`]?.reason, 2))
    .map(
      (path) =>
        `.harness.json: ${path} is a file of the harness (${basename(path)}) and in neither "copied" nor "forked"`,
    );
}

/** Sentences of the rules file that rule and stand outside a list, where no answer is asked for them. */
export function prose(text, known) {
  const RULES = /\b(?:must(?: not)?|never|always|do not|don't|may not|is refused|asks? first)\b/i;
  let fence = false;
  let list = false;
  return text.split('\n').flatMap((line, i) => {
    if (/^\s*```/.test(line)) fence = !fence;
    if (fence || !line.trim()) {
      list = false;
      return [];
    }
    if (/^\s*(?:[-*]|\d+\.)\s/.test(line)) list = true;
    if (list || /^#|^<!--|^\*\*[^*]+\*\*$/.test(line.trim())) return []; // a heading
    return RULES.test(line) && !known.includes(line.trim())
      ? [
          `line ${i + 1} rules outside a list, so nothing asks what stands behind it: make it a list item: ${line.trim().slice(0, 90)}`,
        ]
      : [];
  });
}

const parse = (text) => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};
/** All of it for one project; [] where the default branch is not here or the harness is new on it. */
export function loosened(root, stamp) {
  const git = (...args) => spawnSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  const ref = `origin/${stamp.defaultBranch ?? 'main'}`;
  const main = (path) => {
    const r = git('show', `${ref}:./${path}`);
    return r.status === 0 ? r.stdout : '';
  };
  const here = (path) => (existsSync(join(root, path)) ? readFileSync(join(root, path), 'utf8') : '');
  const side = (read) => ({
    stamp: parse(read('.harness.json')) ?? {},
    scripts: parse(read('package.json'))?.scripts ?? {},
    answers: { ...parse(read('tools/rules-enforced.json'))?.rules, ...parse(read('docs/rules-enforced.json'))?.rules },
  });
  const before = side(main);
  const out = before.stamp.version ? looser(before, side(here)).map((p) => `looser than ${ref}: ${p}`) : [];
  // a new version of the harness brings its own files and answers
  const upgraded = before.stamp.version !== stamp.version;
  const dir = join(root, 'docs/archive');
  const archives = existsSync(dir) ? readdirSync(dir).filter((f) => /^backlog-.*\.md$/.test(f)) : [];
  const all = (read) => archives.map((f) => read(`docs/archive/${f}`)).join('\n');
  if (before.stamp.version) out.push(...closedWithoutProof(all(main), all(here)));
  return upgraded ? out.filter((p) => !/: (?:copied|rule) /.test(p)) : out;
}
