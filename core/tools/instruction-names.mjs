// F-173-T49, F-173-T80: the names a page tells a project of its code that are gone: a path, a link, an `npm run` script, a
// setting of .harness.json and an option of a tool. Copied from the project harness `core/tools/`;
// instruction-pages.mjs holds the rule in its list (PAGES) and check-instructions.mjs runs it.
import { dirname, join, normalize } from 'node:path';

// the pages that tell a project of its code, and the folders a name on them may start with
const TELLS =
  /^(?:(?:AGENTS|CLAUDE|README)\.md|docs\/(?:[A-Z][A-Z-]*\.md|agents\/.+\.md|guides\/.+\.md|backlog\/[^/]+\.md))$/;
const TOPS = ['tools', 'docs', 'core', 'src', 'e2e', '.github', '.claude'];
const STACKS = ['core', 'angular', 'solution'];
const SCRIPT = /\bnpm run (?:-[\w=-]+ +)*([\w:.][\w:.-]*)/g; // after npm's own options
// a pattern, an address, a method of MCP, a folder git makes, the file the coordinator of a solution makes
const NO_PATH =
  /[<>{}*$|\\]|\.\.\.|:\/\/|YYYY|\/ID\.|^tools\/(?:list|call)$|^(?:\.claude\/worktrees\/?|docs\/SOLUTION\.md)$/;
// a line that says its names are an example, history or optional is not read for names that are gone
const EXAMPLE = /(?:^|\W)(?:example|e\.g\.|such as|until|optional)(?!\w)/i;
const SETTING = /^[a-z][A-Za-z]*(?:\.[A-Za-z]\w*)+$/;
const FILE = /\.(?:json|mjs|js|ts|md|yml|yaml|txt|sh|html|css)$/;
/** What a line of a page names that can be gone: [name, kind]. A name is in code (`…`, or any line of a fence) or a link. */
function named(line, fenced, base) {
  const out = [];
  const code = fenced ? [line] : [...line.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
  for (const c of code) {
    for (const [, name] of c.matchAll(SCRIPT)) out.push([name, 'script', `npm run ${name}`]);
    // a setting of .harness.json, on a line that speaks of that file; an option of a tool of the project
    if (/\.harness\.json/.test(line) && SETTING.test(c) && !FILE.test(c)) out.push([c, 'setting', c]);
    for (const [, tool, rest] of c.matchAll(/\bnode (tools\/[\w.-]+\.mjs)([^|&;`]*)/g))
      for (const [, opt] of rest.matchAll(/(?:^|\s)(--[\w-]+)/g)) out.push([opt, 'option', opt, tool]);
    for (const w of c.split(/\s+/)) {
      const p = w.replace(/^[("'=]+|[)"',;.\]]+$/g, '').replace(/:\d+(?::\d+)?$/, '');
      if (p.includes('/') && !NO_PATH.test(p) && TOPS.includes(p.split('/')[0]))
        out.push([p.replace(/\/$/, ''), 'path', p]);
    }
  }
  for (const m of line.matchAll(/\]\(([^)\s]+)\)/g)) {
    const to = m[1].replace(/#.*$/, '');
    if (to && !/^(?:[a-z][a-z0-9+.-]*:|\/|\$)|[<>{}*$]/i.test(to)) out.push([join(base, to), 'link', to]);
  }
  return out;
}

export const NAMES = {
  name: 'page-names-exist',
  asks: ['568c622d'],
  counted: true,
  find: (here) => {
    let scripts;
    try {
      scripts = JSON.parse(here.read('package.json')).scripts;
    } catch {} // no package.json to name scripts from
    const own = here.stamp.template?.path === '.'; // a copied page is repaired in the harness, not in a project
    const top = new Set(here.files.map((f) => f.split('/')[0]));
    // no such folder at the top of the project: a path below an inner one
    const inner = (p, f) => !top.has(p.split('/')[0]) && `/${f}/`.includes(`/${p}/`);
    const has = (p) => here.files.includes(p) || here.files.some((f) => f.startsWith(`${p}/`) || inner(p, f));
    // a page of core/ only some projects get, such as solution-refresh.md, has no copy in the harness: it is read there,
    // as if it stood in a project. The pages of angular/ and solution/ name files a project makes.
    const placed = (f) => (own ? f.replace(/^core\//, '') : f);
    // F-173-T96: what git ignores is built and never committed; so is the ledger, unless the settings commit it
    const { workItems } = here.stamp;
    const views = workItems?.enabled && workItems.views !== 'committed' ? ['docs/BACKLOG.md'] : [];
    const built = (paths) =>
      new Set([
        ...views,
        ...(paths.length && here.git
          ? (here.git(['check-ignore', '-z', '--stdin'], paths.join('\0')).stdout ?? '').split('\0').filter(Boolean)
          : []),
      ]);
    // the words of the tools' code are the settings they read; a tool takes an option it names as --option
    const tools = here.files.filter((f) => /(?:^|\/)tools\/(?!test-)[^/]+\.mjs$/.test(f));
    const source = new Map(tools.map((f) => [f, here.read(f)]));
    const words = new Set([...source.values()].flatMap((t) => t.match(/\w+/g) ?? []));
    const takes = (tool, opt) => {
      const text = source.get(tool);
      const name = opt.slice(2);
      // written out, quoted, or one of the alternatives of a pattern such as --(a|b)
      return (
        text === undefined ||
        text.includes(opt) ||
        text.includes(`'${name}'`) ||
        new RegExp(`--\\((?:[\\w-]+\\|)*${name}(?:\\|[\\w-]+)*\\)`).test(text)
      );
    };
    // a page copied from a stack (solution/docs/…) names the pages of that stack, which have their own copies
    const fromStack = (file) => STACKS.filter((s) => here.stamp.copied?.[file]?.startsWith(`${s}/`));
    const there = (p, file) =>
      has(p) || (placed(file) !== file ? STACKS : fromStack(file)).some((s) => has(`${s}/${p}`));
    const gone = here.files
      .filter((f) => TELLS.test(placed(f)) && (placed(f) === f || !here.files.includes(placed(f))))
      .filter((f) => own || !(f in (here.stamp.copied ?? {})))
      .flatMap((file) => {
        let fenced = false;
        return here
          .read(file)
          .split('\n')
          .flatMap((line, i) => {
            if (/^\s*(?:```|~~~)/.test(line)) {
              fenced = !fenced;
              return [];
            }
            return named(line, fenced, dirname(placed(file)))
              .filter(([name, kind, , tool]) => {
                if (kind === 'script') return scripts && !(name in scripts);
                if (kind === 'setting') return !name.split('.').every((w) => words.has(w));
                if (kind === 'option') return !takes(tool, name);
                return !EXAMPLE.test(line) && !there(normalize(name), file);
              })
              .filter(([name, kind]) => kind !== 'path' || [...TOPS, ...top].includes(normalize(name).split('/')[0]))
              .map(([name, kind, shown, tool]) => ({
                file,
                path: ['path', 'link'].includes(kind) ? normalize(name) : null,
                what: `line ${i + 1} names ${shown}, which ${
                  { script: 'package.json lacks', setting: 'no tool reads from .harness.json' }[kind] ??
                  (kind === 'option' ? `${tool} does not take` : 'is gone')
                }`,
              }));
          });
      });
    const made = built([...new Set(gone.map((g) => g.path).filter(Boolean))]);
    return gone.filter((g) => !made.has(g.path)).map((g) => [g.file, g.what]);
  },
};
