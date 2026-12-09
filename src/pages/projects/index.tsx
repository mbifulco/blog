import type { GetStaticProps, NextPage } from 'next';
import type { ProjectSummary } from '@lib/project-types';
import { useRef } from 'react';
import posthog from 'posthog-js';

import { Heading } from '@components/Heading';
import { NewsletterSignup } from '@components/NewsletterSignup';
import { ProjectCard } from '@components/Projects';
import SEO from '@components/seo';
import { StructuredData } from '@components/StructuredData';
import { toProjectSummary } from '@lib/project-types';
import { getAllProjects } from '@lib/projects';
import { ogImageUrl } from '@utils/og';
import { generateProjectsStructuredData } from '@utils/projectStructuredData';
import { BASE_SITE_URL } from '@/config';

type ProjectsPageProps = {
  projects: ProjectSummary[];
};

export const getStaticProps: GetStaticProps<ProjectsPageProps> = async () => {
  const projects = await getAllProjects();

  return {
    props: {
      projects: projects.map(toProjectSummary),
    },
  };
};

const ProjectsPage: NextPage<ProjectsPageProps> = ({ projects }) => {
  const hasTrackedView = useRef(false);
  const [featured, ...rest] = projects;

  const handlePageViewed = () => {
    if (hasTrackedView.current) return;
    hasTrackedView.current = true;

    posthog.capture('projects_page_viewed', {
      project_count: projects.length,
    });
  };

  return (
    <>
      <SEO
        image={ogImageUrl('projects')}
        title="Projects"
        canonical="/projects"
        markdownUrl={`${BASE_SITE_URL}/projects.md`}
        description="The side projects and products I build, from developer communities to tools I made for myself."
      />
      <StructuredData
        structuredData={generateProjectsStructuredData(projects)}
      />
      <div
        className="mx-auto flex w-full max-w-6xl flex-col gap-10 md:gap-12"
        onMouseEnter={handlePageViewed}
      >
        {/* Same columns as the featured card, so the intro sits over its text. */}
        <header className="grid gap-y-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-end lg:gap-x-12">
          <Heading
            as="h1"
            className="m-0 p-0 text-[clamp(2.25rem,9.2vw,7.375rem)] leading-[0.9] tracking-[-0.02em] md:text-[clamp(2.25rem,9.2vw,7.375rem)]"
          >
            <span className="riso-mis" data-text="Projects">
              Projects
            </span>
          </Heading>
          <p className="text-ink-muted m-0 max-w-[54ch] text-pretty font-serif text-xl leading-snug md:text-2xl lg:max-w-none lg:text-xl">
            Everything here is something I make or help run outside of my day
            job. A few of these have real communities behind them. Others have
            one very loyal user, and you&apos;re reading his website.
          </p>
        </header>

        {featured && <ProjectCard project={featured} position={1} featured />}

        <div className="grid gap-x-12 gap-y-12 md:gap-y-14 lg:grid-cols-2">
          {rest.map((project, index) => (
            <ProjectCard
              key={project.slug}
              project={project}
              position={index + 2}
            />
          ))}
        </div>

        <NewsletterSignup variant="band" source="projects-page" />
      </div>
    </>
  );
};

export default ProjectsPage;
