import type { GetStaticPaths, GetStaticProps, NextPage } from 'next';
import type { RenderedDocument } from '@data/content-types';
import type { Project } from '@lib/project-types';
import { useRef } from 'react';
import { MDXRemote } from 'next-mdx-remote';
import posthog from 'posthog-js';

import Link from '@components/Link';
import { NewsletterSignup } from '@components/NewsletterSignup';
import { ProjectHeader } from '@components/Projects';
import SEO from '@components/seo';
import { StructuredData } from '@components/StructuredData';
import { toRendered } from '@data/content-types';
import { markdownUrlFor } from '@lib/markdown-export/urls';
import { hasLandingPage, projectPath } from '@lib/project-types';
import { getProjectBySlug, getProjectsWithLandingPages } from '@lib/projects';
import { getCloudinaryImageUrl } from '@utils/images';
import { components } from '@utils/MDXProviderWrapper';
import { ogImageUrl } from '@utils/og';
import { generateProjectPageStructuredData } from '@utils/projectStructuredData';

type ProjectPageParams = {
  slug: string;
};

type ProjectPageProps = {
  project: RenderedDocument<Project>;
};

export const getStaticPaths: GetStaticPaths<ProjectPageParams> = async () => {
  const projects = await getProjectsWithLandingPages();

  return {
    paths: projects.map((project) => ({ params: { slug: project.slug } })),
    fallback: false,
  };
};

export const getStaticProps: GetStaticProps<
  ProjectPageProps,
  ProjectPageParams
> = async ({ params }) => {
  if (!params) {
    throw new Error('No params provided');
  }

  const project = await getProjectBySlug(params.slug);

  if (!hasLandingPage(project)) {
    return { notFound: true };
  }

  return {
    props: {
      project: toRendered(project),
    },
  };
};

const ProjectPage: NextPage<ProjectPageProps> = ({ project }) => {
  const { frontmatter, slug } = project;
  const { title, tagline, coverImagePublicId } = frontmatter;
  const hasTrackedView = useRef(false);

  const handlePageViewed = () => {
    if (hasTrackedView.current) return;
    hasTrackedView.current = true;

    posthog.capture('project_page_viewed', { project: slug });
  };

  return (
    <>
      <SEO
        canonical={projectPath(slug)}
        title={title}
        description={tagline}
        markdownUrl={markdownUrlFor('projects', slug)}
        image={
          coverImagePublicId
            ? getCloudinaryImageUrl(coverImagePublicId)
            : ogImageUrl(`projects/${slug}`)
        }
      />
      <StructuredData
        structuredData={generateProjectPageStructuredData(project)}
      />
      <article
        className="mx-auto flex w-full max-w-3xl flex-col gap-10"
        onMouseEnter={handlePageViewed}
      >
        <p className="m-0 font-futura text-sm font-bold">
          <Link href="/projects">&larr; All projects</Link>
        </p>
        <ProjectHeader frontmatter={frontmatter} />
        <div className="prose max-w-none" data-pagefind-body>
          <MDXRemote {...project.source} components={components} />
        </div>
      </article>
      <div className="mt-20">
        {/* The site newsletter stands in until projects have their own lists. */}
        <NewsletterSignup source={`project-${slug}`} />
      </div>
    </>
  );
};

export default ProjectPage;
