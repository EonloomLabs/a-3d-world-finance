'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { Vector3, type PerspectiveCamera } from 'three';
import type { CameraShot } from './scene-types.ts';
import { fitShot } from './shots.ts';

/** 一次镜头飞行的时长（秒） */
const DURATION = 1.4;

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

interface Controls {
  target: Vector3;
  update: () => void;
}

interface Flight {
  position: Vector3;
  target: Vector3;
  progress: number;
  /** 飞行途中抬高多少，避免贴着地面穿过山坡 */
  lift: number;
}

/**
 * 镜头调度：镜头变了，就从当前位置沿一条略微抬高的弧线飞过去；
 * animate 为 false（「减少动态效果」）时直接切过去，淡入淡出由叠层负责。
 * 飞行结束后，读者可以自己拖动视角（OrbitControls），下一次换镜头时再接管。
 * bottomInset 是底部面板占画面高度的比例。
 */
export function CameraDirector({ shot, animate, bottomInset = 0 }: { shot: CameraShot; animate: boolean; bottomInset?: number }) {
  const get = useThree((state) => state.get);
  const size = useThree((state) => state.size);
  const aspect = size.width / size.height;

  // 底部的文字面板盖住了画面下方的一截：把投影中心往上挪半个面板，让看点落在没被盖住的区域中间
  useEffect(() => {
    const camera = get().camera as PerspectiveCamera;
    if (!camera.setViewOffset) return;
    if (bottomInset > 0) camera.setViewOffset(size.width, size.height, 0, (size.height * bottomInset) / 2, size.width, size.height);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    get().invalidate();
  }, [get, size.width, size.height, bottomInset]);

  const fitted = fitShot(shot, aspect);
  const key = [...fitted.position, ...fitted.target].map((v) => v.toFixed(2)).join(',');
  const to = useMemo(() => {
    const [px, py, pz, tx, ty, tz] = key.split(',').map(Number);
    return { position: new Vector3(px, py, pz), target: new Vector3(tx, ty, tz) };
  }, [key]);

  const flight = useRef<Flight | null>(null);
  const target = useRef(new Vector3());

  useEffect(() => {
    const { camera, invalidate } = get();
    const controls = get().controls as unknown as Controls | null;
    if (!animate) {
      flight.current = null;
      camera.position.copy(to.position);
      if (controls) {
        controls.target.copy(to.target);
        controls.update();
      } else camera.lookAt(to.target);
      invalidate();
      return;
    }
    flight.current = {
      position: camera.position.clone(),
      target: controls ? controls.target.clone() : to.target.clone(),
      progress: 0,
      lift: Math.min(12, camera.position.distanceTo(to.position) * 0.25),
    };
    invalidate();
  }, [to, animate, get]);

  useFrame((state, delta) => {
    const f = flight.current;
    if (!f) return;
    const controls = state.controls as unknown as Controls | null;
    f.progress = Math.min(1, f.progress + delta / DURATION);
    const k = ease(f.progress);
    state.camera.position.lerpVectors(f.position, to.position, k);
    state.camera.position.y += Math.sin(Math.PI * k) * f.lift;
    target.current.lerpVectors(f.target, to.target, k);
    if (controls) {
      controls.target.copy(target.current);
      controls.update();
    } else state.camera.lookAt(target.current);
    if (f.progress >= 1) flight.current = null;
    state.invalidate();
  });

  return null;
}
