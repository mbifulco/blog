import type { GetStaticProps, NextPage } from 'next';
import type { DocumentSummary } from '@data/content-types';
import type { Work } from '@lib/work-types';
import { useRef } from 'react';
import posthog from 'posthog-js';

import { ExternalWorkItem } from '@components/ExternalWork';
import SEO from '@components/seo';
import { StructuredData } from '@components/StructuredData';
import { toSummary } from '@data/content-types';
import { getAllWork } from '@lib/work';
import { groupByYear } from '@lib/work-types';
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

const WorkPage: NextPage<WorkPageProps> = ({ articles }) => {
  const hasTrackedView = useRef(false);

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
        className="mx-auto flex w-full max-w-4xl flex-col gap-6"
        onMouseEnter={handlePageViewed}
      >
        <h1 className="text-riso-blue m-0 text-balance font-futura text-4xl font-bold">
          Some samples of my work online
        </h1>
        <div>
          <p className="mb-8">
            This page contains articles, videos, and other references to my work
            over the years. {"I'm"} extremely lucky to be able to say that the
            nature of some of my work is that it is recorded for the public to
            see, and that {"I've"} made news headlines from time to time (for
            good reasons!) &mdash; {"there's"} quite a bit of my work that{' '}
            {"isn't"} represented here, too. {"I'm"} always happy to talk shop.{' '}
            <a href="mailto:hello@mikebifulco.com">drop me a line</a> if{' '}
            {"you'd"} like to know more!
          </p>
        </div>
        <div className="flex flex-col gap-14">
          {groupByYear(articles).map(({ year, items }) => (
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
      </div>
    </>
  );
};

export default WorkPage;
