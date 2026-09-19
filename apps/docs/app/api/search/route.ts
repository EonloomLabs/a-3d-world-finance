import { createTokenizer } from '@orama/tokenizers/mandarin';
import { createFromSource } from 'fumadocs-core/search/server';
import { source } from '@/lib/source';

// 课程正文是中文，默认的英文分词会把整句当成一个词，换成中文分词
export const { GET } = createFromSource(source, {
  tokenizer: createTokenizer(),
  search: {
    threshold: 0,
    tolerance: 0,
  },
});
