'use client';

import { PerformanceMonitor } from '@react-three/drei';
import { Canvas, type RootState } from '@react-three/fiber';
import { useState, type ReactNode } from 'react';
import { createLabelStore, LabelContext, LabelLayer, LabelProjector } from './labels.tsx';
import { detectQuality, lowerQuality, QualityContext, qualityPresets, type QualityLevel } from './quality.ts';

export interface WorldCanvasProps {
  children?: ReactNode;
  className?: string;
  /** 场景是否需要阴影。低画质下无论如何都关掉 */
  shadows?: boolean;
  /** 固定画质档位，不自动检测、不自动降级。陈列页用它对比三个档位 */
  quality?: QualityLevel;
  /** always：一直渲染；demand：画面有变化时才渲染，停在读字的界面时省电 */
  frameloop?: 'always' | 'demand';
}

declare global {
  interface Window {
    /** 开发环境专用：立即渲染一帧并返回 PNG 的 data URL，用来在后台标签页里截图检查画面 */
    __worldSnapshot?: () => string;
    /** 开发环境专用：推进一帧（动画、走路、镜头），不截图 */
    __worldAdvance?: () => void;
    /** 开发环境专用：上一帧的绘制调用数和三角形数，用来看性能 */
    __worldInfo?: () => { calls: number; triangles: number; geometries: number; dpr: number };
  }
}

function exposeSnapshot(state: RootState) {
  if (process.env.NODE_ENV === 'production') return;
  // advance 走完整的一帧：各组件的 useFrame（动画、标签位置）和渲染都会执行
  window.__worldAdvance = () => state.get().advance(performance.now());
  window.__worldInfo = () => {
    const { gl } = state.get();
    return { calls: gl.info.render.calls, triangles: gl.info.render.triangles, geometries: gl.info.memory.geometries, dpr: gl.getPixelRatio() };
  };
  window.__worldSnapshot = () => {
    state.get().advance(performance.now());
    return state.get().gl.domElement.toDataURL('image/png');
  };
}

/**
 * 所有场景共用的画布。
 * - 像素比按画质档位封顶，最高 2：再高的屏幕上画面差别很小，片元开销却成倍增加。
 * - 不做色调映射（flat）：低多边形靠平涂的颜色区分物体，调色板里写的颜色就是画面上的颜色。
 * - 阴影用 PCF：R3F 默认的 PCFSoftShadowMap 已被 three.js 移除，用它只会得到一条警告。
 * - 帧率持续不够时自动降一档画质。
 * - 画布上方叠一层 DOM 标签（岛民和地点的名字），见 labels.tsx。
 */
export function WorldCanvas({ children, className, shadows = false, quality, frameloop = 'always' }: WorldCanvasProps) {
  const [detected, setDetected] = useState<QualityLevel>(detectQuality);
  const [labels] = useState(createLabelStore);
  const preset = qualityPresets[quality ?? detected];

  return (
    <LabelContext value={labels}>
      <div className={`relative h-full w-full ${className ?? ''}`}>
        <Canvas
          dpr={preset.dpr}
          frameloop={frameloop}
          flat
          shadows={shadows && preset.shadows ? 'percentage' : false}
          camera={{ position: [42, 26, 42], fov: 40, near: 0.5, far: 1200 }}
          onCreated={exposeSnapshot}
        >
          <PerformanceMonitor
            flipflops={3}
            onDecline={() => setDetected(lowerQuality)}
            onFallback={() => setDetected('low')}
          >
            <QualityContext value={preset}>{children}</QualityContext>
          </PerformanceMonitor>
          <LabelProjector />
        </Canvas>
        <LabelLayer />
      </div>
    </LabelContext>
  );
}
