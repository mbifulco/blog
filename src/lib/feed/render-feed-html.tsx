/* eslint-disable @next/next/no-img-element -- feed readers need plain <img> tags */
import type { ComponentProps, FC, PropsWithChildren, ReactNode } from 'react';
import type { MDXComponents } from 'mdx/types';
import { MDXRemote } from 'next-mdx-remote';
import { renderToStaticMarkup } from 'react-dom/server';

import { embedLinks } from '@lib/embed-links';
import { droppedComponents } from '@lib/markdown-export/component-handlers';
import { getCloudinaryImageUrl } from '@utils/images';
import { serialize } from '@utils/mdx';

type HastNode = {
  data?: { _mdxExplicitJsx?: boolean };
  children?: HastNode[];
};

/**
 * MDX leaves lowercase tags written as JSX (`<img />`, `<a>`) alone instead of
 * swapping in our components. Clearing its marker makes them go through the
 * same components as their Markdown equivalents.
 */
const rehypeMapLiteralTags = () => (tree: HastNode) => {
  const visit = (node: HastNode) => {
    if (node.data?._mdxExplicitJsx) node.data._mdxExplicitJsx = false;
    node.children?.forEach(visit);
  };
  visit(tree);
};

/** Feed readers have no reliable base URL, so every link must be absolute. */
const toAbsoluteUrl = (url: string | undefined, baseUrl: string) => {
  if (!url || !URL.canParse(url, baseUrl)) return url;
  return URL.canParse(url) ? url : new URL(url, baseUrl).toString();
};

const Nothing = () => null;

const Quote: FC<PropsWithChildren<{ author?: string }>> = ({
  author,
  children,
}) => (
  <blockquote>
    {children}
    {author && (
      <p>
        <cite>{author}</cite>
      </p>
    )}
  </blockquote>
);

// Readers strip embed scripts, so link to the original instead.
const embedComponents: MDXComponents = Object.fromEntries(
  Object.entries(embedLinks).map(([name, resolve]) => [
    name,
    (props: Record<string, string | undefined>) => {
      const link = resolve(props);
      return link ? (
        <p>
          <a href={link.url}>{link.label}</a>
        </p>
      ) : null;
    },
  ])
);

// Shared with the Markdown export. SponsoredSection is on that list too, but
// `feedComponents` overrides it because ads stay in the feed.
const omittedComponents: MDXComponents = Object.fromEntries(
  [...droppedComponents].map((name) => [name, Nothing])
);

type FeedImageProps = {
  publicId?: string;
  src?: string;
  alt?: string;
  caption?: ReactNode;
};

// Every image is lazy because React otherwise emits a preload <link> for it.
const FeedImage: FC<FeedImageProps> = ({ publicId, src, alt, caption }) => {
  const url = publicId ? getCloudinaryImageUrl(publicId) : src;
  if (!url) return null;

  return (
    <figure>
      <img src={url} alt={alt ?? ''} loading="lazy" />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
};

type FeedSponsorProps = PropsWithChildren<{
  sponsorName: string;
  href: string;
  CTAtext: string;
  imagePublicId?: string;
}>;

const FeedSponsor: FC<FeedSponsorProps> = ({
  sponsorName,
  href,
  CTAtext,
  imagePublicId,
  children,
}) => (
  <aside>
    <hr />
    <p>
      <strong>Sponsored by {sponsorName}</strong>
    </p>
    {imagePublicId && (
      <p>
        <a href={href} rel="sponsored">
          <img
            src={getCloudinaryImageUrl(imagePublicId)}
            alt={`Sponsored by ${sponsorName}`}
            loading="lazy"
          />
        </a>
      </p>
    )}
    {children}
    <p>
      <a href={href} rel="sponsored">
        {CTAtext}
      </a>
    </p>
    <hr />
  </aside>
);

/**
 * Plain-HTML stand-ins for the site's MDX components. Anything a post can use
 * needs an entry here; `render-feed-html.test.ts` renders all content to check.
 */
const feedComponents = (baseUrl: string): MDXComponents => {
  const Anchor = ({ href, ...props }: ComponentProps<'a'>) => (
    <a {...props} href={toAbsoluteUrl(href, baseUrl)} />
  );

  return {
    ...embedComponents,
    ...omittedComponents,

    a: Anchor,
    Link: Anchor,
    img: ({ src, alt, ...props }: ComponentProps<'img'>) => (
      <img
        {...props}
        src={typeof src === 'string' ? toAbsoluteUrl(src, baseUrl) : undefined}
        alt={alt ?? ''}
        loading="lazy"
      />
    ),
    script: Nothing,

    Image: FeedImage,
    OrtonEffectImage: FeedImage,
    Aside: ({ children }: PropsWithChildren) => <Quote>{children}</Quote>,
    PullQuote: Quote,
    Highlight: ({ children }: PropsWithChildren) => <mark>{children}</mark>,
    // Buttons in posts are only decoration; the space keeps neighbors apart.
    Button: ({ children }: PropsWithChildren) => <span>{children} </span>,
    FAQ: ({
      heading = 'Frequently asked questions',
      children,
    }: PropsWithChildren<{ heading?: string }>) => (
      <>
        <h2>{heading}</h2>
        {children}
      </>
    ),
    FAQItem: ({
      question,
      children,
    }: PropsWithChildren<{ question: string }>) => (
      <>
        <h3>{question}</h3>
        {children}
      </>
    ),
    SponsoredSection: FeedSponsor,
  };
};

/**
 * Renders an MDX body to standalone HTML for the RSS feed. `url` is the
 * document's canonical URL, which relative links are resolved against.
 */
export const renderFeedHtml = async (
  content: string,
  url: string
): Promise<string> => {
  const source = await serialize(content, {
    rehypePlugins: [rehypeMapLiteralTags],
  });

  return renderToStaticMarkup(
    <MDXRemote {...source} components={feedComponents(url)} />
  );
};
