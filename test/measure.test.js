// Copyright (c) 2026 Mohammed Aflah. MIT Licence.
import test from 'node:test';
import assert from 'node:assert/strict';
import { measure, parts, sentences } from '../public/measure.js';
import { BANK, EXAMPLES, pick } from '../public/bank.js';
import { find } from '../src/files.js';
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
