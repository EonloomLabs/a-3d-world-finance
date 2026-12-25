'use client';

import type { Locale } from '@world-os/curriculum';
import { use } from 'react';
import { sceneLoaders, type AnyScene } from '../scenes/index.ts';
import { loadSceneDictionary, type LoadedSceneDictionary } from './i18n.tsx';
import { WorldPlayer, type WorldPlayerProps } from './WorldPlayer.tsx';

const loading = new Map<string, Promise<{ scene: AnyScene; dictionary: LoadedSceneDictionary }>>();

function sceneAndDictionaryFor(chapterId: number, locale: Locale) {
  const key = `${locale}:${chapterId}`;
  let promise = loading.get(key);
  if (!promise) {
    const load = sceneLoaders[chapterId];
    promise = load
      ? Promise.all([load(), loadSceneDictionary(locale, chapterId)]).then(([scene, dictionary]) => ({ scene, dictionary }))
      : Promise.reject(new Error(`第 ${chapterId} 章还没有 3D 场景`));
    loading.set(key, promise);
  }
  return promise;
}

export type ChapterPlayerProps = Omit<WorldPlayerProps<unknown>, 'scene' | 'dictionary'> & { chapterId: number };

/** 按章节编号和语言并行加载场景与对应字典并播放。外面要包一层 Suspense，加载完之前显示占位。 */
export function ChapterPlayer({ chapterId, locale = 'zh', ...props }: ChapterPlayerProps) {
  const { scene, dictionary } = use(sceneAndDictionaryFor(chapterId, locale));
  return <WorldPlayer scene={scene} locale={locale} dictionary={dictionary} {...props} />;
}
