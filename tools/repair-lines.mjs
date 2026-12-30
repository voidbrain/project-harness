// The eight lines of a repair (BACKLOG-RULES, "A repair closes the door"): one reader for the checks that need them.
// readRepairLines(text) returns { lines, problems }: each line found by its label ("- Trouble: ..." or "Trouble: ..."),
// and a problem for each line that is missing, empty or without what it asks.
export const LABELS = [
  'Trouble',
  'Who handles it',
  'Cause',
  'Repair',
  'If it fails',
  'Proof',
  'Looked for elsewhere',
  'Kept away by',
];

// What each line must contain besides text: [pattern, what is missing].
const ASKS = {
  'Who handles it': [[/takes? over/i, 'who takes over when it does not move in its time (the words "takes over")']],
  Cause: [[/^(?!not known\b)|looks? further/i, 'who looks further when the cause is "not known"']],
  'If it fails': [
    [/\d|\b(once|twice|one|two|three|four|five)\b/i, 'after how many tries'],
    [/\btold\b|\bnotif|\binform/i, 'who is told'],
  ],
  Proof: [[/\bby\b/i, 'by whom and by when (the word "by")']],
  'Looked for elsewhere': [[/\d|\b(none|zero|no other)\b/i, 'the number found (a figure, or "none")']],
  'Kept away by': [
    [
      /^(?!nothing\b)|\b(why|because|no machine|cannot|can't)\b/i,
      'why no machine can, and who judges, when it says "nothing"',
    ],
    [
      /^nothing\b|\b(check|script|skill|role|rule|procedure|page)\b/i,
      'what names it: a check, script, skill, role, rule or procedure',
    ],
  ],
};

export function readRepairLines(text) {
  const lines = {};
  for (const raw of String(text).split(/\r?\n/)) {
    const m = raw.match(/^\s*(?:[-*]\s+)?(?:\*\*)?([A-Za-z][A-Za-z ]*?)(?:\*\*)?:(?:\*\*)?\s*(.*)$/);
    const label = m && LABELS.find((l) => l.toLowerCase() === m[1].trim().toLowerCase());
    if (label && !(label in lines)) lines[label] = m[2].trim();
  }
  const problems = [];
  for (const label of LABELS) {
    if (!(label in lines)) {
      problems.push(`${label}: line missing`);
      continue;
    }
    if (!lines[label]) {
      problems.push(`${label}: line empty`);
      continue;
    }
    for (const [pattern, missing] of ASKS[label] ?? [])
      if (!pattern.test(lines[label])) problems.push(`${label}: needs ${missing}`);
  }
  return { lines, problems };
}
