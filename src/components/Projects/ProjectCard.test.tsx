import type { ProjectSummary } from '@lib/project-types';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ProjectCard } from './ProjectCard';

const capture = vi.fn();

vi.mock('posthog-js', () => ({
  default: { capture: (...args: unknown[]) => capture(...args) },
}));

const summary = (
  frontmatter: Partial<ProjectSummary['frontmatter']> = {},
  hasLandingPage = false
): ProjectSummary => ({
  slug: 'guithub',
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
    ...frontmatter,
  },
});

describe('ProjectCard', () => {
  beforeEach(() => capture.mockClear());

  it('links the title to the live site when there is no landing page', () => {
    render(<ProjectCard project={summary()} position={1} />);

    const link = screen.getByRole('link', { name: /^GuitHub/ });
    expect(link).toHaveAttribute('href', 'https://guithub.org');
    expect(link).toHaveAttribute('rel', 'noopener');
  });

  it('links the title to the landing page and adds a visit link', () => {
    render(<ProjectCard project={summary({}, true)} position={1} />);

    expect(screen.getByRole('link', { name: 'GuitHub' })).toHaveAttribute(
      'href',
      '/projects/guithub'
    );
    expect(
      screen.getByRole('link', { name: /^Visit GuitHub/ })
    ).toHaveAttribute('href', 'https://guithub.org');
  });

  it('renders no link for an unreleased project without a landing page', () => {
    render(
      <ProjectCard
        project={summary({ url: undefined, status: 'in-progress' })}
        position={1}
      />
    );

    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getByText('In progress')).toBeInTheDocument();
  });

  it('shows no status label for a live project', () => {
    render(<ProjectCard project={summary()} position={1} />);

    expect(screen.queryByText('Live')).toBeNull();
  });

  it('pairs the entry with a name tile that follows the title link, hidden from assistive tech', () => {
    const { container } = render(
      <ProjectCard project={summary()} position={1} />
    );

    const tile = container.querySelector('a[aria-hidden="true"]');
    expect(tile).toHaveAttribute('href', 'https://guithub.org');
    expect(tile).toHaveAttribute('tabindex', '-1');
    expect(tile).toHaveTextContent('GuitHub');
  });

  it('shows the cover image in place of the tile when the project has one', () => {
    const { container } = render(
      <ProjectCard
        project={summary({ coverImagePublicId: 'projects/guithub' })}
        position={1}
      />
    );

    expect(container.querySelector('img')).toHaveAttribute(
      'src',
      expect.stringContaining('projects/guithub')
    );
  });

  it('gives an unlinked project a tile that is not a link', () => {
    const { container } = render(
      <ProjectCard
        project={summary({ url: undefined, status: 'in-progress' })}
        position={1}
      />
    );

    expect(container.querySelector('a')).toBeNull();
    expect(container.querySelector('[data-project-visual]')).toHaveTextContent(
      'GuitHub'
    );
  });

  it('shows the tagline and role', () => {
    render(<ProjectCard project={summary()} position={1} />);

    expect(screen.getByText('A guitar tuner.')).toBeInTheDocument();
    expect(screen.getByText('Creator')).toBeInTheDocument();
  });

  describe('featured', () => {
    it('adds a visit link even when the title already goes to the live site', () => {
      render(<ProjectCard project={summary()} position={1} featured />);

      expect(
        screen.getByRole('link', { name: /^Visit GuitHub/ })
      ).toHaveAttribute('href', 'https://guithub.org');
    });

    it('has no visit link for a project without a url', () => {
      render(
        <ProjectCard
          project={summary({ url: undefined, status: 'in-progress' })}
          position={1}
          featured
        />
      );

      expect(screen.queryByRole('link')).toBeNull();
    });

    it('keeps the same heading level as the rest of the list', () => {
      render(<ProjectCard project={summary()} position={1} featured />);

      expect(
        screen.getByRole('heading', { level: 2, name: /^GuitHub/ })
      ).toBeInTheDocument();
    });
  });

  it('reports an outbound click with the project and its position', async () => {
    render(<ProjectCard project={summary()} position={3} />);

    await userEvent.click(screen.getByRole('link', { name: /^GuitHub/ }));

    expect(capture).toHaveBeenCalledWith('project_link_clicked', {
      project: 'guithub',
      href: 'https://guithub.org',
      placement: 'index',
      position: 3,
    });
  });
});
