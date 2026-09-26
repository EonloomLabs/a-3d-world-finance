'use client';

import { useLayoutEffect, useMemo, useRef } from 'react';
import { Euler, Matrix4, Quaternion, Vector3, type InstancedMesh } from 'three';
import { lowPolyMaterial } from '../art/build.ts';
import { assetGeometry } from '../engine/assets.tsx';
import type { Placed } from './stage-one.ts';

function InstancedGroup({ items }: { items: Placed[] }) {
  const ref = useRef<InstancedMesh>(null);
  const { asset, variant } = items[0];
  const geometry = assetGeometry[asset](variant);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const matrix = new Matrix4();
    const rotation = new Quaternion();
    const euler = new Euler();
    items.forEach((item, i) => {
      rotation.setFromEuler(euler.set(0, item.rotation, 0));
      matrix.compose(new Vector3(item.x, item.y, item.z), rotation, new Vector3(item.scale, item.scale, item.scale));
      mesh.setMatrixAt(i, matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [items]);

  return <instancedMesh ref={ref} args={[geometry, lowPolyMaterial, items.length]} castShadow receiveShadow />;
}

/** 大量重复的道具（树、石头、草）用实例化渲染：同一种道具的同一个变体只画一次。 */
export function Scatter({ placed }: { placed: Placed[] }) {
  const groups = useMemo(() => {
    const map = new Map<string, Placed[]>();
    for (const p of placed) {
      const key = `${p.asset}:${p.variant}`;
      map.set(key, [...(map.get(key) ?? []), p]);
    }
    return [...map.entries()];
  }, [placed]);

  return (
    <>
      {groups.map(([key, items]) => (
        <InstancedGroup key={key} items={items} />
      ))}
    </>
  );
}
