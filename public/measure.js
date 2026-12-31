// What a program can count in an answer, without any AI. Copyright (c) 2026 Mohammed Aflah. MIT Licence.
import { words } from './practice.js';
/** Whole sentences, in order. */
export const sentences = (text) =>
  (text.match(/[^.!?]+(?:[.!?](?=\S)[^.!?]*)*[.!?]*/g) ?? []).map((s) => s.trim()).filter((s) => /\p{L}/u.test(s));
/** Past forms that do not end in -ed. English has only so many, so this list can be nearly complete. */
const IRREGULAR =
    'began|bent|bet|bought|broke|brought|built|came|caught|chose|cut|dealt|did|drew|drove|fed|fell|fought|found|flew|gave|got|grew|held|hid|hit|kept|knew|laid|led|left|lent|let|lost|made|meant|met|paid|put|quit|ran|rang|read|reset|rode|rose|said|sang|sat|saw|sent|set|shook|shot|showed|shut|sold|spent|split|spoke|spread|stood|stuck|swam|swapped|taught|threw|told|took|understood|undid|upheld|went|withdrew|woke|won|wore|wrote|rewrote|rebuilt|redid|reran|oversaw|overcame|sought|swept|forgave|undertook',
  PRESENT = 'need|feed|speed|proceed|succeed|exceed|bleed|breed|heed|agreed',
  /** "I" with a past form that says how things were, not what was done. */
  STATE =
    'needed|wanted|liked|loved|hoped|believed|seemed|lived|studied|joined|learned|learnt|became|got|heard|saw|knew|received|happened|enjoyed|remained|stayed|worked (?:at|as|in|for|there|under)|used to|came|fell|lost|stood|sat',
  PAST = new RegExp(`\\b(?:was|were|had|(?!(?:${PRESENT})\\b)\\p{L}{2,}ed|agreed|${IRREGULAR})\\b`, 'iu'),
  /** "I" and what was done, with a few words between: "I then quickly phoned". Not "I never phoned". */
  ACTION = new RegExp(
    `\\bi (?:(?!never|hardly|barely|rarely|nearly|almost)(?:\\p{L}+ly|then|also|first|just|even|still|soon|once|twice|myself|always|and [\\p{L} ]{2,30}?) ){0,2}(?:(?!(?:${STATE}|${PRESENT})\\b)(?:\\p{L}{2,}ed|agreed|${IRREGULAR})|was able to|had to|used [\\p{L} ]+ to)\\b`,
    'iu',
  ),
  /** Words that open the scene before the action in the same sentence. */
  SCENE = /\b(when|while|after|before|because|since|during|once|as|last|in|on|at|with|faced)\b/i,
  /** Words that can hardly mean anything but an outcome. */
  OUTCOME =
    /\b(as a result|in the end|by the end|resulted in|which (?:led|meant|cut|saved|reduced|raised|brought|gave|let)|so that|(?:rose|fell|dropped|grew|went|increased|decreased|reduced|improved|saved|cut|halved|doubled)(?: \w+)? (?:by|from|to)|since then|ever since|(?:has|have) (?:not )?\w+(?:ed|en|un)\b|no longer|(?:i|we) (?:have )?learn(?:ed|t))\b/i,
  /** Words that often mean one, when the sentence is not about something "I" did. */
  CHANGE =
    /\b(now|today|since|after that|afterwards|finally|eventually|instead of|for the first time|against|compared (?:to|with)|than|only|without|down|fewer|less|more|better|faster|saved|won|approved|accepted|passed|stayed|renewed|signed|thanked|launched|live|finished|delivered|solved|nobody|no one|everyone|half|twice|\d[\d.,]*%?)\b/i;
const count = (text, pattern) => text.match(pattern)?.length ?? 0;
/**
 * The sentence for each part of a story. The action is found by its grammar, and the other two by their place around it.
 * `sure` is false when only the place speaks for a sentence. A part that was not found may still be there.
 */
export function parts(text) {
  const all = sentences(text),
    acts = all.map((s) => ACTION.exec(s)),
    at = acts.findIndex(Boolean),
    head = at < 0 ? all : all.slice(0, at),
    lead = at < 0 ? '' : all[at].slice(0, acts[at].index),
    situation = head.find((s) => PAST.test(s)) ?? (words(lead) >= 3 && SCENE.test(lead) ? all[at] : null),
    later = at < 0 ? [] : all.slice(at + 1).map((s, i) => ({ s, own: Boolean(acts[at + 1 + i]) })),
    after = at < 0 ? '' : all[at].slice(acts[at].index + acts[at][0].length),
    outcome =
      later.find(({ s }) => OUTCOME.test(s))?.s ??
      (OUTCOME.test(after) ? all[at] : null) ??
      later.find(({ s, own }) => !own && CHANGE.test(s))?.s,
    last = later.at(-1),
    maybe = last && !last.own && PAST.test(last.s) ? last.s : null;
  return [
    { name: 'Situation', sentence: situation, sure: Boolean(situation) },
    { name: 'Action', sentence: at < 0 ? null : all[at], sure: at >= 0 },
    { name: 'Result', sentence: outcome ?? maybe, sure: Boolean(outcome) },
  ];
}
/**
 * Checks with a value, whether it is fine, and one line of advice. `unsure` is true when the program cannot tell. They look at form only: a false answer in good order
 * passes, and a fine answer in unusual words can fail.
 */
export function measure(text, kind = 'Behaviour') {
  const n = words(text),
    all = sentences(text),
    longest = Math.max(0, ...all.map(words)),
    mine = count(text, /\b(i|my|me)\b/gi),
    ours = count(text, /\b(we|our|us)\b/gi),
    figures = count(
      text,
      /\b\d[\d,.]*%?|\b(two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|billion|half|twice|double)\b/gi,
    ),
    soft = [
      ...new Set(
        (
          text.match(
            /\b(maybe|probably|i think|i guess|kind of|sort of|basically|somehow|really|very|just|hopefully|some issues|stuff|things)\b/gi,
          ) ?? []
        ).map((w) => w.toLowerCase().replace(/^i /, 'I ')),
      ),
    ],
    out = [
      {
        name: 'Length',
        value: `${n} words, about ${Math.max(1, Math.round(((n / 140) * 60) / 5) * 5)} seconds aloud`,
        good: n >= 60 && n <= 320,
        advice:
          n < 60
            ? 'Too short to show how you work. Add one real example.'
            : n > 320
              ? 'Over two minutes aloud. Cut what the question did not ask for.'
              : 'A comfortable length.',
      },
      {
        name: 'Numbers',
        value: figures ? `${figures} found` : 'none found',
        good: figures > 0,
        advice: figures
          ? 'Figures let the listener judge the size of it.'
          : 'Add one: how many, how long, how much, or how often.',
      },
      {
        name: 'Soft words',
        value: soft.length ? soft.join(', ') : 'none found',
        good: soft.length < 3,
        advice:
          soft.length < 3
            ? 'Little gets in the way of the point.'
            : 'Say the sentence again without them. It usually gets stronger.',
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
    advice:
      mine > 0 && mine >= ours
        ? 'It is clear what you did yourself.'
        : 'The listener hires you, not the team. Say what you did yourself.',
  });
  if (kind !== 'Background') {
    const found = parts(text),
      // Without an action there is no place after it where a result could be looked for.
      missing = found
        .filter((p) => !p.sentence && (p.name !== 'Result' || found[1].sentence))
        .map((p) => p.name.toLowerCase()),
      unsure = !missing.length && found.some((p) => !p.sure);
    out.splice(2, 0, {
      name: 'Order of the story',
      value: missing.length
        ? `no ${missing.join(' or ')} found`
        : unsure
          ? 'situation and action found, and perhaps a result'
          : 'situation, action and result found',
      good: !missing.length && !unsure,
      unsure,
      advice: missing.length
        ? 'Say what was going on, what you did, and what came of it. If you did, the program missed it: trust your own ear.'
        : unsure
          ? 'The program cannot tell whether the last sentence says what came of it. Read it again and decide.'
          : 'The listener can follow it from start to end.',
    });
  }
  return out;
}
