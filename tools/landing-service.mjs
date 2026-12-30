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
// { repo, prs: [{ pr, head }] } and answers { prs: [{ pr, ok, why }] }: `ok` true, or false with the reason in `why`.
// Asked before a train is built and again just before each merge, of every PR in it. What it does not say `ok` of, and
// everything when it gives no whole answer in three tries, is not merged. Unset, nothing is asked.
import { readFileSync } from 'node:fs';

/** The URL of a service, or undefined when the project names none. */
const localService = (name) => {
  let url;
  try {
    url = JSON.parse(readFileSync('.harness.json', 'utf8')).landing?.[name];
  } catch {
    return undefined;
  }
  if (url === undefined) return undefined;
  if (typeof url === 'string' && /^http:\/\/(127\.0\.0\.1|localhost|\[::1\])(:\d+)?(\/|$)/.test(url)) return url;
  console.log(
    `.harness.json landing.${name} must be a local http URL (http://127.0.0.1:<port>/…), not ${JSON.stringify(url)}`,
  );
  process.exit(1);
};
const pause = (seconds) => new Promise((r) => setTimeout(r, seconds * 1000));

export const landingServices = ({ repo, every }) => {
  const waitService = localService('waitService'),
    mergeCheck = localService('mergeCheck');
  const MIN_ROUND = Math.min(every, 5);
  const post = async (url, body, seconds) => {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ repo, ...body }),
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
  /** Of [PR, head] pairs, the PRs that may not merge now, each with why. */
  const refusals = async (pairs) => {
    const no = new Map();
    if (!mergeCheck || !pairs.length) return no;
    let said;
    for (let n = 1; n <= 3 && !said; n++) {
      if (n > 1) await pause(every);
      try {
        const body = { prs: pairs.map(([pr, head]) => ({ pr: Number(pr), head })) };
        const { prs } = await (await post(mergeCheck, body, 180)).json();
        if (Array.isArray(prs)) said = prs;
      } catch {
        /* no answer: asked again, then a no */
      }
    }
    for (const [pr] of pairs) {
      const answer = said?.find((a) => a?.pr === Number(pr));
      if (answer?.ok === true) continue;
      const why = answer?.ok === false && typeof answer.why === 'string' ? answer.why.replace(/\s+/g, ' ') : '';
      no.set(String(pr), why.slice(0, 300) || `landing.mergeCheck ${mergeCheck} did not say that it may`);
    }
    return no;
  };
  return { nextRound, refusals, checks: Boolean(mergeCheck) };
};
