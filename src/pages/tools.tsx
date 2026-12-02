import type { NextPage } from 'next';
import type { Tool } from '../data/tools';
import { useEffect, useRef } from 'react';
import posthog from 'posthog-js';

import { Heading } from '@components/Heading';
import { Image } from '@components/Image';
import Link from '@components/Link';
import { NewsletterSignup } from '@components/NewsletterSignup';
import SEO from '@components/seo';
import clsxm from '@utils/clsxm';
import { ogImageUrl } from '@utils/og';
import { featuredToolSlug, toolCategories, tools } from '../data/tools';

type ToolLinkPlacement = 'image' | 'title' | 'cta';

/**
 * lead: the featured tool, printed large beside its copy.
 * wide: the same side-by-side row at section scale, for a tool alone on a row.
 * card: picture over copy, in a grid.
 */
type ToolLayout = 'lead' | 'wide' | 'card';

/** Where a tool sits on the page; sent with every analytics event */
type ToolSlot = {
  /** Section heading, or "lead" for the featured tool */
  section: string;
  /** 1-based reading order across the whole page */
  position: number;
  layout: ToolLayout;
};

const eventProps = (tool: Tool, slot: ToolSlot) => ({
  tool: tool.slug,
  is_affiliate: tool.affiliate,
  ...slot,
});

/** Props for every outbound link to a tool: its picture, title, and button */
const outboundProps = (
  tool: Tool,
  slot: ToolSlot,
  placement: ToolLinkPlacement
) => ({
  href: tool.href,
  target: '_blank',
  // see: https://developers.google.com/search/docs/essentials/spam-policies#link-spam
  rel: tool.affiliate ? 'sponsored noopener' : 'noopener',
  onClick: () => {
    posthog.capture('tool_link_clicked', {
      ...eventProps(tool, slot),
      href: tool.href,
      placement,
      cta_label: tool.cta,
    });
  },
});

/** Reports `tool_viewed` the first time half of the tool's entry is on screen */
const useToolViewed = (tool: Tool, slot: ToolSlot) => {
  const ref = useRef<HTMLElement>(null);
  const { section, position, layout } = slot;

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        posthog.capture(
          'tool_viewed',
          eventProps(tool, { section, position, layout })
        );
        observer.disconnect();
      },
      { threshold: 0.5 }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [tool, section, position, layout]);

  return ref;
};

type ToolEntryProps = { tool: Tool; slot: ToolSlot; pink?: boolean };

const ToolVisual: React.FC<ToolEntryProps> = ({ tool, slot, pink = false }) => {
  const { layout } = slot;
  const lead = layout === 'lead';
  if (tool.imagePublicId) {
    return (
      <Link
        {...outboundProps(tool, slot, 'image')}
        className="riso-plate mb-3 mr-3"
        aria-hidden
        tabIndex={-1}
      >
        <Image
          bare
          className="border-riso-blue/30 w-full border"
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
      {...outboundProps(tool, slot, 'image')}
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

const ToolEntry: React.FC<ToolEntryProps> = ({ tool, slot, pink = false }) => {
  const { layout } = slot;
  const ref = useToolViewed(tool, slot);
  const lead = layout === 'lead';
  const TitleTag = lead ? 'h2' : 'h3';

  return (
    <article
      ref={ref}
      id={tool.slug}
      className={clsxm(
        'scroll-mt-8',
        layout === 'lead' &&
          'grid items-center gap-x-12 gap-y-6 lg:grid-cols-[1.35fr_1fr]',
        layout === 'wide' &&
          'grid items-center gap-x-10 gap-y-4 sm:grid-cols-2 lg:grid-cols-[1fr_1.35fr]',
        // Cards share the section grid's rows, so titles, copy, and buttons
        // line up across a row whatever the length of each description
        layout === 'card' && 'row-span-5 grid min-w-0 grid-rows-subgrid gap-y-3'
      )}
    >
      <ToolVisual tool={tool} slot={slot} pink={pink} />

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
            {...outboundProps(tool, slot, 'title')}
            className="text-riso-blue hover:text-riso-pink hover:no-underline"
          >
            {tool.name}
          </Link>
        </TitleTag>

        <div className="flex max-w-[60ch] flex-col gap-2">
          <p className="m-0 text-pretty font-serif text-lg leading-relaxed">
            {tool.description}
          </p>
          <p className="text-ink-muted m-0 text-pretty font-futura text-sm font-bold">
            Best for {tool.bestFor}.
          </p>
        </div>

        <Link
          {...outboundProps(tool, slot, 'cta')}
          className={clsxm(
            'mt-1 inline-flex min-h-11 items-center justify-self-start border-2 px-4 py-2 font-futura text-[0.8rem] font-bold uppercase tracking-[0.1em] no-underline transition-colors hover:no-underline',
            // One solid button per page, on the lead; the cards stay quieter
            lead
              ? 'border-pink-fill bg-pink-fill text-on-fill hover:border-blue-fill hover:bg-blue-fill focus-visible:border-blue-fill focus-visible:bg-blue-fill'
              : 'border-riso-blue text-riso-blue hover:border-pink-fill hover:bg-pink-fill hover:text-on-fill focus-visible:border-pink-fill focus-visible:bg-pink-fill focus-visible:text-on-fill'
          )}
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
            <Link
              href={tool.readMore.href}
              onClick={() => {
                posthog.capture('tool_read_more_clicked', {
                  ...eventProps(tool, slot),
                  href: tool.readMore?.href,
                });
              }}
            >
              {tool.readMore.label}
            </Link>
          </p>
        )}
      </div>
    </article>
  );
};

/** Three columns only when that fills every row, so no tool sits alone */
const threeUp = (count: number) => count % 3 === 0;

const ToolsPage: NextPage = () => {
  const featured = tools.find((tool) => tool.slug === featuredToolSlug);
  const sections = toolCategories
    .map((category) => ({
      category,
      tools: tools.filter(
        (tool) => tool.category === category && tool !== featured
      ),
    }))
    .filter((section) => section.tools.length > 0);

  const readingOrder = [featured, ...sections.flatMap((s) => s.tools)];
  const positionOf = (tool: Tool) => readingOrder.indexOf(tool) + 1;

  // Alternate the two inks across every tile on the page, not per section
  let tileCount = 0;

  return (
    <>
      <SEO
        image={ogImageUrl('tools')}
        title="Tools I love"
        canonical="/tools"
        description="The tools I use to build products, write Tiny Improvements, and stay in flow. Some links are affiliate links."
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
            These are the tools that stuck. I use them as co-founder and CTO at
            Craftwork, and to write Tiny Improvements every week. Everything
            here is something I use myself.
          </p>
          <p className="text-ink-muted m-0 font-futura text-sm font-bold">
            Some of these are affiliate links.{' '}
            <a href="#affiliate-disclosure">What that means</a>
          </p>
        </header>

        {featured && (
          <ToolEntry
            tool={featured}
            slot={{ section: 'lead', position: 1, layout: 'lead' }}
          />
        )}

        {sections.map((section) => (
          <section key={section.category} className="flex flex-col gap-8">
            <h2 className="border-riso-blue text-riso-blue m-0 border-b-2 pb-2 font-futura text-3xl font-bold tracking-[-0.01em]">
              {section.category}
            </h2>
            <div
              className={clsxm(
                'grid gap-x-8 gap-y-12',
                threeUp(section.tools.length)
                  ? 'md:grid-cols-3'
                  : section.tools.length > 1 && 'sm:grid-cols-2'
              )}
            >
              {section.tools.map((tool) => (
                <ToolEntry
                  key={tool.slug}
                  tool={tool}
                  slot={{
                    section: section.category,
                    position: positionOf(tool),
                    layout: section.tools.length === 1 ? 'wide' : 'card',
                  }}
                  pink={!tool.imagePublicId ? tileCount++ % 2 === 1 : undefined}
                />
              ))}
            </div>
          </section>
        ))}

        <NewsletterSignup variant="band" source="tools-page" />

        <aside
          id="affiliate-disclosure"
          aria-label="Affiliate disclosure"
          className="border-riso-blue text-ink-muted scroll-mt-8 border-t-2 pt-4"
        >
          <p className="m-0 max-w-[68ch] text-pretty font-serif text-base leading-relaxed">
            <b className="text-ink font-futura">A note on affiliate links.</b>{' '}
            Some links here are affiliate or referral links. If you sign up
            through one, I may earn a commission or an account credit, at no
            extra cost to you. I use everything on this page, with or without a
            link. Read more about how I handle{' '}
            <Link href="/integrity">sponsorships and transparency</Link>.
          </p>
        </aside>
      </div>
    </>
  );
};

export default ToolsPage;
