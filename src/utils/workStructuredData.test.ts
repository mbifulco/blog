import type { DocumentSummary } from '@data/content-types';
import type { Work, WorkFrontmatter } from '@lib/work-types';
import { describe, expect, it } from 'vitest';

import {
  generateWorkListStructuredData,
  generateWorkPageStructuredData,
} from './workStructuredData';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = Record<string, any>;

const work = (
  frontmatter: Partial<WorkFrontmatter> = {}
): DocumentSummary<Work> => ({
  slug: 'a-piece',
  frontmatter: {
    type: 'article',
    slug: 'a-piece',
    title: 'A piece',
    excerpt: 'About things.',
    date: 'Tue, 03 Mar 2026 00:00:00 GMT',
    kind: 'article',
    url: 'https://example.com/a-piece',
    ...frontmatter,
  },
});

const entity = (frontmatter: Partial<WorkFrontmatter>): Json =>
  (generateWorkPageStructuredData(work(frontmatter)) as Json).mainEntity;

describe('work structured data', () => {
  it('points an article at the original, with me as its author', () => {
    expect(entity({ venue: 'Example Magazine' })).toMatchObject({
      '@type': 'Article',
      '@id': 'https://mikebifulco.com/work/a-piece#work',
      headline: 'A piece',
      url: 'https://example.com/a-piece',
      datePublished: '2026-03-03',
      author: { '@id': 'https://mikebifulco.com/#person' },
      publisher: { name: 'Example Magazine' },
    });
  });

  it('gives a YouTube talk the fields a video needs', () => {
    expect(
      entity({ kind: 'talk', url: 'https://youtu.be/abc123' })
    ).toMatchObject({
      '@type': 'VideoObject',
      embedUrl: 'https://www.youtube.com/embed/abc123',
      thumbnailUrl: 'https://i.ytimg.com/vi/abc123/hqdefault.jpg',
      uploadDate: '2026-03-03T00:00:00.000Z',
    });
  });

  it('makes me the subject of press, not its author', () => {
    const press = entity({ kind: 'press' });

    expect(press.about['@id']).toBe('https://mikebifulco.com/#person');
    expect(press).not.toHaveProperty('author');
  });

  it('describes a podcast episode and a repo', () => {
    expect(entity({ kind: 'podcast', venue: 'A Show' })).toMatchObject({
      '@type': 'PodcastEpisode',
      partOfSeries: { name: 'A Show' },
    });
    expect(
      entity({ kind: 'repo', url: 'https://github.com/mbifulco/blog' })
    ).toMatchObject({
      '@type': 'SoftwareSourceCode',
      codeRepository: 'https://github.com/mbifulco/blog',
    });
  });

  it('lists every item in page order', () => {
    const list = generateWorkListStructuredData([work(), work()]) as Json;

    expect(list.mainEntity.numberOfItems).toBe(2);
    expect(
      list.mainEntity.itemListElement.map((item: Json) => item.position)
    ).toEqual([1, 2]);
  });
});
