import type { Project } from '@lib/project-types';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ProjectHeader } from './ProjectHeader';

const capture = vi.fn();

vi.mock('posthog-js', () => ({
  default: { capture: (...args: unknown[]) => capture(...args) },
}));

const frontmatter = (
  overrides: Partial<Project['frontmatter']> = {}
): Project['frontmatter'] => ({
  type: 'project',
  slug: 'guithub',
  title: 'GuitHub',
  date: '2026-12-03',
  tagline: 'A guitar tuner.',
  role: 'Creator',
  status: 'live',
  url: 'https://guithub.org',
  ...overrides,
});

describe('ProjectHeader', () => {
  beforeEach(() => capture.mockClear());

  it('prints the title as the page heading, with tagline and role', () => {
    render(<ProjectHeader frontmatter={frontmatter()} />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'GuitHub' })
    ).toBeInTheDocument();
    expect(screen.getByText('A guitar tuner.')).toBeInTheDocument();
    expect(screen.getByText('Creator')).toBeInTheDocument();
  });

  it('links to the live site with a followed link', () => {
    render(<ProjectHeader frontmatter={frontmatter()} />);

    const link = screen.getByRole('link', { name: /^Visit GuitHub/ });
    expect(link).toHaveAttribute('href', 'https://guithub.org');
    expect(link).toHaveAttribute('rel', 'noopener');
  });

  it('renders no link for a project without a url', () => {
    render(
      <ProjectHeader
        frontmatter={frontmatter({ url: undefined, status: 'in-progress' })}
      />
    );

    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getByText('In progress')).toBeInTheDocument();
  });

  it('reports an outbound click from the landing page', async () => {
    render(<ProjectHeader frontmatter={frontmatter()} />);

    await userEvent.click(screen.getByRole('link', { name: /^Visit GuitHub/ }));

    expect(capture).toHaveBeenCalledWith('project_link_clicked', {
      project: 'guithub',
      href: 'https://guithub.org',
      placement: 'landing',
    });
  });
});
