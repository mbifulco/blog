import type { MarkdownDocument } from '@data/content-types';
import { describe, expect, it } from 'vitest';

import {
  assertProjectFrontmatter,
  hasLandingPage,
  projectPath,
  sortProjects,
  statusLabel,
  toProjectSummary,
} from './project-types';

const doc = (overrides: Record<string, unknown> = {}, content = '') =>
  ({
    slug: 'guithub',
    content,
    source: {},
    frontmatter: {
      type: 'project',
      slug: 'guithub',
      title: 'GuitHub',
      date: 'Thu, 03 Dec 2026 00:00:00 GMT',
      tagline: 'A guitar tuner.',
      role: 'Creator',
      status: 'live',
      ...overrides,
    },
  }) as unknown as MarkdownDocument;

describe('hasLandingPage', () => {
  it('treats a whitespace-only body as no landing page', () => {
    expect(hasLandingPage({ content: ' \n\n\t' })).toBe(false);
  });

  it('is true for a written body', () => {
    expect(hasLandingPage({ content: 'Hello.' })).toBe(true);
  });
});

describe('assertProjectFrontmatter', () => {
  it('rejects a missing tagline, naming the slug and field', () => {
    expect(() => assertProjectFrontmatter(doc({ tagline: undefined }))).toThrow(
      /guithub.*tagline/
    );
  });

  it('rejects a missing role', () => {
    expect(() => assertProjectFrontmatter(doc({ role: '  ' }))).toThrow(
      /guithub.*role/
    );
  });

  it('rejects an unknown status', () => {
    expect(() => assertProjectFrontmatter(doc({ status: 'beta' }))).toThrow(
      /guithub.*status/
    );
  });

  it('rejects a url without http(s)', () => {
    expect(() => assertProjectFrontmatter(doc({ url: 'guithub.org' }))).toThrow(
      /guithub.*url/
    );
  });

  it('rejects a non-numeric order', () => {
    expect(() => assertProjectFrontmatter(doc({ order: 'first' }))).toThrow(
      /guithub.*order/
    );
  });

  it('accepts a valid project with no url', () => {
    expect(() => assertProjectFrontmatter(doc())).not.toThrow();
  });
});

describe('sortProjects', () => {
  const project = (slug: string, order: number | undefined, date: string) => ({
    slug,
    frontmatter: { order, date },
  });

  it('sorts by order, then newest first, unordered last', () => {
    const input = [
      project('none-old', undefined, '2025-01-01'),
      project('two', 2, '2025-01-01'),
      project('none-new', undefined, '2026-01-01'),
      project('one', 1, '2024-01-01'),
    ];

    expect(sortProjects(input).map((entry) => entry.slug)).toEqual([
      'one',
      'two',
      'none-new',
      'none-old',
    ]);
  });

  it('leaves its input untouched', () => {
    const input = [
      project('b', 2, '2025-01-01'),
      project('a', 1, '2025-01-01'),
    ];
    sortProjects(input);
    expect(input.map((entry) => entry.slug)).toEqual(['b', 'a']);
  });
});

describe('statusLabel', () => {
  it('labels each status', () => {
    expect(statusLabel('live')).toBe('Live');
    expect(statusLabel('in-progress')).toBe('In progress');
    expect(statusLabel('retired')).toBe('Retired');
  });
});

describe('toProjectSummary', () => {
  it('carries frontmatter and whether a landing page exists, not the body', () => {
    const project = doc({}, 'A body.');
    assertProjectFrontmatter(project);

    expect(toProjectSummary(project)).toEqual({
      slug: 'guithub',
      frontmatter: project.frontmatter,
      hasLandingPage: true,
    });
  });
});

describe('projectPath', () => {
  it('builds the landing page path', () => {
    expect(projectPath('guithub')).toBe('/projects/guithub');
  });
});

describe('assertProjectFrontmatter kind', () => {
  it('rejects an unknown kind', () => {
    expect(() => assertProjectFrontmatter(doc({ kind: 'startup' }))).toThrow(
      /guithub.*kind/
    );
  });

  it('rejects a free flag that is not a boolean', () => {
    expect(() => assertProjectFrontmatter(doc({ free: 'yes' }))).toThrow(
      /guithub.*free/
    );
  });

  it('accepts a known kind', () => {
    expect(() => assertProjectFrontmatter(doc({ kind: 'app' }))).not.toThrow();
  });
});
