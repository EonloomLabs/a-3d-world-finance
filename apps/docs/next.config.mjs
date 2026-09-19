import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  // 课程数据包直接以 TS 源码发布，由 Next 负责编译
  transpilePackages: ['@world-os/curriculum'],
};

export default withMDX(config);
