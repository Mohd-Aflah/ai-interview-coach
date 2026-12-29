// Timing and speech measures, worked out in the browser. Copyright (c) 2026 Mohammed Aflah. MIT Licence.
export const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export const words = (t) => (t.trim() ? t.trim().split(/\s+/).length : 0);
/** A few plain facts about a spoken answer. Browsers often leave out "um", so filler counts are a minimum. */
export function delivery(text, seconds) {
  const n = words(text),
    out = [];
  if (seconds >= 15 && n >= 20) {
    const pace = Math.round((n / seconds) * 60);
    out.push(
      `${pace} words a minute, ${pace < 100 ? 'slower than' : pace > 170 ? 'faster than' : 'close to'} everyday speech`,
    );
    out.push(
      `${clock(seconds)} long${seconds > 150 ? ', most answers work better under two and a half minutes' : seconds < 40 ? ', there is room for an example' : ''}`,
    );
  }
  const f = text.match(/\b(um+|uh+|erm*|you know|basically|sort of|kind of)\b/gi)?.length ?? 0;
  if (f >= 3) out.push(`${f} filler words or more`);
  return out;
}
/** Average of each mark over the answers given so far. */
export function averages(marks) {
  return marks.length
    ? Object.keys(marks[0]).map((k) => [k, Math.round((marks.reduce((t, m) => t + m[k], 0) / marks.length) * 10) / 10])
    : [];
}
