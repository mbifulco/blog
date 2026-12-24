import { expect, test } from './fixtures';

const SOURCE = 'https://vimeo.com/84388498';
const PATH = '/work/designing-windows-apps-from-the-ground-up';

test('work list runs newest first and links to each item', async ({ page }) => {
  await page.goto('/work');

  const dates = await page
    .locator('article time')
    .evaluateAll((times) => times.map((time) => time.getAttribute('datetime')));
  expect(dates.length).toBeGreaterThan(10);
  expect(dates).toEqual([...dates].sort().reverse());

  await expect(
    page.getByRole('link', { name: /^Designing Windows 8.1 apps/ })
  ).toHaveAttribute('href', PATH);
});

test('the footer links to the work list', async ({ page }) => {
  await page.goto('/about');
  await page
    .locator('footer')
    .getByRole('link', { name: 'Work around the web' })
    .click();
  await expect(page).toHaveURL(/\/work$/);
});

test('work filters by type and year, and keeps them in the URL', async ({
  page,
}) => {
  await page.goto('/work');
  const total = await page.locator('article').count();

  await page.getByRole('button', { name: /^Talk/ }).click();
  await expect(page).toHaveURL(/\/work\?type=talk$/);
  await expect(page.locator('article').first()).toContainText('Talk');
  expect(await page.locator('article').count()).toBeLessThan(total);

  await page.getByRole('button', { name: /^2022/ }).click();
  await expect(page).toHaveURL(/type=talk&year=2022$/);
  await expect(page.locator('article')).toHaveCount(2);

  await page.reload();
  await expect(page.locator('article')).toHaveCount(2);

  await page.getByRole('button', { name: 'Clear type filter' }).click();
  await page.getByRole('button', { name: 'Clear year filter' }).click();
  await expect(page.locator('article')).toHaveCount(total);
  await expect(page.getByRole('button', { name: /^Clear/ })).toHaveCount(0);
  await expect(page.getByRole('button', { name: /^2022/ })).toBeFocused();
});

test('a work page names the original as canonical', async ({ page }) => {
  await page.goto(PATH);

  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    SOURCE
  );
  await expect(
    page.getByRole('link', { name: /^See the talk/ })
  ).toHaveAttribute('href', SOURCE);
  await expect(
    page.locator('link[rel="alternate"][type="text/markdown"]')
  ).toHaveAttribute('href', `https://mikebifulco.com${PATH}.md`);
});

test('work is served as markdown', async ({ request }) => {
  const item = await request.get(`${PATH}.md`);
  expect(item.status()).toBe(200);
  expect(item.headers()['link']).toBe(`<${SOURCE}>; rel="canonical"`);
  expect(await item.text()).toContain(`[See the talk](${SOURCE})`);

  const index = await request.get('/work.md');
  expect(index.status()).toBe(200);
  expect(await index.text()).toContain(`- Original: ${SOURCE}`);
});

test('work is in the sitemap and the llms.txt files', async ({ request }) => {
  for (const file of ['/sitemap.xml', '/llms.txt']) {
    const body = await (await request.get(file)).text();
    expect(body).toContain(`https://mikebifulco.com${PATH}`);
  }
  const full = await (await request.get('/llms-full.txt')).text();
  expect(full).toContain('\n## Work Published Elsewhere\n');
  expect(full).toContain(`Source: ${SOURCE}`);
});

test('⌘K search finds work', async ({ page }) => {
  await page.goto('/work');
  // The shortcut does nothing until the page hydrates, so repeat it if needed.
  await expect(async () => {
    if (!(await page.getByRole('combobox').isVisible())) {
      await page.keyboard.press('Control+k');
    }
    await expect(page.getByRole('combobox')).toBeVisible({ timeout: 1000 });
  }).toPass();
  // Pagefind loads after hydration, so retype until its results arrive.
  await expect(async () => {
    await page.getByRole('combobox').fill('');
    await page.getByRole('combobox').fill('milgram experiment');
    await expect(
      page.getByRole('option', { name: /Lightning Talk: The Perils/ })
    ).toBeVisible({ timeout: 1500 });
  }).toPass();
  await page
    .getByRole('option', { name: /Lightning Talk: The Perils/ })
    .click();
  await expect(page).toHaveURL(/\/work\/the-perils-of-obedience$/);
});
