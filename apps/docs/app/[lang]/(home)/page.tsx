import Link from 'next/link';
import { PathCards } from '@/components/course';
import {
  chapterPath,
  chaptersOfStage,
  coreQuestions,
  localizeCurriculum,
  stageLabel,
  stagePath,
  stages,
} from '@world-os/curriculum';
import { worldRoute } from '@/lib/shared';
import { getMessages } from '@/lib/messages';
import { isLocale, localizePath } from '@/lib/locales';
import { notFound } from 'next/navigation';

export default async function HomePage({ params }: PageProps<'/[lang]'>) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const m = getMessages(lang);
  const afterCourse = m.home.after.map((item, index) => ({ ...item, href: ['/docs/dynamics/d1', '/docs/lab', '/docs/lens'][index] }));
  const versions = m.home.versions.map((item, index) => ({
    ...item,
    current: index !== 2,
    status: index === 2 ? m.home.planned : m.home.online,
    href: index === 1 ? worldRoute : undefined,
    cta: index === 1 ? m.home.enterWorld : undefined,
  }));
  return (
    <div className="flex flex-col items-center">
      <section className="flex max-w-2xl flex-col items-center gap-4 px-4 pt-16 pb-12 text-center">
        <p className="text-sm font-medium text-fd-primary">World OS · {m.common.courseTitle}</p>
        <h1 className="text-3xl font-bold leading-tight md:text-4xl">{m.common.courseSubtitle}</h1>
        <p className="text-base text-fd-muted-foreground md:text-lg">
          {m.home.intro}
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <Link
            href={localizePath(chapterPath(1), lang)}
            className="rounded-full bg-fd-primary px-5 py-2 text-sm font-medium text-fd-primary-foreground"
          >
            {m.home.start}
          </Link>
          <Link href={localizePath(worldRoute, lang)} className="rounded-full border border-fd-primary/40 bg-fd-primary/[0.06] px-5 py-2 text-sm font-medium text-fd-primary">
            {m.home.enterWorld}
          </Link>
          <Link href={localizePath('/docs', lang)} className="rounded-full border border-fd-border px-5 py-2 text-sm font-medium">
            {m.home.allChapters}
          </Link>
        </div>
      </section>

      <section className="w-full max-w-5xl px-4 pb-10">
        <h2 className="mb-1 text-center text-xl font-semibold">{m.home.pathsTitle}</h2>
        <p className="text-center text-sm text-fd-muted-foreground">
          {m.home.pathsDescription}
        </p>
        <PathCards />
      </section>

      <section className="w-full max-w-5xl px-4 pb-14">
        <h2 className="mb-4 text-center text-xl font-semibold">{m.home.stagesTitle}</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {stages.map((stage) => {
            const list = chaptersOfStage(stage.id);
            return (
              <Link
                key={stage.id}
                href={localizePath(stagePath(stage.id), lang)}
                className="group flex flex-col rounded-xl border border-fd-border bg-fd-card p-4 transition-colors hover:border-fd-primary/40 hover:bg-fd-accent/40"
              >
                <span className="text-xs text-fd-muted-foreground">
                  {lang === 'zh' ? stageLabel(stage.id) : `${m.common.stage} ${stage.id}`} · {m.common.chapter}{' '}{list[0].id}–{list[list.length - 1].id}
                </span>
                <span className="mt-1 font-semibold group-hover:text-fd-primary">{localizeCurriculum(lang, stage.title)}</span>
                <span className="mt-1.5 text-sm text-fd-muted-foreground">{localizeCurriculum(lang, stage.goal)}</span>
                <span className="mt-3 text-xs text-fd-muted-foreground">{m.home.islandSetting}{localizeCurriculum(lang, stage.setting)}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="w-full max-w-5xl px-4 pb-14">
        <h2 className="mb-1 text-center text-xl font-semibold">{m.home.afterTitle}</h2>
        <p className="mb-4 text-center text-sm text-fd-muted-foreground">
          {m.home.afterDescription}
        </p>
        <div className="grid gap-3 sm:grid-cols-3">
          {afterCourse.map((item) => (
            <Link
              key={item.href}
              href={localizePath(item.href, lang)}
              className="group flex flex-col rounded-xl border border-fd-border bg-fd-card p-4 transition-colors hover:border-fd-primary/40 hover:bg-fd-accent/40"
            >
              <span className="font-semibold group-hover:text-fd-primary">{item.title}</span>
              <span className="mt-1.5 text-sm text-fd-muted-foreground">{item.description}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="w-full max-w-3xl px-4 pb-14">
        <h2 className="mb-2 text-center text-xl font-semibold">{m.home.coreTitle}</h2>
        <p className="mb-5 text-center text-sm text-fd-muted-foreground">
          {m.home.coreDescription}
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
              {localizeCurriculum(lang, q)}
            </li>
          ))}
        </ol>
      </section>

      <section className="w-full max-w-5xl px-4 pb-20">
        <h2 className="mb-4 text-center text-xl font-semibold">{m.home.roadmapTitle}</h2>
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
                <Link href={localizePath(v.href, lang)} className="mt-3 inline-block text-sm font-medium text-fd-primary hover:underline">
                  {v.cta} →
                </Link>
              ) : null}
            </div>
          ))}
        </div>
        <p className="mt-4 text-center text-sm text-fd-muted-foreground">
          <Link href={localizePath('/docs/roadmap', lang)} className="underline underline-offset-4 hover:text-fd-primary">
            {m.home.roadmapLink}
          </Link>
        </p>
      </section>
    </div>
  );
}
