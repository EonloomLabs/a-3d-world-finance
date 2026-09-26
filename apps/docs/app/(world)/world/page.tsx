import type { Metadata } from 'next';
import { WorldEntry } from '@/components/world/world-entry';

export const metadata: Metadata = {
  title: '3D 荒岛',
  description: 'World OS 的 3D 版：走进启明岛，每一章是一个可以操作的场景。',
  // 样板验收（M1-10）之前不对外，也不让搜索引擎收录
  robots: { index: false, follow: false },
};

export default function Page() {
  return <WorldEntry />;
}
