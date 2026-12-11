import type { GetStaticProps } from 'next';
import type { DocumentSummary, Newsletter } from '@data/content-types';
import { useRef } from 'react';
import posthog from 'posthog-js';

import { Heading } from '@components/Heading';
import NewsletterItem from '@components/NewsletterFeed/NewsletterItem';
import NewsletterSignup from '@components/NewsletterSignup';
import SubscriberCount from '@components/NewsletterSignup/SubscriberCount';
import PaginationWrapper from '@components/Pagination';
import SEO from '@components/seo';
import SponsorCTA from '@components/SponsorCTA/SponsorCTA';
import StructuredData from '@components/StructuredData/StructuredData';
import { SubscriptionForm } from '@components/SubscriptionForm';
import { Subtitle } from '@components/Subtitle';
import { toSummary } from '@data/content-types';
import { getPaginatedNewsletters } from '@lib/newsletters';
import { tinyImprovementsBlogStructuredData } from '@utils/newsletterStructuredData';
import { ogImageUrl } from '@utils/og';
import config from '@/config';

export const getStaticProps: GetStaticProps<NewsletterPageProps> = async () => {
  const paginatedNewsletters = await getPaginatedNewsletters({ limit: 12 });

  return {
    props: {
      newsletters: paginatedNewsletters.items.map(toSummary),
      pagination: {
        currentPage: paginatedNewsletters.currentPage,
        totalPages: paginatedNewsletters.totalPages,
        hasNextPage: paginatedNewsletters.hasNextPage,
        hasPreviousPage: paginatedNewsletters.hasPreviousPage,
      },
    },
  };
};

type NewsletterPageProps = {
  newsletters: DocumentSummary<Newsletter>[];
  pagination: {
    currentPage: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
};

const NewsletterPage: React.FC<NewsletterPageProps> = ({
  newsletters,
  pagination,
}) => {
  const [latestNewsletter, ...pastNewsletters] = newsletters;
  const hasTrackedView = useRef(false);

  // Track newsletter page view (fires once when user engages with page)
  const handlePageViewed = () => {
    if (hasTrackedView.current) return;
    hasTrackedView.current = true;

    posthog.capture('newsletter_page_viewed', {
      current_page: pagination.currentPage,
      total_pages: pagination.totalPages,
      newsletter_count: newsletters.length,
    });
  };

  return (
    <div
      className="mx-auto flex max-w-4xl flex-col gap-4"
      onMouseEnter={handlePageViewed}
    >
      <SEO
        title={`${config.newsletter.title}: a newsletter for startup founders, indiehackers, and product builders`}
        description={config.newsletter.shortDescription}
        image={ogImageUrl('newsletter')}
      />
      <StructuredData structuredData={tinyImprovementsBlogStructuredData} />

      <div className="flex flex-col gap-4">
        <header>
          <Heading as="h1">{config.newsletter.title}</Heading>
          <Subtitle>{config.newsletter.tagline}</Subtitle>
        </header>
        <p className="text-xl">{config.newsletter.shortDescription}</p>
        <p className="text-xl">
          Join{' '}
          <span style={{ fontWeight: 'bold' }}>
            <SubscriberCount /> other product builders
          </span>{' '}
          and get it delivered straight to your inbox by filling out this happy
          lil&apos; form:
        </p>
      </div>
      <div className="mx-auto flex max-w-2xl flex-col gap-2">
        <SubscriptionForm source="newsletter-index" />
        <SponsorCTA location="newsletter_page" />
      </div>

      <Heading as="h2" className="text-ink mb-4 mt-10 text-xl" id="latest">
        💌 Read the latest dispatch
      </Heading>
      <NewsletterItem newsletter={latestNewsletter} />

      <Heading as="h2" className="text-ink mb-4 mt-4 text-xl" id="past">
        Read past dispaches
      </Heading>
      <div className="grid grid-cols-auto-fit-min-300 gap-5">
        {pastNewsletters.map((newsletter) => {
          if (!newsletter || !newsletter.frontmatter) return null;
          const { slug } = newsletter.frontmatter;
          return <NewsletterItem newsletter={newsletter} key={slug} />;
        })}
      </div>

      <PaginationWrapper
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        hasNextPage={pagination.hasNextPage}
        hasPreviousPage={pagination.hasPreviousPage}
        basePath="/newsletter"
      />

      <NewsletterSignup />
    </div>
  );
};

export default NewsletterPage;
