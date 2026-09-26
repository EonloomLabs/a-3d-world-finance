'use client';

import { useFrame, useThree } from '@react-three/fiber';
import type { CharacterId } from '@world-os/curriculum';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Group } from 'three';
import { Islander, type Pose } from './Islander.tsx';

export interface WalkerProps {
  who: CharacterId;
  /** 要去的地方（水平坐标） */
  to: { x: number; z: number };
  /** 到了以后面朝哪边（绕 Y 轴的弧度）。不给就保持走路时的朝向 */
  facing?: number;
  /** 到了以后做什么动作 */
  arrive?: Pose;
  /** 地面高度，人物沿着它走 */
  ground: (x: number, z: number) => number;
  animate: boolean;
  showName?: boolean;
  note?: string;
  /** 这一章里的名字（见 Islander） */
  alias?: string;
  /** 步速（米/秒） */
  speed?: number;
}

/**
 * 会走路的岛民：目的地一变，就从当前位置走过去，边走边沿着地面起伏；到了换成指定动作。
 * 第一次出现时直接站在目的地；不做动画时（「减少动态效果」）直接瞬移过去。
 */
export function Walker({ who, to, facing, arrive = 'idle', ground, animate, showName, note, alias, speed = 2.6 }: WalkerProps) {
  const group = useRef<Group>(null);
  const placed = useRef(false);
  const [moving, setMoving] = useState(false);
  const invalidate = useThree((state) => state.invalidate);

  useLayoutEffect(() => {
    const g = group.current;
    if (!g) return;
    if (!placed.current || !animate) {
      g.position.set(to.x, ground(to.x, to.z), to.z);
      if (facing !== undefined) g.rotation.y = facing;
      placed.current = true;
    }
    invalidate();
  }, [to.x, to.z, facing, animate, ground, invalidate]);

  // 目的地变了：下一帧开始走（按需渲染时也要请求一帧）
  useEffect(() => {
    invalidate();
  }, [to.x, to.z, invalidate]);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const dx = to.x - g.position.x;
    const dz = to.z - g.position.z;
    const distance = Math.hypot(dx, dz);
    if (distance < 0.02) {
      if (moving) {
        setMoving(false);
        if (facing !== undefined) g.rotation.y = facing;
      }
      return;
    }
    if (!moving) setMoving(true);
    const step = Math.min(distance, speed * Math.min(delta, 0.1));
    g.position.x += (dx / distance) * step;
    g.position.z += (dz / distance) * step;
    g.position.y = ground(g.position.x, g.position.z);
    g.rotation.y = Math.atan2(dx, dz);
    state.invalidate();
  });

  return (
    <group ref={group}>
      <Islander who={who} pose={moving ? 'walk' : arrive} animate={animate} showName={showName} note={note} alias={alias} />
    </group>
  );
}
