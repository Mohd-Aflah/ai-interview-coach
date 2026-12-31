import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import Anthropic from '@anthropic-ai/sdk';
import { createServer } from '../src/server.js';
import { honest } from '../src/coach.js';
import { delivery, averages, clock } from '../public/practice.js';
test('praise must quote the real answer', () =>
  assert.deepEqual(
    honest(
      {
        worked: [
          { quote: 'cut load time by half', why: '' },
          { quote: 'led ten people', why: '' },
          { quote: 'art', why: '' },
          { quote: 'I', why: '' },
          { quote: 'cut load time', why: '' },
          { quote: ' ', why: '' },
        ],
      },
      'At first, I cut load time, by half!',
    ).worked.map((w) => w.quote),
    ['cut load time by half'],
  ));
test('an answer shorter than a quote may be quoted whole', () => {
  const kept = (quote) => honest({ worked: [{ quote, why: '' }] }, 'I rewrote it.').worked.length;
  assert.deepEqual([kept('I rewrote it'), kept('rewrote it')], [1, 0]);
});
test('speaking pace, length and fillers', () => {
  const t = 'word '.repeat(130);
  assert.match(delivery(t, 60)[0], /130 words a minute, close/);
  assert.match(delivery(t, 200)[1], /3:20 long, most/);
  assert.deepEqual(delivery('short', 5), []);
  assert.match(delivery('um uh you know', 5)[0], /3 filler/);
  assert.equal(clock(65), '1:05');
});
test('averages', () => assert.deepEqual(averages([{ a: 3 }, { a: 4 }]), [['a', 3.5]]));
let reply,
  sent,
  ends = 'end_turn';
const fake = http.createServer(async (q, r) => {
  let b = '';
  for await (const c of q) b += c;
  sent = JSON.parse(b);
  r.writeHead(200, { 'content-type': 'text/event-stream' });
  for (const o of [
    {
      type: 'message_start',
      message: {
        id: 'm',
        type: 'message',
        role: 'assistant',
        model: 'x',
        content: [],
        stop_reason: null,
        usage: { input_tokens: 1, output_tokens: 1 },
      },
    },
    { type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } },
    { type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: JSON.stringify(reply) } },
    { type: 'content_block_stop', index: 0 },
    { type: 'message_delta', delta: { stop_reason: ends }, usage: { output_tokens: 1 } },
    { type: 'message_stop' },
  ])
    r.write(`event: ${o.type}\ndata: ${JSON.stringify(o)}\n\n`);
  r.end();
});
const listen = (s) => new Promise((r) => s.listen(0, '127.0.0.1', () => r(s.address().port))),
  app = createServer(
    new Anthropic({ apiKey: 'test', maxRetries: 0, baseURL: `http://127.0.0.1:${await listen(fake)}` }),
  ),
  base = `http://localhost:${await listen(app)}`;
test.after(() => {
  for (const s of [app, fake]) {
    s.close();
    s.closeAllConnections();
  }
});
const post = (p, b) => fetch(base + p, { method: 'POST', body: typeof b === 'string' ? b : JSON.stringify(b) });
test('questions use the job, background and difficulty', async () => {
  reply = { role: 'Dev', questions: Array(7).fill({ question: 'Q', kind: 'Technical', looks_for: 'x' }) };
  const r = await (await post('/api/questions', { job: 'Web developer', about: 'React', level: 'Tough' })).json();
  assert.equal(r.questions.length, 5);
  assert.match(sent.system, /Tough/);
  assert.match(sent.messages[0].content, /Web developer[^]*React/);
});
test('feedback drops made-up quotes', async () => {
  reply = { marks: {}, summary: '', worked: [{ quote: 'invented', why: '' }], improve: [], outline: [], follow_up: '' };
  assert.deepEqual(
    (
      await (
        await post('/api/feedback', { role: 'Dev', question: 'Q', answer: 'I built a shop website for a client.' })
      ).json()
    ).worked,
    [],
  );
});
test('short, missing and broken input is explained', async () => {
  assert.match(
    (await (await post('/api/feedback', { role: 'Dev', question: 'Q', answer: 'Yes' })).json()).error,
    /too short/,
  );
  assert.equal((await post('/api/questions', {})).status, 422);
  assert.equal((await post('/api/questions', '{')).status, 422);
});
test('a refusal, a cut-off reply and an empty list of questions are said plainly', async () => {
  const said = async () => {
    const r = await post('/api/questions', { job: 'Web developer' });
    return [r.status, (await r.json()).error];
  };
  reply = { role: 'Dev', questions: [{ question: 'Q', kind: 'Technical', looks_for: 'x' }] };
  ends = 'refusal';
  assert.deepEqual(await said(), [422, 'The model declined this request.']);
  ends = 'max_tokens';
  assert.deepEqual(await said(), [422, 'The reply came back incomplete. Try again.']);
  ends = 'end_turn';
  reply = { role: 'Dev', questions: [] };
  assert.deepEqual(await said(), [422, 'No questions came back. Try again.']);
});
test('input over the limits is refused before the model is asked', async () => {
  sent = null;
  const said = async (path, body) => (await (await post(path, body)).json()).error;
  assert.equal(
    await said('/api/questions', { job: 'x'.repeat(20001) }),
    'The job is too long. The limit is 20,000 characters.',
  );
  assert.match(
    await said('/api/feedback', { role: 'Dev', question: 'Q', answer: 'x'.repeat(12001) }),
    /^Your answer is too long/,
  );
  assert.equal(
    await said('/api/feedback', { role: 'Dev', answer: 'I built a shop website.' }),
    'The question is missing.',
  );
  assert.equal(await said('/api/questions', { job: 'x'.repeat(300000) }), 'That is too long to send.');
  assert.equal(sent, null);
});
test('the server answers only to this computer and to its own page', async () => {
  const ask = (headers) =>
    new Promise((done) =>
      http
        .request(base + '/api/questions', { method: 'POST', headers }, async (r) => {
          let text = '';
          for await (const c of r) text += c;
          done([r.statusCode, JSON.parse(text).error]);
        })
        .end('{"job":"Web developer"}'),
    );
  sent = null;
  assert.deepEqual(await ask({ host: 'coach.example' }), [403, 'Open this app through localhost.']);
  assert.deepEqual(await ask({ origin: 'https://coach.example' }), [
    403,
    'Request blocked: it came from another site.',
  ]);
  assert.equal(sent, null);
});
