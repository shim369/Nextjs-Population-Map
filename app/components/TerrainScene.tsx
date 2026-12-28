'use client';

import React, { MutableRefObject, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { PrefecturesData } from '../../types';
import { PREFECTURES, silhouettePoints, toWorld } from '../lib/prefectures';
import { colorFor, valueAt } from '../lib/series';

export interface TerrainSceneProps {
  data: PrefecturesData[];
  selected: number[];
  /** スクロールの進み具合（0〜1）。毎フレーム読むので ref で渡す */
  progressRef: MutableRefObject<number>;
  yearRange: [number, number];
  maxValue: number;
  /** 選んだ県のラベル要素。3D上の柱の先端に合わせて位置を動かす */
  labelRefs: MutableRefObject<Record<number, HTMLDivElement | null>>;
}

const MAX_HEIGHT = 5.6;
const RADIUS = 0.19;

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
// 縦長の画面（スマホ）では、年の表示と柱のラベルが重ならないよう少し引く
const PORTRAIT_DISTANCE = 1.3;
// 背の低いスマホでは、東京のラベルが年の表示より下に来るよう、3D地図を下にずらす（px）
const portraitShift = (height: number) => Math.max(0, 212 - height * 0.235);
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

interface ColumnsProps extends Omit<TerrainSceneProps, 'labelRefs'> {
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

function CameraRig({ progressRef }: { progressRef: MutableRefObject<number> }) {
  const { camera, size } = useThree();
  const look = useRef(new THREE.Vector3(0.6, 0, -0.8));
  const smoothP = useRef<number | null>(null);
  useLayoutEffect(() => {
    const { width, height } = size;
    const shift = width < height ? portraitShift(height) : 0;
    const cam = camera as THREE.PerspectiveCamera;
    if (shift > 0) cam.setViewOffset(width, height, 0, -shift, width, height);
    else cam.clearViewOffset();
  }, [camera, size]);
  useFrame((_, delta) => {
    // 最初のフレームは、いまのスクロール位置から始める
    const prev = smoothP.current ?? progressRef.current;
    const next = prev + (progressRef.current - prev) * (1 - Math.pow(0.002, delta));
    smoothP.current = next;
    const { pos, target } = cameraAt(next);
    camera.position.copy(pos);
    if (size.width < size.height) camera.position.sub(target).multiplyScalar(PORTRAIT_DISTANCE).add(target);
    look.current.copy(target);
    camera.lookAt(look.current);
  });
  return null;
}

function Labels({
  selected,
  heightsRef,
  labelRefs,
}: {
  selected: number[];
  heightsRef: MutableRefObject<number[]>;
  labelRefs: MutableRefObject<Record<number, HTMLDivElement | null>>;
}) {
  const { camera, size } = useThree();
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    selected.forEach((code) => {
      const el = labelRefs.current[code];
      const i = PREFECTURES.findIndex((p) => p.code === code);
      if (!el || i < 0) return;
      const p = PREFECTURES[i];
      const [x, z] = toWorld(p.lat, p.lon);
      v.set(x, heightsRef.current[i] ?? 0, z).project(camera);
      const visible = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1;
      const sx = ((v.x + 1) / 2) * size.width;
      const sy = ((1 - v.y) / 2) * size.height;
      el.style.opacity = visible ? '1' : '0';
      el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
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
      <fog attach="fog" args={['#070c22', 18, 42]} />
      <ambientLight intensity={0.55} />
      <directionalLight position={[-6, 12, 6]} intensity={1.6} />
      <directionalLight position={[8, 4, -6]} intensity={0.5} color="#7c6cff" />
      <gridHelper args={[30, 30, '#1a2a66', '#0f1a44']} position={[0.5, -0.001, -1]} />
      <Dots />
      <OkinawaFrame />
      <Columns {...props} heightsRef={heightsRef} />
      <CameraRig progressRef={props.progressRef} />
      <Labels selected={props.selected} heightsRef={heightsRef} labelRefs={props.labelRefs} />
    </Canvas>
  );
}
