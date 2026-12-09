import { expect, test } from './fixtures';

test('home page smoke test', async ({ page }) => {
  await page.goto('/');
  expect(true).toBe(true);
});

test('newsletter smoke test', async ({ page }) => {
  await page.goto('/newsletter');
  expect(true).toBe(true);
});

test('podcast smoke test', async ({ page }) => {
  await page.goto('/podcast');
  expect(true).toBe(true);
});

test('tags smoke test', async ({ page }) => {
  await page.goto('/tags');
  expect(true).toBe(true);
});

test('tools page lists tools and discloses affiliate links', async ({
  page,
}) => {
  await page.goto('/tools');
  await expect(page.locator('h1')).toContainText('Tools I love');
  await expect(
    page.getByRole('link', { name: 'PostHog', exact: true })
  ).toHaveAttribute('href', /posthog\.com/);
  await expect(page.locator('#affiliate-disclosure')).toContainText(
    'affiliate'
  );
  await expect(
    page.locator('footer').getByRole('link', { name: 'Tools I love' })
  ).toHaveAttribute('href', '/tools');
});

test('projects page lists projects with followed links', async ({ page }) => {
  await page.goto('/projects');
  await expect(page.locator('h1')).toContainText('Projects');

  const communityLink = page.getByRole('link', {
    name: /^APIs You Won't Hate/,
  });
  await expect(communityLink).toHaveAttribute(
    'href',
    'https://apisyouwonthate.com'
  );
  await expect(communityLink).toHaveAttribute('rel', 'noopener');

  await expect(page.getByRole('heading', { name: 'Poster' })).toBeVisible();
  await expect(
    page.locator('footer').getByRole('link', { name: 'Projects' })
  ).toHaveAttribute('href', '/projects');
});

test('a project without a written page has no landing page', async ({
  request,
}) => {
  const response = await request.get('/projects/poster');
  expect(response.status()).toBe(404);
});

test('sitemap smoke test', async ({ page }) => {
  await page.goto('/sitemap.xml');
  expect(true).toBe(true);
});

test('robots smoke test', async ({ page }) => {
  await page.goto('/robots.txt');
  expect(true).toBe(true);
});

test('404 error page smoke test', async ({ page }) => {
  const response = await page.goto('/non-existent-page');
  expect(response?.status()).toBe(404);

  // Check for the default Next.js 404 page in development mode
  await expect(page.locator('h1')).toContainText('404');
  await expect(
    page.locator('text=This page could not be found.')
  ).toBeVisible();
});
