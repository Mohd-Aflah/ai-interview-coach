// Average marks from past interviews, kept in this browser only. Copyright (c) 2026 Mohammed Aflah. MIT Licence.
const KEY = 'interview-coach-progress',
  LIMIT = 50;
const valid = (p) =>
  typeof p?.date === 'string' &&
  typeof p.role === 'string' &&
  Array.isArray(p.marks) &&
  p.marks.length > 0 &&
  p.marks.every(Array.isArray);

export function load(store) {
  try {
    const saved = JSON.parse(store.getItem(KEY));
    return Array.isArray(saved) ? saved.filter(valid) : [];
  } catch {
    return []; // storage can be blocked or damaged, and practice should still work
  }
}
/** Adds one finished interview and returns whether it could be kept. */
export function add(store, role, marks, date = new Date()) {
  try {
    const all = [...load(store), { date: date.toISOString(), role, marks }];
    store.setItem(KEY, JSON.stringify(all.slice(-LIMIT)));
    return true;
  } catch {
    return false;
  }
}
export const clear = (store) => store.removeItem(KEY);

/** Compares the last three interviews with the three before them. Fewer than six say too little. */
export function trend(past) {
  if (past.length < 6) return [];
  const mean = (list, name) => {
    const values = list.map((p) => p.marks.find(([k]) => k === name)?.[1]).filter(Number.isFinite);
    return values.reduce((t, v) => t + v, 0) / values.length;
  };
  return past
    .at(-1)
    .marks.map(([name]) => ({ name, before: mean(past.slice(-6, -3), name), now: mean(past.slice(-3), name) }))
    .filter((t) => Number.isFinite(t.before) && Number.isFinite(t.now))
    .map((t) => ({ ...t, change: Math.round((t.now - t.before) * 10) / 10 }));
}
