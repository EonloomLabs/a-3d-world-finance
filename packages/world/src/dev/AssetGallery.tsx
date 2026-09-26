'use client';

import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { cast, stages } from '@world-os/curriculum';
import { useState, type ReactNode } from 'react';
import { castColors, stageTones, terrainColors } from '../art/palette.ts';
import { Islander, type Pose } from '../cast/Islander.tsx';
import { Asset, type AssetId } from '../engine/assets.tsx';
import type { QualityLevel } from '../engine/quality.ts';
import { WorldCanvas } from '../engine/WorldCanvas.tsx';
import { Lights } from '../island/Lights.tsx';
import { Sky } from '../island/Sky.tsx';

/** 陈列页每种道具摆几个变体 */
const lineup: { asset: AssetId; variants: number }[] = [
  { asset: 'palm', variants: 3 },
  { asset: 'fruit-tree', variants: 2 },
  { asset: 'bush', variants: 3 },
  { asset: 'rock', variants: 3 },
  { asset: 'grass', variants: 3 },
  { asset: 'spring', variants: 1 },
  { asset: 'workbench', variants: 1 },
  { asset: 'build-site', variants: 1 },
  { asset: 'fishing-spot', variants: 1 },
  { asset: 'campfire', variants: 1 },
  { asset: 'hut', variants: 2 },
  { asset: 'fish-rack', variants: 4 },
  { asset: 'net', variants: 1 },
];

/** 所有变体排成每行 7 个的方阵，间隔 4 米，整体居中 */
const spacing = 4;
const perRow = 7;
const placed = lineup
  .flatMap(({ asset, variants }) => Array.from({ length: variants }, (_, variant) => ({ asset, variant })))
  .map((item, i) => ({
    ...item,
    x: ((i % perRow) - (perRow - 1) / 2) * spacing,
    z: Math.floor(i / perRow) * spacing - 6,
  }));

const poses: Pose[] = ['idle', 'walk', 'work'];

function Swatch({ color, label }: { color: string; label: ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <span className="size-4 shrink-0 rounded-sm border border-black/10" style={{ background: color }} />
      <span>{label}</span>
    </div>
  );
}

/**
 * 开发用的陈列页：一眼看完调色板和所有登记过的模型，用来确认风格统一。
 * 可以切换三个画质档位对比。
 */
export function AssetGallery() {
  const [quality, setQuality] = useState<QualityLevel>('high');

  return (
    <div className="relative h-full w-full">
      <WorldCanvas shadows quality={quality}>
        <Sky />
        <Lights />
        <mesh rotation-x={-Math.PI / 2} receiveShadow>
          <circleGeometry args={[40, 40]} />
          <meshStandardMaterial color={terrainColors.sand} flatShading />
        </mesh>
        {placed.map(({ asset, variant, x, z }) => (
          <Asset key={`${asset}:${variant}`} asset={asset} variant={variant} position={[x, 0, z]} />
        ))}
        {/* 十位岛民站在最前排，三种动作轮流展示 */}
        {cast.map((c, i) => (
          <Islander
            key={c.id}
            who={c.id}
            pose={poses[i % poses.length]}
            showName
            position={[(i - (cast.length - 1) / 2) * 1.6, 0, 11]}
          />
        ))}
        <PerspectiveCamera makeDefault position={[0, 16, 30]} fov={40} />
        <OrbitControls target={[0, 1.8, 0]} makeDefault />
      </WorldCanvas>

      <aside className="absolute top-16 left-3 max-h-[calc(100%-5rem)] w-56 overflow-y-auto rounded-xl border border-fd-border bg-fd-background/90 p-3 text-xs shadow-sm backdrop-blur">
        <p className="mb-2 font-semibold">画质</p>
        <div className="mb-4 flex gap-1">
          {(['high', 'medium', 'low'] as const).map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setQuality(level)}
              className={`rounded-md border px-2 py-0.5 ${quality === level ? 'border-fd-primary text-fd-primary' : 'border-fd-border'}`}
            >
              {level}
            </button>
          ))}
        </div>
        <p className="mb-2 font-semibold">十位岛民的主色</p>
        <div className="mb-4 grid gap-1.5">
          {cast.map((c) => (
            <Swatch key={c.id} color={castColors[c.id].main} label={`${c.name} · ${c.skill}`} />
          ))}
        </div>
        <p className="mb-2 font-semibold">六个阶段的天空</p>
        <div className="grid gap-1.5">
          {stages.map((s) => (
            <Swatch
              key={s.id}
              color={`linear-gradient(${stageTones[s.id].skyTop}, ${stageTones[s.id].skyHorizon})`}
              label={s.setting}
            />
          ))}
        </div>
      </aside>
    </div>
  );
}
