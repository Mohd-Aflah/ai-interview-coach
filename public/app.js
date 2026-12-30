// The page. Copyright (c) 2026 Mohammed Aflah. MIT Licence.
import { BANK, EXAMPLES, pick } from './bank.js';
import { averages, clock, delivery } from './practice.js';
import { GUIDE } from './guide.js';
import { measure, parts } from './measure.js';
import * as progress from './progress.js';
const $ = (id) => document.getElementById(id),
  el = (t, c, ...k) => {
    const e = document.createElement(t);
    if (c) e.className = c;
    e.append(...k);
    return e;
  },
  button = (text, action, c = '') => {
    const b = Object.assign(el('button', c, text), { type: 'button' });
    b.onclick = action;
    return b;
  },
  items = (tag, a) => el(tag, '', ...a.map((x) => el('li', '', x))),
  part = (title, ...body) => el('section', '', el('h3', '', title), ...body),
  /** The model is asked by the local server, so the public page has none. */
  LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname),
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

// Checks that need no AI
const checkList = (text, kind) =>
  el(
    'ul',
    'checks',
    ...measure(text, kind).map((c) =>
      el(
        'li',
        c.good ? 'good' : c.unsure ? 'unsure' : 'poor',
        el('b', 'mark', c.good ? '✓' : c.unsure ? '?' : '✕'),
        el('b', '', c.name),
        el('span', '', c.value),
        el('div', '', c.advice),
      ),
    ),
  );
function showDraft() {
  const text = $('draft').value,
    kind = $('sort').value;
  if (!text.trim()) {
    $('passed').textContent = 'Checks';
    $('checks').replaceChildren(el('p', 'quiet', 'Write or paste an answer to see them.'));
    return;
  }
  const all = measure(text, kind),
    story = parts(text).filter((p) => p.sentence);
  const open = all.filter((c) => c.unsure).length;
  $('passed').textContent =
    `${all.filter((c) => c.good).length} of ${all.length} checks passed${open ? `, ${open} could not be decided` : ''}`;
  $('checks').replaceChildren(
    checkList(text, kind),
    ...(['Behaviour', 'Situation'].includes(kind) && story.length
      ? [
          el('h3', '', 'What was found'),
          el(
            'dl',
            'story',
            ...story.map((p) =>
              el('div', '', el('dt', '', p.sure ? p.name : `${p.name}, perhaps`), el('dd', '', p.sentence)),
            ),
          ),
        ]
      : []),
  );
}
$('draft').oninput = $('sort').onchange = showDraft;
for (const name of ['vague', 'specific'])
  $(name).onclick = () => {
    $('sort').value = EXAMPLES.question.kind;
    $('draft').value = EXAMPLES[name];
    $('asked').textContent = `A made-up answer to: ${EXAMPLES.question.question}`;
    showDraft();
  };
$('vague').click();

// The interview
let set = null,
  at = 0,
  marks = [],
  rec = null,
  began = 0,
  spoken = 0,
  tick = 0;
const useAi = () => LOCAL && document.querySelector('[name=source]:checked').value === 'ai';
export function begin(data, ai = false) {
  set = { ...data, ai };
  at = 0;
  marks = [];
  $('setup').hidden = true;
  $('room').hidden = $('steps').hidden = false;
  ask();
}
function clearAnswer() {
  $('said').value = '';
  spoken = 0;
  $('time').textContent = '';
  $('reply').hidden = false;
  $('feedback').hidden = true;
}
function ask() {
  const q = set.questions[at];
  $('kind').textContent = `${set.role}, question ${at + 1} of ${set.questions.length}. ${q.kind}.`;
  $('question').textContent = q.question;
  $('looks').textContent = `A strong answer shows: ${q.looks_for}`;
  $('looks').hidden = true;
  $('msg').textContent = '';
  clearAnswer();
  $('steps').replaceChildren(
    ...set.questions.map((_, i) => el('li', i < at ? 'done' : i === at ? 'now' : '', String(i + 1))),
  );
  if (at) $('question').focus();
}
const next = () => {
    if (at === set.questions.length - 1) return finish();
    at++;
    ask();
  },
  bars = (pairs) =>
    el(
      'div',
      'marks',
      ...pairs.map(([k, v]) => {
        const i = el('i');
        i.style.width = (v / 5) * 100 + '%';
        return el('div', '', el('span', '', k, el('b', '', `${v} of 5`)), el('div', 'bar', i));
      }),
    );
/** Without AI you mark your own answer by the guide. */
function ownMarks() {
  const boxes = Object.entries(GUIDE).map(([name, levels]) => {
    const box = el('select', '', ...[1, 2, 3, 4, 5].map((n) => new Option(`${n} of 5`, n, n === 3, n === 3))),
      says = el('small');
    const tell = () => {
      const n = +box.value;
      says.textContent = levels[n]
        ? levels[n][0].toUpperCase() + levels[n].slice(1) + '.'
        : `Between ${n - 1} and ${n + 1}.`;
    };
    box.onchange = tell;
    tell();
    return { name, box, node: el('label', '', name, box, says) };
  });
  return {
    node: el('div', 'marks own', ...boxes.map((b) => b.node)),
    read: () => Object.fromEntries(boxes.map((b) => [b.name, +b.box.value])),
  };
}
/** `f` is the model's feedback, or null when the answer was only measured. */
export function feedback(f, seconds = 0, text = '') {
  const kind = set.questions[at].kind,
    last = at === set.questions.length - 1,
    d = seconds ? delivery(text, seconds) : [],
    own = f ? null : ownMarks();
  $('looks').hidden = false;
  $('reply').hidden = true;
  $('feedback').replaceChildren(
    ...(f ? [part('Marks from the model', bars(Object.entries(f.marks)), el('p', '', f.summary))] : []),
    ...(f?.worked.length
      ? [part('What worked', el('ul', '', ...f.worked.map((w) => el('li', '', el('q', '', w.quote), ' ' + w.why))))]
      : []),
    ...(f ? [part('What to change', items('ul', f.improve)), part('A stronger order', items('ol', f.outline))] : []),
    part('Counted in your answer', checkList(text, kind)),
    ...(d.length ? [part('How it sounded', items('ul', d))] : []),
    ...(f ? [part('They might then ask', el('p', '', f.follow_up))] : []),
    ...(own ? [part('Mark your own answer', own.node)] : []),
    el(
      'div',
      'row',
      button(
        last ? 'See summary' : 'Next question',
        () => {
          marks.push(f ? f.marks : own.read());
          next();
        },
        'main',
      ),
      button('Try this one again', () => {
        clearAnswer();
        $('said').focus();
      }),
    ),
  );
  $('feedback').hidden = false;
}
function finish() {
  $('reply').hidden = $('looks').hidden = true;
  $('kind').textContent = set.role;
  $('question').textContent = 'That is the interview done';
  const again = button(
    'Start another interview',
    () => {
      $('room').hidden = true;
      $('setup').hidden = false;
    },
    'main',
  );
  if (!marks.length) {
    $('feedback').replaceChildren(el('p', '', 'You skipped every question, so there is nothing to sum up.'), again);
  } else {
    const a = averages(marks),
      low = a.toSorted((x, y) => x[1] - y[1])[0],
      kept = progress.add(localStorage, set.role, a);
    $('feedback').replaceChildren(
      bars(a),
      el(
        'p',
        '',
        a.every((x) => x[1] === low[1])
          ? 'Your marks were even across all four areas.'
          : `${low[0]} had the lowest average, so work on that first.`,
      ),
      el(
        'p',
        'quiet',
        `${set.ai ? 'These marks come from an AI model.' : 'These are your own marks.'} They are for practice and do not predict how a real interview will go.`,
      ),
      ...(kept ? [] : [el('p', '', 'This browser did not allow your marks to be saved.')]),
      again,
    );
    showProgress();
  }
  $('feedback').hidden = false;
}
$('skip').onclick = () => {
  stop();
  next();
};

// Progress, guide and question bank
function showProgress() {
  const past = progress.load(localStorage);
  if (!past.length) {
    $('progress').replaceChildren(
      el('h2', '', 'No finished interview yet'),
      el(
        'p',
        'quiet',
        'Finish one under Practise, and its average marks appear here. After six, you also see a trend.',
      ),
    );
    return;
  }
  const names = Object.keys(GUIDE),
    changes = progress.trend(past).map((t) => {
      const size = Math.abs(t.change);
      return `${t.name}: ${size < 0.3 ? 'about the same' : `${t.change > 0 ? 'up' : 'down'} ${size}`} (now ${t.now.toFixed(1)} of 5)`;
    }),
    head = (t) => Object.assign(el('th', '', t), { scope: 'col' });
  $('progress').replaceChildren(
    el('h2', '', changes.length ? 'Your last three interviews against the three before' : 'Finished interviews'),
    changes.length
      ? items('ul', changes)
      : el('p', 'quiet', `${past.length} of the 6 interviews needed to show a trend.`),
    el(
      'div',
      'scroll',
      el(
        'table',
        '',
        el('thead', '', el('tr', '', head('Date'), head('Job'), ...names.map(head))),
        el(
          'tbody',
          '',
          ...past
            .toReversed()
            .map((p) =>
              el(
                'tr',
                '',
                el('td', '', new Date(p.date).toLocaleDateString('en', { dateStyle: 'medium' })),
                el('td', '', p.role),
                ...names.map((n) => el('td', '', String(p.marks.find(([k]) => k === n)?.[1] ?? ''))),
              ),
            ),
        ),
      ),
    ),
    button('Clear my progress', () => {
      progress.clear(localStorage);
      showProgress();
    }),
  );
}
showProgress();
$('marks-for').replaceChildren(
  ...Object.entries(GUIDE).map(([name, levels]) =>
    el(
      'tr',
      '',
      Object.assign(el('th', '', name), { scope: 'row' }),
      ...[1, 3, 5].map((n) => el('td', '', levels[n][0].toUpperCase() + levels[n].slice(1))),
    ),
  ),
);
$('role').replaceChildren(...Object.keys(BANK).map((r) => new Option(r)));
$('by-role').replaceChildren(new Option('All jobs', ''), ...Object.keys(BANK).map((r) => new Option(r)));
function showBank() {
  const role = $('by-role').value,
    kind = $('by-kind').value,
    found = Object.entries(BANK).flatMap(([r, list]) =>
      list.filter((q) => (!role || r === role) && (!kind || q.kind === kind)).map((q) => ({ r, q })),
    );
  $('shown').textContent = `${found.length} ${found.length === 1 ? 'question' : 'questions'}`;
  $('bank').replaceChildren(
    ...found.map(({ r, q }) =>
      el(
        'li',
        '',
        el('b', '', q.question),
        el('p', '', q.looks_for),
        el('small', '', `${r}, ${q.kind.toLowerCase()}`),
        button('Practise this', () => {
          begin({ role: r, questions: [q] });
          location.hash = 'practise';
        }),
      ),
    ),
  );
}
$('by-role').onchange = $('by-kind').onchange = showBank;
showBank();

// Starting, sending and speaking
/** Who answers on this computer: a free local model or Claude. */
let ai = { kind: 'none' };
async function meet() {
  try {
    ai = await (await fetch('api/ai')).json();
  } catch {
    ai = { kind: 'none', problem: 'The app is not responding. Check that it is still running.' };
  }
  showSource();
}
if (!LOCAL) {
  document.querySelector('[value=ai]').disabled = true;
  $('offline').textContent = 'This public page has no AI account behind it. Run the app on your computer to use this.';
}
function showSource() {
  $('with-ai').hidden = !useAi();
  $('with-bank').hidden = useAi();
  $('sent').textContent = useAi()
    ? (ai.problem ??
      (ai.kind === 'local'
        ? `A free model on this computer (${ai.model}) writes the questions and marks. What you type is sent nowhere. When you answer aloud, some browsers send the sound to their maker. Small models make more mistakes.`
        : "Claude writes the questions and marks. What you type or say is sent to Anthropic's API, which is paid. The app keeps no copy."))
    : 'Your answers stay in this browser. When you answer aloud, some browsers send the sound to their maker to turn it into text.';
}
$('source').onchange = () => (useAi() ? meet() : showSource());
showSource();
if (LOCAL) void meet();
$('setup').onsubmit = async (e) => {
  e.preventDefault();
  if (!useAi()) return begin(pick($('role').value));
  $('start').disabled = true;
  $('msg').textContent = 'Writing your questions.';
  try {
    await meet();
    if (ai.kind === 'local')
      $('msg').textContent = 'Writing your questions on this computer. This can take some minutes.';
    const r = await post('/api/questions', { job: $('job').value, about: $('about').value, level: $('level').value });
    $('msg').textContent = '';
    begin(r, true);
  } catch (x) {
    $('msg').textContent = x.message;
  }
  $('start').disabled = false;
};
const stop = () => rec?.stop();
$('send').onclick = async () => {
  if (rec) {
    const done = new Promise((r) => rec.addEventListener('end', r, { once: true }));
    stop();
    await done;
  }
  const text = $('said').value;
  if (text.trim().length < 20) {
    $('msg').textContent = 'Say a little more first, or skip this question.';
    return;
  }
  $('msg').textContent = '';
  if (!set.ai) return feedback(null, spoken, text);
  $('send').disabled = $('speak').disabled = $('skip').disabled = true;
  $('msg').textContent =
    `Reading your answer${ai.kind === 'local' ? ' on this computer. This can take some minutes' : ''}.`;
  try {
    const f = await post('/api/feedback', { role: set.role, question: set.questions[at].question, answer: text });
    $('msg').textContent = '';
    feedback(f, spoken, text);
  } catch (x) {
    $('msg').textContent = x.message;
  }
  $('send').disabled = $('speak').disabled = $('skip').disabled = false;
};
const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
if (!Speech) $('speak').hidden = true;
$('speak').onclick = () => {
  if (rec) return stop();
  rec = new Speech();
  rec.lang = navigator.language || 'en';
  rec.continuous = rec.interimResults = true;
  const before = $('said').value ? $('said').value.trimEnd() + ' ' : '';
  if (!before) spoken = 0;
  const base = spoken;
  began = Date.now();
  let bad = '';
  rec.onresult = (e) => ($('said').value = before + [...e.results].map((r) => r[0].transcript.trim()).join(' '));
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
