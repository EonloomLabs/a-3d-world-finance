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
  Figure,
  KeyIdea,
  Loop,
  PathCards,
  QuestionList,
  ReadingModeList,
  SceneTable,
  StageChapters,
  StageList,
  Term,
  Tradeoffs,
  WhatIf,
  WorldOSStack,
} from './course';
import { Choice, Choices, CompoundGrowth } from './interactive';
import { AgeLayers, PathOverview, StepSection } from './reader';

export function getMDXComponents(components?: MDXComponents) {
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
    Case,
    CastList,
    Chain,
    ChapterHeader,
    ChapterIndex,
    Choice,
    Choices,
    CompoundGrowth,
    Figure,
    KeyIdea,
    Loop,
    PathCards,
    PathOverview,
    QuestionList,
    ReadingModeList,
    SceneTable,
    StageChapters,
    StageList,
    StepSection,
    Term,
    Tradeoffs,
    WhatIf,
    WorldOSStack,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
