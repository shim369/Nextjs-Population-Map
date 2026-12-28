// 縦長の画面（スマホなど）用のカメラ。日本全体が画面に収まる距離とずらす量を、画面の大きさから計算する
import * as THREE from 'three';

export interface PortraitView {
  /** カメラから target までの距離 */
  distance: number;
  /** 地図を画面の空いている所の中央に置くためのずらす量（px） */
  offsetX: number;
  offsetY: number;
}

export interface SafeArea {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

const FOV = 40;
export const PORTRAIT_TARGET = new THREE.Vector3(0, 0, -0.5);

/** 進み具合に合わせたカメラの向き。南西から見て、斜めに長い日本を縦長の画面に合わせる */
export const portraitDirection = (p: number, out = new THREE.Vector3()) => {
  const t = Math.min(1, Math.max(0, p / 0.9));
  const s = t * t * (3 - 2 * t);
  const azimuth = THREE.MathUtils.degToRad(-30 + 10 * s);
  const elevation = THREE.MathUtils.degToRad(56 - 20 * s);
  return out.set(
    Math.sin(azimuth) * Math.cos(elevation),
    Math.sin(elevation),
    Math.cos(azimuth) * Math.cos(elevation)
  );
};

/** 年の表示・下のボタン・右の目盛りを避けた、地図を置ける範囲（端からの px） */
export const portraitSafeArea = (width: number): SafeArea =>
  width > 896 ? { left: 32, right: 130, top: 300, bottom: 100 } : { left: 14, right: 14, top: 216, bottom: 84 };

/** 点がすべて範囲に収まる、いちばん近い距離を求める */
export const fitPortraitView = (
  points: THREE.Vector3[],
  direction: THREE.Vector3,
  width: number,
  height: number,
  safe: SafeArea,
  /** 横に余裕があるときの寄せ方（0: 中央、1: 右端） */
  alignRight = 0
): PortraitView => {
  const right = new THREE.Vector3(0, 1, 0).cross(direction).normalize();
  const up = new THREE.Vector3().copy(direction).cross(right);
  const local = points.map((point) => {
    const v = point.clone().sub(PORTRAIT_TARGET);
    return [v.dot(right), v.dot(up), v.dot(direction)];
  });
  const focal = height / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  const bounds = (distance: number) => {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const [a, b, c] of local) {
      const k = focal / (distance - c);
      x0 = Math.min(x0, a * k);
      x1 = Math.max(x1, a * k);
      y0 = Math.min(y0, -b * k);
      y1 = Math.max(y1, -b * k);
    }
    return { x0, x1, y0, y1 };
  };
  const freeW = Math.max(1, width - safe.left - safe.right);
  const freeH = Math.max(1, height - safe.top - safe.bottom);
  let near = 14;
  let far = 150;
  for (let i = 0; i < 24; i++) {
    const mid = (near + far) / 2;
    const b = bounds(mid);
    if (b.x1 - b.x0 <= freeW && b.y1 - b.y0 <= freeH) far = mid;
    else near = mid;
  }
  const b = bounds(far);
  return {
    distance: far,
    offsetX: safe.left + freeW / 2 - width / 2 - (b.x0 + b.x1) / 2 + ((freeW - (b.x1 - b.x0)) / 2) * alignRight,
    offsetY: safe.top + freeH / 2 - height / 2 - (b.y0 + b.y1) / 2,
  };
};
