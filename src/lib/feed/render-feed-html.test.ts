import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { describe, expect, it } from 'vitest';

import { renderFeedHtml } from './render-feed-html';

const URL = 'https://mikebifulco.com/posts/example';

const render = (lines: string[]) => renderFeedHtml(lines.join('\n'), URL);

describe('renderFeedHtml', () => {
  it('renders markdown as HTML', async () => {
    const html = await render(['## Hello', '', 'Some **words**.']);

    expect(html).toContain('<h2 id="hello">Hello</h2>');
    expect(html).toContain('<p>Some <strong>words</strong>.</p>');
  });

  it('renders a SponsoredSection as a labelled ad', async () => {
    const html = await render([
      '<SponsoredSection sponsorName="Acme" CTAtext="Try it" href="https://acme.test">',
      '',
      '### Buy Acme',
      '',
      '</SponsoredSection>',
    ]);

    expect(html).not.toContain('SponsoredSection');
    expect(html).toContain('Sponsored by Acme');
    expect(html).toContain('<h3 id="buy-acme">Buy Acme</h3>');
    expect(html).toContain(
      '<a href="https://acme.test" rel="sponsored">Try it</a>'
    );
  });

  it('makes relative links and images absolute', async () => {
    const html = await render([
      '[tools](/tools#posthog) and [below](#more) and [mail](mailto:a@b.test)',
      '',
      '<a href="/shop">shop</a>',
      '',
      '![cat](/favicon-32x32.png)',
    ]);

    expect(html).toContain('href="https://mikebifulco.com/tools#posthog"');
    expect(html).toContain(`href="${URL}#more"`);
    expect(html).toContain('href="mailto:a@b.test"');
    expect(html).toContain('href="https://mikebifulco.com/shop"');
    expect(html).toContain('src="https://mikebifulco.com/favicon-32x32.png"');
  });

  it('keeps JSX captions and does not emit preload links', async () => {
    const html = await render([
      '<Image publicId="a/b" alt="A cat" caption={<Link href="/cat">Cat</Link>} />',
      '',
      '<img src="https://x.test/a.png" alt="x" />',
    ]);

    expect(html).toContain('https://res.cloudinary.com/');
    expect(html).toContain(
      '<figcaption><a href="https://mikebifulco.com/cat">Cat</a></figcaption>'
    );
    expect(html).not.toContain('<link');
  });

  it('shows JSX in code blocks as escaped text', async () => {
    const html = await render(['```jsx', '<Image publicId="x" />', '```']);

    expect(html).toContain('&lt;Image publicId=');
  });

  it('renders every post and newsletter without leftover components', async () => {
    const failures: Record<string, string> = {};

    for (const section of ['posts', 'newsletters']) {
      const directory = path.join(process.cwd(), 'src', 'data', section);
      for (const file of fs.readdirSync(directory)) {
        if (!file.endsWith('.mdx')) continue;
        const { content } = matter(
          fs.readFileSync(path.join(directory, file), 'utf8')
        );
        try {
          const html = await renderFeedHtml(content, URL);
          const document = new DOMParser().parseFromString(html, 'text/html');
          const leftover = document.querySelector(
            'script, link, [href^="/"], [href^="#"], [src^="/"]'
          );
          if (!html) failures[file] = 'empty';
          if (leftover) failures[file] = leftover.outerHTML;
          if (/<[A-Z]/.test(html)) failures[file] = 'unrendered component';
        } catch (error) {
          failures[file] = String(error);
        }
      }
    }

    expect(
      failures,
      'Add missing components to feedComponents in src/lib/feed/render-feed-html.tsx'
    ).toEqual({});
  }, 60_000);
});
