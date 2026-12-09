import type { ProjectSummary } from '@lib/project-types';
import { describe, expect, it } from 'vitest';

import {
  generateProjectPageStructuredData,
  generateProjectsStructuredData,
} from './projectStructuredData';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = Record<string, any>;

const summary = (
  frontmatter: Partial<ProjectSummary['frontmatter']> = {},
  hasLandingPage = false
): ProjectSummary => ({
  slug: frontmatter.slug ?? 'guithub',
  hasLandingPage,
  frontmatter: {
    type: 'project',
    slug: 'guithub',
    title: 'GuitHub',
    date: '2026-12-03',
    tagline: 'A guitar tuner.',
    role: 'Creator',
    status: 'live',
    url: 'https://guithub.org',
    kind: 'app',
    ...frontmatter,
  },
});

const me = { '@id': 'https://mikebifulco.com/#person' };

const entities = (projects: ProjectSummary[]): Json[] =>
  (generateProjectsStructuredData(projects) as Json).mainEntity.itemListElement;

describe('generateProjectsStructuredData', () => {
  const projects = [
    summary({
      slug: 'apis-you-wont-hate',
      title: "APIs You Won't Hate",
      url: 'https://apisyouwonthate.com',
      kind: 'organization',
      coverImagePublicId: 'projects/apis-you-wont-hate',
    }),
    summary(),
  ];
  const result = generateProjectsStructuredData(projects) as Json;

  it('describes the page as a collection listing the projects in order', () => {
    expect(result['@context']).toBe('https://schema.org');
    expect(result['@type']).toBe('CollectionPage');
    expect(result.url).toBe('https://mikebifulco.com/projects');
    expect(result.mainEntity['@type']).toBe('ItemList');
    expect(result.mainEntity.numberOfItems).toBe(2);
    expect(
      result.mainEntity.itemListElement.map((item: Json) => [
        item.position,
        item.item.name,
      ])
    ).toEqual([
      [1, "APIs You Won't Hate"],
      [2, 'GuitHub'],
    ]);
  });

  it('names me as founder of an organization, with its site and cover', () => {
    const [{ item }] = entities(projects);

    expect(item).toEqual({
      '@type': 'Organization',
      '@id': 'https://mikebifulco.com/projects#apis-you-wont-hate',
      name: "APIs You Won't Hate",
      description: 'A guitar tuner.',
      url: 'https://apisyouwonthate.com',
      image:
        'https://res.cloudinary.com/mikebifulco-com/image/upload/q_auto:eco,f_auto/projects/apis-you-wont-hate',
      founder: me,
    });
  });

  it('names me as creator of an app', () => {
    const [, { item }] = entities(projects);

    expect(item['@type']).toBe('CreativeWork');
    expect(item.additionalType).toBe('https://schema.org/WebApplication');
    expect(item.creator).toEqual(me);
    expect(item).not.toHaveProperty('image');
  });

  it('lists a free offer for a project that costs nothing to use', () => {
    const [{ item }] = entities([summary({ free: true })]);

    expect(item.offers).toEqual({
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    });
    expect(entities([summary()])[0].item).not.toHaveProperty('offers');
  });

  it('names me as contributor to a website', () => {
    const [{ item }] = entities([summary({ kind: 'website' })]);

    expect(item['@type']).toBe('WebSite');
    expect(item.contributor).toEqual(me);
  });

  it('falls back to a creative work with no url for an unreleased project', () => {
    const [{ item }] = entities([
      summary({ kind: undefined, url: undefined, status: 'in-progress' }),
    ]);

    expect(item['@type']).toBe('CreativeWork');
    expect(item).not.toHaveProperty('additionalType');
    expect(item.creator).toEqual(me);
    expect(item).not.toHaveProperty('url');
  });
});

describe('generateProjectPageStructuredData', () => {
  it('makes the project the main entity of its landing page', () => {
    const result = generateProjectPageStructuredData(summary({}, true)) as Json;

    expect(result['@type']).toBe('WebPage');
    expect(result.url).toBe('https://mikebifulco.com/projects/guithub');
    expect(result.mainEntity['@id']).toBe(
      'https://mikebifulco.com/projects#guithub'
    );
    expect(result.mainEntity['@type']).toBe('CreativeWork');
  });
});
