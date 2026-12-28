import { expect, test } from 'vitest';
import { formatPeople, valueAt } from './series';

test('5年の間の年は直線でつなぐ', () => {
  const s = [
    { year: 2000, value: 100 },
    { year: 2005, value: 200 },
  ];
  expect(valueAt(s, 2002)).toBe(140);
  expect(valueAt(s, 1990)).toBe(100);
  expect(valueAt(s, 2010)).toBe(200);
});

test('人数を万人・億の形にする', () => {
  expect(formatPeople(14047594)).toBe('1,405万人');
  expect(formatPeople(126146099)).toBe('1億2,615万人');
});
