import { join } from 'path';
import type { Work } from './work-types';

import { ContentTypes } from '../data/content-types';
import { getAllContentFromDirectory } from './content-loaders/getAllContentFromDirectory';
import { getContentBySlug } from './content-loaders/getContentBySlug';
import { assertWorkFrontmatter } from './work-types';

const workDirectory = join(process.cwd(), 'src', 'data', 'work');

/** Throws when no work file has this slug. */
export const getWorkBySlug = async (slug: string): Promise<Work> => {
  const document = await getContentBySlug(
    slug,
    workDirectory,
    ContentTypes.Article
  );
  assertWorkFrontmatter(document);
  return document;
};

/** Everything I have published elsewhere, newest first. */
export const getAllWork = async (): Promise<Work[]> => {
  const documents = await getAllContentFromDirectory(
    workDirectory,
    ContentTypes.Article
  );

  return documents.map((document) => {
    assertWorkFrontmatter(document);
    return document;
  });
};
