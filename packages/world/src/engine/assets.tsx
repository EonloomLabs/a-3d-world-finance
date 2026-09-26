'use client';

import type { ThreeElements } from '@react-three/fiber';
import { lowPolyMaterial } from '../art/build.ts';
import { assetGeometry } from './asset-geometry.ts';
import type { AssetId } from './asset-ids.ts';

export { assetIds, type AssetId } from './asset-ids.ts';
export { assetGeometry } from './asset-geometry.ts';

export type AssetProps = ThreeElements['group'] & {
  /** 叫 asset 而不是 id：three.js 的 Object3D 自己有一个数字 id */
  asset: AssetId;
  /** 同一种道具的第几个变体：高矮、朝向、枝叶的细节不同 */
  variant?: number;
};

export function Asset({ asset, variant = 0, ...group }: AssetProps) {
  return (
    <group {...group}>
      <mesh geometry={assetGeometry[asset](variant)} material={lowPolyMaterial} castShadow receiveShadow />
    </group>
  );
}
