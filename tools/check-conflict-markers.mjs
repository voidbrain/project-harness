// F-107-T01: fails when a tracked file still holds merge conflict markers (ported from nerv's B-089, where markers reached
// pushed branches twice while every other check passed). A block inside a Markdown fence whose info string has
// `conflict-example` is documentation and is skipped; binary files are skipped.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** Lines (1-based) that open a conflict block: `<<<<<<< `, then `=======` alone, then `>>>>>>> `, in that order. */
export function conflictLines(text, markdown = false) {
  const lines = text.split(/\r?\n/);
  const example = new Set();
  if (markdown) {
    let fence = null;
    lines.forEach((l, i) => {
      const m = /^(`{3,}|~{3,})(.*)$/.exec(l);
      if (fence) {
        if (m && m[1][0] === fence.mark[0] && m[1].length >= fence.mark.length && !m[2].trim()) fence = null;
        else if (fence.example) example.add(i);
      } else if (m) fence = { mark: m[1], example: /\bconflict-example\b/.test(m[2]) };
    });
  }
  const found = [];
  for (let i = 0; i < lines.length; i++) {
    if (example.has(i) || !/^<{7}( |$)/.test(lines[i])) continue;
    const mid = lines.findIndex((l, j) => j > i && /^={7}$/.test(l));
    const end = mid > 0 ? lines.findIndex((l, j) => j > mid && /^>{7}( |$)/.test(l)) : -1;
    if (end > 0) found.push(i + 1);
  }
  return found;
}

function main() {
  const files = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean);
  const problems = [];
  for (const file of files) {
    let buf;
    try {
      buf = readFileSync(file);
    } catch {
      continue; // deleted in the working tree
    }
    if (buf.includes(0)) continue; // binary
    for (const line of conflictLines(buf.toString('utf8'), /\.md$/i.test(file))) problems.push(`${file}:${line}`);
  }
  if (problems.length) {
    console.error(`Merge conflict markers in tracked files: ${problems.join(', ')}. Resolve them before committing.`);
    return 1;
  }
  console.log(`No conflict markers in ${files.length} tracked files.`);
  return 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.exitCode = main();
