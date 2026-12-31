// F-173-T35: the CI of a project without a stack add-on (core/) and the one of an Angular project hold the same checks:
// each adds only its own tests and build. check:template runs it; tools/test-stack-workflows.mjs breaks it.
const OWN = {
  core: ['Test', 'Build'],
  angular: [
    'AGENTS conventions and unused exports',
    'Test, with coverage',
    'Code coverage table (optional enforcement)',
    'Type check',
    'Build',
    'Install the browser',
    'Accessibility (axe per route)',
    'Browser tests',
  ],
};

/** Each step that runs a command: its name (the command itself when it has none), and its text without comments. */
export function steps(workflow) {
  const code = workflow
    .split('\n')
    .filter((line) => line.trim() && !/^\s*#/.test(line))
    .map((line) => line.replace(/\s+#\s.*$/, ''));
  const out = new Map();
  let now = null;
  for (const line of code) {
    if (/^ {6}- /.test(line)) {
      now = [line];
      out.set(now, now);
    } else if (/^ {0,5}\S/.test(line)) now = null;
    else now?.push(line);
  }
  return new Map(
    [...out.keys()]
      .map((lines) => lines.join('\n'))
      .filter((text) => /^\s+(?:- )?run: /m.test(text))
      .map((text) => [/^\s+- name: (.+)$/m.exec(text)?.[1] ?? /run: (.+)$/m.exec(text)[1], text]),
  );
}

export function unlikeSteps(core, angular) {
  const [a, b] = [steps(core), steps(angular)];
  // a file with other indents would hold no step, and two empty lists are alike
  if (a.size < 10 || b.size < 10) return ['the steps of a stack workflow cannot be read: tools/stack-workflows.mjs'];
  const lacks = (from, to, own, where) =>
    [...from]
      .filter(([name, text]) => !own.includes(name) && to.get(name) !== text)
      .map(
        ([name]) => `${where}/.github/workflows/ci.yml: the step "${name}" is not there, or not the same (F-173-T35)`,
      );
  return [...new Set([...lacks(a, b, OWN.core, 'angular'), ...lacks(b, a, OWN.angular, 'core')])];
}
