// Copyright (c) 2026 Mohammed Aflah. MIT Licence.
import test from 'node:test';
import assert from 'node:assert/strict';
import { measure, parts, sentences } from '../public/measure.js';
import { BANK, EXAMPLES, pick } from '../public/bank.js';
import { find } from '../src/files.js';
import * as NEW from '../research/stories-new.mjs';
const failed = (text, kind) => measure(text, kind).filter((c) => !c.good).map((c) => c.name);
test('the specific example passes every check and the vague one does not', () => {
  assert.deepEqual(failed(EXAMPLES.specific), []);
  assert.deepEqual(failed(EXAMPLES.vague), ['Length', 'Order of the story', 'Numbers', 'Soft words']);
});
test('the parts of the story point at the right sentences', () => {
  const [situation, action, result] = parts('Last year our shop lost orders. I rewrote the queue. As a result losses fell by half.');
  assert.match(situation.sentence, /^Last year/);
  assert.match(action.sentence, /^I rewrote/);
  assert.match(result.sentence, /^As a result/);
  assert.equal(parts('Good morning.')[1].sentence, null);
});
test('ordinary complete answers are recognised, or the program says that it cannot tell', () => {
  const order = (text) => measure(text).find((c) => c.name === 'Order of the story');
  const whole = NEW.STORIES.map((s) => order(`${s.situation} ${s.action} ${s.result}`));
  assert.ok(whole.filter((c) => c.good).length >= 8);
  assert.ok(whole.filter((c) => !c.good && !c.unsure).length <= 1);
  assert.equal(NEW.INCOMPLETE.filter((a) => order(a.text).good).length, 0);
});
test('an action is something you did, not something you never did, felt or plan', () => {
  const action = (text) => parts(text)[1].sentence;
  for (const text of ['I phoned her.', 'I then quickly drew a plan.', 'I first counted them.', 'I was able to cut it.']) assert.ok(action(text), text);
  for (const text of ['I never phoned her.', 'I need more time.', 'I wanted a change.', 'I would call them.', 'We phoned her.']) assert.equal(action(text), null, text);
});
test('a last sentence without a sign of an outcome is only a perhaps', () => {
  const result = (last) => parts(`The lift was broken. I called the owner. ${last}`)[2];
  assert.deepEqual([result('He came at noon.').sure, result('Since then it has worked.').sure], [false, true]);
  assert.equal(result('I also wrote a sign.').sentence, null);
});
test('decimals do not end a sentence', () =>
  assert.deepEqual(sentences('It took 2.5 days. Then it ran.'), ['It took 2.5 days.', 'Then it ran.']));
test('technical answers are not asked for a story', () =>
  assert.ok(!measure('Measure first.', 'Technical').some((c) => /part|story/.test(c.name))));
test('an interview has five different questions and starts with the background', () => {
  for (const role of Object.keys(BANK)) {
    const { questions } = pick(role);
    assert.equal(new Set(questions).size, 5, role);
    assert.equal(questions[0].kind, 'Background', role);
    for (const q of BANK[role]) assert.ok(q.question.split(/\s+/).length <= 40 && q.looks_for.endsWith('.'), q.question);
  }
  assert.equal(pick('Astronaut').role, 'Any job');
});
test('the server hands out the site and nothing outside it', async () => {
  assert.match((await find('/')).type, /html/);
  assert.match((await find('/documentation/feedback/')).type, /html/);
  for (const path of ['/../package.json', '/..%2fpackage.json', '/%2e%2e/package.json', '/none.js']) assert.equal(await find(path), null, path);
});
test('a figure counts in digits or in words', () => {
  const numbers = (text) => measure(text).find((c) => c.name === 'Numbers');
  for (const text of [
    'I trained forty nurses.',
    'It took me fifteen days.',
    'We reached a million readers.',
    'I cut it by half.',
    'Costs fell by 3.5% to 1,200 pounds.',
  ])
    assert.ok(numbers(text).good, text);
  assert.equal(numbers('Costs fell by 3.5% to 1,200 pounds in 2024.').value, '3 found');
  for (const text of ['I trained many nurses.', 'Someone told me to wait.', 'It was often late.'])
    assert.deepEqual([numbers(text).good, numbers(text).value], [false, 'none found'], text);
});
