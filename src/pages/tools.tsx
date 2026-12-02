import type { NextPage } from 'next';
import type { Tool } from '../data/tools';
import posthog from 'posthog-js';

import { Heading } from '@components/Heading';
import { Image } from '@components/Image';
import Link from '@components/Link';
import { NewsletterSignup } from '@components/NewsletterSignup';
import SEO from '@components/seo';
import clsxm from '@utils/clsxm';
import { ogImageUrl } from '@utils/og';
import {
  featuredToolSlug,
  startHereSlugs,
  toolCategories,
  tools,
} from '../data/tools';

type ToolLinkPlacement = 'image' | 'title' | 'cta' | 'start_here' | 'list';

const trackClick = (tool: Tool, placement: ToolLinkPlacement) => () => {
  posthog.capture('tool_link_clicked', {
    tool: tool.slug,
    href: tool.href,
    placement,
    is_affiliate: tool.affiliate,
  });
};

/** Props for every outbound link to a tool: its picture, title, and button */
const outboundProps = (tool: Tool, placement: ToolLinkPlacement) => ({
  href: tool.href,
  target: '_blank',
  // see: https://developers.google.com/search/docs/essentials/spam-policies#link-spam
  rel: tool.affiliate ? 'sponsored noopener' : 'noopener',
  onClick: trackClick(tool, placement),
});

/**
 * lead: the featured tool, printed large beside its copy.
 * wide: the same side-by-side row at section scale, for a tool alone on a row.
 * card: picture over copy, in a grid.
 */
type ToolLayout = 'lead' | 'wide' | 'card';

type ToolEntryProps = { tool: Tool; layout?: ToolLayout; pink?: boolean };

const ToolVisual: React.FC<ToolEntryProps> = ({
  tool,
  layout = 'card',
  pink = false,
}) => {
  const lead = layout === 'lead';
  if (tool.imagePublicId) {
    return (
      <Link
        {...outboundProps(tool, 'image')}
        className="riso-plate mb-3 mr-3"
        aria-hidden
        tabIndex={-1}
      >
        <Image
          bare
          className="w-full"
          publicId={tool.imagePublicId}
          alt={tool.imageAlt ?? ''}
          height={630}
          width={1200}
          loading={lead ? 'eager' : 'lazy'}
          priority={lead}
          sizes={
            layout === 'card'
              ? '(max-width: 640px) 100vw, 540px'
              : '(max-width: 768px) 100vw, 640px'
          }
        />
      </Link>
    );
  }

  // No picture yet: a solid ink tile with the tool's name, like a zine insert
  return (
    <Link
      {...outboundProps(tool, 'image')}
      className={clsxm(
        'text-on-fill relative mb-3 mr-3 flex aspect-[1200/630] items-end overflow-hidden p-5 no-underline transition-colors duration-300 sm:p-6',
        pink
          ? 'bg-pink-fill hover:bg-blue-fill'
          : 'bg-blue-fill hover:bg-pink-fill'
      )}
      aria-hidden
      tabIndex={-1}
    >
      <span
        aria-hidden
        className="riso-halftone absolute inset-x-0 top-0 h-3 mix-blend-normal [background-size:6px_6px]"
      />
      <span className="text-on-fill text-balance font-futura text-[clamp(1.75rem,6vw,2.75rem)] font-bold uppercase leading-[0.95] tracking-[-0.02em]">
        {tool.name}
      </span>
    </Link>
  );
};

const ToolEntry: React.FC<ToolEntryProps> = ({
  tool,
  layout = 'card',
  pink = false,
}) => {
  const lead = layout === 'lead';
  const TitleTag = lead ? 'h2' : 'h3';

  return (
    <article
      id={tool.slug}
      className={clsxm(
        'scroll-mt-8',
        layout === 'lead' &&
          'grid items-center gap-x-12 gap-y-6 md:grid-cols-[1.35fr_1fr]',
        layout === 'wide' &&
          'grid items-center gap-x-10 gap-y-4 sm:grid-cols-2 lg:grid-cols-[1fr_1.35fr]',
        // Cards share the section grid's rows, so titles, copy, and buttons
        // line up across a row whatever the length of each description
        layout === 'card' && 'row-span-6 grid min-w-0 grid-rows-subgrid gap-y-3'
      )}
    >
      <ToolVisual tool={tool} layout={layout} pink={pink} />

      <div
        className={
          layout === 'card' ? 'contents' : 'flex flex-col items-start gap-3'
        }
      >
        <TitleTag
          className={clsxm(
            'm-0 text-balance font-futura font-bold',
            lead
              ? 'text-3xl leading-[1.05] tracking-[-0.02em] lg:text-4xl'
              : 'text-2xl leading-tight tracking-[-0.01em]'
          )}
        >
          <Link
            {...outboundProps(tool, 'title')}
            className="text-riso-blue hover:text-riso-pink hover:no-underline"
          >
            {tool.name}
          </Link>
        </TitleTag>

        <p className="m-0 max-w-[60ch] text-pretty font-serif text-lg leading-relaxed">
          {tool.description}
        </p>

        <p className="text-ink-muted m-0 max-w-[60ch] text-pretty font-futura text-sm font-bold">
          Best for {tool.bestFor}.
        </p>

        <Link
          {...outboundProps(tool, 'cta')}
          className="border-pink-fill bg-pink-fill text-on-fill hover:border-blue-fill hover:bg-blue-fill mt-1 inline-flex min-h-11 items-center justify-self-start border-2 px-4 py-2 font-futura text-[0.8rem] font-bold uppercase tracking-[0.1em] no-underline transition-colors hover:no-underline"
        >
          {tool.cta}
          <span aria-hidden className="ml-2">
            &rarr;
          </span>
          <span className="sr-only"> (opens in a new tab)</span>
        </Link>

        {tool.readMore && (
          <p className="text-ink-muted m-0 font-futura text-sm font-bold">
            I wrote about it:{' '}
            <Link href={tool.readMore.href}>{tool.readMore.label}</Link>
          </p>
        )}
      </div>
    </article>
  );
};

/**
 * Three columns only when that fills the rows; two or four tools sit two-up
 * so no tool is left alone on a row.
 */
const threeUp = (count: number) => count % 3 === 0 || count > 4;

const ToolsPage: NextPage = () => {
  const featured = tools.find((tool) => tool.slug === featuredToolSlug);
  const startHere = startHereSlugs.flatMap(
    (slug) => tools.find((tool) => tool.slug === slug) ?? []
  );
  // Affiliate tools get picture cards; the rest go in the text list
  const sections = toolCategories
    .map((category) => ({
      category,
      tools: tools.filter(
        (tool) =>
          tool.category === category && tool !== featured && tool.affiliate
      ),
    }))
    .filter((section) => section.tools.length > 0);
  const alsoUsed = tools.filter((tool) => tool !== featured && !tool.affiliate);

  // Alternate the two inks across every tile on the page, not per section
  let tileCount = 0;

  return (
    <>
      <SEO
        image={ogImageUrl('tools')}
        title="Tools I love"
        canonical="/tools"
        description="The tools I use to build products, write Tiny Improvements, and stay in flow - with a few affiliate links for the ones I recommend most."
      />
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-16 md:gap-20">
        <header className="flex flex-col gap-5">
          <Heading
            as="h1"
            className="m-0 max-w-[18ch] p-0 text-[clamp(2.25rem,6vw,4.5rem)] leading-[0.98] tracking-[-0.02em] md:text-[clamp(2.25rem,6vw,4.5rem)]"
          >
            <span className="riso-mis" data-text="Tools I love">
              Tools I love
            </span>
          </Heading>
          <p className="text-ink-muted m-0 max-w-[54ch] text-pretty font-serif text-xl leading-snug md:text-2xl">
            The best tools find their way into my workflow without much hassle.
            These are the ones that stuck: I use them to build products, write
            this newsletter, and stay in flow.
          </p>
          <p className="text-ink-muted m-0 font-futura text-sm font-bold">
            Some of these are affiliate links.{' '}
            <a href="#affiliate-disclosure">What that means</a>
          </p>
        </header>

        {startHere.length > 0 && (
          <section aria-labelledby="start-here" className="flex flex-col gap-5">
            <h2
              id="start-here"
              className="text-ink m-0 font-futura text-xl font-bold tracking-[-0.01em]"
            >
              Short on time? Start with these.
            </h2>
            <ul className="m-0 grid list-none gap-x-8 gap-y-5 p-0 sm:grid-cols-3">
              {startHere.map((tool) => (
                <li
                  key={tool.slug}
                  className="border-riso-blue m-0 flex flex-col gap-1 border-t-2 pt-3"
                >
                  <Link
                    {...outboundProps(tool, 'start_here')}
                    className="text-riso-blue hover:text-riso-pink font-futura text-2xl font-bold leading-tight tracking-[-0.01em] hover:no-underline"
                  >
                    {tool.name}
                    <span aria-hidden className="ml-2">
                      &rarr;
                    </span>
                    <span className="sr-only"> (opens in a new tab)</span>
                  </Link>
                  <p className="m-0 text-pretty font-serif text-base leading-snug">
                    Best for {tool.bestFor}.
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {featured && <ToolEntry tool={featured} layout="lead" />}

        {sections.map((section) => (
          <section key={section.category} className="flex flex-col gap-8">
            <h2 className="border-riso-blue text-riso-blue m-0 border-b-2 pb-2 font-futura text-3xl font-bold tracking-[-0.01em]">
              {section.category}
            </h2>
            <div
              className={clsxm(
                'grid gap-x-8 gap-y-12',
                section.tools.length > 1 && 'sm:grid-cols-2',
                threeUp(section.tools.length) && 'lg:grid-cols-3'
              )}
            >
              {section.tools.map((tool) => (
                <ToolEntry
                  key={tool.slug}
                  tool={tool}
                  layout={section.tools.length === 1 ? 'wide' : 'card'}
                  pink={!tool.imagePublicId ? tileCount++ % 2 === 1 : undefined}
                />
              ))}
            </div>
          </section>
        ))}

        {alsoUsed.length > 0 && (
          <section aria-labelledby="also-used" className="flex flex-col gap-2">
            <h2
              id="also-used"
              className="border-riso-blue text-riso-blue m-0 border-b-2 pb-2 font-futura text-3xl font-bold tracking-[-0.01em]"
            >
              Also in my stack
            </h2>
            <ul className="m-0 list-none p-0">
              {alsoUsed.map((tool) => (
                <li
                  key={tool.slug}
                  id={tool.slug}
                  className="border-riso-blue/30 m-0 grid scroll-mt-8 gap-x-8 gap-y-1 border-b py-5 md:grid-cols-[12rem_1fr]"
                >
                  <Link
                    {...outboundProps(tool, 'list')}
                    className="text-riso-blue hover:text-riso-pink font-futura text-xl font-bold leading-tight hover:no-underline"
                  >
                    {tool.name}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </Link>
                  <div className="flex flex-col gap-2">
                    <p className="m-0 max-w-[68ch] text-pretty font-serif text-lg leading-relaxed">
                      {tool.description}
                    </p>
                    {tool.readMore && (
                      <p className="text-ink-muted m-0 font-futura text-sm font-bold">
                        I wrote about it:{' '}
                        <Link href={tool.readMore.href}>
                          {tool.readMore.label}
                        </Link>
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        <NewsletterSignup variant="band" source="tools-page" />

        <aside
          id="affiliate-disclosure"
          aria-label="Affiliate disclosure"
          className="border-riso-pink bg-tint-pink text-ink scroll-mt-8 border-y-2 px-5 py-4"
        >
          <p className="m-0 max-w-[68ch] text-pretty font-serif text-lg leading-relaxed">
            <b className="font-futura">A note on affiliate links.</b> Some of
            the links on this page are affiliate or referral links, and others
            may become one later. If you sign up through one, I may earn a
            commission or a credit, at no extra cost to you. I only list tools I
            use and would recommend anyway. Read more about how I handle{' '}
            <Link href="/integrity">sponsorships and transparency</Link>.
          </p>
        </aside>
      </div>
    </>
  );
};

export default ToolsPage;
