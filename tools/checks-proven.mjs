// F-173-T70: a green check proves what it says. Every check:* script of core/package-scripts.json and of package.json
// needs a test in tools/test-*.mjs that runs its tool and asserts a refusal, and one that refuses what the check did not
// read (a file it cannot open or parse, an empty list of files). A test counts for the tools that it runs, by name or
// through a helper, never for another one that its file names. It reads words, so it does not see whether a test is a
// good one, which of two tools in one test is refused, or a proof in words it does not know: that one is listed.
// The checks that lack either on the first day are listed below; the lists only become shorter, and a check that gains
// its test must leave them.
import { existsSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

export const NO_REFUSAL_TEST = ['check:switches'];
export const NO_NOT_READ_TEST = [
  'check:backlog',
  'check:pr-record',
  'check:conflict-markers',
  'check:freshness',
  'check:integrations',
  'check:maintenance',
  'check:audits',
  'check:archive-recap',
  'check:private',
  'check:switches',
  'check:unused',
  'check:fast-parts',
  'check:dependencies',
  'check:queue',
  'check:work',
  'check:overlap',
  'check:rule-load',
  'check:template',
  'check:skills',
  'check:release',
];

// how a test here says that a check refuses: an exit code of 1, or a list of problems that is not empty
const REFUSAL =
  /(?:status|[cC]ode),\s*1\b|\.length\s*>\s*0|notEqual\([^)]*\b0\)|ok\(\s*\w*problems|deepEqual\([^;]*?,\s*\[\s*['"`]|match\(\s*\w*[pP]roblems\(/;
// what a test says, in its name or in the words it expects, when the check could not read something, or had nothing to read
const NOT_READ =
  /\b(?:unread(?:able)?|(?:can(?:not|['’]t| not)|could not|does not|is not|not|never) (?:be )?(?:open(?:ed)?|parsed?|read)\b|(?:no|not|in)\s?valid json|no json|malformed (?:file|json|record|list|\S*\.json)|broken (?:file|json)|damaged|(?:list|stamp|template|report|record|file|run)s? (?:is|are) (?:missing|gone)|(?:an? |the )?empty (?:list|file|folder|set|repository|project)|no files?\b|nothing (?:to|was) (?:read|check))/i;

// a part of a test's name that says the unread thing is let through is no refusal of it
const LET_THROUGH = /\b(?:pass(?:es)?|warns?|skip(?:s|ped)?|waited for)\b/i;
// read by a person: a test whose name speaks of reading, and that is about another command of the same file
const OTHER_MATTER = /\bmigrate refuses a closed record\b/;

function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch (error) {
    throw new Error(`${path}: cannot be read as JSON (${error.message})`);
  }
}

// The checks: name -> tool file name, for each check:* script that runs `node tools/<file>.mjs`.
function checksOf(root) {
  const scripts = {
    ...readJson(join(root, 'core', 'package-scripts.json')),
    ...readJson(join(root, 'package.json')).scripts,
  };
  const checks = new Map();
  for (const [name, command] of Object.entries(scripts)) {
    const file = name.startsWith('check:') && /\bnode\s+tools\/([\w.-]+\.mjs)/.exec(command)?.[1];
    if (file) checks.set(name, file);
  }
  return checks;
}

const isTestCall = (n) => ts.isCallExpression(n) && /^(?:test|it)(?:\.\w+)?$/.test(n.expression.getText());
/** The words in the quotation marks and patterns of a part of a test, without the parts that `skip` names. */
function said(node, skip = () => false) {
  const words = [];
  const walk = (n) => {
    if (skip(n)) return;
    if (ts.isStringLiteralLike(n) || n.kind === ts.SyntaxKind.RegularExpressionLiteral || ts.isTemplateLiteralToken(n))
      words.push(n.text);
    n.forEachChild(walk);
  };
  walk(node);
  return words;
}
/** The names a part of a test uses; a field of an object is none. */
const idsIn = (node) => {
  const ids = new Set();
  const isField = (n, parent = n.parent) =>
    (ts.isPropertyAccessExpression(parent) || ts.isPropertyAssignment(parent)) && parent.name === n;
  const walk = (n) => {
    if (ts.isIdentifier(n) && !isField(n)) ids.add(n.text);
    n.forEachChild(walk);
  };
  walk(node);
  return ids;
};
/**
 * A file of tests: its blocks, and what each name at its top stands for. A name is tied to a tool when it is imported
 * from it, when what it is made of names the tool's file, or when it uses a name that is tied; a fixture file (its name
 * holds "fixture") is read the same way.
 */
function readTests(path, files, known = new Map()) {
  if (known.has(path)) return known.get(path);
  const file = { names: new Map(), blocks: [], always: new Set() };
  known.set(path, file);
  const source = ts.createSourceFile(path, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest, true);
  // what a test copies or writes into its project is not what it runs: a list of several programs, the files of a copy,
  // the name of a file it makes up
  const copies = (n) =>
    (ts.isArrayLiteralExpression(n) && said(n).filter((s) => s.endsWith('.mjs')).length > 1) ||
    (ts.isCallExpression(n) && /^(?:cp|copyFile|writeFile)(?:Sync)?$/.test(n.expression.getText())) ||
    (n.parent && ts.isPropertyAssignment(n.parent) && n.parent.name === n);
  const named = (node) => {
    const words = said(node, copies);
    return files.filter((f) => words.some((s) => s === f || s.endsWith(`/${f}`)));
  };
  const loose = [];
  const made = [];
  for (const s of source.statements) {
    if (ts.isImportDeclaration(s)) {
      const from = s.moduleSpecifier.text;
      const tools = named(s);
      const clause = s.importClause;
      if (!clause) tools.forEach((f) => file.always.add(f));
      const given = [];
      if (clause?.name) given.push([clause.name.text, 'default']);
      const bound = clause?.namedBindings;
      if (bound && ts.isNamespaceImport(bound)) given.push([bound.name.text, '*']);
      if (bound && ts.isNamedImports(bound))
        for (const e of bound.elements) given.push([e.name.text, (e.propertyName ?? e.name).text]);
      const fixture = /^\.\/[\w.-]*fixture[\w.-]*\.mjs$/.test(from) ? join(dirname(path), from) : null;
      const theirs = fixture && existsSync(fixture) ? readTests(fixture, files, known).names : new Map();
      for (const [name, original] of given)
        file.names.set(name, { tools: new Set([...tools, ...(theirs.get(original)?.tools ?? [])]), text: '' });
    } else if (ts.isFunctionDeclaration(s) && s.name) made.push([[s.name.text], s]);
    else if (ts.isVariableStatement(s))
      for (const d of s.declarationList.declarations) made.push([[...idsIn(d.name)], d]);
    else loose.push(s);
  }
  for (const [names, node] of made)
    for (const name of names)
      file.names.set(name, { tools: new Set(named(node)), text: node.getText(), uses: idsIn(node) });
  for (let grew = true; grew;) {
    grew = false;
    for (const own of file.names.values())
      for (const id of own.uses ?? [])
        for (const f of file.names.get(id)?.tools ?? [])
          if (!own.tools.has(f)) {
            own.tools.add(f);
            grew = true;
          }
  }
  const block = (node, title) => {
    const ids = idsIn(node);
    const helpers = [...ids].flatMap((id) => file.names.get(id) ?? []);
    const expected = [];
    const walk = (n) => {
      if (ts.isCallExpression(n) && /^assert\b/.test(n.expression.getText())) expected.push(...said(n));
      n.forEachChild(walk);
    };
    walk(node);
    file.blocks.push({
      tools: new Set([...file.always, ...named(node), ...helpers.flatMap((h) => [...h.tools])]),
      refuses: [node.getText(), ...helpers.map((h) => h.text)].some((text) => REFUSAL.test(text)),
      notRead:
        !title.some((words) => OTHER_MATTER.test(words)) &&
        [...title.flatMap((words) => words.split(/[;:]/)), ...expected].some(
          (words) => NOT_READ.test(words) && !LET_THROUGH.test(words),
        ),
    });
  };
  // a loop around a test holds its cases, and says with them what the test is about
  const find = (node, around) => {
    if (isTestCall(node)) block(node, [...around, ...said(node.arguments[0] ?? node)]);
    else node.forEachChild((n) => find(n, ts.isForOfStatement(node) ? [...around, ...said(node.expression)] : around));
  };
  for (const s of source.statements) find(s, []);
  if (!file.blocks.length) block(source, []); // a file that is one test
  return file;
}

export function checkProofs(root) {
  const checks = checksOf(root);
  const dir = join(root, 'tools');
  const files = [...new Set(checks.values())];
  const known = new Map();
  const blocks = readdirSync(dir)
    .filter((name) => /^test-.*\.mjs$/.test(name))
    .flatMap((name) => readTests(join(dir, name), files, known).blocks);
  const noRefusal = [];
  const noNotRead = [];
  for (const [name, file] of checks) {
    const mine = blocks.filter((b) => b.tools.has(file) && b.refuses);
    if (!mine.length) noRefusal.push(name);
    if (!mine.some((b) => b.notRead)) noNotRead.push(name);
  }
  return { checks: [...checks.keys()], noRefusal, noNotRead };
}

function compare(found, listed, what, all) {
  const problems = [];
  for (const name of found.filter((n) => !listed.includes(n)))
    problems.push(`${name}: no test of ${what}; add one, committed failing first`);
  for (const name of listed.filter((n) => !all.includes(n) || !found.includes(n)))
    problems.push(
      `${name}: listed as lacking a test of ${what}, but it has one or is no check; remove it from the list`,
    );
  return problems;
}

function main() {
  const root = resolve(process.argv[2] ?? '.');
  let proofs;
  try {
    proofs = checkProofs(root);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
  const problems = [
    ...compare(proofs.noRefusal, NO_REFUSAL_TEST, 'a refusal', proofs.checks),
    ...compare(proofs.noNotRead, NO_NOT_READ_TEST, 'what it did not read', proofs.checks),
  ];
  console.log(
    `${proofs.checks.length} checks; ${proofs.noRefusal.length} without a refusing test, ${proofs.noNotRead.length} without a not-read test (listed, only fewer)`,
  );
  if (problems.length) {
    for (const problem of problems) console.error(problem);
    process.exit(1);
  }
}

const isMain = () => {
  try {
    return realpathSync(process.argv[1] ?? '') === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
};
if (isMain()) main();
