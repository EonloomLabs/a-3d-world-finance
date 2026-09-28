import { writeFileSync } from 'node:fs';
import * as curriculum from '../src/index.ts';

const groups = {
  common: [
    curriculum.courseTitle,
    curriculum.courseSubtitle,
    curriculum.coreQuestions,
    curriculum.analysisQuestions,
    curriculum.tradeoffs,
    curriculum.cast,
    curriculum.worldLayers,
    curriculum.teachingLayers,
  ],
  stages: curriculum.stages,
  chapters: curriculum.chapters,
  reader: [curriculum.readingModes, curriculum.learningPaths],
  dynamics: [
    curriculum.factors,
    curriculum.intermediatePrices,
    curriculum.shocks,
    curriculum.regimes,
    curriculum.dynamicsChapters,
    curriculum.labCases,
  ],
};

const ignored = new Set(['id', 'slug', 'href', 'collapsed']);

function collect(value, key, strings) {
  if (typeof value === 'string') {
    if (!ignored.has(key) && /\p{Script=Han}/u.test(value)) strings.add(value);
  } else if (Array.isArray(value)) {
    value.forEach((item) => collect(item, key, strings));
  } else if (value && typeof value === 'object') {
    Object.entries(value).forEach(([name, item]) => collect(item, name, strings));
  }
}

const manifest = Object.fromEntries(
  Object.entries(groups).map(([group, value]) => {
    const strings = new Set();
    collect(value, '', strings);
    return [group, [...strings]];
  }),
);

const output = process.argv[2];
if (!output) throw new Error('Usage: node scripts/i18n-extract.mjs OUTPUT.json');
writeFileSync(output, JSON.stringify(manifest, null, 2));
console.log(Object.entries(manifest).map(([group, strings]) => `${group}: ${strings.length}`).join(', '));
