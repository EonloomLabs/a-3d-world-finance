import Link from 'next/link';
import { PathCards } from '@/components/course';
import {
  chapterPath,
  chaptersOfStage,
  coreQuestions,
  courseSubtitle,
  courseTitle,
  stageLabel,
  stagePath,
  stages,
} from '@world-os/curriculum';
import { worldRoute } from '@/lib/shared';

const afterCourse = [
  {
    href: '/docs/dynamics/d1',
    title: '增补册 · 世界现在怎么样',
    description: '四章：世界的六个读数、一件事怎样传遍世界、现实与预期、格局与循环。',
  },
  {
    href: '/docs/lab',
    title: 'World OS Lab',
    description: '十个反直觉的问题，每个都用六个读数和传导链走一遍。',
  },
  {
    href: '/docs/lens',
    title: '三个观察模板',
    description: '每日透镜、每周世界状态、格局。把方法变成长期习惯。',
  },
];

const versions: { name: string; status: string; current: boolean; description: string; href?: string; cta?: string }[] = [
  {
    name: 'V1 文档版',
    status: '已上线',
    current: true,
    description: '36 章全文，每章七步结构、三种讲法和自测；增补册四章与 World OS Lab；分析工具箱与毕业项目手册。',
  },
  {
    name: 'V2 3D 荒岛',
    status: '已上线',
    current: true,
    description: '36 章各是一个 3D 场景：看岛民的故事，替他们做决定，改一个变量，当场看到结果。岛随六个阶段从荒岛长成数字岛。',
    href: worldRoute,
    cta: '走进 3D 荒岛',
  },
  {
    name: 'V3 文明模拟器',
    status: '规划中',
    current: false,
    description: '毕业项目的可玩版本：设计一个 1000 人星球的全部制度，然后面对危机不断修改。',
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col items-center">
      <section className="flex max-w-2xl flex-col items-center gap-4 px-4 pt-16 pb-12 text-center">
        <p className="text-sm font-medium text-fd-primary">World OS · {courseTitle}</p>
        <h1 className="text-3xl font-bold leading-tight md:text-4xl">{courseSubtitle}</h1>
        <p className="text-base text-fd-muted-foreground md:text-lg">
          这不是一门经济学课。它试图回答一个更大的问题：人类创造的这个世界，究竟是怎样运行的？
          从一座只有 10 个人的荒岛出发，36 章，走到金融市场、国家、互联网与 AI。
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <Link
            href={chapterPath(1)}
            className="rounded-full bg-fd-primary px-5 py-2 text-sm font-medium text-fd-primary-foreground"
          >
            从第 1 章开始
          </Link>
          <Link href={worldRoute} className="rounded-full border border-fd-primary/40 bg-fd-primary/[0.06] px-5 py-2 text-sm font-medium text-fd-primary">
            走进 3D 荒岛
          </Link>
          <Link href="/docs" className="rounded-full border border-fd-border px-5 py-2 text-sm font-medium">
            查看全部 36 章
          </Link>
        </div>
      </section>

      <section className="w-full max-w-5xl px-4 pb-10">
        <h2 className="mb-1 text-center text-xl font-semibold">选一条学习路径</h2>
        <p className="text-center text-sm text-fd-muted-foreground">
          同一套课程，四种读法。每一章都可以随时切换故事、标准、深入三种阅读模式。
        </p>
        <PathCards />
      </section>

      <section className="w-full max-w-5xl px-4 pb-14">
        <h2 className="mb-4 text-center text-xl font-semibold">六个阶段</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {stages.map((stage) => {
            const list = chaptersOfStage(stage.id);
            return (
              <Link
                key={stage.id}
                href={stagePath(stage.id)}
                className="group flex flex-col rounded-xl border border-fd-border bg-fd-card p-4 transition-colors hover:border-fd-primary/40 hover:bg-fd-accent/40"
              >
                <span className="text-xs text-fd-muted-foreground">
                  {stageLabel(stage.id)} · 第 {list[0].id}–{list[list.length - 1].id} 章
                </span>
                <span className="mt-1 font-semibold group-hover:text-fd-primary">{stage.title}</span>
                <span className="mt-1.5 text-sm text-fd-muted-foreground">{stage.goal}</span>
                <span className="mt-3 text-xs text-fd-muted-foreground">岛的样子：{stage.setting}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="w-full max-w-5xl px-4 pb-14">
        <h2 className="mb-1 text-center text-xl font-semibold">36 章之后</h2>
        <p className="mb-4 text-center text-sm text-fd-muted-foreground">
          正课解释世界为什么是今天这样；增补册教你看世界现在是什么样。
        </p>
        <div className="grid gap-3 sm:grid-cols-3">
          {afterCourse.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group flex flex-col rounded-xl border border-fd-border bg-fd-card p-4 transition-colors hover:border-fd-primary/40 hover:bg-fd-accent/40"
            >
              <span className="font-semibold group-hover:text-fd-primary">{item.title}</span>
              <span className="mt-1.5 text-sm text-fd-muted-foreground">{item.description}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="w-full max-w-3xl px-4 pb-14">
        <h2 className="mb-2 text-center text-xl font-semibold">九个底层问题</h2>
        <p className="mb-5 text-center text-sm text-fd-muted-foreground">
          学完以后不要求背下定义，而是遇到任何事，都会自然地问出这九个问题。
        </p>
        <ol className="grid gap-2 sm:grid-cols-3">
          {coreQuestions.map((q, i) => (
            <li
              key={q}
              className="flex items-center gap-2.5 rounded-lg border border-fd-border bg-fd-card px-3 py-2 text-sm"
            >
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-fd-primary/10 text-[11px] font-semibold text-fd-primary">
                {i + 1}
              </span>
              {q}
            </li>
          ))}
        </ol>
      </section>

      <section className="w-full max-w-5xl px-4 pb-20">
        <h2 className="mb-4 text-center text-xl font-semibold">版本路线</h2>
        <div className="grid gap-3 md:grid-cols-3">
          {versions.map((v) => (
            <div
              key={v.name}
              className={`rounded-xl border p-4 ${
                v.current ? 'border-fd-primary/40 bg-fd-primary/[0.06]' : 'border-fd-border bg-fd-card'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold">{v.name}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    v.current ? 'bg-fd-primary text-fd-primary-foreground' : 'border border-fd-border text-fd-muted-foreground'
                  }`}
                >
                  {v.status}
                </span>
              </div>
              <p className="mt-2 text-sm text-fd-muted-foreground">{v.description}</p>
              {v.href ? (
                <Link href={v.href} className="mt-3 inline-block text-sm font-medium text-fd-primary hover:underline">
                  {v.cta} →
                </Link>
              ) : null}
            </div>
          ))}
        </div>
        <p className="mt-4 text-center text-sm text-fd-muted-foreground">
          <Link href="/docs/roadmap" className="underline underline-offset-4 hover:text-fd-primary">
            三个版本怎样共用同一份课程数据
          </Link>
        </p>
      </section>
    </div>
  );
}
