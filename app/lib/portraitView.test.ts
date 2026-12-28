import * as THREE from 'three';
import { expect, test } from 'vitest';
import { fitPortraitView, PORTRAIT_TARGET, portraitDirection, portraitSafeArea } from './portraitView';
import { PREFECTURES, silhouettePoints, toWorld } from './prefectures';

const points = [
  ...silhouettePoints().map(([x, z]) => new THREE.Vector3(x, 0, z)),
  ...PREFECTURES.map((p) => {
    const [x, z] = toWorld(p.lat, p.lon);
    return new THREE.Vector3(x, p.code === 13 ? 5.6 : 2, z);
  }),
];

test.each([
  [320, 568],
  [390, 844],
  [768, 1024],
])('縦長の画面 %i×%i で、日本全体が空いている範囲に収まる', (width, height) => {
  const safe = portraitSafeArea(width);
  for (const p of [0, 0.45, 0.9]) {
    const dir = portraitDirection(p);
    const view = fitPortraitView(points, dir, width, height, safe);
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 200);
    camera.position.copy(PORTRAIT_TARGET).addScaledVector(dir, view.distance);
    camera.lookAt(PORTRAIT_TARGET);
    camera.setViewOffset(width, height, -view.offsetX, -view.offsetY, width, height);
    camera.updateMatrixWorld();
    for (const point of points) {
      const v = point.clone().project(camera);
      const x = ((v.x + 1) / 2) * width;
      const y = ((1 - v.y) / 2) * height;
      expect(x).toBeGreaterThanOrEqual(safe.left - 1);
      expect(x).toBeLessThanOrEqual(width - safe.right + 1);
      expect(y).toBeGreaterThanOrEqual(safe.top - 1);
      expect(y).toBeLessThanOrEqual(height - safe.bottom + 1);
    }
  }
});
