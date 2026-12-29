// F-173-T18: how much of core/tools the tests run. Most tests copy a tool into a temporary project and start it there, so
// a coverage reporter sees files that are gone and none of ours. Here every process writes its raw V8 coverage
// (NODE_V8_COVERAGE=<folder>), and a script counts for core/tools/<name> when it has that name and that length. Lines
// and functions only; V8's block ranges differ from run to run, so there is no honest branch count.
//   NODE_V8_COVERAGE=<folder> npm run test:tools && node tools/coverage-v8.mjs <folder>
// writes coverage.summary for tools/coverage-table.mjs, which holds it to docs/agents/coverage.json.
import { mkdirSync, readFileSync, readdirSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const metric = (total, covered) => ({ total, covered, skipped: 0, pct: total ? (100 * covered) / total : 100 });

/** Marks what one process ran of a script: the innermost range of each character decides. */
export function mark(ran, functions) {
  const here = new Uint8Array(ran.length);
  const ranges = functions.flatMap((f) => f.ranges);
  // outer ranges first; V8 nests them, never crosses them
  ranges.sort((a, b) => a.startOffset - b.startOffset || b.endOffset - a.endOffset);
  for (const { startOffset, endOffset, count } of ranges) here.fill(count ? 1 : 0, startOffset, endOffset);
  for (let i = 0; i < ran.length; i++) ran[i] |= here[i];
}

/** { path: summary } for the sources, from the raw coverage files. `sources`: { name: { path, text } }. */
export function summarize(reports, sources) {
  const seen = Object.fromEntries(
    Object.entries(sources).map(([name, { text }]) => [
      name,
      { ran: new Uint8Array(text.length), functions: new Map() },
    ]),
  );
  for (const { result } of reports)
    for (const { url, functions } of result) {
      const name = url.split('/').at(-1).split('?')[0];
      const source = Object.hasOwn(sources, name) && sources[name];
      const whole = Math.max(0, ...functions.flatMap((f) => f.ranges.map((r) => r.endOffset)));
      if (!source || !url.startsWith('file:') || whole !== source.text.length) continue;
      mark(seen[name].ran, functions);
      for (const f of functions) {
        if (!f.functionName) continue;
        const key = `${f.functionName}:${f.ranges[0].startOffset}`;
        seen[name].functions.set(key, seen[name].functions.get(key) || f.ranges[0].count > 0);
      }
    }
  const out = {};
  for (const [name, { path, text }] of Object.entries(sources)) {
    let at = 0,
      total = 0,
      covered = 0;
    for (const line of text.split('\n')) {
      const code = line.trim();
      if (code && !code.startsWith('//') && !/^[)\]};,]+$/.test(code)) {
        total++;
        const from = at + line.indexOf(code);
        if (seen[name].ran.subarray(from, from + code.length).some(Boolean)) covered++;
      }
      at += line.length + 1;
    }
    const functions = [...seen[name].functions.values()];
    const lines = metric(total, covered);
    out[path] = {
      lines,
      statements: lines,
      functions: metric(functions.length, functions.filter(Boolean).length),
      branches: metric(0, 0),
    };
  }
  return out;
}

function* reportsIn(folder) {
  for (const f of readdirSync(folder)) {
    if (!f.startsWith('coverage-')) continue;
    try {
      yield JSON.parse(readFileSync(join(folder, f), 'utf8'));
    } catch {
      // a process that was killed leaves half a file
    }
  }
}

if (realpathSync(process.argv[1] ?? '') === realpathSync(fileURLToPath(import.meta.url))) {
  const root = fileURLToPath(new URL('..', import.meta.url));
  const sources = Object.fromEntries(
    readdirSync(join(root, 'core/tools'))
      .filter((f) => f.endsWith('.mjs'))
      .map((f) => [f, { path: `core/tools/${f}`, text: readFileSync(join(root, 'core/tools', f), 'utf8') }]),
  );
  const { summary } = JSON.parse(readFileSync(join(root, '.harness.json'), 'utf8')).coverage;
  const files = summarize(reportsIn(process.argv[2]), sources);
  mkdirSync(dirname(join(root, summary)), { recursive: true });
  const absolute = Object.entries(files).map(([path, m]) => [join(root, path), m]);
  writeFileSync(join(root, summary), JSON.stringify(Object.fromEntries(absolute)));
  const none = Object.entries(files).filter(([, m]) => !m.lines.covered);
  console.log(
    `Coverage: ${absolute.length} tools read${none.length ? `; never run: ${none.map(([p]) => p).join(', ')}` : ''}.`,
  );
}
