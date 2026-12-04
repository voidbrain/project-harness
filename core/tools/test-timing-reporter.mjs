// F-108-T03: a `node --test` reporter that prints each test file's wall time and the tests that started and never
// finished (a file killed or hung mid-run). The quiet reporter stays the default; add this one beside it, e.g.
//   node --test --test-reporter=./tools/quiet-reporter.mjs --test-reporter-destination=stdout \
//     --test-reporter=./tools/test-timing-reporter.mjs --test-reporter-destination=.test-timing.txt
// Output, one record per line, tab-separated (stable for the F-105 flaky-test column):
//   timing<TAB><milliseconds><TAB><file>
//   unfinished<TAB><file><TAB><test name>
// Files are relative to the working directory. Times are measured as the events arrive, so they are approximate.
import { relative, resolve } from 'node:path';

const where = (file) => (file ? relative(process.cwd(), resolve(file)) || file : '');

export default async function* timingReporter(source) {
  const started = new Map(); // file -> ms when its first test was dequeued
  const finished = new Map(); // file -> ms of its last completed test
  const running = new Map(); // `${file}\0${nesting}\0${name}` -> { file, name }, dequeued and not completed
  for await (const { type, data } of source) {
    const file = where(data?.file);
    if (!file) continue;
    const key = `${file}\0${data.nesting}\0${data.name}`;
    if (type === 'test:dequeue') {
      if (!started.has(file)) started.set(file, Date.now());
      running.set(key, { file, name: data.name });
    } else if (type === 'test:complete') {
      running.delete(key);
      finished.set(file, Date.now());
    }
  }
  for (const [file, at] of [...started].sort(([a], [b]) => a.localeCompare(b)))
    yield `timing\t${Math.max(0, (finished.get(file) ?? at) - at)}\t${file}\n`;
  // a test named after its own file is the file-level wrapper of process isolation, not a test that hung
  for (const { file, name } of [...running.values()].sort((a, b) => a.file.localeCompare(b.file)))
    if (where(name) !== file) yield `unfinished\t${file}\t${name}\n`;
}
