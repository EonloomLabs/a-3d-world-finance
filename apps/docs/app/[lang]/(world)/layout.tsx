/** 3D 版的布局：全屏画布，不套文档站的侧边栏和导航。 */
export default function Layout({ children }: LayoutProps<'/[lang]'>) {
  return <main className="flex-1">{children}</main>;
}
