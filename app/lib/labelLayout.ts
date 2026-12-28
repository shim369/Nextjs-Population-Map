// 地図の上の都道府県ラベルが、ほかのラベル・見出し・画面の端と重ならない位置を選ぶ
export interface Rect {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export interface LabelPlacement {
  side: 'right' | 'left';
  /** 線を伸ばして、文字を上に逃がす量（px） */
  raise: number;
}

export interface LabelAnchor {
  /** 柱の先端の位置 */
  x: number;
  y: number;
  width: number;
  /** 文字の部分の高さ */
  height: number;
  /** 前のフレームの位置。まだ使えるなら変えずに、ちらつきを防ぐ */
  previous?: LabelPlacement;
}

/** 柱の先端から文字の上端までの長さ（CSS の .label と合わせる） */
export const LABEL_STEM = 46;
const DEFAULT: LabelPlacement = { side: 'right', raise: 0 };
const RAISES = [0, 20, 40, 60, 80, 100, 120];
const CANDIDATES: LabelPlacement[] = RAISES.flatMap((raise) => [
  { side: 'right' as const, raise },
  { side: 'left' as const, raise },
]);

export const labelRect = (a: LabelAnchor, p: LabelPlacement): Rect => {
  const top = a.y - LABEL_STEM - p.raise;
  const left = p.side === 'right' ? a.x : a.x - a.width;
  return { left, right: left + a.width, top, bottom: top + a.height };
};

const overlap = (a: Rect, b: Rect, gap: number) =>
  Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left) + gap) *
  Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) + gap);

const outside = (r: Rect, screenWidth: number) =>
  (Math.max(0, 4 - r.left) + Math.max(0, r.right - (screenWidth - 4))) * (r.bottom - r.top);

/** ラベル全体の重なりの大きさ。0 なら、どこも重なっていない */
const totalOverlap = (rects: Rect[], avoid: Rect[], screenWidth: number, gap: number) =>
  rects.reduce(
    (sum, r, i) =>
      sum +
      outside(r, screenWidth) +
      avoid.reduce((n, b) => n + overlap(r, b, gap), 0) +
      rects.slice(i + 1).reduce((n, b) => n + overlap(r, b, gap), 0),
    0
  );

// 1つずつ順番に置く。まだ置いていないラベルの場所も、なるべく空けておく
const placeInOrder = (anchors: LabelAnchor[], order: number[], avoid: Rect[], screenWidth: number) => {
  const result: LabelPlacement[] = anchors.map(() => DEFAULT);
  const rects = anchors.map((a) => labelRect(a, DEFAULT));
  const done: Rect[] = [...avoid];
  order.forEach((index, step) => {
    const waiting = order.slice(step + 1).map((i) => rects[i]);
    let bestCost = Infinity;
    for (const c of CANDIDATES) {
      const r = labelRect(anchors[index], c);
      const hit = outside(r, screenWidth) + done.reduce((n, b) => n + overlap(r, b, 6), 0);
      const soft = waiting.reduce((n, b) => n + overlap(r, b, 6), 0);
      const cost = hit * 100 + soft + c.raise * 0.1;
      if (cost < bestCost) {
        bestCost = cost;
        result[index] = c;
        rects[index] = r;
      }
      if (cost === 0) break;
    }
    done.push(rects[index]);
  });
  return result;
};

export const placeLabels = (anchors: LabelAnchor[], avoid: Rect[], screenWidth: number): LabelPlacement[] => {
  const score = (places: LabelPlacement[], gap: number) =>
    totalOverlap(
      anchors.map((a, i) => labelRect(a, places[i])),
      avoid,
      screenWidth,
      gap
    );
  const defaults = anchors.map(() => DEFAULT);
  if (score(defaults, 10) === 0) return defaults;
  const previous = anchors.map((a) => a.previous ?? DEFAULT);
  const raiseOf = (places: LabelPlacement[]) => places.reduce((sum, p) => sum + p.raise, 0);
  const previousScore = score(previous, 1);
  if (previousScore === 0 && raiseOf(previous) === 0) return previous;

  // 置く順番を変えて試し、いちばん重ならず、線が短いものを選ぶ（数が多いときは試す回数を抑える）
  const base = anchors.map((_, i) => i);
  const tries = Math.min(anchors.length, 4);
  let best = previous;
  let bestScore = Infinity;
  for (let k = 0; k < tries; k++) {
    const rotated = [...base.slice(k), ...base.slice(0, k)];
    for (const order of [rotated, [...rotated].reverse()]) {
      const places = placeInOrder(anchors, order, avoid, screenWidth);
      const s = score(places, 1);
      if (s < bestScore || (s === bestScore && raiseOf(places) < raiseOf(best))) {
        best = places;
        bestScore = s;
      }
    }
  }
  // ほとんど良くならないなら動かさない（ちらつき防止）
  if (previousScore === 0) return bestScore === 0 && raiseOf(best) <= raiseOf(previous) - 40 ? best : previous;
  return bestScore > 0 && previousScore <= bestScore * 1.3 ? previous : best;
};
