'use client';

import React, { MutableRefObject, RefObject, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { PrefecturesData } from '../../types';
import { PREFECTURES, silhouettePoints, toWorld } from '../lib/prefectures';
import { colorFor, valueAt } from '../lib/series';
import { LabelPlacement, placeLabels, Rect } from '../lib/labelLayout';
import { fitPortraitView, PORTRAIT_TARGET, portraitDirection, portraitSafeArea } from '../lib/portraitView';

export interface TerrainSceneProps {
  data: PrefecturesData[];
  selected: number[];
  /** スクロールの進み具合（0〜1）。毎フレーム読むので ref で渡す */
  progressRef: MutableRefObject<number>;
  yearRange: [number, number];
  maxValue: number;
  /** 選んだ県のラベル要素。3D上の柱の先端に合わせて位置を動かす */
  labelRefs: MutableRefObject<Record<number, HTMLDivElement | null>>;
  /** ラベルが重ならないようによける、見出しと年の表示 */
  titleRef: RefObject<HTMLHeadingElement | null>;
  yearBoxRef: RefObject<HTMLDivElement | null>;
}

const MAX_HEIGHT = 5.6;
const RADIUS = 0.19;
const FOG_COLOR = '#070c22';

// 柱の色：低い→青、中→水色、高い→紫→ピンク
const RAMP = ['#1b3a9e', '#2f8cff', '#46e6ff', '#7c6cff', '#ff4fd8'].map((c) => new THREE.Color(c));
const rampColor = (t: number, out: THREE.Color) => {
  const x = Math.min(1, Math.max(0, t)) * (RAMP.length - 1);
  const i = Math.min(Math.floor(x), RAMP.length - 2);
  return out.copy(RAMP[i]).lerp(RAMP[i + 1], x - i);
};

// スクロールに合わせたカメラの位置（p: 進み具合）。いちばん高い東京の柱の先端とラベルが画面に収まる距離にする
const KEYS: { p: number; pos: [number, number, number]; target: [number, number, number] }[] = [
  { p: 0, pos: [2.0, 16, 13], target: [0.6, 0, -0.8] },
  { p: 0.35, pos: [3.0, 10, 14.5], target: [0.4, 0.4, -0.8] },
  { p: 0.72, pos: [0.6, 5.4, 10.5], target: [1.7, 2.2, 0.0] },
  { p: 1, pos: [8.5, 8.2, 10.5], target: [1.2, 2.1, -1.6] },
];
const smooth = (t: number) => t * t * (3 - 2 * t);
const tmpPos = new THREE.Vector3();
const tmpTarget = new THREE.Vector3();
const cameraAt = (p: number) => {
  let i = 0;
  while (i < KEYS.length - 2 && p > KEYS[i + 1].p) i++;
  const a = KEYS[i];
  const b = KEYS[i + 1];
  const t = smooth(Math.min(1, Math.max(0, (p - a.p) / (b.p - a.p))));
  tmpPos.set(...a.pos).lerp(new THREE.Vector3(...b.pos), t);
  tmpTarget.set(...a.target).lerp(new THREE.Vector3(...b.target), t);
  return { pos: tmpPos, target: tmpTarget };
};

export const yearFromProgress = (p: number, range: [number, number]) =>
  range[0] + (range[1] - range[0]) * Math.min(1, Math.max(0, p / 0.9));

function Dots() {
  const points = useMemo(() => silhouettePoints(), []);
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
    points.forEach(([x, z], i) => {
      m.compose(new THREE.Vector3(x, 0.001, z), q, new THREE.Vector3(1, 1, 1));
      ref.current?.setMatrixAt(i, m);
    });
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
  }, [points]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, points.length]}>
      <circleGeometry args={[0.045, 8]} />
      <meshBasicMaterial color="#5a8cff" transparent opacity={0.45} depthWrite={false} />
    </instancedMesh>
  );
}

function OkinawaFrame() {
  const geom = useMemo(() => {
    const [x, z] = toWorld(26.4, 127.9);
    const pts = [
      [x - 1.1, z - 0.9],
      [x + 1.1, z - 0.9],
      [x + 1.1, z + 0.9],
      [x - 1.1, z + 0.9],
    ].map(([a, b]) => new THREE.Vector3(a, 0.002, b));
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, []);
  return (
    // @ts-ignore three の lineLoop 要素
    <lineLoop geometry={geom}>
      <lineBasicMaterial color="#7890ff" transparent opacity={0.35} />
    </lineLoop>
  );
}

interface ColumnsProps extends Omit<TerrainSceneProps, 'labelRefs' | 'titleRef' | 'yearBoxRef'> {
  heightsRef: MutableRefObject<number[]>;
}

function Columns({ data, selected, progressRef, yearRange, maxValue, heightsRef }: ColumnsProps) {
  const bodies = useRef<THREE.InstancedMesh>(null);
  const tops = useRef<THREE.InstancedMesh>(null);
  const items = useMemo(
    () =>
      PREFECTURES.map((p) => {
        const d = data.find((x) => x.prefCode === p.code);
        const [x, z] = toWorld(p.lat, p.lon);
        return { code: p.code, x, z, series: d ? d.populationData.total : [] };
      }),
    [data]
  );
  const geometry = useMemo(() => {
    const g = new THREE.CylinderGeometry(RADIUS, RADIUS, 1, 6, 1);
    g.translate(0, 0.5, 0);
    return g;
  }, []);
  const topGeometry = useMemo(() => {
    const g = new THREE.CircleGeometry(RADIUS * 0.98, 6);
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);
  const reduceMotion = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
    []
  );
  const m = useMemo(() => new THREE.Matrix4(), []);
  const c = useMemo(() => new THREE.Color(), []);
  const white = useMemo(() => new THREE.Color('#ffffff'), []);
  const q = useMemo(() => new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 6, 0)), []);

  useEffect(() => {
    heightsRef.current = items.map(() => 0.05);
  }, [items, heightsRef]);

  useFrame((_, delta) => {
    if (!bodies.current || !tops.current) return;
    const year = yearFromProgress(progressRef.current, yearRange);
    const k = reduceMotion ? 1 : 1 - Math.pow(0.0015, delta);
    items.forEach((it, i) => {
      const v = valueAt(it.series, year);
      const target = Math.max(0.05, (v / maxValue) * MAX_HEIGHT);
      const h = (heightsRef.current[i] ?? target) + (target - (heightsRef.current[i] ?? target)) * k;
      heightsRef.current[i] = h;
      m.compose(new THREE.Vector3(it.x, 0, it.z), q, new THREE.Vector3(1, h, 1));
      bodies.current!.setMatrixAt(i, m);
      m.compose(new THREE.Vector3(it.x, h + 0.002, it.z), q, new THREE.Vector3(1, 1, 1));
      tops.current!.setMatrixAt(i, m);
      const sel = colorFor(selected, it.code);
      if (sel) c.set(sel);
      else rampColor(Math.pow(v / maxValue, 0.55), c);
      if (selected.length > 0 && !sel) c.lerp(new THREE.Color('#28325a'), 0.35);
      bodies.current!.setColorAt(i, c);
      tops.current!.setColorAt(i, c.clone().lerp(white, 0.4));
    });
    bodies.current.instanceMatrix.needsUpdate = true;
    tops.current.instanceMatrix.needsUpdate = true;
    if (bodies.current.instanceColor) bodies.current.instanceColor.needsUpdate = true;
    if (tops.current.instanceColor) tops.current.instanceColor.needsUpdate = true;
  });

  return (
    <>
      <instancedMesh ref={bodies} args={[geometry, undefined, items.length]} castShadow={false}>
        <meshStandardMaterial roughness={0.35} metalness={0.15} />
      </instancedMesh>
      <instancedMesh ref={tops} args={[topGeometry, undefined, items.length]}>
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      {selected.map((code) => {
        const it = items.find((x) => x.code === code);
        if (!it) return null;
        return (
          <mesh key={code} position={[it.x, 0.01, it.z]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.36, 0.42, 48]} />
            <meshBasicMaterial color={colorFor(selected, code)} toneMapped={false} transparent opacity={0.9} />
          </mesh>
        );
      })}
    </>
  );
}

// 縦長の画面では、この数だけスクロールの途中の位置を前もって計算し、間はなめらかにつなぐ
const PORTRAIT_STEPS = 24;

type CameraRigProps = Pick<TerrainSceneProps, 'data' | 'progressRef' | 'yearRange' | 'maxValue'>;

function CameraRig({ data, progressRef, yearRange, maxValue }: CameraRigProps) {
  const { camera, size } = useThree();
  const fog = useRef<THREE.Fog>(null);
  const smoothP = useRef<number | null>(null);
  const direction = useMemo(() => new THREE.Vector3(), []);
  const { width, height } = size;
  // 縦長の画面（スマホなど）では、日本全体がいつも画面に収まるようにする
  const portraitViews = useMemo(() => {
    if (width >= height) return null;
    const ground = silhouettePoints().map(([x, z]) => new THREE.Vector3(x, 0, z));
    const columns = PREFECTURES.map((p) => {
      const [x, z] = toWorld(p.lat, p.lon);
      return { x, z, series: data.find((d) => d.prefCode === p.code)?.populationData.total ?? [] };
    });
    return Array.from({ length: PORTRAIT_STEPS + 1 }, (_, i) => {
      const p = i / PORTRAIT_STEPS;
      const year = yearFromProgress(p, yearRange);
      // 最初の画面では、左の見出しをよけて右に寄せる
      const alignRight = 0.5 * Math.max(0, 1 - p / 0.25);
      const tops = columns.map((c) => new THREE.Vector3(c.x, (valueAt(c.series, year) / maxValue) * MAX_HEIGHT, c.z));
      return fitPortraitView([...ground, ...tops], portraitDirection(p), width, height, portraitSafeArea(width), alignRight);
    });
  }, [data, yearRange, maxValue, width, height]);

  useLayoutEffect(() => {
    if (!portraitViews) (camera as THREE.PerspectiveCamera).clearViewOffset();
  }, [camera, portraitViews]);

  useFrame((_, delta) => {
    // 最初のフレームは、いまのスクロール位置から始める
    const prev = smoothP.current ?? progressRef.current;
    const next = prev + (progressRef.current - prev) * (1 - Math.pow(0.002, delta));
    smoothP.current = next;
    if (portraitViews) {
      const at = Math.min(1, Math.max(0, next)) * PORTRAIT_STEPS;
      const i = Math.min(Math.floor(at), PORTRAIT_STEPS - 1);
      const a = portraitViews[i];
      const b = portraitViews[i + 1];
      const mix = (from: number, to: number) => from + (to - from) * (at - i);
      const distance = mix(a.distance, b.distance);
      camera.position.copy(PORTRAIT_TARGET).addScaledVector(portraitDirection(next, direction), distance);
      camera.lookAt(PORTRAIT_TARGET);
      (camera as THREE.PerspectiveCamera).setViewOffset(
        width,
        height,
        -mix(a.offsetX, b.offsetX),
        -mix(a.offsetY, b.offsetY),
        width,
        height
      );
      // 引いたぶん、霧も遠くへずらす
      if (fog.current) {
        fog.current.near = distance;
        fog.current.far = distance + 24;
      }
      return;
    }
    const { pos, target } = cameraAt(next);
    camera.position.copy(pos);
    camera.lookAt(target);
    if (fog.current) {
      fog.current.near = 18;
      fog.current.far = 42;
    }
  });

  return (
    <>
      <fog ref={fog} attach="fog" args={[FOG_COLOR, 18, 42]} />
      <gridHelper
        key={portraitViews ? 'portrait' : 'landscape'}
        args={portraitViews ? [90, 90, '#1a2a66', '#0f1a44'] : [30, 30, '#1a2a66', '#0f1a44']}
        position={[0.5, -0.001, -1]}
      />
    </>
  );
}

type LabelsProps = Pick<TerrainSceneProps, 'selected' | 'labelRefs' | 'titleRef' | 'yearBoxRef' | 'progressRef'> & {
  heightsRef: MutableRefObject<number[]>;
};

function Labels({ selected, heightsRef, labelRefs, titleRef, yearBoxRef, progressRef }: LabelsProps) {
  const { camera, size, gl } = useThree();
  const v = useMemo(() => new THREE.Vector3(), []);
  const placements = useRef(new Map<number, LabelPlacement>());
  useFrame(() => {
    const canvas = gl.domElement.getBoundingClientRect();
    const avoid: Rect[] = [];
    // 見出しは、スクロールして消えたあとはよけない
    [progressRef.current < 0.2 ? titleRef.current : null, yearBoxRef.current].forEach((el) => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      avoid.push({
        left: r.left - canvas.left,
        right: r.right - canvas.left,
        top: r.top - canvas.top,
        bottom: r.bottom - canvas.top,
      });
    });
    const shown = selected.flatMap((code) => {
      const el = labelRefs.current[code];
      const i = PREFECTURES.findIndex((p) => p.code === code);
      if (!el || i < 0) return [];
      const p = PREFECTURES[i];
      const [x, z] = toWorld(p.lat, p.lon);
      v.set(x, heightsRef.current[i] ?? 0, z).project(camera);
      const visible = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1;
      el.style.opacity = visible ? '1' : '0';
      if (!visible) return [];
      const previous = placements.current.get(code);
      return [
        {
          code,
          el,
          x: ((v.x + 1) / 2) * size.width,
          y: ((1 - v.y) / 2) * size.height,
          width: el.offsetWidth,
          height: el.offsetHeight - (previous?.raise ?? 0),
          previous,
        },
      ];
    });
    placeLabels(shown, avoid, size.width).forEach((place, i) => {
      const { code, el, x, y, previous } = shown[i];
      if (previous?.side !== place.side || previous.raise !== place.raise || !el.dataset.side) {
        el.dataset.side = place.side;
        el.style.setProperty('--raise', `${place.raise}px`);
        placements.current.set(code, place);
      }
      const flip = place.side === 'left' ? ' translateX(-100%)' : '';
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)${flip}`;
    });
    // 選択を外した県の位置は忘れる（選び直したときは新しい要素になる）
    placements.current.forEach((_, code) => {
      if (!selected.includes(code)) placements.current.delete(code);
    });
  });
  return null;
}

export default function TerrainScene(props: TerrainSceneProps) {
  const heightsRef = useRef<number[]>([]);
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ fov: 40, near: 0.1, far: 200, position: [2, 16, 13] }}
      gl={{ antialias: true, alpha: true }}
      aria-label="都道府県の人口を柱の高さで表した3D地図"
      role="img"
    >
      <ambientLight intensity={0.55} />
      <directionalLight position={[-6, 12, 6]} intensity={1.6} />
      <directionalLight position={[8, 4, -6]} intensity={0.5} color="#7c6cff" />
      <Dots />
      <OkinawaFrame />
      <Columns
        data={props.data}
        selected={props.selected}
        progressRef={props.progressRef}
        yearRange={props.yearRange}
        maxValue={props.maxValue}
        heightsRef={heightsRef}
      />
      <CameraRig
        data={props.data}
        progressRef={props.progressRef}
        yearRange={props.yearRange}
        maxValue={props.maxValue}
      />
      <Labels
        selected={props.selected}
        heightsRef={heightsRef}
        labelRefs={props.labelRefs}
        titleRef={props.titleRef}
        yearBoxRef={props.yearBoxRef}
        progressRef={props.progressRef}
      />
    </Canvas>
  );
}
