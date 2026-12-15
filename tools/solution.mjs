// Optional solution check for a coordinator: the manifest, each component's backlog at its declared ref, the order and
// the coordinator's references (F-122 retired the generated dashboard; the live index serves the views). Reads component
// evidence; never changes component repositories. Its record reader also feeds backlog-index.mjs.
import { existsSync, readFileSync, writeFileSync, realpathSync, statSync } from 'node:fs';
import { dirname, resolve, relative, isAbsolute } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = process.cwd(),
  args = process.argv.slice(2),
  mode = args.shift() ?? 'check';
const remote = args.includes('--remote');
const option = (key) => args.find((x) => x.startsWith(`--${key}=`))?.slice(key.length + 3);
const fail = (message) => {
  throw new Error(message);
};
const read = (file) => JSON.parse(readFileSync(file, 'utf8'));
const cells = (line) =>
  line
    .split(/(?<!\\)\|/)
    .slice(1, -1)
    .map((x) => x.trim());
const inside = (base, path) => {
  const rel = relative(base, path);
  return !isAbsolute(rel) && rel !== '..' && !/^\.\.[/\\]/.test(rel);
};
const repositoryPath = (path) => {
  if (typeof path !== 'string' || !path || isAbsolute(path) || path.includes('\\') || path.split('/').includes('..'))
    fail('Use a repository-relative file path without traversal');
};
const safeFile = (base, path) => {
  repositoryPath(path);
  const target = resolve(base, path);
  let ancestor = target;
  while (!existsSync(ancestor)) ancestor = dirname(ancestor);
  if (!inside(realpathSync(base), realpathSync(ancestor))) fail('File path escapes its repository through a symlink');
  return target;
};
const git = (cwd, ...params) => {
  try {
    // B-188: a built ledger grows past Node's 1 MiB default; a read that still overflows fails, never reads as missing
    const value = execFileSync('git', ['-C', cwd, ...params], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      maxBuffer: 256 * 1024 * 1024,
    });
    return params[0] === 'show' ? value : value.trim();
  } catch (e) {
    if (e.code === 'ENOBUFS') throw Error(`git ${params.join(' ')}: the output is over 256 MiB, too large to read`);
    return null;
  }
};
// F-063: the generated ledger merges Signal into Status ("🔴 Open"); read such a row in the authored column order.
const unmerge = (c) => {
  const m = /^(🔴|🟠|🟡|🟢|🟣|🔵) (Open|Investigate|Implemented|Verified|Blocked|Closed)$/.exec(c[0] ?? '');
  return m ? [m[1], c[1], m[2], ...c.slice(2)] : c;
};
// F-095-T03: the summary columns the reader knows, by name; any other column is reported, never skipped.
const SUMMARY_COLUMNS = new Set([
  'Signal',
  'ID',
  'Item',
  'Priority',
  'Status',
  'Effort',
  'Complete',
  'Remaining',
  'Depends on',
  'Unlocks',
  'Agent',
  'Human action',
  'Procedures',
  'Decisions',
]);
// Record and step references in a cell, local (F-001-T02) or of another repository (api:F-009-T02), whole IDs only;
// link targets and bare URLs aside. An uppercase repository prefix is reported rather than read as a local ID.
const references = (cell, where) => {
  const text = String(cell ?? '')
    .replace(/\]\([^)]*\)/g, ']')
    .replace(/https?:\/\/\S+/g, '');
  const upper = /(?<![\w-])([A-Za-z][\w-]*[A-Z][\w-]*|[A-Z][\w-]*):([BF]-\d+(?:-T\d{2})?)(?![\w-])/.exec(text);
  if (upper) fail(`${where}: write the repository of "${upper[0]}" in lowercase, as in the manifest`);
  return [...text.matchAll(/(?<![\w-])(?:[a-z][a-z0-9-]*:)?[BF]-\d{3}(?:-T\d{2})?(?![\w-])/g)].map((m) => m[0]);
};
// The step statuses a generated ledger writes (work-items.mjs).
const STEP_STATUSES = new Set(['Planned', 'Ready', 'Implemented; verification pending', 'Verified', 'Completed']);
// The steps table of a generated record (open steps, and the collapsed done steps), read by column name.
function stepRows(lines, where) {
  const steps = [];
  for (let i = 0; i + 2 < lines.length; i++) {
    if (!lines[i].startsWith('|') || !/^\|[-:| ]+\|$/.test(lines[i + 1])) continue;
    const head = cells(lines[i]);
    if (!head.includes('Step') || !head.includes('Status')) continue;
    for (let j = i + 2; j < lines.length && lines[j].startsWith('|'); j++) {
      const row = cells(lines[j]);
      const col = (name) => (head.includes(name) ? row[head.indexOf(name)] : undefined);
      const m = /([BF]-\d{3}-T\d{2}) — (.+)$/.exec(col('Step') ?? '');
      if (!m) continue;
      if (!STEP_STATUSES.has(col('Status'))) fail(`${where}: ${m[1]} has unknown step status "${col('Status')}"`);
      const dependsOn = references(col('Depends on'), where);
      steps.push({
        id: m[1],
        title: m[2].trim(),
        status: col('Status') ?? 'Unknown',
        remaining: col('Remaining') ?? '—',
        // B-057: work-items writes the Who column only for a record with an owner step; without it every step is agent
        // work, waiting (⏳) while its Depends on cell lists a prerequisite, as the writer's own cell would say.
        who: head.includes('Who') ? (col('Who') ?? '—') : dependsOn.length ? '⏳ 🤖' : '🤖',
        dependsOn,
      });
    }
  }
  return steps;
}
export function records(markdown, label, file, archived = false) {
  const out = new Map(),
    blocks = [
      ...markdown.matchAll(
        /^### (?:<a id="[fb]-\d+"><\/a>)?(?:\[(?:✨|🐞) )?([BF]-\d+)(?:\]\(#top\))?\n([\s\S]*?)(?=^### (?:<a id="[fb]-\d+"><\/a>)?(?:\[(?:✨|🐞) )?[BF]-\d+(?:\]\(#top\))?\n|^## |$(?![\s\S]))/gm,
      ),
    ];
  for (const b of blocks) {
    const id = b[1],
      block = b[2];
    if (!archived && out.has(id)) fail(`${label}: duplicate record ${id}`);
    const lines = block.split('\n');
    const summaries = lines
      .filter((l) => l.startsWith('|'))
      .map((l) => unmerge(cells(l)))
      .filter((c) => ['🔴', '🟠', '🟡', '🟢', '🟣', '🔵'].includes(c[0]));
    if (summaries.length !== 1) fail(`${label}:${id}: unsupported multiple/missing summary rows`);
    const row = summaries[0];
    // F-095-T03: the summary's header names its columns; a column the reader does not know is reported.
    const rowAt = lines.findIndex(
      (l) => l.startsWith('|') && ['🔴', '🟠', '🟡', '🟢', '🟣', '🔵'].includes(unmerge(cells(l))[0]),
    );
    const head = rowAt >= 2 && /^\|[-:| ]+\|$/.test(lines[rowAt - 1]) ? cells(lines[rowAt - 2]) : [];
    const unknownColumn = head.find((name) => !SUMMARY_COLUMNS.has(name));
    if (unknownColumn !== undefined) fail(`${label}:${id}: unknown summary column "${unknownColumn}"`);
    const named = (name) => (head.includes(name) ? cells(lines[rowAt])[head.indexOf(name)] : undefined);
    // Four (or legacy five) authored columns, or the generated ledger's seven or nine (F-059; Procedures and Decisions
    // cells last since 8.0.0), read in authored order.
    // A component still on a 7.x generated ledger (six or eight cells ending 🧑 Yes / 💻 No) is read too.
    const legacy7 = row && [6, 8].includes(row.length) && /^(?:🧑|💻) (?:Yes|No)$/.test(row.at(-1));
    // F-071 (8.8.0): 🧑‍🔧 and 🤔 read like 🧑.
    const kind =
      row &&
      { '🧑🧑': 'Both', '🧑—': 'Procedure', '—🧑': 'Decision', '——': 'No' }[
        row
          .slice(-2)
          .map((c, i) => (c.replace(/^⏳ /, '') === ['🧑‍🔧', '🤔'][i] ? '🧑' : c)) // B-156: ⏳ marks a waiting owner step
          .join('')
      ];
    // F-073 (8.10.0): eight or ten cells with the Agent cell.
    const generated = row && (([7, 8, 9, 10].includes(row.length) && kind !== undefined) || legacy7);
    if (!row || (![4, 5].includes(row.length) && !generated))
      fail(`${label}:${id}: unsupported summary (run the owning repository's backlog check)`);
    const legacy = row[1] === id;
    const status = row[legacy ? 3 : 2];
    if (!['Open', 'Investigate', 'Implemented', 'Verified', 'Blocked', 'Closed'].includes(status))
      fail(`${label}:${id}: unknown status`);
    const title = legacy ? row[4] : lines.find((l) => /^\*\*[^\n]+\*\*$/.test(l))?.slice(2, -2);
    if (!title) fail(`${label}:${id}: missing title`);
    const field = (name) =>
      lines
        .filter((l) => l.startsWith('|'))
        .map(cells)
        .find((c) => c[0] === name)?.[1] ?? '—';
    const components = field('Components');
    const refs = components === '—' ? [] : components.split(',').map((v) => v.trim());
    // B-131: the error names the entry and what is wrong with it
    for (const [i, v] of refs.entries()) {
      if (/^[a-z][a-z0-9-]*:[BF]-\d+-T\d{2}$/.test(v))
        fail(
          `${label}:${id}: Components lists the step ${v} where a record ID is expected (${v.replace(/-T\d{2}$/, '')})`,
        );
      if (!/^[a-z][a-z0-9-]*:[BF]-\d+$/.test(v))
        fail(`${label}:${id}: Components entry "${v}" is not a repository-qualified record ID (repo:F-000)`);
      if (refs.indexOf(v) !== i) fail(`${label}:${id}: Components lists ${v} twice`);
    }
    out.set(id, {
      id,
      file,
      archived,
      title,
      status,
      human: generated
        ? legacy7
          ? row.at(-1).split(' ')[1]
          : kind
        : (block.match(/Human action required: (Procedure|Decision|Both|No|Yes)\*\*/)?.[1] ?? 'Unknown'),
      effort: legacy ? 'Unknown' : row[3],
      priority: named('Priority') ?? (legacy ? row[2] : '—'),
      remaining: named('Remaining') ?? '—',
      dependsOn: references(named('Depends on'), `${label}:${id}`),
      agent: named('Agent') ?? '—',
      steps: stepRows(lines, `${label}:${id}`),
      reviewed: field('Reviewed'),
      verification: field('Verification'),
      refs,
      // F-097-T03: the record's text and its human/next action line, for backlog-index.mjs (not printed by --json)
      prose: block,
      action: lines.find((l) => /\*\*→/.test(l)) ?? '',
    });
  }
  // F-095-T03: a heading that names a B-/F- ID but is not a supported record heading is reported, not read as no work;
  // only in the active backlog and outside fenced code.
  for (const [line] of archived ? [] : markdown.replace(/^```[\s\S]*?^```/gm, '').matchAll(/^### .*$/gm))
    if (
      /(?<![\w-])[BF]-\d+/.test(line) &&
      !/^### (?:<a id="[fb]-\d+"><\/a>)?(?:\[(?:✨|🐞) )?[BF]-\d+(?:\]\(#top\))?$/.test(line)
    )
      fail(`${label}: unsupported record heading "${line}"`);
  // An unreadable legacy table must not silently become an empty successful read. An archive keeps the tables of
  // records closed before the record layout as they were (B-131): its headed records are read, as the heading check.
  for (const match of archived ? [] : markdown.matchAll(/^\|.*\|\s*[BF]-\d+\s*\|.*$/gm)) {
    if (!blocks.some((b) => match.index >= b.index && match.index < b.index + b[0].length))
      fail(`${label}: unheaded IDs have no supported record headings`);
  }
  return out;
}
// F-096-T05: a component with workItems.views "built" commits no ledger. Its stamp at the resolved commit says so.
// F-140-T01: from 13.0.0 an unset views means "built"; a component stamped with an older release still commits it.
// B-194-T01: "live" commits and publishes none either: its ledger is always rebuilt from the sources.
const builtViews = (json, where) => {
  if (json === null || json === undefined) return null;
  let stamp;
  try {
    stamp = JSON.parse(json);
  } catch {
    fail(`.harness.json at ${where} is not valid JSON`);
  }
  const items = stamp?.workItems;
  const views = items?.views ?? (Number(String(stamp?.version).split('.')[0]) >= 13 ? 'built' : 'committed');
  return items?.enabled && ['built', 'live'].includes(views) ? { ...items, views } : null;
};
// A publication is trusted only when its tree is the source tree plus the ledger, as work-items publish writes it; the
// message alone can be written by anyone who can push the branch (review of F-096-T05).
async function sameTreeRemote(api, sourceTree, viewTree, segments) {
  const [a, b] = await Promise.all([
    request(`${api}/git/trees/${sourceTree}`),
    request(`${api}/git/trees/${viewTree}`),
  ]);
  if (a.truncated || b.truncated || !Array.isArray(a.tree) || !Array.isArray(b.tree)) return false;
  const [head, ...rest] = segments;
  const entries = (t) => new Map(t.tree.filter((e) => e.path !== head).map((e) => [e.path, `${e.type}:${e.sha}`]));
  const left = entries(a),
    right = entries(b);
  if (left.size !== right.size || [...left].some(([k, v]) => right.get(k) !== v)) return false;
  if (!rest.length) return b.tree.some((e) => e.path === head && e.type === 'blob');
  const sub = (t) => t.tree.find((e) => e.path === head && e.type === 'tree')?.sha;
  return Boolean(sub(a) && sub(b)) && sameTreeRemote(api, sub(a), sub(b), rest);
}
const VIEWS_BRANCH = 'backlog-views';
const publishedFor = (message, revision) => message.split('\n')[0] === `Backlog views for ${revision}`;
async function optional(url) {
  const response = await fetch(url, {
    headers: {
      Accept: 'application/vnd.github+json',
      ...(process.env.GH_TOKEN ? { Authorization: `Bearer ${process.env.GH_TOKEN}` } : {}),
    },
    signal: AbortSignal.timeout(15000),
  });
  if (response.status === 404) return null;
  if (!response.ok) fail(`GitHub returned HTTP ${response.status}`);
  return response.json();
}
export const ownerKind = (who) =>
  /🧑‍🔧/.test(who) ? 'Procedure' : /🤔/.test(who) ? 'Decision' : /🧑/.test(who) ? 'Owner' : null;
async function request(url) {
  const response = await fetch(url, {
    headers: {
      Accept: 'application/vnd.github+json',
      ...(process.env.GH_TOKEN ? { Authorization: `Bearer ${process.env.GH_TOKEN}` } : {}),
    },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) fail(`GitHub returned HTTP ${response.status}`);
  return response.json();
}
// F-110: imported for its readers (backlog-index.mjs), it runs nothing.
const direct = (() => {
  try {
    return realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1] ?? '');
  } catch {
    return false;
  }
})();
if (direct) {
  try {
    if (!['check', 'migrate-order'].includes(mode))
      fail('Usage: solution.mjs check|migrate-order [--remote] [--json] [--manifest=PATH]');
    if (args.includes('--json') && mode !== 'check') fail('--json goes with check');
    const flags = new Set();
    for (const arg of args) {
      const match = arg.match(/^--(remote|offline|manifest|json)(?:=(.+))?$/),
        key = match?.[1];
      if (!match || flags.has(key) || (key === 'manifest' ? match[2] === undefined : match[2] !== undefined))
        fail(`Unknown, duplicate or malformed option: ${arg}`);
      flags.add(key);
    }
    if (remote && args.includes('--offline')) fail('--remote cannot be used offline');
    const stamp = existsSync(resolve(root, '.harness.json')) ? read(resolve(root, '.harness.json')) : {};
    const setting = stamp.solution;
    if (
      setting !== undefined &&
      (!setting ||
        typeof setting !== 'object' ||
        !['coordinator', 'component'].includes(setting.role) ||
        typeof setting.manifest !== 'string')
    )
      fail('solution needs a coordinator/component role and manifest path');
    const manifest = option('manifest') ?? setting?.manifest;
    if (stamp.stacks?.includes('solution') && !manifest) fail('Solution profile requires a manifest');
    if (!manifest) {
      console.log('No solution profile configured; ordinary repository behaviour is unchanged.');
      process.exit(0);
    }
    const manifestPath = resolve(root, manifest);
    if (!existsSync(manifestPath))
      fail(
        'Solution manifest unavailable. Component work remains independent; run coordinator checks where the manifest is available.',
      );
    const home = dirname(manifestPath),
      s = read(manifestPath);
    if (s.schemaVersion !== 1 || typeof s.name !== 'string' || !s.name.trim())
      fail('Solution needs schemaVersion 1 and a name');
    // F-124: the order was a numbered Markdown list between markers; migrate-order writes it once as JSON beside it
    // and points the manifest at the JSON. The Markdown file keeps its prose; the order no longer reads it.
    if (mode === 'migrate-order') {
      if (typeof s.order !== 'string') fail('No order in the manifest to migrate');
      if (s.order.endsWith('.json')) fail('The order is already JSON');
      const list = /<!-- order:start -->([\s\S]*?)<!-- order:end -->/.exec(
        readFileSync(safeFile(home, s.order), 'utf8').replace(/\r\n/g, '\n'),
      )?.[1];
      if (list === undefined) fail(`${s.order} has no <!-- order:start --> … <!-- order:end --> list`);
      const items = [];
      for (const line of list.split('\n').map((l) => l.trim())) {
        if (!line) continue;
        const m = /^\d+\. (\S+?)(?: — (.+))?$/.exec(line);
        if (!m) fail(`${line}: write a numbered item, "1. <repo>:<ID> — optional note"`);
        items.push(m[2] ? { ref: m[1], note: m[2] } : { ref: m[1] });
      }
      const json = s.order.replace(/\.[^./]+$/, '').replace(/[^/]+$/, 'solution-order') + '.json';
      writeFileSync(safeFile(home, json), JSON.stringify({ items }, null, 2) + '\n');
      writeFileSync(manifestPath, JSON.stringify({ ...s, order: json }, null, 2) + '\n');
      console.log(`Wrote ${json} (${items.length} items) and set order in ${relative(home, manifestPath)}`);
      process.exit(0);
    }
    if (!Array.isArray(s.repositories)) fail('Solution repositories must be an array');
    if (s.id !== undefined && typeof s.id !== 'string') fail('Solution id must be a string');
    const coordinatorId = s.id ?? 'solution';
    const all = [
      {
        id: coordinatorId,
        repository: s.repository,
        path: '.',
        backlog: s.backlog ?? 'docs/BACKLOG.md',
        ref: 'working checkout',
        // F-099: the coordinator's own emoji, from the manifest's top level; B-060: its label too
        ...(s.emoji === undefined ? {} : { emoji: s.emoji }),
        ...(s.label === undefined ? {} : { label: s.label }),
      },
      ...s.repositories,
    ];
    const seen = new Set();
    for (const repo of all) {
      if (!repo || !/^[a-z][a-z0-9-]*$/.test(repo.id) || seen.has(repo.id))
        fail(`Invalid/duplicate repository ID: ${repo?.id}`);
      seen.add(repo.id);
      if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo.repository ?? ''))
        fail(`${repo.id}: repository must be owner/name`);
      if (typeof repo.path !== 'string' || !repo.path.trim()) fail(`${repo.id}: explicit local checkout path required`);
      if (typeof repo.ref !== 'string' || !repo.ref.trim()) fail(`${repo.id}: explicit branch/tag/commit ref required`);
      if (repo.emoji !== undefined && (typeof repo.emoji !== 'string' || !repo.emoji.trim() || repo.emoji.length > 16))
        fail(`${repo.id}: emoji must be a short string`);
      // B-060: the name shown for a repository's rows; its references keep the ID
      if (
        repo.label !== undefined &&
        (typeof repo.label !== 'string' ||
          !repo.label.trim() ||
          repo.label.length > 40 ||
          /[\r\n|[\]()*`\\<>]/.test(repo.label))
      )
        fail(`${repo.id}: label must be a short string`);
      if (
        repo.archives !== undefined &&
        (!Array.isArray(repo.archives) || repo.archives.some((p) => typeof p !== 'string'))
      )
        fail(`${repo.id}: archives must be a list of file paths`);
      for (const path of [repo.backlog ?? 'docs/BACKLOG.md', ...(repo.archives ?? [])]) repositoryPath(path); // validate shape, then resolve filesystem paths in the actual owning checkout
    }
    if (new Set(all.map((r) => r.repository.toLowerCase())).size !== all.length)
      fail('Each repository has one unique ID; do not alias the same repository twice');
    const results = [],
      problems = [];
    // F-095-T02, F-124: the owner's order across the solution, in the coordinator: a JSON file of `repo:ID` references
    // (a record or a step) in rank order, each with an optional note. Checked here, offline: references only, never status.
    const order = [];
    if (s.order !== undefined) {
      if (typeof s.order !== 'string') fail('order must be a file path in the coordinator');
      const file = safeFile(home, s.order);
      // A missing or unreadable file is a problem like any other: the component checks still run and report.
      let data;
      if (!existsSync(file) || !statSync(file).isFile()) problems.push(`order: ${s.order} is missing or not a file`);
      else if (!s.order.endsWith('.json'))
        problems.push(
          `order: ${s.order} is a Markdown list; the order is JSON now: run node tools/solution.mjs migrate-order`,
        );
      else
        try {
          data = JSON.parse(readFileSync(file, 'utf8'));
        } catch {
          problems.push(`order: ${s.order} is not valid JSON`);
        }
      const plain = (v) => v && typeof v === 'object' && !Array.isArray(v);
      if (data !== undefined && (!plain(data) || !Array.isArray(data.items) || Object.keys(data).length !== 1))
        problems.push(`order: ${s.order}: write {"items": [{"ref": "<repo>:<ID>", "note": "optional"}]}`);
      else if (data !== undefined) {
        const listed = new Set();
        data.items.forEach((item, i) => {
          if (
            !plain(item) ||
            typeof item.ref !== 'string' ||
            (item.note !== undefined && typeof item.note !== 'string') ||
            Object.keys(item).some((k) => !['ref', 'note'].includes(k))
          ) {
            problems.push(`order: item ${i + 1}: write {"ref": "<repo>:<ID>", "note": "optional"}`);
            return;
          }
          const { ref } = item,
            [, repo, id] = /^([a-z][a-z0-9-]*):(\S+)$/.exec(ref) ?? [];
          if (!id || !/^[BF]-\d{3}(?:-T\d{2})?$/.test(id))
            problems.push(`order: ${ref}: write <repo>:<B-/F-ID> or <repo>:<STEP-ID>`);
          else if (!seen.has(repo)) problems.push(`order: ${ref}: unknown repository ${repo}`);
          else if (listed.has(ref)) problems.push(`order: ${ref}: listed twice`);
          listed.add(ref);
          order.push({ ref, repo, id, note: item.note ?? '' });
        });
      }
    }
    for (const repo of all) {
      const base = resolve(home, repo.path),
        backlog = repo.backlog ?? 'docs/BACKLOG.md';
      try {
        let revision,
          dirty = false,
          built = null,
          view = null;
        const loaded = new Map();
        const paths = [...(repo.archives ?? []), backlog];
        if (remote && repo.id !== coordinatorId) {
          // Resolve the requested ref once, then read every file at that immutable commit.
          const commit = await request(
            `https://api.github.com/repos/${repo.repository}/commits/${encodeURIComponent(repo.ref)}`,
          );
          if (!/^[a-f0-9]{40}$/.test(commit.sha ?? '')) fail('Unsupported commit response');
          revision = commit.sha;
          const api = `https://api.github.com/repos/${repo.repository}`;
          const stampFile = await optional(`${api}/contents/.harness.json?ref=${revision}`);
          built = builtViews(
            stampFile?.encoding === 'base64' ? Buffer.from(stampFile.content, 'base64').toString('utf8') : null,
            revision,
          );
          let at = revision;
          if (built?.views === 'live')
            fail(`live views: no committed or published ledger at ${revision}; read it from a local checkout`);
          if (built) {
            // The publication of exactly this commit; remotely there is no checkout to rebuild from.
            // Up to the 1,000 newest publications; an older commit is read from a local checkout instead.
            let found;
            for (let page = 1; page <= 10 && !found; page++) {
              const history = (await optional(`${api}/commits?sha=${VIEWS_BRANCH}&per_page=100&page=${page}`)) ?? [];
              if (!Array.isArray(history) || !history.length) break;
              const candidate = history.find(
                (c) => publishedFor(c?.commit?.message ?? '', revision) && /^[a-f0-9]{40}$/.test(c.sha),
              );
              if (candidate) {
                const [source, published] = await Promise.all([
                  request(`${api}/git/commits/${revision}`),
                  request(`${api}/git/commits/${candidate.sha}`),
                ]);
                if (await sameTreeRemote(api, source.tree?.sha, published.tree?.sha, backlog.split('/')))
                  found = candidate;
                else break;
              }
            }
            if (!found)
              fail(`built views: no publication of ${revision} on ${VIEWS_BRANCH} (rebuild it from a local checkout)`);
            at = found.sha;
            view = `view published on ${VIEWS_BRANCH} at ${found.sha.slice(0, 12)}`;
          }
          for (const path of paths) {
            const file = await request(
              `https://api.github.com/repos/${repo.repository}/contents/${path.split('/').map(encodeURIComponent).join('/')}?ref=${built && path === backlog ? at : revision}`,
            );
            // F-095-T03: the contents API leaves a file over 1 MB out (encoding "none"); read its blob at the same commit.
            const body =
              file.encoding === 'none' && /^[a-f0-9]{40}$/.test(file.sha ?? '')
                ? await request(`https://api.github.com/repos/${repo.repository}/git/blobs/${file.sha}`)
                : file;
            if (body.encoding !== 'base64' || typeof body.content !== 'string') fail('Unsupported backlog response');
            const text = Buffer.from(body.content, 'base64').toString('utf8');
            for (const [id, record] of records(text, repo.id, path, path !== backlog)) loaded.set(id, record);
          }
        } else {
          if (!existsSync(base)) fail('checkout unavailable');
          const origin = git(base, 'remote', 'get-url', 'origin');
          const canonical = origin
            ?.replace(/\.git$/, '')
            .match(/^(?:https?:\/\/github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)([^/]+\/[^/]+)$/)?.[1];
          if (!canonical || canonical.toLowerCase() !== repo.repository.toLowerCase())
            fail('checkout origin does not match the declared repository');
          if (resolve(git(base, 'rev-parse', '--show-toplevel') ?? '') !== base)
            fail('path must name the repository root');
          revision = git(base, 'rev-parse', 'HEAD');
          dirty = Boolean(git(base, 'status', '--porcelain'));
          const expected = repo.id === coordinatorId ? revision : git(base, 'rev-parse', repo.ref);
          if (!expected || expected !== revision)
            fail('checkout HEAD differs from the declared ref; refresh/check out the requested ref explicitly');
          built = builtViews(
            dirty && existsSync(resolve(base, '.harness.json'))
              ? readFileSync(resolve(base, '.harness.json'), 'utf8')
              : git(base, 'show', `${revision}:.harness.json`),
            revision,
          );
          let builtView = null;
          if (built) {
            // The publication of exactly this commit, as last fetched; else a rebuild from the sources at this commit
            // with this coordinator's own copied tool, in memory: the component checkout is never written.
            const found =
              dirty || built.views === 'live'
                ? null
                : git(
                    base,
                    'log',
                    '--format=%H',
                    '-1',
                    '--fixed-strings',
                    `--grep=Backlog views for ${revision}`,
                    `refs/remotes/origin/${VIEWS_BRANCH}`,
                  );
            if (
              found &&
              publishedFor(git(base, 'log', '-1', '--format=%B', found) ?? '', revision) &&
              git(base, 'diff', '--quiet', revision, found, '--', '.', `:!${backlog}`) !== null &&
              git(base, 'cat-file', '-e', `${found}:${backlog}`) !== null
            ) {
              builtView = git(base, 'show', `${found}:${backlog}`);
              view = `view published on ${VIEWS_BRANCH} at ${found.slice(0, 12)}`;
            } else {
              const tool = resolve(dirname(fileURLToPath(import.meta.url)), 'work-items.mjs');
              if (!existsSync(tool))
                fail(
                  `built views: no publication of ${revision} on ${VIEWS_BRANCH} and no tools/work-items.mjs in the coordinator to rebuild it`,
                );
              builtView = (await import(pathToFileURL(tool).href)).builtLedger(base);
              view = `view rebuilt from sources at ${revision.slice(0, 12)}${dirty ? ' (local changes)' : ''}`;
            }
            if (typeof builtView !== 'string') fail('built views: the view could not be obtained');
          }
          for (const path of paths) {
            const file = safeFile(base, path);
            const content =
              built && path === backlog
                ? builtView
                : dirty
                  ? readFileSync(file, 'utf8')
                  : git(base, 'show', `${revision}:${path}`);
            if (content === null) fail(`Committed source unavailable: ${path}`);
            for (const [id, record] of records(content, repo.id, path, path !== backlog)) loaded.set(id, record);
          }
        }
        results.push({
          ...repo,
          records: loaded,
          revision,
          dirty,
          available: true,
          built,
          view,
        });
      } catch (e) {
        problems.push(`${repo.id}: ${e.message}`);
        results.push({ ...repo, records: new Map(), available: false });
      }
    }
    const coordinator = results[0];
    for (const record of coordinator.records.values())
      for (const ref of record.refs) {
        const [owner, id] = ref.split(':');
        const repo = results.find((r) => r.id === owner);
        if (!repo || owner === coordinator.id)
          problems.push(`${coordinator.id}:${record.id}: unknown component ${owner}`);
        else if (repo.available && !repo.records.has(id))
          problems.push(
            `${coordinator.id}:${record.id}: missing ${ref} (closed/archived? reconcile the link with the owning repository)`,
          );
      }
    if (args.includes('--json'))
      // F-095-T03: what the reader keeps, per repository, for tests and other readers.
      console.log(
        JSON.stringify(
          {
            name: s.name,
            order,
            repositories: results.map((r) => ({
              id: r.id,
              repository: r.repository,
              available: r.available,
              revision: r.revision ?? null,
              dirty: r.dirty ?? false,
              view: r.view ?? null,
              // eslint-disable-next-line no-unused-vars -- the record's text fields stay out of the JSON
              records: [...r.records.values()].map(({ prose, action, ...kept }) => kept),
            })),
            problems,
          },
          null,
          2,
        ),
      );
    else
      console.log(`Solution ${s.name}: ${all.length} repository sources; ${problems.length} source/link problem(s).`);
    if (problems.length) {
      problems.forEach((p) => console.error(p));
      process.exitCode = 1;
    }
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}
