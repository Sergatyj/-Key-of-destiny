// Быстрые проверки расчётов на примерах из открытых источников.
import assert from 'node:assert/strict';
import { calculate, parseDate } from '../shared/suicai.ts';

const a = calculate('2001-01-29', 2027);
assert.equal(a.consciousness, 2); // 29 → 11 → 2
assert.equal(a.mission, 6); // 2+9+0+1+2+0+0+1 = 15 → 6
const b = calculate('1995-07-08', 2027);
assert.equal(b.mission, 3); // 39 → 12 → 3
const c = calculate('1978-09-03', 2027);
assert.equal(c.mission, 1); // 37 → 10 → 1
assert.equal(c.consciousness, 3);
assert.equal(calculate('1990-05-15', 2027).consciousness, 6);
assert.deepEqual(calculate('2015-01-11', 2027).digits, [1, 1, 0, 1, 2, 0, 1, 5]);
assert.equal(parseDate('2023-02-30'), null);
assert.equal(c.personalYear, 5); // 3+9+2+0+2+7 = 23 → 5
console.log('ok');
