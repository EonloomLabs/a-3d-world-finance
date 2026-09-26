'use client';

import { OrbitControls } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { useEffect } from 'react';
import { usePrefersReducedMotion } from '../engine/motion.ts';
import { WorldCanvas } from '../engine/WorldCanvas.tsx';
import { StageOneIsland } from './StageOneIsland.tsx';

/** 竖屏时视野变窄，把镜头拉远，让整座岛留在画面里。M1-7 的镜头调度会接手这件事。 */
function FitIsland() {
  const camera = useThree((state) => state.camera);
  const aspect = useThree((state) => state.size.width / state.size.height);
  useEffect(() => {
    camera.position.setLength(aspect < 1 ? 65 * Math.min(2.2, 1 / aspect ** 0.85) : 65);
  }, [aspect, camera]);
  return null;
}

/** 第一阶段的荒岛全景，可以拖动查看。 */
export function IslandPreview({ className }: { className?: string }) {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <WorldCanvas className={className} shadows>
      <StageOneIsland animate={!reducedMotion} />
      <FitIsland />
      <OrbitControls
        target={[0, 1.5, 0]}
        enablePan={false}
        enableDamping
        minDistance={22}
        maxDistance={150}
        maxPolarAngle={1.32}
        autoRotate={!reducedMotion}
        autoRotateSpeed={0.35}
      />
    </WorldCanvas>
  );
}
