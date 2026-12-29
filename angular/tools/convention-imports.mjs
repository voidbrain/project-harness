// Two readings of check-conventions.mjs that need only a file's text: the type any, and imports of the framework.

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/** B-204: where the TypeScript parser finds the type any; the word in a string, a comment or a template's markup is none. */
export function anyTypes(ts, file, text) {
  if (file.endsWith('.html') || !/\bany\b/.test(text)) return [];
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const found = [];
  const visit = (node) => {
    if (node.kind === ts.SyntaxKind.AnyKeyword) found.push(node.getStart());
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

/** Where a framework-free file imports the framework: any @angular package, but for the allowed names of its core. */
export const frameworkImports = (text, allowed) =>
  [...text.matchAll(/import\s+([^;]*?)\s+from '@angular\/([^']+)'/g)]
    .filter(
      ([, names, from]) =>
        from !== 'core' ||
        !/^\{[^}]*\}$/.test(names) ||
        names
          .slice(1, -1)
          .split(',')
          .some((n) => !allowed.includes(n.trim())),
    )
    .map((m) => m.index);

/** F-173-T23: strict types are on in the project's own tsconfig.json (TypeScript 6 has them on), no part switched off. */
export function looseTypes(root, typescriptMajor) {
  const out = [];
  for (const f of ['tsconfig.json', 'web/tsconfig.json'].filter((f) => existsSync(join(root, f)))) {
    const config = readFileSync(join(root, f), 'utf8');
    if (typescriptMajor < 6 && !/"strict":\s*true/.test(config))
      out.push(`${f}: "strict": true is needed`);
    for (const [, off] of config.matchAll(/"(strict\w*|noImplicitAny)":\s*false/g))
      out.push(`${f}: ${off} is off`);
  }
  return out;
}
