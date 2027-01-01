// F-174-T04: what a command starts that does not stand in its line: the commands of a shell script, of a script of
// package.json, or those a node or Python program starts by name. guard.mjs asks it for heavy runs and linked installs.
// It reads files and runs nothing, so a command that a program puts together while it runs is not seen. Copied from the
// project harness `core/tools/`.
import { readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { isHeavy, MANAGER, scriptsOf, skipsLine, VALUED } from './heavy.mjs';
import { located, QUEUE, scriptOf, startOf, words, written } from './shell-words.mjs';

// A program that starts another names it in a call, with its arguments as text
const CALL =
  /(?:\b(?:execSync|execFileSync|execFile|spawnSync|spawn|check_call|check_output|Popen|popen|system)|(?<![.\w])exec|child_process['"]\)\.exec|\b\w+\.(?:run|call)(?=\(\s*\[))\(\s*/g;
const TEXT = /^\s*,?\s*\[?\s*(?:"((?:\\.|[^"\\\n])*)"|'((?:\\.|[^'\\\n])*)'|`([^`$]*)`)\s*/;
/** The commands that the text of a program starts by name. */
function callsOf(text) {
  const code = text.replace(/^\s*(?:\/\/|\*|#).*$/gm, '');
  return [...code.matchAll(CALL)].flatMap(({ 0: call, index }) => {
    let rest = code.slice(index + call.length, index + call.length + 2000);
    const list = [];
    const own = /^\[?\s*(?:process\.execPath|sys\.executable)\b/.exec(rest);
    const name = own ? null : /^([A-Za-z_]\w*)\s*,/.exec(rest);
    if (own) list.push('node');
    else if (name) {
      // const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm'
      const set = new RegExp(`\\b${name[1]}\\s*=\\s*([^;\\n]*)`).exec(code)?.[1] ?? '';
      const said = [...set.matchAll(/['"]([\w./-]+)['"]/g)].at(-1)?.[1];
      if (!said) return [];
      list.push(said);
    }
    if (list.length) rest = rest.slice((own ?? name)[0].length);
    for (let m; (m = TEXT.exec(rest)); rest = rest.slice(m[0].length)) {
      list.push((m[1] ?? m[2] ?? m[3]).replace(/\\(.)/g, '$1'));
      if (/^\s*[\])]/.test(rest.slice(m[0].length))) break;
    }
    if (list[0]) list[0] = list[0].replace(/\.cmd$/, '');
    // node --test with files that only the running program knows: it may be one, so it is no suite
    if (list.includes('--test') && /^\s*,?\s*(?:\.\.\.|[A-Za-z_$])/.test(rest)) return [];
    return list.length === 1 && /\s/.test(list[0]) ? words(list[0]) : list.length ? [list] : [];
  });
}
/** What a command starts that stands elsewhere than in the line: the commands of a script, of a package's script, or of
 * the text of a program (`code`), as far as it can be read. `made`: files that the line itself writes first. */
function startedBy({ w, dir, reads }, made) {
  const at = startOf(w),
    tool = w[at]?.split('/').pop() ?? '',
    rest = w.slice(at + 1),
    none = { commands: [], code: '' };
  if (!dir || !tool || w.slice(0, at).some((x) => QUEUE.test(x))) return none;
  const file = (name) => {
    const path = name && resolve(dir, name);
    if (!path) return '';
    if (made.has(path)) return made.get(path);
    try {
      const size = statSync(path, { throwIfNoEntry: false });
      return size?.isFile() && size.size < 1_000_000 ? readFileSync(path, 'utf8') : '';
    } catch {
      return ''; // a text that is no name of a file, or a file this session may not read
    }
  };
  const script = (text) => ({ commands: located(text, dir), code: '' });
  const program = (text) => ({ commands: callsOf(text).map((x) => ({ w: x, dir })), code: text });
  if (reads) return script(file(reads));
  if (/^(?:source|\.)$/.test(w[at])) return script(file(rest[0]));
  // one word handed over is a command by itself: bash -c ./run.sh
  if (w[at] === 'eval') return /\s/.test(rest[0] ?? '') ? none : { commands: [{ w: rest, dir }], code: '' };
  if (/^(?:ba|z|da|k)?sh$/.test(tool)) {
    const name = scriptOf(rest);
    if (name !== null) return script(file(name));
    const one = rest[rest.findIndex((x) => /^-\w*c$/.test(x)) + 1] ?? '';
    return one && !/\s/.test(one) ? { commands: [{ w: [one], dir }], code: '' } : none;
  }
  if (/^(?:node|python[\d.]*)$/.test(tool)) {
    const given = rest.findIndex((x) => (tool === 'node' ? /^(?:-e|-p|-pe|--eval|--print)$/ : /^-\w*c$/).test(x));
    if (given >= 0) return program(rest[given + 1] ?? '');
    // tests: isHeavy says which; `-`: the program comes as input, and what follows is its own
    if (rest.some((x) => /^(?:--test|-m|-)$/.test(x))) return none;
    return program(file(rest.find((x, i) => !x.startsWith('-') && !VALUED.node.test(rest[i - 1]))));
  }
  if (MANAGER.test(tool)) {
    const [verb, name] = rest.filter((x, i) => !x.startsWith('-') && !VALUED[tool].test(rest[i - 1]));
    const [from, scripts] = scriptsOf(dir);
    const asked = /^run(-script)?$/.test(verb) ? name : tool === 'npm' ? '' : verb;
    const texts = [`pre${asked}`, asked, `post${asked}`].map((n) => (Object.hasOwn(scripts, n) ? scripts[n] : ''));
    return { commands: texts.flatMap((text) => located(text, from)), code: '' };
  }
  if (!w[at].includes('/')) return none;
  const text = file(w[at]),
    by = /^#!.*?\b(node|python|sh|bash|zsh|dash|ksh)\b/.exec(text)?.[1];
  return /^(?:node|python)$/.test(by) ? program(text) : by || /\.sh$/.test(tool) ? script(text) : none;
}
/** The first command that `finds` names among those that a command starts out of sight, or undefined. `finds` is asked
 * with the words of one, and with the text of a program. */
function outOfSight(command, finds, made, depth = 0) {
  const { commands, code } = startedBy(command, made);
  if (code && finds.code?.(code)) return command.w;
  const skips = finds.line?.(commands.map((c) => c.w));
  if (skips) return skips;
  for (const c of commands) {
    const found = finds.words(c.w) ? c.w : depth < 4 && outOfSight(c, finds, made, depth + 1);
    if (found) return found;
  }
  return undefined;
}
const LINK = /\bsymlink(?:Sync|_to)?\s*\(/g;
const INSTALL = /(?:^|[/'"`])node_modules\/?['"`]/;
/** Whether the text of a program links an install: a call that makes a link names one itself, or a name that the program
 * gives to one. A program that makes a temporary folder of its own tries something there, and is left alone. */
function linksOne(code) {
  if (/\bmkdtemp/.test(code)) return false;
  return [...code.matchAll(LINK)].some(({ 0: call, index }) => {
    const from = index + call.length;
    let to = from;
    for (let deep = 1; to < code.length && to < from + 1000; to++) {
      if (code[to] === '(') deep++;
      else if (code[to] === ')' && !--deep) break;
    }
    const given = code.slice(from, to);
    const named = (given.match(/(?<![.\w'"`/])[A-Za-z_]\w*(?!\s*\()/g) ?? []).some((name) =>
      INSTALL.test(new RegExp(`(?<![.\\w])${name}\\s*=\\s*([^;\\n[{]*)`).exec(code)?.[1] ?? ''),
    );
    return named || INSTALL.test(given);
  });
}
const SERVER = /(?:^|[/.-])(?:serve|server)\.[cm]?[jt]s$|^http\.server$/;
/** Whether a command stays until somebody ends it: a watcher, or a server. It has no turn in the line of heavy runs. */
export function stays(w) {
  const at = startOf(w),
    tool = w[at]?.split('/').pop() ?? '',
    rest = w.slice(at + 1);
  if (rest.some((x, i) => /^--watch(?:=true)?$/.test(x) && rest[i + 1] !== 'false')) return true;
  if (MANAGER.test(tool)) {
    const [verb, name] = rest.filter((x, i) => !x.startsWith('-') && !VALUED[tool].test(rest[i - 1]));
    return /^(?:start|serve|dev|preview)(?::|$)/.test((verb === 'run' ? name : verb) ?? '');
  }
  if (tool === 'ng') return rest[0] === 'serve';
  return (
    /^(?:vite|nodemon|http-server|serve)$/.test(tool) ||
    (/^(?:node|python[\d.]*)$/.test(tool) && rest.some((x) => SERVER.test(x)))
  );
}
/** Of a command line: each command that starts a heavy run, or links an install, out of sight: { w, heavy, links, waits }.
 * `failed` takes the commands that could not be read, and why: one failed reading leaves the others as they are. */
export function hidden(line, cwd, linksInstall, failed = []) {
  const all = located(line, cwd),
    made = written(all);
  return all.flatMap((c) => {
    try {
      const heavy = isHeavy(c.w) ? undefined : outOfSight(c, { words: isHeavy, line: skipsLine }, made);
      const links = outOfSight(c, { words: linksInstall, code: linksOne }, made);
      const waits = Boolean(heavy && outOfSight(c, { words: stays }, made));
      return heavy || links ? [{ w: c.w, heavy, links, waits }] : [];
    } catch (e) {
      failed.push([c.w, e.message]);
      return [];
    }
  });
}
