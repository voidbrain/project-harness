// "NERV first" (owner, 2026-12-30): a decision is written in the project or in NERV, and an assistant's own note only
// links to it. Everything here is invented, the home folder too. Run with: npm run test:tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { core, env, guard, write } from './guard-fixture.mjs';

/** An invented home with a solution of three projects; the session works in Shop. */
function home(t) {
  const dir = mkdtempSync(join(tmpdir(), 'harness notes '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const all = join(dir, 'Projects'),
    shop = join(all, 'Shop'),
    memory = join(dir, '.claude/projects/-Projects/memory');
  write(all, {
    'Shop/.harness.json': '{"guard":{"privateFolder":"~"}}', // F-173-T44: a document in this home is inside
    'Shop/docs/decisions/prices.md': '# Prices\n',
    'NERV/.harness.json': '{}',
    'NERV/docs/decisions/standing-decisions.md': '# Standing decisions\n',
    'NERV/docs/work/tasks/F-256-T23.json': '{}',
    'Shop/docs/archive/backlog-2026.md': '# Closed\n\n### B-001\n\nDone.\n',
    'bricks/.harness.json': '{}',
  });
  for (const f of ['guard.mjs', 'shell-words.mjs', 'heavy.mjs', 'out-of-sight.mjs', 'own-notes.mjs', 'inside-only.mjs'])
    cpSync(join(core, f), join(shop, 'tools', f));
  const say = (tool_name, tool_input, extra = {}, cwd = shop) =>
    guard(shop, ['claude'], JSON.stringify({ tool_name, tool_input, cwd }), { ...env, HOME: dir, ...extra });
  return {
    dir,
    all,
    shop,
    memory,
    say,
    note: (content, name = 'a.md', extra, cwd) => say('Write', { file_path: join(memory, name), content }, extra, cwd),
    bash: (command, extra, cwd) => say('Bash', { command }, extra, cwd),
  };
}
const refused = (r) => {
  assert.equal(r.code, 2, r.out);
  assert.match(r.out, /NERV docs\/decisions\/standing-decisions\.md, or the project's docs\/decisions/);
  // a private fact is told to stay first, and never sent into a repository
  assert.ok(r.out.indexOf('Private: stays in this note') > 0, r.out);
  assert.ok(
    r.out.indexOf('Private: stays in this note') < r.out.indexOf('docs/decisions/standing-decisions.md'),
    r.out,
  );
  assert.match(r.out, /no private fact in a repository/);
};
const passes = (r) => assert.equal(r.code, 0, r.out);
const PLAN = 'The owner said yes: Shop closes on Sundays.\n';

test('a note that holds a decision is refused, and one that links to it passes', (t) => {
  const { note } = home(t);
  refused(note(PLAN));
  for (const link of [
    'docs/decisions/prices.md',
    'Shop/docs/decisions/prices.md',
    'NERV/docs/decisions/standing-decisions.md',
    'NERV:docs/decisions/standing-decisions.md',
    'nerv:F-256-T23',
    '[the step](Shop:B-001)',
  ])
    passes(note(`${PLAN}See ${link}.\n`));
  for (const none of [
    'docs/decisions/invented.md',
    'nerv:F-256-T99',
    'Shop:B-002',
    'market:docs/decisions/prices.md',
    'Shop/docs/decisions/standing-decisions.md',
    'market:F-001',
    'F-001',
  ])
    refused(note(`${PLAN}See ${none}.\n`));
});
test('a private fact stays in the note with its marked line, also when it names a project', (t) => {
  const { note } = home(t);
  const mark = 'Private: stays in this note.\n';
  for (const fact of [
    'Short answers, no emojis.',
    'The invented lamp in the hall is called Blinky, and Shop is only read on Sundays.',
  ]) {
    passes(note(`---\nname: fact\n---\n\n${mark}\n${fact}\n`));
    refused(note(`${fact}\n`));
  }
  refused(note('This is private: stays in this note or not.\n'));
});
test('the index holds links only', (t) => {
  const { note } = home(t);
  passes(note('# Memory\n\n- [Prices](a.md): where the prices are decided\n', 'MEMORY.md'));
  refused(note('- [Prices](a.md): here\n- Shop closes on Sundays\n', 'MEMORY.md'));
  refused(note(`- [Prices](a.md): ${'and also this, '.repeat(20)}\n`, 'MEMORY.md'));
});
test('an edit is judged by what the note says after it', (t) => {
  const { memory, say } = home(t);
  write(memory, { 'a.md': `${PLAN}See docs/decisions/prices.md.\n` });
  const file_path = join(memory, 'a.md');
  passes(say('Edit', { file_path, old_string: 'Sundays', new_string: 'Mondays' }));
  refused(say('Edit', { file_path, old_string: 'See docs/decisions/prices.md.', new_string: '' }));
  const edits = [{ old_string: 'docs/decisions/prices.md', new_string: 'above' }];
  refused(say('MultiEdit', { file_path, edits }));
});
test('a shell command that writes a note is judged the same way', (t) => {
  const { dir, memory, bash } = home(t);
  write(dir, { 'draft.md': PLAN, 'linked.md': 'See docs/decisions/prices.md.\n' });
  write(memory, { 'old.md': 'See docs/decisions/prices.md.\n', 'bare.md': PLAN });
  const at = '~/.claude/projects/-Projects/memory';
  for (const command of [
    `echo "${PLAN.trim()}" > ${at}/a.md`,
    `cat > ${at}/a.md <<'EOF'\n${PLAN}EOF`,
    `cat <<'EOF' >> "${memory}/a.md"\n${PLAN}EOF`,
    `M=${at}; printf 'Shop closes' > $M/a.md`,
    `cd ${at} && echo closed > a.md`,
    `cp ~/draft.md ${at}/a.md`,
    `mv ~/draft.md ${at}/`,
    `echo closed | tee -a ${at}/bare.md`,
    `sed -i '' 's/Sundays/Mondays/' ${at}/bare.md`,
    `node make.mjs > ${at}/a.md`,
    `bash -c "echo closed > ${at}/a.md"`,
    `echo '- Shop closes' >> ${at}/MEMORY.md`,
    `echo closed > ${at}/a.md # docs/decisions/prices.md`,
    `> ${at}/a.md echo closed`,
  ])
    refused(bash(command));
  for (const command of [
    `echo "Closed: docs/decisions/prices.md" > ${at}/a.md`,
    `cat > ${at}/a.md <<'EOF'\n${PLAN}See nerv:F-256-T23.\nEOF`,
    `cp ~/linked.md ${at}/a.md`,
    `echo more >> ${at}/old.md`,
    `sed -i '' 's/See/Read/' ${at}/old.md`,
    `echo '- [Prices](a.md): decided' >> ${at}/MEMORY.md`,
    `cat ${at}/bare.md > ~/copy.md`,
    `rm ${at}/bare.md`,
    `ls ${at} 2>/dev/null | wc -l`,
  ])
    passes(bash(command));
});
test('it speaks only where it should: our projects, that folder, no approval', (t) => {
  const { all, dir, note, say } = home(t);
  refused(note(PLAN, 'a.md', {}, all)); // the folder that holds the projects
  passes(note(PLAN, 'a.md', { HARNESS_GUARD_ALLOW: 'own-notes' }));
  passes(say('Write', { file_path: join(dir, 'notes/a.md'), content: PLAN }));
  passes(say('Write', { file_path: join(dir, '.claude/projects/-Projects/memory/a.json'), content: '{}' }));
});
