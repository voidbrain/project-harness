// F-173-T79: a page moves with the code it names. Copied from the project harness `core/tools/`; check-instructions.mjs
// runs this rule. A branch that gives a tool or an npm script other options (`--flag`s) while a page names it and the
// page stays as it was is refused, with the page and the line. A tool no page names passes, and so does one whose
// options stay. A line this branch adds that says `page stays true: <the name> …` says why, and lets the page stay.
// (A name that is gone is the rule `page-names-exist`.)
import { normalize } from 'node:path';
import { named, TELLS } from './instruction-pages.mjs';

const OPTION = /(?<![\w-])--[a-z][\w-]*/g;
// what has options of its own: a program, and of TypeScript only one that stands with the tools
const PROGRAM = /\.(?:[cm]?js|py|sh)$|(?:^|\/)(?:tools|scripts)\/.+\.[cm]?ts$/;
const TEST = /(?:^|\/)test-[^/]*$|\.(?:test|spec)\.[^/]*$/;
// not the tool's own: a comment; a command line of another program in a string; the arguments of a call, or a list, whose
// first word is no option (`git('log', '--x')`, `['status', '--x']`); a colour or size of a page
const OTHERS = [
  /\/\*[\s\S]*?\*\/|(?<![:'"`\w])\/\/.*|^\s*#.*/gm,
  /(['"`])(?:git|gh|npm|npx|curl|docker)\s(?:(?!\1)[^\n])*\1/g,
  /[([]\s*(['"`])[\w./:@-]*[\w./:@](?<!--[\w-]*)\1\s*,[^)\]]*[)\]]/g,
  /(?:setProperty|getPropertyValue|removeProperty|var)\([^)]*\)/g,
];
const own = (text) => OTHERS.reduce((t, re) => t.replace(re, ''), text ?? '');
// node's own options in an npm script
const RUNNER = /(?<![\w-])--(?:import|test|experimental|env-file|no-warnings|max-old-space-size)[\w-]*/g;
/** The options that are in one text and not in the other. */
function moved(a, b) {
  const [x, y] = [a, b].map((t) => new Set(String(t ?? '').match(OPTION) ?? []));
  return [...new Set([...[...x].filter((o) => !y.has(o)), ...[...y].filter((o) => !x.has(o))])];
}

export const PAGE_FOLLOWS = [
  {
    name: 'page-follows',
    asks: ['568c622d'],
    find: (here) => {
      const ours = here.stamp.template?.path === '.'; // the harness itself
      // what this branch gave other options: { name -> options }. A copied tool's are the harness's to tell of
      const given = new Map();
      for (const [file, how] of here.changed) {
        if (how !== 'M' || (!ours && file in (here.stamp.copied ?? {}))) continue;
        if (file === 'package.json') {
          const was = here.parse(here.was(file) ?? '')?.scripts ?? {};
          const now = here.parse(here.read(file))?.scripts ?? {};
          for (const name of Object.keys(now)) {
            if (!(name in was)) continue;
            const options = moved(...[was[name], now[name]].map((s) => String(s).replace(RUNNER, '')));
            if (options.length) given.set(`npm run ${name}`, options);
          }
        } else if (PROGRAM.test(file) && !TEST.test(file)) {
          const options = moved(own(here.was(file)), own(here.read(file)));
          if (options.length) given.set(file, options);
        }
      }
      if (!given.size) return [];
      const placed = (f) => (ours ? f.replace(/^core\//, '') : f);
      const said = [...here.changed.keys()].flatMap((f) => here.added(f).filter((l) => /page stays true/i.test(l)));
      const out = [];
      const seen = new Set();
      for (const page of here.files) {
        if (!TELLS.test(placed(page)) || (placed(page) !== page && here.files.includes(placed(page)))) continue;
        if (!ours && page in (here.stamp.copied ?? {})) continue;
        if (here.changed.has(page)) continue; // it moved with the code
        let fenced = false;
        here
          .read(page)
          .split('\n')
          .forEach((line, i) => {
            if (/^\s*(?:```|~~~)/.test(line)) fenced = !fenced;
            else
              for (const [name, kind, shown] of named(line, fenced, '.')) {
                if (kind === 'link') continue;
                const key = kind === 'script' ? shown : normalize(name);
                const options = given.get(key) ?? (ours ? given.get(`core/${key}`) : undefined);
                if (!options || said.some((l) => l.includes(shown)) || seen.has(`${page}:${i}:${key}`)) continue;
                seen.add(`${page}:${i}:${key}`);
                out.push([
                  page,
                  `line ${i + 1} names ${shown}, and this branch changed its options (${options.join(' ')}) while the page stays as it was: update the page, or add a line "page stays true: ${shown} …" that says why`,
                ]);
              }
          });
      }
      return out;
    },
  },
];
