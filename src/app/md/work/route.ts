import { after } from 'next/server';
import { flushLogs } from '@server/logging/otel-logs';

import { renderWorkIndex } from '@lib/markdown-export/render-work';
import { getAllWork } from '@lib/work';
import { BASE_SITE_URL } from '@/config';

export const dynamic = 'force-static';

export async function GET() {
  const content = renderWorkIndex(await getAllWork());

  after(flushLogs);

  return new Response(content, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
      Link: `<${BASE_SITE_URL}/work>; rel="canonical"`,
    },
  });
}
