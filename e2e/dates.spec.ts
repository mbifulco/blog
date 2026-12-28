import type { Page } from '@playwright/test';

import { expect, test } from './fixtures';

const PAGES = [
  '/',
  '/page/2',
  '/newsletter',
  '/newsletter/aesthetic-usability-effect',
  '/posts/how-stripe-uses-friction-logs',
  '/posts/run-dependabot-locally',
];

/** Loads the page and returns any hydration errors React reported. */
const loadAndHydrate = async (page: Page, path: string) => {
  const errors: string[] = [];
  page.on('pageerror', ({ message }) => {
    // 418 is the production code for a hydration mismatch
    if (/hydrat|#418/i.test(message)) errors.push(message);
  });

  await page.goto(path);
  // React attaches its props to a node once that node has hydrated
  await page.waitForFunction(() => {
    const footer = document.querySelector('footer');
    return (
      footer !== null &&
      Object.keys(footer).some((key) => key.startsWith('__reactProps$'))
    );
  });
  return errors;
};

for (const timezoneId of ['America/Los_Angeles', 'UTC', 'Asia/Tokyo']) {
  test.describe(`Dates in ${timezoneId}`, () => {
    test.use({ timezoneId });

    for (const path of PAGES) {
      test(`${path} hydrates without a mismatch`, async ({ page }) => {
        expect(await loadAndHydrate(page, path)).toEqual([]);
      });
    }

    test('articles show the day in their frontmatter', async ({ page }) => {
      // Frontmatter: 2022-09-16
      await loadAndHydrate(page, '/posts/how-stripe-uses-friction-logs');
      await expect(page.locator('time').first()).toHaveText('Sep 16, 2022');

      // Frontmatter: 12-10-2021, with a related post dated 03-02-2022
      await loadAndHydrate(page, '/posts/run-dependabot-locally');
      await expect(page.locator('time').first()).toHaveText('Dec 10, 2021');
      await expect(
        page.locator('time', { hasText: 'Mar 2, 2022' })
      ).toBeVisible();
    });
  });
}

test('pages built last year hydrate without a mismatch', async ({ page }) => {
  const nextYear = new Date().getFullYear() + 1;
  await page.clock.setFixedTime(new Date(`${nextYear}-06-15T12:00:00Z`));

  expect(await loadAndHydrate(page, '/')).toEqual([]);
  expect(await loadAndHydrate(page, '/about')).toEqual([]);
});
