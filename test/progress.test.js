import test from 'node:test';
import assert from 'node:assert/strict';
import { add, clear, load, trend } from '../public/progress.js';
import { GUIDE } from '../public/guide.js';

const memory = (value) => ({
  value,
  getItem() {
    return this.value ?? null;
  },
  setItem(_, v) {
    this.value = v;
  },
  removeItem() {
    this.value = undefined;
  },
});
const marks = (n) => [['Relevance', n]];

test('finished interviews are kept, limited to 50, and can be cleared', () => {
  const store = memory();
  for (let i = 0; i < 55; i++) assert.ok(add(store, `job ${i}`, marks(3)));
  assert.equal(load(store).length, 50);
  assert.equal(load(store)[0].role, 'job 5');
  clear(store);
  assert.deepEqual(load(store), []);
});
test('damaged or blocked storage never stops practice', () => {
  assert.deepEqual(load(memory('{oops')), []);
  assert.deepEqual(load(memory('[{"date":1},null]')), []);
  const blocked = {
    getItem() {
      throw new Error('blocked');
    },
  };
  assert.equal(add(blocked, 'x', marks(3)), false);
});
test('marks that are not pairs of a name and a number are not loaded', () => {
  const store = memory(JSON.stringify(Array(6).fill({ date: 'd', role: 'r', marks: [3, 'x', null] })));
  assert.deepEqual(load(store), []);
  assert.deepEqual(trend(load(store)), []);
});
test('a trend needs six interviews and compares the last three with the three before', () => {
  const past = [1, 2, 3, 4, 4, 5].map((n) => ({ date: '', role: '', marks: marks(n) }));
  assert.deepEqual(trend(past.slice(1)), []);
  assert.equal(trend(past)[0].change, 2.3);
});
test('the guide describes the lowest, middle and highest mark for every area', () => {
  for (const levels of Object.values(GUIDE)) assert.deepEqual(Object.keys(levels), ['1', '3', '5']);
});
