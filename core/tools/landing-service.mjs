// The local services a lander may ask (merge-when-green.mjs), each a loopback URL a project sets in .harness.json
// `landing`. Copied from the project harness `core/tools/`. The lander POSTs JSON; `repo` is owner/name, or null when it
// cannot tell.
//
// waitService (F-160-T01) watches PR threads (NERV:F-173-T07). Between rounds it is sent { repo, prs, timeoutSeconds };
// it answers (any 2xx) once one of those PRs gets an event, or at the timeout, and the lander reads GitHub again, at
// most once every MIN_ROUND seconds (review of #648: a service answering at once cannot drain the API limit). When it
// does not answer, the lander says so and polls GitHub every --every seconds until it answers again. Unset, the lander
// polls. Rounds woken early do not count toward PENDING_ROUNDS: see countedRound.
//
// mergeCheck (F-173-T31, NERV:F-191-T26) says which PRs may merge now (their review, say). It is sent
// { repo, prs: [{ pr, head }] } and answers { prs: [{ pr, head, ok, why }] }: `ok` true with the head it judged, or false
// with the reason in `why`. Asked before a train is built and again just before each merge, of every PR in it. A PR
// merges only when all that is said of it is `ok` true for the head that was sent; when no whole answer comes in three
// tries, or none in three minutes, nothing does. The setting is the base branch's, as GitHub has it, so it holds wherever the lander starts; one
// in the checkout counts where the base branch has none. The lander reads it once and hands it to its watches. Unset,
// nothing is asked, and the run says so. Settings that cannot be read, and a key of `landing` that is not one of the two
// here, stop the lander (exit 1), and check:rules refuses them in the pull request that brings them. Once they are on the
// base branch the owner merges the repair by hand on GitHub.
//
// F-173-T45: this file also says which PRs a train takes before their own checks have passed (joiner, nextTrain below):
// those that change only steps, records and new notes, and nothing the owner said or decides (isPlain), approved where the project asks for a review (GitHub's review decision, mergeCheck).
// The train's run is their check, and nothing merges before it is green. One such PR alone makes no train: it waits for
// its own checks, and so does one that a failed train leaves alone.
import { readFileSync } from 'node:fs';

const NAMES = ['waitService', 'mergeCheck'];
const BY_HAND =
  '. This stops every lander, for the pull request that repairs it too: the owner merges the repair by hand on GitHub';
const stopFor = (why) => {
  console.log(`${why}; nothing merged`);
  process.exit(1);
};
const section = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
/** What stops every lander in a .harness.json text (null: no such file), or null. check:rules refuses it too. */
export const landingProblem = (text) => {
  let settings;
  try {
    settings = text === null ? {} : JSON.parse(text);
  } catch (e) {
    return `cannot be read (${e.message}): it is no JSON`;
  }
  if (!section(settings)) return 'is not a JSON object';
  const { landing = {} } = settings;
  if (!section(landing)) return `landing must be an object with ${NAMES.join(' or ')}`;
  for (const [name, url] of Object.entries(landing)) {
    if (!NAMES.includes(name)) return `landing.${name} is not known (${NAMES.join(', ')})`;
    if (typeof url !== 'string' || !/^http:\/\/(127\.0\.0\.1|localhost|\[::1\])(:\d+)?(\/|$)/.test(url))
      return `landing.${name} must be a local http URL (http://127.0.0.1:<port>/…), not ${JSON.stringify(url)}`;
  }
  return null;
};
/** The `landing` section of that text; one that says something else stops the lander. */
const landingOf = (text, where, wayOut = '') => {
  const problem = landingProblem(text);
  if (problem) stopFor(`${where}: ${problem}${wayOut}`);
  return (text === null ? {} : JSON.parse(text)).landing ?? {};
};
const own = () => {
  let text = null;
  try {
    text = readFileSync('.harness.json', 'utf8');
  } catch (e) {
    if (e.code !== 'ENOENT') stopFor(`.harness.json cannot be read (${e.message})`);
  }
  return landingOf(text, '.harness.json');
};
/** Reads a branch's .harness.json as GitHub has it, null when it has none; throws when GitHub does not answer. */
export const settingsOn = (contents) => (base) => {
  try {
    const file = contents(`.harness.json?ref=${encodeURIComponent(base)}`);
    return Buffer.from(JSON.parse(file).content, 'base64').toString('utf8');
  } catch (e) {
    if (/HTTP 404\b/.test(String(e.stderr))) return null;
    throw e;
  }
};
/** F-159-T01: the one definition of a records-only path (records, tasks, notes, views, guides and archives under docs/, a
 *  Markdown file at the repository root, LICENSE). A project whose CI skips its tests for docs-only PRs uses the same
 *  paths there; the template's own CI has no such rule, so this is the template's only copy. */
export const RECORDS_ONLY = /^(docs\/.+|[^/]+\.md|LICENSE)$/;
/** B-206: whether GitHub lists only records-only paths for the PR, both names of a rename; throws on doubt. `list(pr,
 *  page)` gives a page of its files. */
export const recordsReader = (list) => (pr) => {
  const files = [];
  for (let page = 1; files.length === (page - 1) * 100; page++) files.push(...list(pr, page));
  // GitHub lists 3000 files at most: a PR that long is code
  return (
    files.length > 0 &&
    files.length < 3000 &&
    files.every((f) => [f.filename, f.previous_filename ?? f.filename].every((path) => RECORDS_ONLY.test(path)))
  );
};
// What joins a train before its own checks have passed is narrower than RECORDS_ONLY, where rule pages, decisions, counts
// and the answers of docs/rules-enforced.json stand too: steps, records and new notes, in the template's own folders.
const PLAIN = /^docs\/work\/(?:(?:tasks|records)\/[\w-]+\.json|(notes)\/[\w-]+\/[\w-]+\.md)$/;
// the owner's words, order and limits; a new step brings its limits, and the generator's sentence about the owner
const OWNERS = /owner|human|priority/i;
const LIMITS = /"(?:privacy|capabilities|escalation|runner|notBefore|marks)"/;
const GENERATED = /^\+\s*"Material scope growth or effort increase goes to the owner before adoption",?$/;
/** Whether a file of a PR, as GitHub lists it, is a record that changes nothing the owner said or decides. */
const isPlain = (f) => {
  const note = PLAIN.exec(f.filename ?? '')?.[1];
  if (!PLAIN.test(f.filename ?? '') || f.previous_filename || typeof f.patch !== 'string') return false;
  if (f.status !== 'added' && (f.status !== 'modified' || note)) return false;
  const lines = f.patch.split('\n').filter((l) => /^[+-]/.test(l));
  // GitHub leaves out what is too long: only a whole patch can be judged
  if (['+', '-'].some((c, i) => lines.filter((l) => l[0] === c).length !== [f.additions, f.deletions][i])) return false;
  return lines.every(
    (l) => (f.status === 'added' && GENERATED.test(l)) || !(OWNERS.test(l) || (f.status !== 'added' && LIMITS.test(l))),
  );
};
/** Whether a PR changes only such records and names itself in one, which check:pr-record asks of it and not of a train;
 *  throws on doubt. */
export const plainRecords = (list) => (pr) => {
  const files = [];
  for (let page = 1; files.length === (page - 1) * 100; page++) files.push(...list(pr, page));
  // where that check looks: a step's `prs` or `history`, and a note
  const step = new RegExp(`^\\+.*"(?:pr|train)": ${pr}(?!\\d)`, 'm');
  const note = new RegExp(`^\\+.*(?<![\\w/#.-])#${pr}(?!\\d)`, 'm');
  const named = (f) =>
    f.filename.endsWith('.md') ? note.test(f.patch) : f.filename.startsWith('docs/work/tasks/') && step.test(f.patch);
  return files.length > 0 && files.every(isPlain) && files.some(named);
};
/** What is wrong with a member that joined unchecked, seen again before its train merges, or ''. */
export const uncheckedProblem = ({ reviewDecision, statusCheckRollup }, outcome) => {
  if (!['', 'APPROVED'].includes(reviewDecision)) return 'its review is missing or asks for changes';
  return (statusCheckRollup ?? []).some((c) => outcome(c) === 'fail') ? 'a check of its own failed' : '';
};
/** Whether an open PR may go on a train (never a fork's) as records alone, read once per head; doubt is a no. */
export const joiner = (list) => {
  const once = (reads) => {
    const read = new Map();
    return (p) => {
      if (p.isCrossRepository !== false) return false;
      const key = `${p.n} ${p.headRefOid}`;
      try {
        if (!read.has(key)) read.set(key, reads(p.n));
        return read.get(key);
      } catch {
        return false; // GitHub did not answer: it waits for its own checks
      }
    };
  };
  const records = once(recordsReader(list)),
    plain = once(plainRecords(list));
  /** Before its own checks have passed: no review is missing on GitHub either. The caller has seen no failed check. */
  const unchecked = (p) => p.mergeable === 'MERGEABLE' && ['', 'APPROVED'].includes(p.reviewDecision) && plain(p);
  return { records, unchecked };
};
/** Of the PRs that can land, in queue order: `ready`, the next train; `later`, those past its size; and `wait`, the
 *  unchecked ones that wait for their own checks, not approved yet or with no other records PR in the train. */
export const nextTrain = async (able, size, { records, refusals }) => {
  const asked = able.filter((p) => p.unchecked);
  const no = await refusals(asked.map((p) => ({ pr: p.n, head: p.headRefOid, base: p.baseRefName })));
  const wait = asked.filter((p) => no.has(p.n));
  for (;;) {
    const left = able.filter((p) => !wait.includes(p)),
      ready = left.slice(0, size);
    const first = ready.find((p) => p.unchecked);
    if (!first || ready.some((p) => p !== first && records(p))) return { ready, later: left.slice(size), wait };
    wait.push(first);
  }
};
const pause = (seconds) => new Promise((r) => setTimeout(r, seconds * 1000));

/**
 * `settings(base)`: the text of that branch's .harness.json on GitHub, or null when it has none. `handed`: what a lander
 * gave the watch it started (`toHand()` there), base branch → URL or null.
 */
export const landingServices = ({ repo, every, settings, handed }) => {
  const { waitService, mergeCheck: here } = own();
  const checks = new Map(Object.entries(handed ?? {}));
  /** The merge check of the PRs that go to `base`, or null. */
  const checkOf = async (base) => {
    if (checks.has(base)) return checks.get(base);
    let text;
    try {
      text = await settings(base);
    } catch (e) {
      stopFor(`.harness.json of ${base} cannot be read: ${e.message}`);
    }
    const url = landingOf(text, `.harness.json of ${base}`, BY_HAND).mergeCheck ?? here ?? null;
    if (!url) console.log(`landing.mergeCheck is not set on ${base}: nothing is asked before a merge`);
    checks.set(base, url);
    return url;
  };
  const MIN_ROUND = Math.min(every, 5);
  const post = async (url, body, seconds) => {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ repo, ...body }),
      redirect: 'error', // only the service itself answers
      signal: AbortSignal.timeout(seconds * 1000),
    });
    if (!res.ok) throw Error(`HTTP ${res.status}`);
    return res;
  };
  let serviceDown = false;
  /** Waits until the next round: on the service's events when it answers, else a poll interval. */
  const nextRound = async (waiting) => {
    if (waitService)
      try {
        const asked = Date.now();
        await post(waitService, { prs: waiting.map(Number), timeoutSeconds: every }, every + 30);
        const left = MIN_ROUND - (Date.now() - asked) / 1000;
        if (left > 0) await pause(left);
        if (serviceDown) console.log(`landing.waitService ${waitService} answers again: waiting on its PR events`);
        serviceDown = false;
        return;
      } catch (e) {
        if (!serviceDown)
          console.log(
            `landing.waitService ${waitService} did not answer (${e.message}): polling GitHub every ${every} s`,
          );
        serviceDown = true;
      }
    await pause(every);
  };
  /** Of { pr, head, base }, the PRs that may not merge now, each with why. */
  const refusals = async (asked) => {
    const no = new Map();
    for (const base of new Set(asked.map((a) => a.base))) {
      const url = await checkOf(base),
        prs = asked.filter((a) => a.base === base).map(({ pr, head }) => ({ pr: Number(pr), head }));
      if (!url) continue;
      let said;
      for (let n = 1; n <= 3 && !said; n++) {
        if (n > 1) await pause(every);
        try {
          const answer = await (await post(url, { prs }, 180)).json();
          if (Array.isArray(answer.prs)) said = answer.prs;
        } catch (e) {
          if (e.name === 'TimeoutError') break; // three minutes were enough to answer
        }
      }
      for (const { pr, head } of prs) {
        const all = (said ?? []).filter((a) => String(a?.pr) === String(pr));
        if (all.length && all.every((a) => a.pr === pr && a.ok === true && a.head === head)) continue;
        const why = all.find((a) => a.ok === false && typeof a.why === 'string')?.why.replace(/\s+/g, ' ');
        no.set(String(pr), why?.slice(0, 300) || `landing.mergeCheck ${url} did not say that it may, at this head`);
      }
    }
    return no;
  };
  return { nextRound, refusals, checkOf, toHand: () => Object.fromEntries(checks) };
};

/** GitHub's merge queue, asked through the lander's `gh`. */
export const mergeQueue = ({ gh, owner, name }) => ({
  /** Whether the PR's base branch has a merge queue and whether the PR is in it; throws when GitHub does not answer. */
  queueOf: (pr) => {
    const query =
      'query($owner:String!,$repo:String!,$n:Int!){repository(owner:$owner,name:$repo){pullRequest(number:$n){id isMergeQueueEnabled isInMergeQueue}}}';
    const about = ['-F', `owner=${owner}`, '-F', `repo=${name}`, '-F', `n=${pr}`];
    const q = JSON.parse(gh('api', 'graphql', '-f', `query=${query}`, ...about))?.data?.repository?.pullRequest;
    if (typeof q?.isMergeQueueEnabled !== 'boolean') throw Error('no merge queue answer');
    return q;
  },
  /** F-173-T42: takes the PR of a queueOf answer out of the queue; says whether that worked. */
  takeOut: (q) => {
    const mutation = 'mutation($id:ID!){dequeuePullRequest(input:{id:$id}){mergeQueueEntry{id}}}';
    try {
      gh('api', 'graphql', '-f', `query=${mutation}`, '-f', `id=${q.id}`);
      return 'taken out of the merge queue';
    } catch (e) {
      return `still in the merge queue (taking it out failed: ${String(e.stderr || e.message).trim()})`;
    }
  },
});
