import { test, expect } from '@playwright/test';
import { createRequire } from 'node:module';
import { readFile, mkdir } from 'node:fs/promises';

const require = createRequire(import.meta.url);
const destination = 'https://example.com/hello?source=qr#visit';

test('desktop and mobile proof in both portfolio themes', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await page.getByLabel('Where should it take you?').fill(destination);
  await expect(page.getByRole('button', { name: 'Download PNG' })).toBeEnabled();
  await page.evaluate(() => document.fonts.ready);
  await mkdir('.impeccable/review', { recursive: true });
  for (const [name, width, mode] of [['desktop', 1440, 'light'], ['desktop-dark', 1440, 'dark'], ['mobile', 390, 'light'], ['mobile-dark', 390, 'dark']] as const) {
    await page.setViewportSize({ width, height: 1000 });
    await page.getByLabel('Color theme').selectOption(mode);
    await expect(page.locator('html')).toHaveAttribute('data-theme', mode);
    await page.locator('.qr-image').evaluate((image: HTMLImageElement) => image.decode());
    await page.evaluate(async () => {
      await Promise.all(document.getAnimations().map(animation => animation.finished));
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const stage = await page.locator('.preview-stage').boundingBox();
    const capture = await page.screenshot({ path: `.impeccable/review/glass-${name}.png`, fullPage: true });
    const blackPixels = await page.evaluate(async ({ base64, region }) => {
      const image = new Image();
      image.src = `data:image/png;base64,${base64}`;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 128;
      const context = canvas.getContext('2d')!;
      context.drawImage(image, region!.x, region!.y, region!.width, region!.height, 0, 0, 128, 128);
      const pixels = context.getImageData(0, 0, 128, 128).data;
      let black = 0;
      for (let i = 0; i < pixels.length; i += 4) if (pixels[i] < 80 && pixels[i + 1] < 80 && pixels[i + 2] < 80) black++;
      return black;
    }, { base64: capture.toString('base64'), region: stage });
    expect(blackPixels, `${name} must visibly contain QR modules`).toBeGreaterThan(2000);
  }
  expect(errors).toEqual([]);
});

test('mobile glass dock navigates customization and preview without covering the footer', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByLabel('Where should it take you?').fill(destination);
  const dock = page.getByRole('navigation', { name: 'QR editor navigation' });
  await expect(dock).toBeVisible();
  await dock.getByRole('link', { name: 'Color settings' }).click();
  await expect(page.getByRole('tab', { name: 'Colors', exact: true })).toHaveAttribute('aria-selected', 'true');
  await expect(dock.getByRole('link', { name: 'Color settings' })).toHaveAttribute('aria-current', 'location');
  await page.getByRole('group', { name: 'Code color', exact: true }).getByRole('radio', { name: 'Burgundy' }).check();
  await page.screenshot({ path: '.impeccable/review/glass-mobile-menu.png' });
  await dock.getByRole('link', { name: 'Logo settings' }).click();
  await expect(page.getByRole('button', { name: /Drop your logo here/ })).toBeVisible();
  await dock.getByRole('link', { name: 'QR preview', exact: true }).click();
  await expect(dock.getByRole('link', { name: 'QR preview', exact: true })).toHaveAttribute('aria-current', 'location');
  await expect(page.getByRole('heading', { name: 'Your QR code' })).toBeInViewport();
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  const footer = await page.locator('.site-footer').boundingBox();
  const menu = await dock.boundingBox();
  expect(footer!.y + footer!.height).toBeLessThanOrEqual(menu!.y);
  for (const width of [320, 760, 960]) {
    await page.setViewportSize({ width, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test('URL states, presets, reset, keyboard tabs, and system theme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to QR editor' })).toBeFocused();
  expect(await page.locator('.skip-link').evaluate(link => {
    const box = link.getBoundingClientRect();
    return document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2) === link;
  })).toBe(true);
  await expect(page.getByRole('button', { name: 'Download PNG' })).toBeDisabled();
  const input = page.getByLabel('Where should it take you?');
  await input.fill('javascript:alert(1)');
  await expect(input).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByRole('button', { name: 'Download PNG' })).toBeDisabled();
  await input.fill('example.com');
  await expect(page.getByRole('img', { name: 'QR code for https://example.com/' })).toBeVisible();
  await page.getByRole('group', { name: 'Code pattern' }).getByRole('radio', { name: 'Dots', exact: true }).check();
  await page.getByRole('tab', { name: 'Style', exact: true }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Colors', exact: true })).toBeFocused();
  await page.getByRole('group', { name: 'Code color', exact: true }).getByRole('radio', { name: 'Burgundy' }).check();
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await expect(page.getByRole('group', { name: 'Code color', exact: true }).getByRole('radio', { name: 'Black', exact: true })).toBeChecked();
  await expect(input).toHaveValue('example.com');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByLabel('Color theme').selectOption('dark');
  await page.reload();
  await expect(page.getByLabel('Color theme')).toHaveValue('dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('actual QR geometry decodes across 108 pattern, finder, and destination combinations', async ({ page }) => {
  await page.goto('/');
  await page.addScriptTag({ path: require.resolve('jsqr') });
  const results = await page.evaluate(async (url) => {
    // @ts-expect-error Vite serves the application module to the browser.
    const { makeQrSvg, defaults, svgToPng } = await import('/src/qr.ts');
    const failures: string[] = [];
    let count = 0;
    for (const target of [url, 'https://example.com/', 'https://example.com/a-longer-page?campaign=winter&ref=printed-poster&category=research#details']) {
    for (const pattern of ['square', 'rounded', 'dots', 'extra-rounded']) {
      for (const frame of ['square', 'rounded', 'soft']) {
        for (const center of ['square', 'rounded', 'soft']) {
          const svg = makeQrSvg(target, { ...defaults, pattern, frame, center });
          const blob = await svgToPng(svg, 512);
          const image = await createImageBitmap(blob);
          const canvas = document.createElement('canvas');
          canvas.width = canvas.height = 512;
          const context = canvas.getContext('2d')!;
          context.drawImage(image, 0, 0);
          const pixels = context.getImageData(0, 0, 512, 512);
          // @ts-expect-error jsQR is loaded from its browser distribution.
          const decoded = window.jsQR(pixels.data, 512, 512);
          if (decoded?.data !== target) failures.push(`${target}: ${pattern}/${frame}/${center}`);
          image.close();
          count++;
        }
      }
    }
    }
    return { failures, count };
  }, destination);
  expect(results.count).toBe(108);
  expect(results.failures).toEqual([]);
});

test('logo, palettes, transparent output, and export sizes decode', async ({ page }) => {
  await page.goto('/');
  await page.addScriptTag({ path: require.resolve('jsqr') });
  const failures = await page.evaluate(async (url) => {
    // @ts-expect-error Vite serves the application module to the browser.
    const { makeQrSvg, defaults, svgToPng, palettes } = await import('/src/qr.ts');
    const logoCanvas = document.createElement('canvas');
    logoCanvas.width = logoCanvas.height = 100;
    const lc = logoCanvas.getContext('2d')!;
    lc.fillStyle = '#9f1239'; lc.fillRect(0, 0, 100, 100);
    lc.fillStyle = 'white'; lc.font = '60px sans-serif'; lc.fillText('S', 30, 70);
    const logo = { name: 'test-logo.png', dataUrl: logoCanvas.toDataURL() };
    const cases = [
      ...palettes.map((p: { id: string }) => ({ ...defaults, palette: p.id })),
      ...['small', 'medium', 'large'].flatMap(logoSize => ['square', 'rounded', 'none'].map(logoBacking => ({ ...defaults, logoSize, logoBacking }))),
      ...[512, 1024, 2048, 4096].map(resolution => ({ ...defaults, resolution })),
      { ...defaults, background: 'transparent' }, { ...defaults, background: 'ivory' },
      { ...defaults, pattern: 'dots', frame: 'soft', center: 'soft', logoSize: 'large', palette: 'burgundy', margin: 8 },
    ];
    const errors: string[] = [];
    for (const settings of cases) {
      const blob = await svgToPng(makeQrSvg(url, settings, logo), settings.resolution);
      const image = await createImageBitmap(blob);
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 512;
      const context = canvas.getContext('2d')!;
      context.fillStyle = '#fff'; context.fillRect(0, 0, 512, 512);
      context.drawImage(image, 0, 0, 512, 512);
      const pixels = context.getImageData(0, 0, 512, 512);
      // @ts-expect-error jsQR is loaded from its browser distribution.
      const decoded = window.jsQR(pixels.data, 512, 512);
      if (decoded?.data !== url || image.width !== settings.resolution) errors.push(JSON.stringify(settings));
      if (settings.background === 'transparent') {
        const transparentCanvas = document.createElement('canvas');
        transparentCanvas.width = transparentCanvas.height = 512;
        const tc = transparentCanvas.getContext('2d')!; tc.drawImage(image, 0, 0, 512, 512);
        if (tc.getImageData(0, 0, 1, 1).data[3] !== 0) errors.push('Transparency lost');
      }
      image.close();
    }
    return errors;
  }, destination);
  expect(failures).toEqual([]);
});

test('download and clipboard contain PNGs at selected resolution; clipboard failures recover', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { write: async (items: ClipboardItem[]) => {
      const blob = await items[0].getType('image/png');
      const bitmap = await createImageBitmap(blob);
      // @ts-expect-error test-only output capture.
      window.copiedSize = [bitmap.width, bitmap.height];
      bitmap.close();
    } } });
  });
  await page.goto('/');
  await page.getByLabel('Where should it take you?').fill(destination);
  await page.getByRole('group', { name: 'PNG resolution' }).getByRole('radio', { name: '4096' }).check();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download PNG' }).click();
  const download = await downloadPromise;
  const file = await download.path();
  const bytes = await readFile(file!);
  expect(bytes.subarray(1, 4).toString()).toBe('PNG');
  expect(bytes.readUInt32BE(16)).toBe(4096);
  expect(bytes.readUInt32BE(20)).toBe(4096);
  expect(download.suggestedFilename()).toBe('qr-example.com-4096.png');
  await page.getByRole('button', { name: 'Copy PNG' }).click();
  await expect(page.getByRole('status')).toContainText('copied to clipboard');
  // @ts-expect-error test-only output capture.
  expect(await page.evaluate(() => window.copiedSize)).toEqual([4096, 4096]);
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: { write: async () => { throw new DOMException('Blocked', 'NotAllowedError'); } } }));
  await page.getByRole('button', { name: 'Copy PNG' }).click();
  await expect(page.getByRole('status')).toContainText('Clipboard access was blocked');
  await expect(page.getByRole('button', { name: 'Download PNG' })).toBeEnabled();
});

test('logo upload validates file type and supports hide, replace, and remove', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Where should it take you?').fill(destination);
  await page.getByRole('tab', { name: 'Logo', exact: true }).click();
  await page.getByLabel('Upload logo', { exact: true }).setInputFiles({ name: 'invalid.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') });
  await expect(page.getByRole('alert')).toContainText('Choose a PNG');
  const logo = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="#9f1239"/></svg>');
  await page.getByLabel('Upload logo', { exact: true }).setInputFiles({ name: 'logo.svg', mimeType: 'image/svg+xml', buffer: logo });
  await expect(page.getByRole('img', { name: 'Uploaded logo' })).toBeVisible();
  await expect(page.getByRole('group', { name: 'Logo size', exact: true }).getByRole('radio', { name: 'Medium', exact: true })).toBeChecked();
  await page.getByRole('group', { name: 'Logo size', exact: true }).getByRole('radio', { name: 'Hidden', exact: true }).check();
  await expect(page.getByRole('button', { name: 'Download PNG' })).toBeEnabled();
  await page.getByRole('button', { name: 'Remove logo', exact: true }).click();
  await expect(page.getByRole('img', { name: 'Uploaded logo' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Drop your logo here/ })).toBeVisible();
});
