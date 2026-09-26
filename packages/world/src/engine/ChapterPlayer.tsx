'use client';

import { use } from 'react';
import { sceneLoaders, type AnyScene } from '../scenes/index.ts';
import { WorldPlayer, type WorldPlayerProps } from './WorldPlayer.tsx';

const loading = new Map<number, Promise<AnyScene>>();

function sceneFor(chapterId: number): Promise<AnyScene> {
  let promise = loading.get(chapterId);
  if (!promise) {
    const load = sceneLoaders[chapterId];
    promise = load ? load() : Promise.reject(new Error(`第 ${chapterId} 章还没有 3D 场景`));
    loading.set(chapterId, promise);
  }
  return promise;
}

export type ChapterPlayerProps = Omit<WorldPlayerProps<unknown>, 'scene'> & { chapterId: number };

/** 按章节编号加载场景并播放。外面要包一层 Suspense，场景加载完之前显示占位。 */
export function ChapterPlayer({ chapterId, ...props }: ChapterPlayerProps) {
  const scene = use(sceneFor(chapterId));
  return <WorldPlayer scene={scene} {...props} />;
}
