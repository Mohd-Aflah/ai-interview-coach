// The page. Copyright (c) 2026 Mohammed Aflah. MIT Licence.
import { clock, delivery, averages } from './practice.js';
import { GUIDE } from './guide.js';
import * as progress from './progress.js';
const $ = (id) => document.getElementById(id),
  el = (t, c, ...k) => {
    const e = document.createElement(t);
    if (c) e.className = c;
    e.append(...k);
    return e;
  },
  post = async (path, body) => {
    let r;
    try {
      r = await fetch(path, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
    } catch {
      throw new Error('The app is not responding. Check that it is still running.');
    }
    const j = await r.json();
    if (!r.ok) throw new Error(j.error);
    return j;
  };
let set = null,
  at = 0,
  marks = [],
  rec = null,
  began = 0,
  spoken = 0,
  tick = 0;
export function begin(data) {
  set = data;
  at = 0;
  marks = [];
  $('setup').hidden = $('progress').hidden = true;
  $('room').hidden = $('steps').hidden = false;
  ask();
}
function ask() {
  const q = set.questions[at];
  $('kind').textContent = `${set.role}, question ${at + 1} of ${set.questions.length}. ${q.kind}.`;
  $('question').textContent = q.question;
  $('looks').textContent = `A strong answer: ${q.looks_for}`;
  $('looks').hidden = true;
  $('answer').value = '';
  spoken = 0;
  $('time').textContent = '';
  $('reply').hidden = false;
  $('feedback').hidden = true;
  $('msg').textContent = '';
  $('steps').replaceChildren(
    ...set.questions.map((_, i) => el('li', i < at ? 'done' : i === at ? 'now' : '', String(i + 1))),
  );
  $('question').focus();
}
const bars = (pairs) =>
    el(
      'div',
      'marks',
      ...pairs.map(([k, v]) => {
        const i = el('i');
        i.style.width = (v / 5) * 100 + '%';
        return el('div', '', el('span', '', k, el('b', '', `${v} of 5`)), el('div', 'bar', i));
      }),
    ),
  items = (tag, a) => el(tag, '', ...a.map((x) => el('li', '', x)));
export function feedback(f, seconds = 0, text = '') {
  marks.push(f.marks);
  const last = at === set.questions.length - 1,
    d = seconds ? delivery(text, seconds) : [],
    next = el('button', '', last ? 'See summary' : 'Next question'),
    again = el('button', '', 'Try this one again');
  next.onclick = () => {
    if (last) finish();
    else {
      at++;
      ask();
    }
  };
  again.onclick = () => {
    marks.pop();
    $('feedback').hidden = true;
    $('reply').hidden = false;
    $('answer').value = '';
    spoken = 0;
    $('time').textContent = '';
    $('answer').focus();
  };
  $('looks').hidden = false;
  $('reply').hidden = true;
  $('feedback').replaceChildren(
    bars(Object.entries(f.marks)),
    el('p', '', f.summary),
    ...(f.worked.length
      ? [
          el('h2', '', 'What worked'),
          el('ul', '', ...f.worked.map((w) => el('li', '', el('q', '', w.quote), ' ' + w.why))),
        ]
      : []),
    el('h2', '', 'What to change'),
    items('ul', f.improve),
    el('h2', '', 'A stronger order'),
    items('ol', f.outline),
    ...(d.length ? [el('h2', '', 'How it sounded'), items('ul', d)] : []),
    el('h2', '', 'They might then ask'),
    el('p', '', f.follow_up),
    el('div', 'row', next, again),
  );
  $('feedback').hidden = false;
}
function finish() {
  const a = averages(marks),
    low = a.toSorted((x, y) => x[1] - y[1])[0],
    kept = progress.add(localStorage, set.role, a),
    b = el('button', '', 'Start another interview');
  b.onclick = () => {
    $('room').hidden = $('steps').hidden = true;
    $('setup').hidden = false;
    showProgress();
  };
  $('kind').textContent = set.role;
  $('question').textContent = 'That is the interview done';
  $('looks').hidden = true;
  $('feedback').replaceChildren(
    bars(a),
    el(
      'p',
      '',
      a.every((x) => x[1] === low[1])
        ? 'Your marks were even across all four areas.'
        : `${low[0]} had your lowest average, so work on that first.`,
    ),
    el('p', '', 'Marks come from an AI model and are for practice. They do not predict how a real interview will go.'),
    ...(kept ? [] : [el('p', '', 'This browser did not allow your marks to be saved.')]),
    b,
  );
}
function showProgress() {
  const past = progress.load(localStorage),
    clear = el('button', '', 'Clear my progress'),
    changes = progress.trend(past).map((t) => {
      const size = Math.abs(t.change);
      return `${t.name}: ${size < 0.3 ? 'about the same' : `${t.change > 0 ? 'up' : 'down'} ${size}`} (now ${t.now.toFixed(1)} of 5)`;
    });
  clear.onclick = () => {
    progress.clear(localStorage);
    showProgress();
  };
  $('progress').hidden = !past.length;
  $('progress').replaceChildren(
    el('h2', '', 'Your progress'),
    ...(changes.length
      ? [el('p', '', 'Your last three interviews against the three before:'), items('ul', changes)]
      : [el('p', '', `${past.length} of the 6 interviews needed to show a trend.`)]),
    items(
      'ol',
      past
        .toReversed()
        .slice(0, 6)
        .map(
          (p) =>
            `${new Date(p.date).toLocaleDateString('en', { dateStyle: 'medium' })}, ${p.role}: ${p.marks.map(([k, v]) => `${k} ${v}`).join(', ')}`,
        ),
    ),
    clear,
  );
}
$('guide').replaceChildren(
  ...Object.entries(GUIDE).flatMap(([name, levels]) => [
    el('dt', '', name),
    ...Object.entries(levels).map(([n, meaning]) => el('dd', '', `${n} of 5: ${meaning}`)),
  ]),
);
showProgress();
$('setup').onsubmit = async (e) => {
  e.preventDefault();
  $('start').disabled = true;
  $('msg').textContent = 'Writing your questions.';
  try {
    const r = await post('/api/questions', {
      job: $('job').value,
      about: $('about').value,
      level: document.querySelector('[name=level]:checked').value,
    });
    $('msg').textContent = '';
    begin(r);
  } catch (x) {
    $('msg').textContent = x.message;
  }
  $('start').disabled = false;
};
const stop = () => {
  rec?.stop();
};
$('send').onclick = async () => {
  if (rec) {
    const done = new Promise((r) => rec.addEventListener('end', r, { once: true }));
    stop();
    await done;
  }
  const text = $('answer').value;
  $('send').disabled = $('speak').disabled = true;
  $('msg').textContent = 'Reading your answer.';
  try {
    const f = await post('/api/feedback', { role: set.role, question: set.questions[at].question, answer: text });
    $('msg').textContent = '';
    feedback(f, spoken, text);
  } catch (x) {
    $('msg').textContent = x.message;
  }
  $('send').disabled = $('speak').disabled = false;
};
const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
if (!Speech) $('speak').hidden = true;
$('speak').onclick = () => {
  if (rec) return stop();
  rec = new Speech();
  rec.lang = navigator.language || 'en';
  rec.continuous = rec.interimResults = true;
  const before = $('answer').value ? $('answer').value.trimEnd() + ' ' : '';
  if (!before) spoken = 0;
  const base = spoken;
  began = Date.now();
  let bad = '';
  rec.onresult = (e) => ($('answer').value = before + [...e.results].map((r) => r[0].transcript.trim()).join(' '));
  rec.onerror = (e) => (bad = e.error);
  rec.onend = () => {
    spoken = base + (Date.now() - began) / 1000;
    clearInterval(tick);
    rec = null;
    $('speak').className = '';
    $('speak').textContent = 'Continue aloud';
    if (/not-allowed|service/.test(bad))
      $('msg').textContent = 'The microphone is blocked. Allow it in your browser, or type your answer.';
  };
  try {
    rec.start();
  } catch {
    rec = null;
    return;
  }
  $('speak').className = 'on';
  $('speak').textContent = 'Stop';
  tick = setInterval(() => ($('time').textContent = clock(base + (Date.now() - began) / 1000)), 500);
};
