import { describe, expect, it } from 'vitest';

import { getAllProjects } from './projects';

describe('project files', () => {
  it('all load with valid frontmatter', async () => {
    const projects = await getAllProjects();

    expect(projects.length).toBeGreaterThan(0);
    for (const project of projects) {
      expect(project.frontmatter.slug).toBe(project.slug);
    }
  });
});
