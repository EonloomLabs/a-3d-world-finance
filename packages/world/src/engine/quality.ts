import { createContext, useContext } from 'react';

/**
 * 画质分级。开场按设备猜一个档位，运行中帧率不够再往下降，不再往上升（来回切换比略低的画质更难受）。
 */
export type QualityLevel = 'low' | 'medium' | 'high';

export interface QualityPreset {
  level: QualityLevel;
  /** 设备像素比的范围 */
  dpr: [number, number];
  shadows: boolean;
  shadowMapSize: number;
  /** 海面网格每条边的格数 */
  oceanSegments: number;
}

export const qualityPresets: Record<QualityLevel, QualityPreset> = {
  high: { level: 'high', dpr: [1, 2], shadows: true, shadowMapSize: 2048, oceanSegments: 96 },
  medium: { level: 'medium', dpr: [1, 1.5], shadows: true, shadowMapSize: 1024, oceanSegments: 64 },
  low: { level: 'low', dpr: [1, 1], shadows: false, shadowMapSize: 512, oceanSegments: 32 },
};

const ladder: QualityLevel[] = ['low', 'medium', 'high'];

export function lowerQuality(level: QualityLevel): QualityLevel {
  return ladder[Math.max(0, ladder.indexOf(level) - 1)];
}

export interface DeviceHints {
  /** CPU 核数（navigator.hardwareConcurrency） */
  cores?: number;
  /** 内存 GB（navigator.deviceMemory，只有部分浏览器提供） */
  memoryGB?: number;
  /** 主要输入是不是手指（手机、平板） */
  touch: boolean;
}

/** 开场的档位：桌面给高画质，手机给中画质，核数或内存明显偏少的设备给低画质。 */
export function initialQuality({ cores, memoryGB, touch }: DeviceHints): QualityLevel {
  const weak = (cores !== undefined && cores <= 4) || (memoryGB !== undefined && memoryGB <= 2);
  if (weak) return touch ? 'low' : 'medium';
  return touch ? 'medium' : 'high';
}

export function detectQuality(): QualityLevel {
  const nav = navigator as Navigator & { deviceMemory?: number };
  return initialQuality({
    cores: nav.hardwareConcurrency,
    memoryGB: nav.deviceMemory,
    touch: window.matchMedia('(pointer: coarse)').matches,
  });
}

export const QualityContext = createContext<QualityPreset>(qualityPresets.high);

/** 场景里的组件读当前画质：阴影贴图多大、海面分多少格。 */
export function useQuality(): QualityPreset {
  return useContext(QualityContext);
}
