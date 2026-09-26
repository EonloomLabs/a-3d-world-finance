'use client';

import { useFrame, type ThreeElements } from '@react-three/fiber';
import { getCharacter, type CharacterId } from '@world-os/curriculum';
import { useCallback, useRef } from 'react';
import { Vector3, type Group, type Mesh } from 'three';
import { lowPolyMaterial } from '../art/build.ts';
import { castColors } from '../art/palette.ts';
import { figure } from '../art/proportions.ts';
import { useLabel } from '../engine/labels.tsx';
import { armGeometry, bodyGeometry, figureBuild, joints, legGeometry } from './figure.ts';

/** 待机、走路、干活。具体干什么活由场景决定，这里只负责手臂上下挥动。 */
export type Pose = 'idle' | 'walk' | 'work';

export type IslanderProps = ThreeElements['group'] & {
  who: CharacterId;
  pose?: Pose;
  /** 关掉时人物保持静止（「减少动态效果」） */
  animate?: boolean;
  /** 头顶显示名字 */
  showName?: boolean;
  /** 名字后面的一句说明，比如「有鱼 · 想要鞋」 */
  note?: string;
  /** 这一章里的名字：后来的章节里出场的是岛民的后代（麦麦、禾丰），外形沿用祖辈 */
  alias?: string;
};

/** 每个人的动作错开一点相位，十个人不会同步摆手 */
function phaseOf(id: CharacterId) {
  return [...id].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) * 0.37;
}

export function Islander({ who, pose = 'idle', animate = true, showName = false, note, alias, ...group }: IslanderProps) {
  const build = figureBuild(who);
  const root = useRef<Group>(null);
  const body = useRef<Group>(null);
  const leftArm = useRef<Mesh>(null);
  const rightArm = useRef<Mesh>(null);
  const leftLeg = useRef<Mesh>(null);
  const rightLeg = useRef<Mesh>(null);
  const phase = phaseOf(who);

  useFrame(({ clock }) => {
    if (!body.current || !leftArm.current || !rightArm.current || !leftLeg.current || !rightLeg.current) return;
    const t = animate ? clock.elapsedTime + phase : 0;
    let arms = 0;
    let legs = 0;
    let lift = 0;
    let bob = 0;
    if (pose === 'walk') {
      legs = Math.sin(t * 8) * 0.6;
      arms = -legs * 0.8;
      bob = Math.abs(Math.cos(t * 8)) * 0.04;
    } else if (pose === 'work') {
      lift = -1.1 + Math.sin(t * 6) * 0.45;
      bob = Math.sin(t * 6) * 0.015;
    } else {
      arms = Math.sin(t * 1.6) * 0.05;
      bob = Math.sin(t * 1.6) * 0.012;
    }
    leftArm.current.rotation.x = pose === 'work' ? lift : arms;
    rightArm.current.rotation.x = pose === 'work' ? lift : -arms;
    leftLeg.current.rotation.x = legs;
    rightLeg.current.rotation.x = -legs;
    body.current.position.y = bob;
  });

  const colors = castColors[who];
  const nameHeight = (figure.height + 0.35) * build.height;
  const anchor = useCallback(
    () => (root.current ? root.current.localToWorld(new Vector3(0, nameHeight, 0)) : new Vector3()),
    [nameHeight],
  );
  const name = alias ?? getCharacter(who).name;
  useLabel(showName ? { id: `islander:${who}`, text: note ? `${name} · ${note}` : name, color: colors.main, anchor } : null);

  return (
    <group ref={root} {...group}>
      <group scale={[build.width, build.height, build.width]}>
        <group ref={body}>
          <mesh geometry={bodyGeometry(who)} material={lowPolyMaterial} castShadow />
          <mesh ref={leftArm} geometry={armGeometry(who)} material={lowPolyMaterial} castShadow position={[-joints.shoulder.x, joints.shoulder.y, 0]} rotation-z={-0.08} />
          <mesh ref={rightArm} geometry={armGeometry(who)} material={lowPolyMaterial} castShadow position={[joints.shoulder.x, joints.shoulder.y, 0]} rotation-z={0.08} />
        </group>
        <mesh ref={leftLeg} geometry={legGeometry(who)} material={lowPolyMaterial} castShadow position={[-joints.hip.x, joints.hip.y, 0]} />
        <mesh ref={rightLeg} geometry={legGeometry(who)} material={lowPolyMaterial} castShadow position={[joints.hip.x, joints.hip.y, 0]} />
      </group>
    </group>
  );
}
