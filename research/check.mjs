// Two small measurements on made-up answers, without a model or network. Usage: node research/check.mjs
// 1. Which quotes the quote check lets through. 2. How well fixed word lists find the parts of a story.
// Copyright (c) 2026 Mohammed Aflah. MIT Licence.
import fs from 'node:fs';
import { measure, parts } from '../public/measure.js';
import { honest } from '../src/coach.js';
import { STORIES } from './stories.mjs';

const answers = STORIES.map((s) => `${s.situation} ${s.action} ${s.result}`),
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
};
const quote_check = Object.fromEntries(
  Object.entries(CHANGES).map(([name, change]) => {
    const made = quotes.map(({ at, words }) => [change(words, at), answers[at]]).filter(([words]) => words),
      shown = made.filter(([words, answer]) => honest({ worked: [{ quote: words.join(' '), why: '' }] }, answer).worked.length).length;
    return [name, { quotes: made.length, left_out: made.length - shown, shown }];
  }),
);

/** For each part: is it named in the right sentence, and is it said to be missing once its sentence is gone? */
const story = {},
  NAMES = ['situation', 'action', 'result'];
NAMES.forEach((name, k) => {
  const row = (story[name] = { answers: STORIES.length, found_in_its_sentence: 0, found_elsewhere: 0, not_found: 0, noticed_when_removed: 0 });
  for (const s of STORIES) {
    const found = parts(`${s.situation} ${s.action} ${s.result}`)[k].sentence;
    row[!found ? 'not_found' : s[name].includes(found) ? 'found_in_its_sentence' : 'found_elsewhere']++;
    const rest = NAMES.filter((n) => n !== name).map((n) => s[n]).join(' ');
    if (!parts(rest)[k].sentence) row.noticed_when_removed++;
  }
});
const order = (text) => measure(text).find((c) => c.name === 'Order of the story').good,
  whole = answers.filter(order).length,
  // The same answer with its first action denied: the checks look at form and cannot see the change of meaning.
  same = STORIES.filter((s) => {
    const good = (t) => JSON.stringify(measure(t).map((c) => c.good));
    const text = `${s.situation} ${s.action} ${s.result}`;
    return good(text) === good(text.replace(/\bI /, 'I never '));
  }).length;
const out = {
  about: 'Twelve made-up answers, written for this check. No model and no real person wrote them.',
  answers: answers.length,
  quote_words: SIZE,
  quote_check,
  story,
  complete_stories_that_pass: whole,
  same_result_after_adding_never: same,
};
fs.writeFileSync(new URL('results.json', import.meta.url), `${JSON.stringify(out, null, 2)}\n`);
console.table(quote_check);
console.table(story);
console.log(`${whole} of ${answers.length} complete stories pass the check of the order. ${same} give the same result after “I” becomes “I never”.`);
