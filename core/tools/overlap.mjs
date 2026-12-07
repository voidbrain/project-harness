#!/usr/bin/env node
// F-129-T01: check:overlap. Open steps that look alike (the words of their title, goal and acceptance, stop words
// removed, compared by Jaccard similarity) are listed until a `relates` note on either step settles the pair; a step
// that `supersedes` another asks that the other be closed or rewritten. By default only the steps added or changed
// since the base (origin/main, or --base REF) are compared, each with every open step; --all compares every pair.
// Across repositories the solution coordinator's cross-project audit looks (docs/backlog/review.md, "Overlapping plans").
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const root = new URL('../', import.meta.url);
const args = process.argv.slice(2);
const all = args.includes('--all');
const baseAt = args.indexOf('--base');
const base = baseAt >= 0 ? args[baseAt + 1] : 'origin/main';
const harness = existsSync(new URL('.harness.json', root))
  ? JSON.parse(readFileSync(new URL('.harness.json', root), 'utf8'))
  : {};
const tasksDir = String(harness.workItems?.tasks ?? 'docs/work/tasks').replace(/\/+$/, '');
const given = harness.overlap?.threshold;
const threshold = typeof given === 'number' && given > 0 && given <= 1 ? given : 0.4;

const STOP = new Set(
  (
    'the and for with that this from into onto over each every one its it is are was were be been not no nor but or ' +
    'a an of to in on at by as so if then than when what which who whom how why all any both more most some such own ' +
    'same other only can will just should now step steps also per via out up their there they them these those has ' +
    'have had does did done use uses used new owner agent'
  ).split(' '),
);
const words = (s) =>
  new Set(
    s
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length > 2 && !STOP.has(w) && !/^\d+$/.test(w))
      .map((w) => (w.length > 4 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w)),
  );
const similarity = (a, b) => {
  let shared = 0;
  for (const w of a) if (b.has(w)) shared++;
  const union = a.size + b.size - shared;
  return union ? shared / union : 0;
};

const dir = new URL(`${tasksDir}/`, root);
const steps = existsSync(dir)
  ? readdirSync(dir)
      .filter((f) => /^[BF]-\d{3}-T\d{2}\.json$/.test(f))
      .map((f) => JSON.parse(readFileSync(new URL(f, dir), 'utf8')))
  : [];
const open = steps.filter((s) => !['verified', 'closed'].includes(s.status));
const byId = new Map(steps.map((s) => [s.id, s]));
const text = (s) => [s.title, s.goal, ...(Array.isArray(s.acceptance) ? s.acceptance : [])].join(' ');
const bag = new Map(open.map((s) => [s.id, words(text(s))]));
// Steps written from one template name different subjects ("Record the evidence of F-007-T05" and "... of F-012-T05"):
// when both name other records, steps or PRs and share none, they are about different things.
const refs = (s) => {
  const own = new Set([s.id, s.parent]);
  return new Set((text(s).match(/\b[BF]-\d{3}(?:-T\d{2})?\b|#\d+/g) ?? []).filter((r) => !own.has(r)));
};
const differentSubjects = (a, b) => {
  const [x, y] = [refs(a), refs(b)];
  return x.size > 0 && y.size > 0 && ![...x].some((r) => y.has(r));
};
const settled = (a, b) =>
  (a.relates ?? []).some((r) => r.step === b.id) || (b.relates ?? []).some((r) => r.step === a.id);

let changed = null;
if (!all) {
  try {
    const out = execFileSync('git', ['diff', '--name-only', `${base}...HEAD`, '--', tasksDir], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    // Changed means a new step, or one whose title, goal or acceptance changed: a status or PR edit is not.
    const before = (id) => {
      try {
        return text(
          JSON.parse(
            execFileSync('git', ['show', `${base}:${tasksDir}/${id}.json`], {
              cwd: root,
              encoding: 'utf8',
              stdio: ['ignore', 'pipe', 'ignore'],
            }),
          ),
        );
      } catch {
        return null;
      }
    };
    changed = new Set(
      out
        .split('\n')
        .map((p) => /([BF]-\d{3}-T\d{2})\.json$/.exec(p)?.[1])
        .filter((id) => id && byId.has(id) && before(id) !== text(byId.get(id))),
    );
  } catch {
    console.log(`check:overlap: ${base} is not readable here; comparing every open step.`);
  }
}

const findings = [];
for (let i = 0; i < open.length; i++)
  for (let j = i + 1; j < open.length; j++) {
    const [a, b] = [open[i], open[j]];
    if (changed && !changed.has(a.id) && !changed.has(b.id)) continue;
    if (settled(a, b) || differentSubjects(a, b)) continue;
    const score = similarity(bag.get(a.id), bag.get(b.id));
    if (score >= threshold)
      findings.push(
        `${a.id} and ${b.id} look alike (${score.toFixed(2)}): merge them, or add to either a relates note ` +
          `({ "step": "...", "kind": "overlaps" | "supersedes" | "contradicts" | "distinct", "why": "..." }).`,
      );
  }
for (const s of steps)
  for (const r of s.relates ?? []) {
    const other = byId.get(r.step);
    if (r.kind !== 'supersedes' || !other || ['verified', 'closed'].includes(other.status)) continue;
    if (changed && !changed.has(s.id) && !changed.has(other.id)) continue;
    findings.push(`${s.id} supersedes ${other.id}, still open: close it or rewrite it in the same change.`);
  }

for (const f of findings) console.log(`check:overlap: ${f}`);
if (findings.length) process.exit(1);
console.log(
  `check:overlap: no unsettled close matches among ${open.length} open step(s) (threshold ${threshold}${changed ? `, ${changed.size} changed since ${base}` : ''}).`,
);
