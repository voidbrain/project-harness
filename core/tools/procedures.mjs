// F-173-T23: what stands behind each instruction of a procedure page (docs/agents, docs/backlog, docs/BACKLOG-RULES.md).
// Copied from the project harness `core/tools/`. An instruction is a paragraph, a list item or a table row. Its answer is
// under "procedures" in tools/rules-enforced.json (the harness's pages) or docs/rules-enforced.json (the project's own):
// check (the tool that refuses a breach), judgement (who decides), text (no instruction, and why), or open (a script
// could refuse it, none does): "openProcedures" counts those and only goes down. `check:rules` runs this.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const words = (text, n) => (String(text ?? '').match(/\p{L}{2,}/gu) ?? []).length >= n;
const json = (path) => (existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : {});

/** Each paragraph, list item and table row of a page, on one line, with the line it starts on. */
export function instructionsOf(page) {
  const out = [];
  let fence = false,
    now = null;
  const end = () => {
    if (now) out.push(now);
    now = null;
  };
  // a comment keeps its line breaks, so the line numbers hold
  const lines = page.replace(/<!--[\s\S]*?-->/g, (c) => c.replace(/[^\n]/g, '')).split('\n');
  lines.forEach((line, i) => {
    if (/^\s*(?:```|~~~)/.test(line)) {
      end();
      fence = !fence;
      return;
    }
    if (fence) return;
    if (!line.trim() || /^#{1,6}\s/.test(line) || /^\s*\|[\s:|-]+$/.test(line)) return end();
    if (/^\s*(?:(?:[-*]|\d+\.)\s|\|)/.test(line)) end();
    if (now) now.text += ` ${line.trim()}`;
    else now = { line: i + 1, text: line.trim() };
  });
  end();
  return out;
}
export const instructionId = (text) => createHash('sha1').update(text).digest('hex').slice(0, 8);

/** The answers of every instruction on these pages, and what is wrong with them. */
export function procedureAnswers(root, pages, { before } = {}) {
  const template = json(join(root, 'tools/rules-enforced.json'));
  const shared = template.procedures ?? {};
  const mine = json(join(root, 'docs/rules-enforced.json'));
  const own = mine.procedures ?? {};
  const problems = [],
    list = [],
    seen = new Set();
  for (const file of pages)
    for (const { line, text } of instructionsOf(readFileSync(join(root, file), 'utf8'))) {
      const id = instructionId(text);
      if (seen.has(id)) continue;
      seen.add(id);
      const entry = own[id] ?? shared[id];
      list.push({ id, file, line, text, entry });
      const say = (what) => problems.push(`${file}:${line}: ${what} [${id}] ${text.slice(0, 110)}`);
      if (!entry) {
        say('nothing stands behind this instruction (docs/rules-enforced.json, "procedures"):');
        continue;
      }
      if (own[id] && shared[id]?.by === 'check' && entry.by !== 'check')
        say('the harness has a check for this instruction, and the answer here is weaker:');
      if (entry.by === 'check') {
        // the harness's answers name its own tools, proven there; a project may not have the tool's part of the stack
        if (own[id] && !(entry.check && existsSync(join(root, entry.check))))
          say(`its check ${entry.check} does not exist:`);
      } else if (entry.by === 'judgement') {
        if (!words(entry.who, 2)) say('it names nobody who decides (who):');
      } else if (entry.by === 'text') {
        if (!words(entry.why, 3)) say('it says "no instruction" without a reason (why):');
      } else if (entry.by === 'open') {
        if (!words(entry.why, 3)) say('it is open without a word about the check to write (why):');
      } else say('by must be check, judgement, open or text:');
    }
  for (const [id, entry] of Object.entries(own))
    if (!seen.has(id))
      problems.push(`docs/rules-enforced.json: ${id}: its instruction is gone or reworded: ${entry.rule ?? ''}`);
  const left = Object.values(shared).filter((e) => e.by === 'open').length;
  if (left !== (template.openProcedures ?? 0))
    problems.push(
      `tools/rules-enforced.json: "openProcedures" says ${template.openProcedures ?? 0}, there are ${left}`,
    );
  const open = Object.values(own).filter((e) => e.by === 'open').length,
    allowed = mine.openProcedures ?? 0;
  if (open > allowed)
    problems.push(
      `docs/rules-enforced.json: ${open} open instruction(s), ${allowed} allowed: a new instruction comes with its check or with who judges it`,
    );
  if (open < allowed) problems.push(`docs/rules-enforced.json: lower "openProcedures" to ${open}`);
  if (before && allowed > (before.openProcedures ?? 0))
    problems.push(`docs/rules-enforced.json: "openProcedures" rose to ${allowed}: it only goes down`);
  const count = (by) => list.filter((l) => l.entry?.by === by).length;
  return {
    problems,
    list,
    count: {
      instructions: seen.size,
      check: count('check'),
      judgement: count('judgement'),
      open: count('open'),
      text: count('text'),
    },
  };
}
