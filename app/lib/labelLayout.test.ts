import { expect, test } from 'vitest';
import { LabelAnchor, labelRect, placeLabels } from './labelLayout';

const label = (x: number, y: number): LabelAnchor => ({ x, y, width: 80, height: 40 });

test('空いていれば、ラベルは柱の右に出る', () => {
  expect(placeLabels([label(100, 200)], [], 320)).toEqual([{ side: 'right', raise: 0 }]);
});

test('右端で切れるときは、左に出る', () => {
  expect(placeLabels([label(290, 200)], [], 320)[0].side).toBe('left');
});

test('近い柱のラベル同士や、見出しと重ならない', () => {
  const anchors = [label(150, 300), label(160, 305), label(170, 310)];
  const title = { left: 20, right: 200, top: 200, bottom: 250 };
  const rects = [title, ...placeLabels(anchors, [title], 320).map((p, i) => labelRect(anchors[i], p))];
  rects.forEach((a, i) =>
    rects.slice(i + 1).forEach((b) => {
      const apart = a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top;
      expect(apart).toBe(true);
    })
  );
});
