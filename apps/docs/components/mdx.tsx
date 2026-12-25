import { Accordion, Accordions } from 'fumadocs-ui/components/accordion';
import { Step, Steps } from 'fumadocs-ui/components/steps';
import { Tab, Tabs } from 'fumadocs-ui/components/tabs';
import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';
import {
  Ask,
  BalanceSheet,
  Case,
  CastList,
  Chain,
  ChapterHeader,
  ChapterIndex,
  FactorCard,
  Figure,
  KeyIdea,
  Loop,
  PathCards,
  QuestionList,
  ReadingModeList,
  RegimeTable,
  SceneTable,
  StageChapters,
  StageList,
  StateSnapshot,
  Term,
  Tradeoffs,
  WhatIf,
  WorldOSStack,
} from './course';
import { BankBalanceSim, Choice, Choices, CompoundGrowth, DebtDynamicsSim, ValuationExplorer } from './interactive';
import { GlossaryExplorer } from './glossary';
import { AgeLayers, PathOverview, StepSection } from './reader';
import { CapstoneWorksheet, DailyLensWorksheet, WeeklyStateWorksheet } from './worksheets';

// 参数写成泛型、且不能是 undefined，不要改回 `components?: MDXComponents`。
// /world 引入 React Three Fiber 以后，JSX 元素表里会多出 three.js 的函数导出（error、warn 等），
// 类型是 never。展开一个 MDXComponents 类型的值会把这些 never 键一起带进来，
// 结果自己就通不过 MDXComponents 的检查。泛型让返回值只带上实际传入的键。
export function getMDXComponents<T extends MDXComponents = {}>(components: T = {} as T) {
  return {
    ...defaultMdxComponents,
    Accordion,
    Accordions,
    Step,
    Steps,
    Tab,
    Tabs,
    AgeLayers,
    Ask,
    BalanceSheet,
    BankBalanceSim,
    CapstoneWorksheet,
    Case,
    CastList,
    Chain,
    ChapterHeader,
    ChapterIndex,
    Choice,
    Choices,
    CompoundGrowth,
    DailyLensWorksheet,
    DebtDynamicsSim,
    FactorCard,
    Figure,
    GlossaryExplorer,
    KeyIdea,
    Loop,
    PathCards,
    PathOverview,
    QuestionList,
    ReadingModeList,
    RegimeTable,
    SceneTable,
    StageChapters,
    StageList,
    StateSnapshot,
    StepSection,
    Term,
    Tradeoffs,
    ValuationExplorer,
    WeeklyStateWorksheet,
    WhatIf,
    WorldOSStack,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
