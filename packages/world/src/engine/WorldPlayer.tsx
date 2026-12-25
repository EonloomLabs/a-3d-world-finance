'use client';

import { OrbitControls } from '@react-three/drei';
import { getChapter, localizeCurriculum, type Locale, type ReadingModeId } from '@world-os/curriculum';
import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react';
import type { ChapterScript } from '../script.ts';
import { CameraDirector } from './CameraDirector.tsx';
import { usePrefersReducedMotion } from './motion.ts';
import { Blocks, CaseCard, ModeSwitch, StepProgress, TermCard } from './overlay.tsx';
import type { ChapterScene, NarrationSource } from './scene-types.ts';
import {
  changeMode,
  createStepState,
  currentStep,
  goToStep,
  isFirst,
  isLast,
  nextStep,
  partCount,
  previousStep,
  type SceneStepId,
  type StepState,
} from './step-machine.ts';
import { WorldCanvas } from './WorldCanvas.tsx';
import { fill, getWorldUi, useWorldUi, worldText, WorldLocaleProvider, type LoadedSceneDictionary } from './i18n.tsx';

export interface PlayerLinks {
  /** 本章的文档页 */
  docs: string;
  /** 本章有「往后看」小节时，指向它的锚点 */
  lookAhead?: string;
  /** 下一站：可能是下一章的 3D 场景，也可能是文档页 */
  next?: { href: string; label: string };
}

export interface WorldPlayerProps<S> {
  scene: ChapterScene<S>;
  script: ChapterScript;
  /** 阅读模式，和 V1 文档页共用同一个设置 */
  mode: ReadingModeId;
  onModeChange: (mode: ReadingModeId) => void;
  links: PlayerLinks;
  narration?: NarrationSource;
  locale?: Locale;
  dictionary?: LoadedSceneDictionary;
}

/** 这些站在读字或做选择，画面有变化时才渲染（省电）；其余的站一直在演 */
const staticSteps: SceneStepId[] = ['decide', 'terms', 'real', 'whatif', 'activity', 'end'];

/** 键盘操作时不抢输入框的按键 */
function isTyping(target: EventTarget | null) {
  return target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));
}

/**
 * 3D 章节的播放器：画布 + 文字叠层 + 七步流程。
 * 字幕、术语卡、档案馆、小活动和结束页按剧本统一呈现；「你来决定」「观察结果」「改一个变量」交给场景自己的面板。
 */
export function WorldPlayer<S>({ scene, script, mode, onModeChange, links, narration, locale = 'zh', dictionary }: WorldPlayerProps<S>) {
  const animate = !usePrefersReducedMotion();
  const m = getWorldUi(locale);
  const chapter = getChapter(scene.chapterId);
  const deep = mode === 'deep';

  const [steps, setSteps] = useState<StepState>(() => createStepState(mode));
  const [part, setPart] = useState(0);
  const [state, setState] = useState<S>(scene.initialState);

  // 阅读模式在别处改了（页头开关、另一个标签页）：流程跟着换，留在原站或落到后面最近的一站
  if (steps.mode !== mode) {
    setSteps(changeMode(steps, mode));
    setPart(0);
  }

  const step = currentStep(steps);
  const parts = partCount(step, script, deep);
  const canAdvance = scene.canAdvance?.(step, state) ?? true;
  const atEnd = isLast(steps) && part >= parts - 1;

  const next = () => {
    if (!canAdvance) return;
    if (part < parts - 1) setPart(part + 1);
    else if (!isLast(steps)) {
      setSteps(nextStep(steps));
      setPart(0);
    }
  };

  const back = () => {
    if (part > 0) setPart(part - 1);
    else if (!isFirst(steps)) {
      const previous = previousStep(steps);
      setSteps(previous);
      // 退回上一站时停在它的最后一段，像翻书一样
      setPart(partCount(currentStep(previous), script, deep) - 1);
    }
  };

  const jump = (id: SceneStepId) => {
    setSteps(goToStep(steps, id));
    setPart(0);
  };

  // 左右方向键翻页。监听只注册一次，事件里读到的总是最新的状态
  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.metaKey || event.ctrlKey || event.altKey || isTyping(event.target)) return;
    if (event.key === 'ArrowRight' || event.key === 'PageDown') {
      event.preventDefault();
      next();
    } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
      event.preventDefault();
      back();
    }
  });
  useEffect(() => {
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // 量出底部面板占了画面多高，镜头据此把画面往上挪
  const frame = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  const [bottomInset, setBottomInset] = useState(0);
  useEffect(() => {
    if (!frame.current || !panel.current) return;
    const measure = () => {
      if (!frame.current || !panel.current) return;
      const covered = frame.current.getBoundingClientRect().bottom - panel.current.getBoundingClientRect().top;
      setBottomInset(Math.min(0.6, Math.max(0, covered / frame.current.clientHeight)));
    };
    const observer = new ResizeObserver(measure);
    observer.observe(frame.current);
    observer.observe(panel.current);
    return () => observer.disconnect();
  }, []);

  // 「减少动态效果」：镜头直接切换，用一次短暂的淡入代替飞行
  const fade = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (animate || !fade.current) return;
    fade.current.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 280, easing: 'ease-out' });
  }, [step, animate]);

  // 旁白：这一段有音频就播放，换段时停掉上一段
  useEffect(() => {
    const url = narration?.(`${step}:${part}`);
    if (!url) return;
    const audio = new Audio(url);
    audio.play().catch(() => {
      // 浏览器不允许自动播放时，只显示字幕
    });
    return () => audio.pause();
  }, [narration, step, part]);

  const title = m.steps[step];
  const panelProps = { script, state, setState, deep };

  let body: ReactNode;
  switch (step) {
    case 'story':
      body = <Blocks blocks={script.steps['一个故事'].slice(part, part + 1)} />;
      break;
    case 'conflict':
      body = <Blocks blocks={script.steps['冲突'].slice(part, part + 1)} />;
      break;
    case 'decide':
      body = <scene.Decide {...panelProps} />;
      break;
    case 'observe':
      body = <scene.Observe {...panelProps} />;
      break;
    case 'terms':
      body = script.terms[part] ? <TermCard term={script.terms[part]} /> : null;
      break;
    case 'real':
      body = deep ? (
        <div className="space-y-3">
          {script.cases.map((item) => (
            <CaseCard key={item.title} item={item} />
          ))}
        </div>
      ) : script.cases[part] ? (
        <CaseCard item={script.cases[part]} />
      ) : null;
      break;
    case 'whatif':
      body = <scene.Sandbox {...panelProps} />;
      break;
    case 'activity':
      body = <Blocks blocks={script.activity} />;
      break;
    case 'end':
      body = <EndCard keyIdea={localizeCurriculum(locale, chapter.keyIdea)} links={links} />;
      break;
  }

  const nextTitle = !isLast(steps) ? m.steps[steps.steps[steps.index + 1]] : undefined;

  return (
    <WorldLocaleProvider locale={locale} chapterId={scene.chapterId} dictionary={dictionary}>
    <div ref={frame} className="relative h-full w-full overflow-hidden">
      <div className="absolute inset-0">
        <WorldCanvas shadows frameloop={staticSteps.includes(step) ? 'demand' : 'always'}>
          <scene.World step={step} part={part} state={state} setState={setState} animate={animate} />
          <CameraDirector shot={scene.shot(step, part, state)} animate={animate} bottomInset={bottomInset} />
          <OrbitControls makeDefault enablePan={false} enableDamping minDistance={4} maxDistance={140} maxPolarAngle={1.4} />
        </WorldCanvas>
      </div>
      <div ref={fade} aria-hidden className="pointer-events-none absolute inset-0 bg-fd-background opacity-0" />

      <header className="pointer-events-none absolute inset-x-0 top-0 flex flex-wrap items-start justify-between gap-2 p-3 sm:p-4">
        <a
          href={links.docs}
          className="pointer-events-auto max-w-[60vw] truncate rounded-full border border-fd-border bg-fd-background/90 px-3.5 py-1.5 text-sm shadow-sm backdrop-blur hover:text-fd-primary"
        >
          <span className="font-semibold">{fill(m.chapter, { n: chapter.id })}</span>
          <span className="text-fd-muted-foreground"> · {localizeCurriculum(locale, chapter.title)}</span>
        </a>
        <div className="pointer-events-auto hidden md:block">
          <StepProgress steps={steps.steps} index={steps.index} onJump={jump} />
        </div>
        <div className="pointer-events-auto">
          <ModeSwitch mode={mode} onChange={onModeChange} />
        </div>
      </header>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center p-2 sm:p-4">
        <section
          ref={panel}
          aria-labelledby="world-step-title"
          className="pointer-events-auto flex max-h-[52dvh] w-full max-w-2xl flex-col rounded-2xl border border-fd-border bg-fd-background/95 shadow-lg backdrop-blur sm:max-h-[46dvh]"
        >
          <div className="flex items-center justify-between gap-3 px-4 pt-3 text-xs text-fd-muted-foreground">
            <h2 id="world-step-title" aria-live="polite" className="text-sm font-semibold text-fd-primary">
              {title}
            </h2>
            <span>
              {parts > 1 ? `${part + 1} / ${parts} · ` : ''}{fill(m.station, { n: steps.index + 1, total: steps.steps.length })}
            </span>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3 text-[15px]">{body}</div>
          <nav className="flex items-center justify-between gap-2 border-t border-fd-border px-3 py-2.5">
            <button
              type="button"
              onClick={back}
              disabled={isFirst(steps) && part === 0}
              className="rounded-full px-3 py-1.5 text-sm text-fd-muted-foreground hover:text-fd-foreground disabled:invisible"
            >
              {m.back}
            </button>
            {!canAdvance && scene.blockedHint ? <span className="text-xs text-fd-muted-foreground">{worldText(locale, scene.chapterId, scene.blockedHint(step), dictionary)}</span> : null}
            {atEnd ? null : (
              <button
                type="button"
                onClick={next}
                disabled={!canAdvance}
                className="rounded-full bg-fd-primary px-4 py-1.5 text-sm font-medium text-fd-primary-foreground disabled:opacity-40"
              >
                {part < parts - 1 ? m.continue : nextTitle ? `${nextTitle} →` : m.next}
              </button>
            )}
          </nav>
        </section>
      </div>
    </div>
    </WorldLocaleProvider>
  );
}

function EndCard({ keyIdea, links }: { keyIdea: string; links: PlayerLinks }) {
  const m = useWorldUi();
  return (
    <div className="space-y-4">
      <p className="rounded-xl border border-fd-primary/30 bg-fd-primary/[0.06] p-3.5 font-medium text-fd-foreground">{keyIdea}</p>
      <div className="flex flex-wrap gap-2 text-sm">
        <a href={links.docs} className="rounded-full border border-fd-border px-3.5 py-1.5 hover:text-fd-primary">
          {m.fullText}
        </a>
        {links.lookAhead ? (
          <a href={links.lookAhead} className="rounded-full border border-fd-border px-3.5 py-1.5 hover:text-fd-primary">
            {m.lookAhead}
          </a>
        ) : null}
        {links.next ? (
          <a href={links.next.href} className="rounded-full bg-fd-primary px-3.5 py-1.5 font-medium text-fd-primary-foreground">
            {links.next.label} →
          </a>
        ) : null}
      </div>
    </div>
  );
}
