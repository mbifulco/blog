import { beforeEach, describe, expect, it, vi } from 'vitest';

import relatedPostsData from '@data/generated/relatedPosts.json';

const getPostBySlug = vi.fn();
const getAllPosts = vi.fn();
const getNewsletterBySlug = vi.fn();
const getAllNewsletters = vi.fn();

vi.mock('@lib/blog', () => ({
  getPostBySlug: (slug: string) => getPostBySlug(slug),
  getAllPosts: () => getAllPosts(),
}));

vi.mock('@lib/newsletters', () => ({
  getNewsletterBySlug: (slug: string) => getNewsletterBySlug(slug),
  getAllNewsletters: () => getAllNewsletters(),
}));

const getProjectBySlug = vi.fn();
const getProjectsWithLandingPages = vi.fn();

vi.mock('@lib/projects', () => ({
  getProjectBySlug: (slug: string) => getProjectBySlug(slug),
  getProjectsWithLandingPages: () => getProjectsWithLandingPages(),
}));

const getWorkBySlug = vi.fn();
const getAllWork = vi.fn();

vi.mock('@lib/work', () => ({
  getWorkBySlug: (slug: string) => getWorkBySlug(slug),
  getAllWork: () => getAllWork(),
}));

vi.mock('next/server', () => ({
  after: (fn: () => void) => fn(),
}));

vi.mock('@server/logging/otel-logs', () => ({
  flushLogs: vi.fn(),
}));

const { GET, generateStaticParams } = await import('./route');

const post = {
  slug: 'all-about-ch',
  content: 'Body text.\n',
  source: {},
  tableOfContents: [],
  frontmatter: {
    type: 'post',
    slug: 'all-about-ch',
    title: 'All about ch',
    date: 'Fri, 17 May 2019 00:00:00 GMT',
    published: true,
  },
};

const project = {
  slug: 'guithub',
  content: 'I built a tuner.\n',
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
  },
};

const work = {
  slug: 'a-talk',
  content: 'Slides <Aside>soon</Aside>.\n',
  source: {},
  frontmatter: {
    type: 'article',
    slug: 'a-talk',
    title: 'A talk',
    date: 'Tue, 03 Mar 2026 00:00:00 GMT',
    kind: 'talk',
    excerpt: 'About {braces} & <tags>.',
    venue: 'A Conf',
    url: 'https://www.youtube.com/watch?v=abc123',
  },
};

const request = () => new Request('https://mikebifulco.com');

describe('markdown route handler', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getPostBySlug.mockResolvedValue(post);
    getAllPosts.mockResolvedValue([post]);
    getNewsletterBySlug.mockResolvedValue(post);
    getAllNewsletters.mockResolvedValue([]);
    getProjectBySlug.mockResolvedValue(project);
    getProjectsWithLandingPages.mockResolvedValue([project]);
    getWorkBySlug.mockResolvedValue(work);
    getAllWork.mockResolvedValue([work]);
  });

  it('returns markdown for a known post', async () => {
    const response = await GET(request(), {
      params: Promise.resolve({ type: 'posts', slug: 'all-about-ch' }),
    });

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('text/markdown');
    await expect(response.text()).resolves.toContain('# All about ch');
  });

  it('points the canonical field at the html url', async () => {
    const response = await GET(request(), {
      params: Promise.resolve({ type: 'posts', slug: 'all-about-ch' }),
    });

    await expect(response.text()).resolves.toContain(
      'canonical: https://mikebifulco.com/posts/all-about-ch'
    );
  });

  it('sends a canonical link header pointing at the html page', async () => {
    const response = await GET(request(), {
      params: Promise.resolve({ type: 'posts', slug: 'all-about-ch' }),
    });

    expect(response.headers.get('link')).toBe(
      '<https://mikebifulco.com/posts/all-about-ch>; rel="canonical"'
    );
  });

  it('closes the document with an attribution line', async () => {
    const response = await GET(request(), {
      params: Promise.resolve({ type: 'posts', slug: 'all-about-ch' }),
    });

    await expect(response.text()).resolves.toContain(
      'Written by Mike Bifulco. Originally published at https://mikebifulco.com/posts/all-about-ch'
    );
  });

  it('404s for an unknown content type', async () => {
    const response = await GET(request(), {
      params: Promise.resolve({ type: 'recipes', slug: 'all-about-ch' }),
    });

    expect(response.status).toBe(404);
  });

  it('404s when the loader throws for an unknown slug', async () => {
    getPostBySlug.mockRejectedValue(new Error('File not found'));

    const response = await GET(request(), {
      params: Promise.resolve({ type: 'posts', slug: 'nope' }),
    });

    expect(response.status).toBe(404);
  });

  it('404s for a draft', async () => {
    getPostBySlug.mockResolvedValue({
      ...post,
      frontmatter: { ...post.frontmatter, published: false },
    });

    const response = await GET(request(), {
      params: Promise.resolve({ type: 'posts', slug: 'all-about-ch' }),
    });

    expect(response.status).toBe(404);
  });

  it('returns markdown for a project with a landing page', async () => {
    const response = await GET(request(), {
      params: Promise.resolve({ type: 'projects', slug: 'guithub' }),
    });
    const body = await response.text();

    expect(response.status).toBe(200);
    expect(body).toContain('# GuitHub');
    expect(body).toContain(
      'canonical: https://mikebifulco.com/projects/guithub'
    );
    expect(body).toContain('[Visit GuitHub](https://guithub.org)');
    expect(body).toContain('I built a tuner.');
  });

  it('404s for a project with an empty body', async () => {
    getProjectBySlug.mockResolvedValue({ ...project, content: '\n' });

    const response = await GET(request(), {
      params: Promise.resolve({ type: 'projects', slug: 'guithub' }),
    });

    expect(response.status).toBe(404);
  });

  it('gives a project no related posts, even when its slug matches a post', async () => {
    const [postSlug] = Object.keys(relatedPostsData.relatedContent);
    getProjectBySlug.mockResolvedValue({ ...project, slug: postSlug });

    const response = await GET(request(), {
      params: Promise.resolve({ type: 'projects', slug: postSlug }),
    });

    await expect(response.text()).resolves.not.toContain(
      '## More from mikebifulco.com'
    );
  });

  it('credits the original of work published elsewhere', async () => {
    const response = await GET(request(), {
      params: Promise.resolve({ type: 'work', slug: 'a-talk' }),
    });
    const body = await response.text();

    expect(response.headers.get('link')).toBe(
      '<https://www.youtube.com/watch?v=abc123>; rel="canonical"'
    );
    expect(body).toContain('canonical: https://www.youtube.com/watch?v=abc123');
    expect(body).toContain('**Appeared on:** A Conf');
    expect(body).toContain(
      '[See the talk](https://www.youtube.com/watch?v=abc123)'
    );
    expect(body).toContain(
      'Collected by Mike Bifulco at https://mikebifulco.com/work/a-talk.'
    );
    expect(body).not.toContain('Written by');
    await expect(generateStaticParams()).resolves.toContainEqual({
      type: 'work',
      slug: 'a-talk',
    });
  });

  it('enumerates params for projects with landing pages', async () => {
    const params = await generateStaticParams();

    expect(params).toContainEqual({ type: 'projects', slug: 'guithub' });
  });

  it('enumerates params for posts and newsletters', async () => {
    getAllNewsletters.mockResolvedValue([{ ...post, slug: 'a-newsletter' }]);

    const params = await generateStaticParams();

    expect(params).toContainEqual({ type: 'posts', slug: 'all-about-ch' });
    expect(params).toContainEqual({ type: 'newsletter', slug: 'a-newsletter' });
  });
});
