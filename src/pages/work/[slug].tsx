import type { GetStaticPaths, GetStaticProps, NextPage } from 'next';
import type { RenderedDocument } from '@data/content-types';
import type { Work } from '@lib/work-types';
import { useRef } from 'react';
import { MDXRemote } from 'next-mdx-remote';
import posthog from 'posthog-js';

import {
  outboundWorkProps,
  WorkMeta,
  WorkPicture,
} from '@components/ExternalWork';
import { Heading } from '@components/Heading';
import Link from '@components/Link';
import { Vimeo, YouTube } from '@components/MdxEmbed';
import SEO from '@components/seo';
import { StructuredData } from '@components/StructuredData';
import { toRendered } from '@data/content-types';
import { markdownUrlFor } from '@lib/markdown-export/urls';
import { getAllWork, getWorkBySlug } from '@lib/work';
import { kindAction, parseVideoUrl } from '@lib/work-types';
import { getCloudinaryImageUrl } from '@utils/images';
import { components } from '@utils/MDXProviderWrapper';
import { ogImageUrl } from '@utils/og';
import { generateWorkPageStructuredData } from '@utils/workStructuredData';

type WorkItemPageParams = {
  slug: string;
};

type WorkItemPageProps = {
  work: RenderedDocument<Work>;
};

export const getStaticPaths: GetStaticPaths<WorkItemPageParams> = async () => {
  const items = await getAllWork();

  return {
    paths: items.map(({ slug }) => ({ params: { slug } })),
    fallback: false,
  };
};

export const getStaticProps: GetStaticProps<
  WorkItemPageProps,
  WorkItemPageParams
> = async ({ params }) => {
  if (!params) {
    throw new Error('No params provided');
  }

  return {
    props: {
      work: toRendered(await getWorkBySlug(params.slug)),
    },
  };
};

const WorkItemPage: NextPage<WorkItemPageProps> = ({ work }) => {
  const { frontmatter, slug } = work;
  const { title, excerpt, url, kind, coverImagePublicId } = frontmatter;
  const video = parseVideoUrl(url);
  const hasTrackedView = useRef(false);

  const handlePageViewed = () => {
    if (hasTrackedView.current) return;
    hasTrackedView.current = true;

    posthog.capture('work_item_viewed', { work: slug, kind });
  };

  return (
    <>
      <SEO
        // Credit for the work belongs to the place that published it.
        canonical={url}
        title={title}
        description={excerpt}
        markdownUrl={markdownUrlFor('work', slug)}
        image={
          coverImagePublicId
            ? getCloudinaryImageUrl(coverImagePublicId)
            : ogImageUrl(`work/${slug}`)
        }
      />
      <StructuredData structuredData={generateWorkPageStructuredData(work)} />
      <div
        className="mx-auto flex w-full max-w-3xl flex-col gap-10"
        onMouseEnter={handlePageViewed}
      >
        <p className="m-0 font-futura text-sm font-bold">
          <Link href="/work">&larr; All work</Link>
        </p>
        <article
          className="flex flex-col gap-10"
          data-pagefind-body
          data-pagefind-filter="type:work"
        >
          <header className="flex flex-col items-start gap-5">
            <Heading
              as="h1"
              className="m-0 p-0 text-[clamp(2rem,5vw,3.5rem)] normal-case leading-[1] tracking-[-0.02em] md:text-[clamp(2rem,5vw,3.5rem)]"
            >
              <span data-pagefind-meta="title">{title}</span>
            </Heading>
            <p className="text-ink-muted m-0 max-w-[54ch] text-pretty font-serif text-xl leading-snug md:text-2xl">
              {excerpt}
            </p>
            <WorkMeta {...frontmatter} />
            <Link
              {...outboundWorkProps(work)}
              className="border-pink-fill bg-pink-fill text-on-fill hover:border-blue-fill hover:bg-blue-fill focus-visible:border-blue-fill focus-visible:bg-blue-fill inline-flex min-h-11 items-center border-2 px-4 py-2 font-futura text-[0.8rem] font-bold uppercase tracking-[0.1em] no-underline transition-colors hover:no-underline"
            >
              {kindAction(kind)}
              <span aria-hidden className="ml-2">
                &rarr;
              </span>
              <span className="sr-only"> (opens in a new tab)</span>
            </Link>
          </header>
          {!video && <WorkPicture frontmatter={frontmatter} large />}
          {video?.provider === 'youtube' && <YouTube youTubeId={video.id} />}
          {video?.provider === 'vimeo' && <Vimeo vimeoId={video.id} />}
          <div className="prose max-w-none">
            <MDXRemote {...work.source} components={components} />
          </div>
        </article>
      </div>
    </>
  );
};

export default WorkItemPage;
