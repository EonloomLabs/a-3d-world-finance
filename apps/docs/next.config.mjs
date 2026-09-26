import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  // 工作区的包直接以 TS 源码发布，由 Next 负责编译
  transpilePackages: ['@world-os/curriculum', '@world-os/sim', '@world-os/world'],
};

export default withMDX(config);
