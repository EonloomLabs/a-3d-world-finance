import type { Metadata } from 'next';
import { WorldEntry } from '@/components/world/world-entry';

export const metadata: Metadata = {
  title: '3D 荒岛',
  description: 'World OS 的 3D 版：走进启明岛，36 章各是一个可以操作的场景。',
};

export default function Page() {
  return <WorldEntry />;
}
