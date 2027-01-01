// F-173-T70: a green check proves what it says. Every check:* script of core/package-scripts.json and of package.json
// needs a test in tools/test-*.mjs that runs its tool and asserts a refusal, and one that refuses what the check did not
// read (a file it cannot open or parse, an empty list of files). The checks that lack either on the first day are
// listed below; the lists only become shorter, and a check that gains its test must leave them.
import { readFileSync, readdirSync, realpathSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const NO_REFUSAL_TEST = ['check:switches'];
export const NO_NOT_READ_TEST = [
  'check:conflict-markers',
  'check:private',
  'check:switches',
  'check:unused',
  'check:release',
  'check:fast-parts',
];

// how a test here says that a check refuses: an exit code of 1, or a list of problems that is not empty
const REFUSAL =
  /(?:status|[cC]ode),\s*1\b|\.length\s*>\s*0|notEqual\([^)]*\b0\)|ok\(\s*\w*problems|deepEqual\([^;]*?,\s*\[\s*['"`]|match\(\s*\w*[pP]roblems\(/;
const NOT_READ = /unreadable|cannot (?:open|parse|read)|not read|empty|invalid json|malformed|missing/i;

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

export function checkProofs(root) {
  const checks = checksOf(root);
  const dir = join(root, 'tools');
  const tests = readdirSync(dir)
    .filter((name) => /^test-.*\.mjs$/.test(name))
    .map((name) => readFileSync(join(dir, name), 'utf8'));
  const noRefusal = [];
  const noNotRead = [];
  for (const [name, file] of checks) {
    const mine = tests.filter((text) => text.includes(file));
    if (!mine.some((text) => REFUSAL.test(text))) noRefusal.push(name);
    const blocks = mine.flatMap((text) => text.split(/^\s*test\(/m));
    if (!blocks.some((block) => REFUSAL.test(block) && NOT_READ.test(block))) noNotRead.push(name);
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
