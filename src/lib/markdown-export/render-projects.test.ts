import type { Project } from '@lib/project-types';
import { describe, expect, it } from 'vitest';

import { renderMarkdownDocument } from './render-document';
import {
  renderProjectsIndex,
  toProjectExportDocument,
} from './render-projects';

const project = (
  frontmatter: Partial<Project['frontmatter']> = {},
  content = ''
): Project =>
  ({
    slug: frontmatter.slug ?? 'guithub',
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
      url: 'https://guithub.org',
      ...frontmatter,
    },
  }) as unknown as Project;

const poster = project({
  slug: 'poster',
  title: 'Poster',
  tagline: 'Not public yet.',
  status: 'in-progress',
  url: undefined,
});

describe('toProjectExportDocument', () => {
  it('opens the body with the role and a link to the live site', () => {
    const { content } = toProjectExportDocument(project({}, 'The body.\n'));

    expect(content).toBe(
      '**Role:** Creator\n\n[Visit GuitHub](https://guithub.org)\n\nThe body.\n'
    );
  });

  it('adds a status line for a project that is not live, and no link without a url', () => {
    const { content } = toProjectExportDocument({
      ...poster,
      content: 'Soon.',
    });

    expect(content).toBe(
      '**Role:** Creator\n\n**Status:** In progress\n\nSoon.'
    );
  });

  it('uses the tagline as the excerpt', () => {
    expect(toProjectExportDocument(project()).frontmatter.excerpt).toBe(
      'A guitar tuner.'
    );
  });
});

describe('a project with markup characters in its frontmatter', () => {
  const awkward = project(
    {
      title: 'Tune <it> {now} [beta]',
      role: 'Creator <solo>',
      url: 'https://example.com/a_(b)',
    },
    'The body.'
  );

  it('still renders, with the title as link text', async () => {
    const output = await renderMarkdownDocument(
      toProjectExportDocument(awkward),
      { canonicalUrl: 'https://mikebifulco.com/projects/guithub' }
    );

    expect(output).toContain('Creator');
    expect(output).toContain('solo');
    expect(output).toMatch(
      /\[Visit Tune .*beta.*\]\(https:\/\/example\.com\/a_%28b%29\)/
    );
    expect(output).toContain('The body.');
  });
});

describe('renderProjectsIndex', () => {
  const withPage = project({}, 'The body.');
  const output = renderProjectsIndex([withPage, poster]);

  it('opens with frontmatter pointing at the html page', () => {
    expect(output.startsWith("---\ntitle: 'Projects'\n")).toBe(true);
    expect(output).toContain('canonical: https://mikebifulco.com/projects\n');
    expect(output).toContain('\n# Projects\n');
  });

  it('lists the site and landing page of a project that has both', () => {
    expect(output).toContain(
      [
        '## GuitHub',
        '',
        'A guitar tuner.',
        '',
        '- Role: Creator',
        '- Status: Live',
        '- Website: https://guithub.org',
        '- Details: https://mikebifulco.com/projects/guithub',
      ].join('\n')
    );
  });

  it('lists neither for an unreleased project with no landing page', () => {
    const entry = output.slice(output.indexOf('## Poster'));

    expect(entry).toContain('- Status: In progress');
    expect(entry).not.toContain('Website');
    expect(entry).not.toContain('Details');
  });

  it('closes with the attribution line', () => {
    expect(output.trimEnd()).toMatch(
      /Written by Mike Bifulco\. Originally published at https:\/\/mikebifulco\.com\/projects$/
    );
  });
});
