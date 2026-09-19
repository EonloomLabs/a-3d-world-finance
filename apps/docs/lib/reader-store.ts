import { useSyncExternalStore } from 'react';
import {
  defaultReadingMode,
  isLearningPathId,
  isReadingModeId,
  type LearningPathId,
  type ReadingModeId,
} from '@world-os/curriculum';
import { learningPathKey, readingModeKey } from './reader-boot';

/*
 * 读者的两项偏好：阅读模式、正在读的学习路径。都只是本机的便利设置，
 * 存在 localStorage 里；读写失败（隐私模式等）时退回到内存，页面照常可用。
 */

const listeners = new Set<() => void>();
let memoryPath: LearningPathId | null = null;

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === readingModeKey && isReadingModeId(event.newValue)) {
      document.documentElement.setAttribute('data-reading-mode', event.newValue);
    }
    if (event.key === readingModeKey || event.key === learningPathKey) listener();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

function readMode(): ReadingModeId {
  const value = document.documentElement.getAttribute('data-reading-mode');
  return isReadingModeId(value) ? value : defaultReadingMode;
}

export function useReadingMode(): ReadingModeId {
  return useSyncExternalStore(subscribe, readMode, () => defaultReadingMode);
}

export function setReadingMode(mode: ReadingModeId) {
  document.documentElement.setAttribute('data-reading-mode', mode);
  try {
    localStorage.setItem(readingModeKey, mode);
  } catch {
    // 存不下也没关系，本页仍然生效
  }
  emit();
}

function readPath(): LearningPathId | null {
  try {
    const value = localStorage.getItem(learningPathKey);
    return isLearningPathId(value) ? value : null;
  } catch {
    return memoryPath;
  }
}

export function useLearningPath(): LearningPathId | null {
  return useSyncExternalStore(subscribe, readPath, () => null);
}

export function setLearningPath(id: LearningPathId | null) {
  memoryPath = id;
  try {
    if (id) localStorage.setItem(learningPathKey, id);
    else localStorage.removeItem(learningPathKey);
  } catch {
    // 退回到内存
  }
  emit();
}
