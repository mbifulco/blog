import { join } from 'path';
import type { Project } from './project-types';

import { ContentTypes } from '../data/content-types';
import { getAllContentFromDirectory } from './content-loaders/getAllContentFromDirectory';
import { getContentBySlug } from './content-loaders/getContentBySlug';
import {
  assertProjectFrontmatter,
  hasLandingPage,
  sortProjects,
} from './project-types';

const projectsDirectory = join(process.cwd(), 'src', 'data', 'projects');

export const getAllProjects = async (): Promise<Project[]> => {
  const documents = await getAllContentFromDirectory(
    projectsDirectory,
    ContentTypes.Project
  );

  const projects = documents.map((document) => {
    assertProjectFrontmatter(document);
    return document;
  });

  return sortProjects(projects);
};

export const getProjectsWithLandingPages = async (): Promise<Project[]> =>
  (await getAllProjects()).filter(hasLandingPage);

/** Throws when no project file has this slug. */
export const getProjectBySlug = async (slug: string): Promise<Project> => {
  const document = await getContentBySlug(
    slug,
    projectsDirectory,
    ContentTypes.Project
  );
  assertProjectFrontmatter(document);
  return document;
};
