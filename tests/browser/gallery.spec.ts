import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('gallery is usable, accessible to automated checks, and fits the viewport', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Less default');
  await page.screenshot({ path: testInfo.outputPath('hero.png') });
  await page.getByRole('tab', { name: 'Overview', exact: true }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Details', exact: true })).toBeFocused();
  await expect(page.getByRole('tabpanel')).toContainText('Build with semantic HTML');
  await page.getByText('Does it work without animation?', { exact: true }).click();
  await expect(page.getByText('Yes. Core components', { exact: false })).toBeVisible();
  await page.getByLabel('Email address').fill('reader@example.com');
  await page.getByRole('button', { name: 'Subscribe', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Submitting…' })).toBeDisabled();
  await expect(page.getByText('Could not subscribe. Please try again.')).toBeVisible();
  await page.getByRole('region', { name: 'Terminal code', exact: true }).focus();
  await expect(page.getByRole('region', { name: 'Terminal code', exact: true })).toBeFocused();
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(results.violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(errors).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath('gallery.png'), fullPage: true });
});

test('reduced motion retains readable content and native scrolling', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByLabel('Enable optional Lenis scrolling').check();
  await expect(page.locator('html')).not.toHaveClass(/\blenis\b/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(page.locator('html')).toHaveClass(/\blenis\b/);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('html')).not.toHaveClass(/lenis/);
  await page.getByRole('navigation', { name: 'Main', exact: true }).getByRole('link', { name: 'Quickstart' }).click();
  await expect(page.getByRole('heading', { name: 'Start with a clear direction.' })).toBeInViewport();
});

test('responsive widths and enlarged text do not overflow', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `width ${width}`).toBe(true);
  }
  await page.addStyleTag({ content: 'html { font-size: 200%; }' });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
