// F-173-T39: the mistakes a reader found in finished steps; check:work (work-items.mjs) refuses each on a step the
// branch adds or changes. Copied from the project harness `core/tools/`.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, posix } from 'node:path';

// The newest dated acceptance line is the step's evidence.
// ctx.exists(path): is it a file of the repository; ctx.parentArchived: the record is closed into docs/archive.
// No work: nothing, none, the CI and the merge.
const CI_MERGE = String.raw`(?:the )?(?:green )?CI(?: and (?:the )?merge)?|(?:the )?merge(?: on (?:green )?CI)?`;
const LEFT_WORK = new RegExp(
  String.raw`(?<!\bthe )\b(?:[Ll]eft|Open): *(?!(?:${CI_MERGE}|[Nn]othing|[Nn]one)\.?(?:$|\s*\d{4}-))(\S.*)`,
);
// F-173-T96: what to do about hours and work that do not fit "implemented".
const DO =
  'when only somebody else\'s check is left: "Left: CI" or nothing, and agentHours to 0; when a builder has work: the status "planned", with what it takes';
// The path of a picture after "approved" or "mock", without the backticks, brackets or quotes round it.
const PICTURE = /\b(?:approved|mock)\b[^\n]*?([^\s`'"‘’“”()[\]<>]+\.(?:png|jpe?g|webp|gif|svg))\b/i;
/** A line where each Markdown link is its target: its text may be the file name alone. */
const targets = (line) => line.replace(/\[[^\]]*\]\(\s*<?([^\s)>]+)[^)]*\)/g, ' $1 ');
/** Does the step `id` wait on what the line names: its id stands in the line, or its title holds each word of the thing.
 * A step of another repository has no title here, and a thing without a name ("it") fits any: both are taken. */
function waitsOn(id, thing, line, tasks) {
  if (line.includes(id.split(':').at(-1))) return true;
  const title = (tasks ?? []).find((s) => s.id === id)?.title?.toLowerCase();
  const words = thing
    .toLowerCase()
    .split(/\W+/)
    .filter((w) => w.length > 3);
  return !title || words.every((w) => title.includes(w));
}
const QUOTED = /"[^"]*"|“[^”]*”/g;
const TO_OWNER = /\b(?:owner question|question (?:to|for) the owner|ask(?:s|ed|ing)? the owner)\b[^.?!"“]*$/i;
/** Does a line ask the owner something: the sentences with the owner in them that are a question. The owner's own words,
 * in quotation marks, are none; a quotation that a question to the owner opens is one. */
const questions = (line) =>
  line
    .replace(QUOTED, (q, at) => (TO_OWNER.test(line.slice(0, at)) ? q : ' '))
    .split(/(?<=[.?!])\s+/)
    .filter((s) => /\bowner\b/i.test(s) && /\?["”'’)\]]*(?:\s|$)/.test(s));
const DAY = /^\d{4}-\d{2}-\d{2}\b/;
// an answer the owner gave: nothing before the verb denies it or puts it off, and something other than nothing follows
const GAVE =
  /^(.*?\bowner\b.*?)\b(?:answered|said|decided|chose|approved|confirmed)\b(?!\W*(?:nothing|nobody|not yet|no word)\b)/i;
const NOT_GIVEN =
  /n['’]t\b|\b(?:not|never|no|nobody|nothing|none|neither|without|yet|until|unless|once|when|if|whether|before|after|as soon as|will|would|should|must|may|might|can|could|wait(?:s|ing)?|what|which)\b/i;
const NO_MATTER = new Set(
  'about answer answered question owner does should would could want wants wanted need needs have this that these those with from what which when where whether there then than them they will first also only skipped built missing'.split(
    ' ',
  ),
);
/** The words of a sentence that say what it is about. */
const matter = (sentence) =>
  new Set((sentence.toLowerCase().match(/\p{L}{4,}/gu) ?? []).filter((w) => !NO_MATTER.has(w)));
/** Is a later line the owner's answer to this question: a sentence that says so, and that names the question's day or
 * two of the words it is about (one, when it has no more). What the answer means is for the reader. */
const answers = (line, question, asked) =>
  line
    .replace(DAY, '')
    .split(/(?<=[.?!])\s+/)
    .some((s) => {
      const before = GAVE.exec(s)?.[1];
      if (before === undefined || NOT_GIVEN.test(before) || /\?\s*$/.test(s)) return false;
      const about = matter(question);
      const shared = [...matter(s)].filter((w) => about.has(w)).length;
      return s.includes(asked) || (about.size > 0 && shared >= Math.min(2, about.size));
    });
export function finishedStepMistakes(t, ctx = {}) {
  const found = [];
  const lines = (t.acceptance ?? []).filter((a) => /^\d{4}-\d{2}-\d{2}\b/.test(a));
  const newest = lines.length ? lines.reduce((a, b) => (b.slice(0, 10) >= a.slice(0, 10) ? b : a)) : '';
  const settledStep = ['verified', 'closed'].includes(t.status);
  if (ctx.parentArchived && !settledStep)
    found.push(`${t.id}: open, and ${t.parent} is archived: reopen the record or open a new one`);
  // F-173-T84: a question to the owner (open steps too) needs both fields, or a step of its own that asks it.
  const asks = (s) => s.effort?.ownerKind && s.ownerLink;
  const askedElsewhere = (ctx.tasks ?? []).some((s) => s.id !== t.id && s.parent === t.parent && asks(s));
  const settled = (q, i) => lines.slice(i + 1).some((l) => answers(l, q, DAY.exec(lines[i])[0]));
  if (lines.some((l, i) => questions(l).some((q) => !settled(q, i))) && !asks(t) && !askedElsewhere)
    found.push(
      `${t.id}: asks the owner a question in prose: give the step effort.ownerKind and ownerLink, or a step of its own; when it was answered, a later line "the owner answered: …" that names what was asked, or its day`,
    );
  if (t.status !== 'implemented' && !settledStep) return found;
  const left = LEFT_WORK.test(newest);
  if (t.status === 'implemented' && newest) {
    if (left)
      found.push(
        `${t.id}: implemented, and its newest dated line still says "Left:" or "Open:" with work after it: ${DO}`,
      );
    const hours = t.effort?.agentHours ?? 0;
    if (hours > 0 && !left) found.push(`${t.id}: implemented with ${hours} agent hours and nothing left: ${DO}`);
    if (hours === 0 && left && !(t.effort?.ownerHours > 0))
      found.push(`${t.id}: implemented with 0 agent hours and work left: ${DO}`);
  }
  for (const line of lines) {
    const once = /\bonce ([^.,;"]+?) (?:ships|is shipped)\b/i.exec(line)?.[1];
    if (once && !(t.dependsOn ?? []).some((id) => waitsOn(id, once, line, ctx.tasks)))
      found.push(`${t.id}: says it uses something once that ships, and no step waits on it in dependsOn`);
    const picture = PICTURE.exec(targets(line))?.[1];
    if (picture && (/^(?:[a-z]+:|\/|~|\.\.)/i.test(picture) || !(ctx.exists ?? (() => true))(picture)))
      found.push(
        `${t.id}: the approved picture ${picture} is not a file of the repository: commit it and cite its path`,
      );
  }
  return found;
}
// The steps this branch adds or changes, against the merge base: committed, not committed and new. Every step when git
// cannot say. Two questions for all steps together: one for each took 90 seconds in a project with many.
function changedSteps(root, config, tasks) {
  const git = (...a) => spawnSync('git', a, { cwd: root, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  const base = git('merge-base', 'HEAD', 'origin/main');
  if (base.status !== 0 || !base.stdout.trim()) return tasks;
  const lists = [
    git('diff', '--name-only', '--no-renames', '--relative', '-z', base.stdout.trim(), '--', config.tasks),
    git('ls-files', '--others', '-z', '--', config.tasks),
  ];
  if (lists.some((l) => l.status !== 0)) return tasks;
  const changed = new Set(lists.flatMap((l) => l.stdout.split('\0')));
  return tasks.filter((t) => changed.has(posix.join(config.tasks, `${t.id}.json`)));
}
function finishedStepErrors(root, config, tasks) {
  const archiveDir = join(root, 'docs/archive');
  const archives = (existsSync(archiveDir) ? readdirSync(archiveDir) : [])
    .filter((f) => /^backlog-\d{4}\.md$/.test(f))
    .map((f) => readFileSync(join(archiveDir, f), 'utf8'));
  const archived = (id) =>
    !existsSync(join(root, config.records, `${id}.json`)) &&
    !existsSync(join(root, config.records, `${id}.md`)) &&
    archives.some((text) => new RegExp(`^#{2,4} .*\\b${id}(?![\\w-])`, 'm').test(text));
  return changedSteps(root, config, tasks).flatMap((t) =>
    finishedStepMistakes(t, { parentArchived: archived(t.parent), exists: (p) => existsSync(join(root, p)), tasks }),
  );
}
/** Refuses a finished step that still has hours, and the mistakes of the steps this branch adds or changes. */
export function refuseMistakes(root, config, tasks) {
  // B-043: a verified or closed step has no remaining work; hours left on it keep counting in the totals.
  const doneWithHours = tasks
    .filter(
      (t) =>
        ['verified', 'closed'].includes(t.status) &&
        ((t.effort?.agentHours ?? 0) > 0 || (t.effort?.ownerHours ?? 0) > 0 || (t.effort?.days ?? 0) > 0),
    )
    .map((t) => t.id);
  if (doneWithHours.length)
    throw Error(
      `${doneWithHours.join(', ')}: verified or closed with remaining effort; set agentHours, ownerHours and days to 0 and record the actual (BACKLOG-RULES, estimates)`,
    );
  const finished = finishedStepErrors(root, config, tasks);
  if (finished.length) throw Error(finished.join('\n'));
}

// a bot closes a step on its green merge: it knows no hours, and may change nothing but the step
export const byBot = (t) =>
  /derived closing|closed by NERV \(closing sweep\)/i.test(`${t.effort?.basis} ${(t.acceptance ?? []).join(' ')}`);

/** An answer that is put off is no answer. */
export const putOff = (text) => /\b(?:later|todo|tbd|not yet)\b/i.test(text ?? '');
const words = (text, n) => (String(text ?? '').match(/\p{L}{2,}/gu) ?? []).length >= n;

const heading = /^### (?:<a id="[^"]*"><\/a>)?(?:\[[^\w[]* ?)?([BF]-\d+)(?:\]\(#top\))?\s*$/m;
/** Records an archive holds in `now` and did not in `before`: a bug names its test, a P1 record its review. */
export function closedWithoutProof(before, now, exists = () => true) {
  const blocks = (text) => text.split(/^(?=### )/m).filter((b) => heading.test(b.split('\n')[0]));
  const name = (b) => heading.exec(b.split('\n')[0])[1];
  const old = new Set(blocks(before).map(name)); // one that is mended there was closed before
  const SAYS = String.raw`(?:\*\*)?:(?:\*\*)?\s*\p{L}*[^\s…<]\S*[^\n]*`;
  // F-173-T41: the answer begins its line or sentence, and every such line is read: one of them holds the proof. Only
  // where there is none, the first place in the text that says it counts, such as "independent review: …"; so a title
  // ("Flaky browser test: …") hides no answer, and other prose hides none that is put off.
  const holds = (block, label, fine) => {
    const answers = block.match(new RegExp(`(?:^[\\s>*|-]*|[.;(|]\\s*\\**)(?:No )?${label}${SAYS}`, 'gimu'));
    const said = answers ?? block.match(new RegExp(`(?:^|[\\s;(*|])(?:No )?${label}${SAYS}`, 'iu'))?.slice(0, 1) ?? [];
    return said.some((text) => (/^\W*No /i.test(text) ? words(text, 5) && !putOff(text) : fine(text)));
  };
  const paths = (text) => text.match(/[\w/.-]+\.\w{2,4}\b/g) ?? [];
  return blocks(now)
    .filter((b) => !old.has(name(b)))
    .flatMap((b) => {
      const id = name(b);
      const p1 = /^\|[^|\n]*\|[^|\n]*P1[^|\n]*\| Closed \|/m.test(b);
      return [
        id.startsWith('B') &&
          !holds(b, 'Test', (text) => paths(text).some(exists)) &&
          `${id} is closed without its test: "Test: <path>", or "No test: why none can show the bug", in its evidence`,
        p1 &&
          !holds(b, 'Review', (text) => words(text, 3) && !putOff(text)) &&
          `${id} (P1) is closed without its review: "Review: …", or "No review: why"`,
      ].filter(Boolean);
    });
}
