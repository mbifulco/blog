import type { MarkdownDocument } from '@data/content-types';
import { describe, expect, it } from 'vitest';

import { getAllWork } from './work';
import {
  assertWorkFrontmatter,
  filterWork,
  groupByYear,
  parseVideoUrl,
  workFilterOptions,
} from './work-types';

describe('work files', () => {
  it('all load with valid frontmatter, newest first', async () => {
    const work = await getAllWork();
    const times = work.map((item) => new Date(item.frontmatter.date).getTime());

    expect(work.length).toBeGreaterThan(0);
    expect(times).toEqual([...times].sort((a, b) => b - a));
  });
});

describe('assertWorkFrontmatter', () => {
  const check = (overrides: Record<string, unknown>) => () =>
    assertWorkFrontmatter({
      slug: 'a-talk',
      frontmatter: {
        title: 'A talk',
        excerpt: 'About things.',
        date: '2026-01-31',
        kind: 'talk',
        url: 'https://example.com/talk',
        ...overrides,
      },
    } as unknown as MarkdownDocument);

  it('accepts complete frontmatter', () => {
    expect(check({})).not.toThrow();
  });

  it('requires alt text for a cover', () => {
    expect(check({ coverImagePublicId: 'work/a-talk/cover' })).toThrow(
      'coverImageAlt is required'
    );
  });

  it.each([
    ['title', ''],
    ['excerpt', undefined],
    ['date', 'someday'],
    ['kind', 'opera'],
    ['url', undefined],
    ['url', 'example.com/talk'],
    ['venue', 3],
  ])('names the file and field for a bad %s', (field, value) => {
    expect(check({ [field]: value })).toThrow(`Work "a-talk": ${field}`);
  });
});

describe('parseVideoUrl', () => {
  it.each([
    'https://youtu.be/abc123?si=tracking',
    'https://www.youtube.com/watch?v=abc123&t=5',
    'https://m.youtube.com/watch?v=abc123',
    'https://www.youtube.com/shorts/abc123',
    'https://www.youtube.com/live/abc123',
  ])('finds the id in %s', (url) => {
    expect(parseVideoUrl(url)).toEqual({ provider: 'youtube', id: 'abc123' });
  });

  it('recognises vimeo, and nothing that is not a video', () => {
    expect(parseVideoUrl('https://vimeo.com/84388498')).toEqual({
      provider: 'vimeo',
      id: '84388498',
    });
    expect(parseVideoUrl('https://www.youtube.com/@mikebifulco')).toBeNull();
    expect(parseVideoUrl('https://github.com/mbifulco/blog')).toBeNull();
  });
});

describe('groupByYear', () => {
  it('uses the UTC year and keeps the order', () => {
    const item = (date: string) => ({ frontmatter: { date } });
    const groups = groupByYear([
      item('2026-05-01'),
      item('2026-01-01'),
      item('2025-12-31'),
    ]);

    expect(groups.map(({ year, items }) => [year, items.length])).toEqual([
      [2026, 2],
      [2025, 1],
    ]);
  });
});

describe('work filters', () => {
  const item = (date: string, kind: 'talk' | 'press') => ({
    frontmatter: { date, kind },
  });
  const items = [
    item('2026-01-01', 'press'),
    item('2025-12-31', 'talk'),
    item('2025-05-01', 'press'),
  ];

  it('combines type and year', () => {
    expect(filterWork(items, { kind: 'press', year: 2025 })).toEqual([
      items[2],
    ]);
    expect(filterWork(items, { kind: null, year: null })).toEqual(items);
  });

  it('counts what choosing each option would show', () => {
    expect(workFilterOptions(items, { kind: 'talk', year: null })).toEqual({
      kinds: [
        { value: 'talk', count: 1 },
        { value: 'press', count: 2 },
      ],
      years: [
        { value: 2026, count: 0 },
        { value: 2025, count: 1 },
      ],
    });
  });
});
