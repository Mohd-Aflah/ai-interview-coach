// Questions and feedback from the local model, against a stand-in for Ollama. Copyright (c) 2026 Mohammed Aflah. MIT Licence.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Local } from '../src/local.js';
import { createServer } from '../src/server.js';
import { how, listen, standIn } from '../standin/ollama.js';
let reply;
const ollama = await standIn(() => reply),
  app = createServer(new Local({ host: ollama.host, model: 'ministral-3:3b' })),
  base = (await listen(app)).replace('127.0.0.1', 'localhost');
test.after(() => {
  ollama.close();
  app.close();
  app.closeAllConnections();
});
const post = async (path, body, more) => {
    const r = await fetch(base + path, { method: 'POST', body: JSON.stringify(body), ...more });
    return [r.status, await r.json()];
  },
  answer = { role: 'Dev', question: 'Q', answer: 'I built a shop website for a client in ten days.' },
  marks = { Relevance: 4, Structure: 3, Evidence: 2, Clarity: 5 },
  feedback = { marks, summary: 'Fine.', worked: [], improve: ['Say more.'], outline: ['Start.'], follow_up: 'Why?' };
test('the local model writes the questions, with the same rules as Claude', async () => {
  reply = { role: 'Dev', questions: Array(7).fill({ question: 'Q', kind: 'Technical', looks_for: 'x' }) };
  const [status, r] = await post('/api/questions', { job: 'Web developer', level: 'Tough' });
  assert.deepEqual([status, r.questions.length], [200, 5]);
  assert.match(ollama.chats.at(-1).messages[0].content, /Tough[^]*Never ask about protected personal matters/);
});
test('praise from the local model must quote the answer too', async () => {
  reply = {
    ...feedback,
    worked: [
      { quote: 'led ten people', why: 'x' },
      { quote: 'built a shop website', why: 'x' },
    ],
  };
  const [, r] = await post('/api/feedback', answer);
  assert.deepEqual(
    r.worked.map((w) => w.quote),
    ['built a shop website'],
  );
  assert.match(ollama.chats.at(-1).messages[0].content, /Never comment on or guess age/);
});
test('marks outside the guide, a missing part and a cut reply are not shown', async () => {
  reply = { ...feedback, marks: { ...marks, Clarity: 9 } };
  assert.match((await post('/api/feedback', answer))[1].error, /wrong form/);
  reply = { ...feedback, marks: { Relevance: 4 } };
  assert.match((await post('/api/feedback', answer))[1].error, /wrong form/);
  reply = how({ text: '{"marks"', reason: 'length' });
  assert.match((await post('/api/feedback', answer))[1].error, /cut off/);
});
test('a job advert that does not fit is refused with the reason', async () => {
  reply = how({ status: 400, error: 'the prompt is longer than the context length currently available to the model' });
  const [status, r] = await post('/api/questions', { job: 'word '.repeat(3900) });
  assert.equal(status, 502);
  assert.match(r.error, /too long for the local model/);
});
test('Ollama not running and a missing model reach the page', async () => {
  for (const [options, pattern] of [
    [{ host: 'http://127.0.0.1:9' }, /not running/],
    [{ host: ollama.host, model: 'none:1b' }, /ollama pull none:1b/],
  ]) {
    const other = createServer(new Local(options)),
      there = (await listen(other)).replace('127.0.0.1', 'localhost');
    assert.match((await (await fetch(there + '/api/ai')).json()).problem, pattern);
    assert.match(
      (await (await fetch(there + '/api/feedback', { method: 'POST', body: JSON.stringify(answer) })).json()).error,
      pattern,
    );
    other.close();
    other.closeAllConnections();
  }
});
test('leaving the page stops the local model', async () => {
  const stop = new AbortController(),
    n = ollama.chats.length,
    before = ollama.state.closed;
  reply = how({ text: '{"ma', wait: true });
  const left = post('/api/feedback', answer, { signal: stop.signal });
  while (ollama.chats.length === n) await new Promise((r) => setTimeout(r, 5));
  stop.abort();
  await assert.rejects(left);
  for (let i = 0; i < 100 && ollama.state.closed === before; i++) await new Promise((r) => setTimeout(r, 10));
  assert.equal(ollama.state.closed, before + 1);
});
