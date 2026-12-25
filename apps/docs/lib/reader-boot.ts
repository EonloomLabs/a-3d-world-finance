import { defaultReadingMode, readingModes } from '@world-os/curriculum';

export const readingModeKey = 'world-os:reading-mode';
export const learningPathKey = 'world-os:learning-path';

/**
 * 在首帧绘制前把保存的阅读模式写到 <html data-reading-mode>，
 * 这样故事模式的读者打开页面时，收起的小节不会先闪一下再消失。
 */
export const readerBootScript = `(function(){var m=${JSON.stringify(defaultReadingMode)};try{var s=localStorage.getItem(${JSON.stringify(
  readingModeKey,
)});if(${JSON.stringify(readingModes.map((m) => m.id))}.indexOf(s)>-1)m=s}catch(e){}document.documentElement.setAttribute('data-reading-mode',m)})()`;

/** 按课程数据生成收起规则：某模式下需要收起的小节，隐藏正文、显示「已收起」提示。 */
export const readerStyles = [
  '.step-note{display:none}',
  '.story-advanced-hint{display:none}',
  'html[data-reading-mode="story"] .story-advanced-hint{display:block}',
  ...readingModes
    .filter((m) => m.collapsed.length > 0)
    .flatMap((m) => {
      const target = `html[data-reading-mode="${m.id}"] [data-collapsed-in~="${m.id}"]:not([data-expanded])`;
      return [`${target}>.step-body{display:none}`, `${target}>.step-note{display:flex}`];
    }),
].join('');
