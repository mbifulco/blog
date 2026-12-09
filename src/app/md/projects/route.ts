import { after } from 'next/server';
import { flushLogs } from '@server/logging/otel-logs';

import { renderProjectsIndex } from '@lib/markdown-export/render-projects';
import { getAllProjects } from '@lib/projects';
import { BASE_SITE_URL } from '@/config';

export const dynamic = 'force-static';

export async function GET() {
  const content = renderProjectsIndex(await getAllProjects());

  after(flushLogs);

  return new Response(content, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
      Link: `<${BASE_SITE_URL}/projects>; rel="canonical"`,
    },
  });
}
