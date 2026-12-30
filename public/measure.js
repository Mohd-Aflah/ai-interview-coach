// What a program can count in an answer, without any AI. Copyright (c) 2026 Mohammed Aflah. MIT Licence.
import { words } from './practice.js';
/** Whole sentences, in order. */
export const sentences = (text) =>
  (text.match(/[^.!?]+(?:[.!?](?=\S)[^.!?]*)*[.!?]*/g) ?? []).map((s) => s.trim()).filter((s) => /\p{L}/u.test(s));
const PARTS = {
  Situation:
    /\b(when (i|we|our|the)|while (i|we)|at the time|last (year|month|week|summer|winter)|in (january|february|march|april|may|june|july|august|september|october|november|december|\d{4})|we had|there was|our (team|customer|client|shop|company)|i was (working|responsible|looking|leading|asked))\b/i,
  Action:
    /\bi (then |first |also |quickly |personally )?(added|agreed|analysed|analyzed|asked|automated|built|called|changed|checked|chose|compared|created|cut|decided|designed|explained|fixed|found|led|listed|listened|looked|made|measured|met|moved|organised|organized|planned|proposed|ran|removed|reported|rewrote|set|showed|split|spoke|started|stopped|suggested|switched|taught|tested|told|took|traced|trained|tried|turned|used|went|worked out|wrote)\b/i,
  Result:
    /\b(as a result|in the end|resulted in|which (led|meant|cut|saved|reduced|raised)|so (that )?(all|we|the|nobody|everyone)|(rose|fell|dropped|grew|increased|decreased|reduced|improved|saved|cut) (by|from|to|it|them|the)|since then|it has|went out|finished|delivered|learned|learnt)\b/i,
};
const count = (text, pattern) => text.match(pattern)?.length ?? 0;
/** The first sentence that carries the words which usually mark each part. */
export function parts(text) {
  const all = sentences(text);
  return Object.entries(PARTS).map(([name, pattern]) => ({ name, sentence: all.find((s) => pattern.test(s)) ?? null }));
}
/**
 * Checks with a value, whether it is fine, and one line of advice. They look at form only: a false answer in good order
 * passes, and a fine answer in unusual words can fail.
 */
export function measure(text, kind = 'Behaviour') {
  const n = words(text),
    all = sentences(text),
    longest = Math.max(0, ...all.map(words)),
    mine = count(text, /\b(i|my|me)\b/gi),
    ours = count(text, /\b(we|our|us)\b/gi),
    figures = count(text, /\b\d[\d,.]*%?|\b(two|three|four|five|six|seven|eight|nine|ten|twenty|thirty|fifty|hundred|thousand|half|twice|double)\b/gi),
    soft = [...new Set((text.match(/\b(maybe|probably|i think|i guess|kind of|sort of|basically|somehow|really|very|just|hopefully|some issues|stuff|things)\b/gi) ?? []).map((w) => w.toLowerCase().replace(/^i /, 'I ')))],
    out = [
      {
        name: 'Length',
        value: `${n} words, about ${Math.max(1, Math.round((n / 140) * 60 / 5) * 5)} seconds aloud`,
        good: n >= 60 && n <= 320,
        advice: n < 60 ? 'Too short to show how you work. Add one real example.' : n > 320 ? 'Over two minutes aloud. Cut what the question did not ask for.' : 'A comfortable length.',
      },
      {
        name: 'Numbers',
        value: figures ? `${figures} found` : 'none found',
        good: figures > 0,
        advice: figures ? 'Figures let the listener judge the size of it.' : 'Add one: how many, how long, how much, or how often.',
      },
      {
        name: 'Soft words',
        value: soft.length ? soft.join(', ') : 'none found',
        good: soft.length < 3,
        advice: soft.length < 3 ? 'Little gets in the way of the point.' : 'Say the sentence again without them. It usually gets stronger.',
      },
      {
        name: 'Longest sentence',
        value: `${longest} words`,
        good: longest <= 35,
        advice: longest <= 35 ? 'Easy to follow by ear.' : 'Hard to follow by ear. Split it in two.',
      },
    ];
  if (kind === 'Technical') return out;
  out.splice(1, 0, {
    name: 'Your own part',
    value: `“I” or “my”: ${mine}, “we” or “our”: ${ours}`,
    good: mine > 0 && mine >= ours,
    advice: mine > 0 && mine >= ours ? 'It is clear what you did yourself.' : 'The listener hires you, not the team. Say what you did yourself.',
  });
  if (kind !== 'Background') {
    const found = parts(text),
      missing = found.filter((p) => !p.sentence).map((p) => p.name.toLowerCase());
    out.splice(2, 0, {
      name: 'Order of the story',
      value: missing.length ? `no clear ${missing.join(' or ')}` : 'situation, action and result found',
      good: !missing.length,
      advice: missing.length ? 'Say what was going on, what you did, and what came of it.' : 'The listener can follow it from start to end.',
    });
  }
  return out;
}
