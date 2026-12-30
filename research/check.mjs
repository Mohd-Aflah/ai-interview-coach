// Two small measurements on made-up answers, without a model or network. Usage: node research/check.mjs
// 1. Which quotes the quote check lets through. 2. How well the program finds the parts of a story.
// The first answers were used to find and correct faults. The new ones were written after the correction.
// Copyright (c) 2026 Mohammed Aflah. MIT Licence.
import fs from 'node:fs';
import { measure, parts } from '../public/measure.js';
import { honest } from '../src/coach.js';
import { STORIES } from './stories.mjs';
import * as NEW from './stories-new.mjs';

const whole = (s) => `${s.situation} ${s.action} ${s.result}`,
  NAMES = ['situation', 'action', 'result'];
/** All measurements for one set of complete answers. */
function run(STORIES) {
  const answers = STORIES.map((s) => whole(s)),
    SIZE = 6;
  /** Every run of six words, with its place, so that no quote is picked by hand. */
  const quotes = answers.flatMap((answer, at) => {
    const w = answer.split(' ');
    return w.slice(0, 1 - SIZE).map((_, i) => ({ at, words: w.slice(i, i + SIZE) }));
  });
  /** Each way to change a quote. Null when the changed words are the same as before. */
  const CHANGES = {
    'copied exactly': (w) => w,
    'capitals and punctuation changed': (w) => w.map((x) => `${x.toUpperCase()},`),
    'one word changed': (w) => w.with(2, 'cleverly'),
    'one word left out': (w) => w.toSpliced(2, 1),
    'one word added': (w) => w.toSpliced(3, 0, 'cleverly'),
    'order turned round': (w) => w.toReversed(),
    'joined from two places': (w, at) => {
      const joined = [...w.slice(0, 3), ...answers[at].split(' ').slice(-3)];
      return joined.join() === w.join() ? null : joined;
    },
    'from another answer': (_, at) => answers[(at + 1) % answers.length].split(' ').slice(0, SIZE),
    'one single word': (w) => w.slice(0, 1),
    'three words': (w) => w.slice(0, 3),
    'four words': (w) => w.slice(0, 4),
  };
  const quote_check = Object.fromEntries(
    Object.entries(CHANGES).map(([name, change]) => {
      const made = quotes.map(({ at, words }) => [change(words, at), answers[at]]).filter(([words]) => words),
        shown = made.filter(
          ([words, answer]) => honest({ worked: [{ quote: words.join(' '), why: '' }] }, answer).worked.length,
        ).length;
      return [name, { quotes: made.length, left_out: made.length - shown, shown }];
    }),
  );

  /** For each part: is it named in the right sentence, and what is said once its sentence is gone? */
  const story = {};
  NAMES.forEach((name, k) => {
    const row = (story[name] = {
      answers: STORIES.length,
      found: 0,
      perhaps: 0,
      found_elsewhere: 0,
      not_found: 0,
      removed_and_noticed: 0,
      removed_and_undecided: 0,
      removed_and_missed: 0,
    });
    for (const s of STORIES) {
      const p = parts(whole(s))[k];
      row[
        !p.sentence
          ? 'not_found'
          : !s[name].includes(p.sentence)
            ? 'found_elsewhere'
            : p.sure === false
              ? 'perhaps'
              : 'found'
      ]++;
      const q = parts(
        NAMES.filter((n) => n !== name)
          .map((n) => s[n])
          .join(' '),
      )[k];
      row[!q.sentence ? 'removed_and_noticed' : q.sure === false ? 'removed_and_undecided' : 'removed_and_missed']++;
    }
  });
  return { answers: answers.length, quote_words: SIZE, quote_check, story, order: verdicts(answers) };
}
/** What the check of the order says about each text. */
function verdicts(texts) {
  const row = { answers: texts.length, complete: 0, undecided: 0, part_missing: 0 };
  for (const text of texts) {
    const c = measure(text).find((x) => x.name === 'Order of the story');
    row[c.good ? 'complete' : c.unsure ? 'undecided' : 'part_missing']++;
  }
  return row;
}
const incomplete = verdicts(NEW.INCOMPLETE.map((a) => a.text));
/** Each part that is missing in an incomplete answer: noticed or not. And each part that is there: found or not. */
incomplete.parts = {
  missing: 0,
  missing_noticed: 0,
  missing_undecided: 0,
  there: 0,
  there_found: 0,
  there_undecided: 0,
};
incomplete.not_noticed = [];
for (const { text, missing } of NEW.INCOMPLETE)
  parts(text).forEach((p, k) => {
    const kind = missing.includes(NAMES[k]) ? 'missing' : 'there',
      said = !p.sentence ? 'no' : p.sure === false ? 'perhaps' : 'yes';
    incomplete.parts[kind]++;
    if (said === 'perhaps') incomplete.parts[`${kind}_undecided`]++;
    else if (kind === 'missing' && said === 'no') incomplete.parts.missing_noticed++;
    else if (kind === 'there' && said === 'yes') incomplete.parts.there_found++;
    if (kind === 'missing' && said === 'yes') incomplete.not_noticed.push(`${NAMES[k]}: ${p.sentence}`);
  });
const out = {
  about: 'Made-up answers, written for this check. No model and no real person wrote them.',
  first_set: run(STORIES),
  new_set: run(NEW.STORIES),
  new_incomplete: incomplete,
};
fs.writeFileSync(new URL('results.json', import.meta.url), `${JSON.stringify(out, null, 2)}\n`);
for (const set of ['first_set', 'new_set']) {
  console.log(set, JSON.stringify(out[set].order));
  console.table(out[set].quote_check);
  console.table(out[set].story);
}
console.log('new_incomplete', JSON.stringify(incomplete, null, 1));
