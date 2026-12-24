import type { GetStaticProps, NextPage } from 'next';
import type { DocumentSummary } from '@data/content-types';
import type { Work, WorkFilters } from '@lib/work-types';
import { useRef } from 'react';
import { parseAsInteger, parseAsStringLiteral, useQueryStates } from 'nuqs';
import posthog from 'posthog-js';

import { ExternalWorkItem, WorkFilterPanel } from '@components/ExternalWork';
import Link from '@components/Link';
import SEO from '@components/seo';
import { StructuredData } from '@components/StructuredData';
import { toSummary } from '@data/content-types';
import { getAllWork } from '@lib/work';
import {
  filterWork,
  groupByYear,
  WORK_KINDS,
  workFilterOptions,
} from '@lib/work-types';
import clsxm from '@utils/clsxm';
import { ogImageUrl } from '@utils/og';
import { generateWorkListStructuredData } from '@utils/workStructuredData';
import { BASE_SITE_URL } from '@/config';

type WorkPageProps = {
  articles: DocumentSummary<Work>[];
};

export const getStaticProps: GetStaticProps<WorkPageProps> = async () => {
  const articles = await getAllWork();

  return {
    props: {
      articles: articles.map(toSummary),
    },
  };
};

const filterParsers = {
  kind: parseAsStringLiteral(WORK_KINDS),
  year: parseAsInteger,
};

/** Shows I run get one link each here, rather than an entry per episode. */
const HostedPodcasts: React.FC<{ className: string }> = ({ className }) => (
  <div className={clsxm('border-riso-pink border-t-2 pt-4', className)}>
    <h2 className="text-ink m-0 mb-2 font-futura text-sm font-bold">
      Podcasts I host
    </h2>
    <ul className="m-0 flex list-none flex-col gap-3 p-0 font-serif text-base leading-snug">
      <li>
        <Link
          href="https://apisyouwonthate.com/podcast/"
          className="font-futura text-sm font-bold"
        >
          APIs You Won&apos;t Hate
        </Link>
        <br />
        Conversations with people who build APIs.
      </li>
      <li>
        <Link href="/podcast" className="font-futura text-sm font-bold">
          Tiny Improvements
        </Link>
        <br />
        Short audio essays from my newsletter.
      </li>
    </ul>
  </div>
);

const WorkPage: NextPage<WorkPageProps> = ({ articles }) => {
  const hasTrackedView = useRef(false);
  const listRef = useRef<HTMLDivElement>(null);
  const [filters, setFilters] = useQueryStates(filterParsers, {
    urlKeys: { kind: 'type' },
  });
  const shown = filterWork(articles, filters);

  const handleFilterChange = (change: Partial<WorkFilters>) => {
    void setFilters(change);
    posthog.capture('work_filter_changed', { ...filters, ...change });

    // A shorter list would leave a reader who had scrolled past its end.
    const list = listRef.current;
    if (list && list.getBoundingClientRect().top < 0) list.scrollIntoView();
  };

  const handlePageViewed = () => {
    if (hasTrackedView.current) return;
    hasTrackedView.current = true;

    posthog.capture('work_page_viewed', {
      article_count: articles.length,
    });
  };

  return (
    <>
      <SEO
        image={ogImageUrl('work')}
        title="My work from around the web"
        canonical="/work"
        markdownUrl={`${BASE_SITE_URL}/work.md`}
        description="Articles, videos, talks, podcasts, code, and press: samples of my work on other sites."
      />
      <StructuredData
        structuredData={generateWorkListStructuredData(articles)}
      />
      <div
        className="mx-auto flex w-full max-w-6xl flex-col gap-6"
        onMouseEnter={handlePageViewed}
      >
        <h1 className="text-riso-blue m-0 text-balance font-futura text-4xl font-bold">
          Some samples of my work online
        </h1>
        <p className="mb-6 max-w-[68ch]">
          This page contains articles, videos, and other references to my work
          over the years. {"I'm"} extremely lucky to be able to say that the
          nature of some of my work is that it is recorded for the public to
          see, and that {"I've"} made news headlines from time to time (for good
          reasons!) &mdash; {"there's"} quite a bit of my work that {"isn't"}{' '}
          represented here, too. {"I'm"} always happy to talk shop.{' '}
          <a href="mailto:hello@mikebifulco.com">drop me a line</a> if {"you'd"}{' '}
          like to know more!
        </p>
        <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1fr)_15rem]">
          {/* First in the source, so filters precede what they filter. */}
          <aside
            aria-label="Filter work"
            className="flex flex-col gap-8 self-start lg:sticky lg:top-8 lg:col-start-2 lg:row-start-1"
          >
            <WorkFilterPanel
              filters={filters}
              {...workFilterOptions(articles, filters)}
              onChange={handleFilterChange}
            />
            <HostedPodcasts className="hidden lg:block" />
          </aside>
          <div
            ref={listRef}
            className="flex scroll-mt-8 flex-col gap-14 lg:col-start-1 lg:row-start-1"
          >
            <p role="status" className="sr-only">
              Showing {shown.length} of {articles.length} entries
            </p>
            {shown.length === 0 && (
              <p className="m-0">
                Nothing here matches those filters.{' '}
                <button
                  type="button"
                  className="text-riso-blue hover:text-riso-pink cursor-pointer border-0 bg-transparent p-0 font-bold underline"
                  onClick={() => handleFilterChange({ kind: null, year: null })}
                >
                  Show all work
                </button>
              </p>
            )}
            {groupByYear(shown).map(({ year, items }) => (
              <section key={year} aria-labelledby={`work-${year}`}>
                <h2
                  id={`work-${year}`}
                  className="text-riso-blue border-riso-blue m-0 mb-8 border-b-2 pb-2 font-futura text-3xl font-bold tabular-nums tracking-[-0.01em]"
                >
                  {year}
                </h2>
                <div className="flex flex-col gap-10">
                  {items.map((work) => (
                    <ExternalWorkItem
                      work={work}
                      headingLevel="h3"
                      key={work.slug}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
          <HostedPodcasts className="lg:hidden" />
        </div>
      </div>
    </>
  );
};

export default WorkPage;
