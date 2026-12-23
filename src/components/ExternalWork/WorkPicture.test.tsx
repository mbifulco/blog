import type { Work } from '@lib/work-types';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { WorkPicture } from './WorkPicture';

vi.mock('@components/Image', () => ({
  Image: ({ publicId, alt }: { publicId: string; alt: string }) => (
    <img data-testid="cover" src={publicId} alt={alt} />
  ),
}));

const frontmatter = (overrides: Partial<Work['frontmatter']> = {}) => ({
  type: 'article',
  slug: 'a-story',
  title: 'A story',
  excerpt: 'About things.',
  date: '2026-01-31',
  kind: 'press' as const,
  url: 'https://example.com/story',
  ...overrides,
});

describe('WorkPicture', () => {
  it('prefers the cover, described only on the large version', () => {
    const cover = frontmatter({
      coverImagePublicId: 'work/cover',
      coverImageAlt: 'A slide',
    });
    const { rerender } = render(<WorkPicture frontmatter={cover} large />);
    expect(screen.getByTestId('cover')).toHaveAttribute('alt', 'A slide');

    rerender(<WorkPicture frontmatter={cover} />);
    expect(screen.getByTestId('cover')).toHaveAttribute('alt', '');
  });

  it('uses the thumbnail of a YouTube video', () => {
    const { container } = render(
      <WorkPicture
        frontmatter={frontmatter({ url: 'https://youtu.be/abc123' })}
      />
    );
    expect(container.querySelector('img')).toHaveAttribute(
      'src',
      'https://i.ytimg.com/vi/abc123/hqdefault.jpg'
    );
  });

  it('names the venue on a tile, or the type without one', () => {
    const { rerender } = render(
      <WorkPicture frontmatter={frontmatter({ venue: 'Forbes' })} />
    );
    expect(screen.getByText('Forbes')).toBeInTheDocument();

    rerender(<WorkPicture frontmatter={frontmatter()} />);
    expect(screen.getByText('Press')).toBeInTheDocument();
  });

  it('marks videos as playable in lists, but not on their own page', () => {
    const video = frontmatter({ kind: 'talk', url: 'https://vimeo.com/123' });
    const { rerender } = render(<WorkPicture frontmatter={video} />);
    expect(screen.getByTestId('play-badge')).toBeInTheDocument();

    rerender(<WorkPicture frontmatter={video} large />);
    expect(screen.queryByTestId('play-badge')).not.toBeInTheDocument();

    rerender(<WorkPicture frontmatter={frontmatter()} />);
    expect(screen.queryByTestId('play-badge')).not.toBeInTheDocument();
  });
});
