'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { createContext, useContext, useEffect, useSyncExternalStore } from 'react';
import { Vector3 } from 'three';
import { useWorldText } from './i18n.tsx';

/**
 * 跟随 3D 物体的文字标签（岛民的名字、地点的名字）。
 *
 * 标签本身是画布上方普通的 DOM，由 <LabelLayer> 渲染；画布里的 <LabelProjector> 每帧把 3D 坐标
 * 投影到屏幕上，直接改标签元素的位置。这样不用给每个标签单独开一个 React 根（drei 的 <Html> 就是这么做的，
 * 在 React 19 的严格模式下会报「渲染中卸载根」的错，还会丢标签）。
 */

export interface LabelSpec {
  id: string;
  text: string;
  /** 标签左边的小圆点颜色 */
  color?: string;
  /** 标签锚点的世界坐标。会动的物体传一个函数，每帧读一次 */
  anchor: Vector3 | (() => Vector3);
  /** place：地点，字大一点；name：人名 */
  kind?: 'name' | 'place';
}

interface LabelStore {
  labels: Map<string, LabelSpec>;
  elements: Map<string, HTMLElement>;
  version: number;
  listeners: Set<() => void>;
}

export function createLabelStore(): LabelStore {
  return { labels: new Map(), elements: new Map(), version: 0, listeners: new Set() };
}

function changed(store: LabelStore) {
  store.version += 1;
  store.listeners.forEach((listener) => listener());
}

export const LabelContext = createContext<LabelStore | null>(null);

/** 在画布里登记一个标签；组件卸载时自动撤掉。传 null 表示暂时不显示。 */
export function useLabel(spec: LabelSpec | null) {
  const store = useContext(LabelContext);
  const id = spec?.id;
  const text = spec?.text;
  const color = spec?.color;
  const kind = spec?.kind;
  const anchor = spec?.anchor;
  useEffect(() => {
    if (!store || !id || text === undefined || !anchor) return;
    store.labels.set(id, { id, text, color, kind, anchor });
    changed(store);
    return () => {
      store.labels.delete(id);
      changed(store);
    };
  }, [store, id, text, color, kind, anchor]);
}

const projected = new Vector3();

/** 放在画布里：每帧把标签的 3D 锚点投影成屏幕坐标。 */
export function LabelProjector() {
  const store = useContext(LabelContext);
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);

  useFrame(() => {
    if (!store) return;
    for (const [id, label] of store.labels) {
      const element = store.elements.get(id);
      if (!element) continue;
      projected.copy(typeof label.anchor === 'function' ? label.anchor() : label.anchor).project(camera);
      const visible = projected.z < 1 && Math.abs(projected.x) < 1.1 && Math.abs(projected.y) < 1.1;
      element.style.opacity = visible ? '1' : '0';
      const x = ((projected.x + 1) / 2) * size.width;
      const y = ((1 - projected.y) / 2) * size.height;
      element.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
    }
  });
  return null;
}

/** 放在画布外面、同一个定位容器里：渲染所有标签的 DOM。 */
export function LabelLayer() {
  const store = useContext(LabelContext);
  const translate = useWorldText();
  useSyncExternalStore(
    (listener) => {
      store?.listeners.add(listener);
      return () => store?.listeners.delete(listener);
    },
    () => store?.version ?? 0,
    () => 0,
  );
  if (!store) return null;

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {[...store.labels.values()].map((label) => (
        <span
          key={label.id}
          ref={(element) => {
            if (element) store.elements.set(label.id, element);
            else store.elements.delete(label.id);
          }}
          style={{ opacity: 0 }}
          className={`absolute top-0 left-0 flex items-center gap-1 rounded-full border border-fd-border bg-fd-background/90 whitespace-nowrap text-fd-foreground shadow-sm ${
            label.kind === 'place' ? 'px-2.5 py-1 text-sm font-semibold' : 'px-2 py-0.5 text-xs font-medium'
          }`}
        >
          {label.color ? <span className="size-2 rounded-full" style={{ background: label.color }} /> : null}
          {label.text.split(' · ').map(translate).join(' · ')}
        </span>
      ))}
    </div>
  );
}
