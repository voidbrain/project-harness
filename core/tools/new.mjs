// One generator for the documents the rules used to describe in prose (F-119): `node tools/new.mjs <kind> [options]`.
// Each kind is one template below; the checks (check:work, check:backlog) still enforce every format.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { settings } from './work-items.mjs';

const PRIORITY = { P1: '🔺 P1', P2: '🔶 P2', P3: '🔹 P3' };
const HUMAN = ['No', 'Procedure', 'Decision', 'Both'];
const OWNER_KINDS = ['procedure', 'decision'];
// A table cell: a literal pipe is escaped and a line break becomes <br /> (a raw one would break the table).
const cell = (s) => s.trim().replace(/\|/g, '\\|').replace(/\r?\n/g, '<br />');
const today = () => new Date().toISOString().slice(0, 10);
const size = (h) => (h <= 1 ? 'small' : h <= 4 ? 'medium' : 'large');
function hoursOf(o) {
  const hours = Number(one(o, 'hours', '1'));
  if (!(hours > 0) || hours * 4 !== Math.round(hours * 4)) throw Error('--hours is a positive multiple of 0.25');
  return hours;
}
const effortCell = { small: '🟢 Small', medium: '🟡 Medium', large: '🔴 Large' };

function options(args, known) {
  const out = {};
  for (let i = 0; i < args.length; i++) {
    const m = /^--([a-z-]+)$/.exec(args[i]);
    if (!m || !known.includes(m[1]) || i + 1 >= args.length) throw Error(`Unknown or empty option ${args[i]}`);
    (out[m[1]] ??= []).push(args[++i]);
  }
  return out;
}
const one = (o, k, fallback) => {
  const v = o[k]?.at(-1) ?? fallback;
  if (v === undefined || !String(v).trim()) throw Error(`--${k} is required`);
  return String(v);
};

function paths(root) {
  const c = settings(root);
  if (!c?.enabled) throw Error('new.mjs record|step needs workItems.enabled in .harness.json');
  return { records: join(root, c.records), tasks: join(root, c.tasks) };
}
// The next unused number for B or F: record sources, step files, the ledger and archive headings all count, so an ID
// is never reused.
export function nextId(root, kind) {
  const { records, tasks } = paths(root);
  let max = 0;
  const see = (id) => id?.startsWith(kind + '-') && (max = Math.max(max, Number(id.slice(2, 5))));
  for (const dir of [records, tasks]) if (existsSync(dir)) for (const f of readdirSync(dir)) see(f);
  const texts = [join(root, 'docs/BACKLOG.md')];
  const archive = join(root, 'docs/archive');
  if (existsSync(archive)) for (const f of readdirSync(archive)) if (f.endsWith('.md')) texts.push(join(archive, f));
  for (const p of texts)
    if (existsSync(p)) for (const m of readFileSync(p, 'utf8').matchAll(/^#{2,4} ([BF]-\d{3})\b/gm)) see(m[1]);
  return `${kind}-${String(max + 1).padStart(3, '0')}`;
}

export function step(root, parent, args, date = today()) {
  const o = options(args, ['title', 'goal', 'acceptance', 'depends', 'hours', 'owner', 'resource', 'validation']);
  const { records, tasks } = paths(root);
  if (!/^[BF]-\d{3}$/.test(parent) || !existsSync(join(records, parent + '.md')))
    throw Error(`No record ${parent} to add a step to`);
  const taken = existsSync(tasks) ? readdirSync(tasks).filter((f) => f.startsWith(parent + '-T')) : [];
  const id = `${parent}-T${String(taken.length ? Math.max(...taken.map((f) => Number(f.slice(7, 9)))) + 1 : 1).padStart(2, '0')}`;
  const hours = hoursOf(o);
  const owner = o.owner?.at(-1);
  if (owner !== undefined && !OWNER_KINDS.includes(owner)) throw Error('--owner is procedure or decision');
  const task = {
    version: 1,
    id,
    parent,
    title: one(o, 'title'),
    goal: one(o, 'goal', o.title?.at(-1)),
    status: 'planned',
    acceptance: o.acceptance ?? [one(o, 'acceptance')],
    dependsOn: o.depends?.flatMap((d) => d.split(',')).filter(Boolean) ?? [],
    resources: o.resource ?? ['AGENTS.md'],
    capabilities: ['bounded-edit'],
    privacy: 'Neutral content only; no secrets, tokens or personal data in Git. Fixtures are invented.',
    validation: o.validation ?? ['The checks in AGENTS.md, "Checks before you finish"; CI'],
    escalation: ['Material scope growth or effort increase goes to the owner before adoption'],
    effort: {
      size: size(hours),
      estimate: `${hours} h ${owner ? 'owner' : 'agent'}`,
      basis: `Estimated ${date} at agent speed. Not a measurement.`,
      reviewed: date,
      ...(owner ? { ownerKind: owner, ownerHours: hours } : { agentHours: hours }),
    },
    prs: [],
  };
  const file = join(tasks, id + '.json');
  if (existsSync(file)) throw Error(`${file} exists`);
  writeFileSync(file, JSON.stringify(task, null, 2) + '\n');
  return { id, file };
}

// A record and its first step (every record has a T01 step); its next action reads "from tasks".
export function record(root, kind, args, date = today()) {
  if (!['B', 'F'].includes(kind)) throw Error('record takes B (bug) or F (feature)');
  const o = options(args, ['title', 'priority', 'human', 'issue', 'reproduce', 'check', 'next', 'step', 'hours']);
  const priority = one(o, 'priority', 'P3');
  if (!PRIORITY[priority]) throw Error('--priority is P1, P2 or P3');
  const human = one(o, 'human', 'No');
  if (!HUMAN.includes(human)) throw Error(`--human is one of ${HUMAN.join(', ')}`);
  const title = one(o, 'title').trim().replace(/\s+/g, ' ');
  if (title.includes('|'))
    throw Error('A record title cannot contain | (the ledger reads the title up to the first table)');
  const id = nextId(root, kind);
  const hours = hoursOf(o);
  const text = `### ${id}

**${title}**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔴 | ${PRIORITY[priority]} | Open | ${effortCell[size(hours)]} |

${human === 'No' ? '💻' : '🧑'} **→ Human action required: ${human}**<br />Next: from tasks.

| | |
|---|---|
| **Issue** | ${cell(one(o, 'issue'))} |
| **Reproduce** | ${cell(one(o, 'reproduce'))} |
| **Check** | ${cell(one(o, 'check'))} |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** ${date}: ${one(o, 'next', `opened; first step ${id}-T01.`).trim()}

**Estimates:** Estimated ${date} at agent speed; not a measurement.

| Field | Value |
|---|---|
| PR / evidence | — |
| Opened | ${date} |
| Verification | Pending |
| Reviewed | ${date} |

</details>

---
`;
  const file = join(paths(root).records, id + '.md');
  if (existsSync(file)) throw Error(`${file} exists`);
  writeFileSync(file, text);
  const first = step(
    root,
    id,
    ['--title', one(o, 'step', title), '--acceptance', one(o, 'check'), '--hours', String(hours)],
    date,
  );
  return { id, file, step: first.id };
}

const USAGE = `node tools/new.mjs <kind> [options]
  record B|F --title T --issue I --reproduce R --check C [--priority P1|P2|P3] [--human No|Procedure|Decision|Both]
             [--next N] [--step "first step title"] [--hours H]   writes the record and its T01 step
  step <ID> --title T [--goal G] --acceptance A… [--depends STEP,…] [--hours H] [--owner procedure|decision]
             [--resource PATH…] [--validation V…]                    writes the next step of <ID>
Then run npm run work:build and the checks.`;

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [kind, target, ...rest] = process.argv.slice(2);
  try {
    if (kind === 'record') {
      const r = record(process.cwd(), target, rest);
      console.log(`Wrote ${r.id} and ${r.step}.`);
    } else if (kind === 'step') {
      console.log(`Wrote ${step(process.cwd(), target, rest).id}.`);
    } else {
      console.log(USAGE);
      process.exitCode = kind ? 1 : 0;
    }
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}
