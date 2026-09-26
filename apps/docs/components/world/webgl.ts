import { useSyncExternalStore } from 'react';

let supported: boolean | undefined;

function detect() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    // 只是探测，立刻释放，不占浏览器有限的 WebGL 上下文名额
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return gl !== null;
  } catch {
    return false;
  }
}

const subscribe = () => () => {};

/**
 * 浏览器是否支持 WebGL 2。服务端和首帧返回 null（还不知道）。
 * 这个文件不引用 three.js，放在页面外壳里不会把 3D 代码带进首包。
 */
export function useWebGL2Support(): boolean | null {
  return useSyncExternalStore<boolean | null>(
    subscribe,
    () => (supported ??= detect()),
    () => null,
  );
}
