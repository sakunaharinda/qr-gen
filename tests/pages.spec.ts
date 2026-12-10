import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const pagesUrl = process.env.QR_PAGES_URL;

test('Pages deployment loads at /qr-gen, preserves navigation, and downloads a PNG', async ({ page }) => {
  test.skip(!pagesUrl, 'Set QR_PAGES_URL to check a local or published Pages build');
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => {
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
  });
  const target = new URL(pagesUrl!);
  const response = await page.goto(target.href.replace(/\/$/, ''));
  expect(response?.status()).toBe(200);
  await expect(page).toHaveURL(target.href);
  await expect(page.getByRole('heading', { name: 'A QR code, made yours.' })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.fonts.check('15px Manrope'))).toBe(true);
  const assets = await page.locator('script[src], link[rel="stylesheet"], link[rel="preload"]').evaluateAll(elements => elements.map(element => element.getAttribute('src') || element.getAttribute('href')));
  expect(assets.length).toBeGreaterThanOrEqual(3);
  for (const asset of assets) expect(asset).toMatch(/^\/qr-gen\//);
  expect((await page.request.get(new URL('favicon.svg', target).href)).status()).toBe(200);
  await page.getByLabel('Where should it take you?').fill('https://example.com/?from=pages');
  await expect(page.getByRole('button', { name: 'Download PNG' })).toBeEnabled();
  await page.getByLabel('Color theme').selectOption('dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  const qr = page.getByRole('img', { name: 'QR code for https://example.com/?from=pages' });
  await expect(qr).toBeVisible();
  await qr.evaluate((image: HTMLImageElement) => image.decode());
  const downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download PNG' }).click();
  const download = await downloading;
  const png = await readFile((await download.path())!);
  expect(png.subarray(1, 4).toString()).toBe('PNG');
  expect(png.readUInt32BE(16)).toBe(2048);
  expect(png.readUInt32BE(20)).toBe(2048);
  await page.getByRole('link', { name: 'QR code generator home' }).click();
  await expect(page).toHaveURL(target.href);
  expect(errors).toEqual([]);
});
