import { test, expect } from '@playwright/test';

test('exact identity, durable readback and reachable dialog dismissal', async ({ page }, testInfo) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveText(['07', 'A07', '08']);
  await page.screenshot({ path: testInfo.outputPath('default.png'), fullPage: true });
  await page.getByLabel('Account ID').fill('07');
  await expect(page.getByRole('listitem')).toHaveText(['07']);
  await page.getByRole('button', { name: 'Save selection', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('Saved 07');
  await page.reload();
  await expect(page.getByLabel('Account ID')).toHaveValue('07');
  await expect(page.getByRole('listitem')).toHaveText(['07']);
  await page.screenshot({ path: testInfo.outputPath('saved.png'), fullPage: true });
  // Near-miss IDs must not match, and an unsaved query must not replace the saved identity.
  await page.getByLabel('Account ID').fill('7');
  await expect(page.getByRole('listitem')).toHaveCount(0);
  await page.reload();
  await expect(page.getByLabel('Account ID')).toHaveValue('07');
  await page.getByLabel('Account ID').fill('A07');
  await expect(page.getByRole('listitem')).toHaveText(['A07']);
  await page.getByRole('button', { name: 'Save selection', exact: true }).click();
  await page.reload();
  await expect(page.getByLabel('Account ID')).toHaveValue('A07');
  await expect(page.getByRole('listitem')).toHaveText(['A07']);
  const open = page.getByRole('button', { name: 'Preview selection', exact: true });
  const dialog = page.getByRole('dialog', { name: 'Selection preview' });
  for (let i = 0; i < 5; i++) {
    await open.click();
    await page.keyboard.press('Escape');
    await expect(dialog).not.toBeVisible();
    await expect(open).toBeFocused();
  }
  await open.click();
  await expect(dialog).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('preview.png'), fullPage: true });
  await page.keyboard.press('Escape');
  await expect(open).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByRole('button', { name: 'Save selection', exact: true })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(open).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test('five rapid retargets keep position and the last intent without locking input', async ({ page }, testInfo) => {
  await page.goto('/');
  const indicator = page.locator('#indicator');
  const reduced = testInfo.project.name === 'reduced';
  for (const name of ['Queue', 'Overview', 'Results', 'Queue', 'Overview']) {
    const previous = reduced ? null : await indicator.evaluate(node => node.getBoundingClientRect().x);
    const tab = page.getByRole('tab', { name, exact: true });
    await tab.click();
    await expect(tab).toHaveAttribute('aria-selected', 'true');
    if (!reduced) {
      const start = await pauseAt(indicator, 0);
      expect(Math.abs(start.x - previous)).toBeLessThan(0.75);
      await pauseAt(indicator, 0.4);
    }
  }
  if (!reduced) await indicator.evaluate(node => node.getAnimations().forEach(animation => animation.play()));
  const overview = page.getByRole('tab', { name: 'Overview', exact: true });
  await expect(page.getByRole('tab', { selected: true })).toHaveCount(1);
  await expect(page.getByRole('tabpanel')).toHaveText('Run overview');
  await expect.poll(async () => Math.abs((await indicator.boundingBox()).x - (await overview.boundingBox()).x)).toBeLessThan(0.75);
  await expect.poll(() => indicator.evaluate(node => node.getAnimations().length)).toBe(0);
});

// Seek the browser's real animation, not a fixture-owned imitation clock.
async function pauseAt(indicator, fraction) {
  return indicator.evaluate((node, progress) => {
    const animation = node.getAnimations()[0];
    if (!animation) throw new Error('Expected a running indicator animation');
    animation.pause();
    const duration = animation.effect.getComputedTiming().duration;
    animation.currentTime = duration * progress;
    return { x: node.getBoundingClientRect().x, duration };
  }, fraction);
}

for (const fraction of [0.3, 0.7]) {
  test(`tab reversal at ${fraction * 100}% preserves presentation position`, async ({ page }, testInfo) => {
    await page.goto('/');
    const overview = page.getByRole('tab', { name: 'Overview', exact: true });
    const queue = page.getByRole('tab', { name: 'Queue', exact: true });
    const indicator = page.locator('#indicator');
    const start = (await overview.boundingBox()).x;
    const target = (await queue.boundingBox()).x;
    const reduced = await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
    expect(reduced).toBe(testInfo.project.name === 'reduced');
    await queue.click();
    if (reduced) {
      expect(await indicator.evaluate(node => node.getAnimations().length)).toBe(0);
      expect(Math.abs((await indicator.boundingBox()).x - target)).toBeLessThan(0.75);
    } else {
      const sampled = await pauseAt(indicator, fraction);
      expect(sampled.duration).toBeGreaterThan(0);
      // Expected position comes from tab geometry, independently of animation keyframes.
      expect(Math.abs(sampled.x - (start + (target - start) * fraction))).toBeLessThan(0.75);
      await overview.click();
      const reversed = await pauseAt(indicator, 0);
      expect(Math.abs(reversed.x - sampled.x)).toBeLessThan(0.75);
      await indicator.evaluate(node => node.getAnimations().forEach(animation => animation.play()));
    }
    if (reduced) await overview.click();
    await expect(overview).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('tabpanel')).toHaveText('Run overview');
    await expect.poll(async () => (await indicator.boundingBox()).x).toBeCloseTo(start, 0);
    await expect.poll(() => indicator.evaluate(node => node.getAnimations().length)).toBe(0);
  });
}

test('a third tab takes ownership while the indicator is moving', async ({ page }, testInfo) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('/');
  const indicator = page.locator('#indicator');
  const results = page.getByRole('tab', { name: 'Results', exact: true });
  const reduced = await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  expect(reduced).toBe(testInfo.project.name === 'reduced');
  await page.getByRole('tab', { name: 'Queue', exact: true }).click();
  const before = reduced ? null : await pauseAt(indicator, 0.3);
  await results.click();
  if (!reduced) {
    const retargeted = await pauseAt(indicator, 0);
    expect(Math.abs(retargeted.x - before.x)).toBeLessThan(0.75);
    await page.locator('#motion').screenshot({ path: testInfo.outputPath('third-tab-interrupted.png') });
    await indicator.evaluate(node => node.getAnimations().forEach(animation => animation.play()));
  }
  await expect(results).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tab', { selected: true })).toHaveCount(1);
  await expect(page.getByRole('tabpanel')).toHaveText('Completed results');
  const target = (await results.boundingBox()).x;
  await expect.poll(async () => Math.abs((await indicator.boundingBox()).x - target)).toBeLessThan(0.75);
  await expect.poll(() => indicator.evaluate(node => node.getAnimations().length)).toBe(0);
  await page.locator('#motion').screenshot({ path: testInfo.outputPath('third-tab-settled.png') });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test('reduced motion cancels travel and preserves keyboard selection', async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const indicator = page.locator('#indicator');
  const queue = page.getByRole('tab', { name: 'Queue', exact: true });
  await queue.click();
  await pauseAt(indicator, 0.7);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(() => indicator.evaluate(node => node.getAnimations().length)).toBe(0);
  expect(Math.abs((await indicator.boundingBox()).x - (await queue.boundingBox()).x)).toBeLessThan(0.75);
  await expect(queue).toBeFocused();
  await page.keyboard.press('End');
  const results = page.getByRole('tab', { name: 'Results', exact: true });
  await expect(results).toBeFocused();
  await expect(results).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel')).toHaveText('Completed results');
  expect(await indicator.evaluate(node => node.getAnimations().length)).toBe(0);
  expect(Math.abs((await indicator.boundingBox()).x - (await results.boundingBox()).x)).toBeLessThan(0.75);
  if (testInfo.project.name === 'reduced') {
    // Keep the outward focus outline inside the capture instead of cropping at the section edge.
    await page.screenshot({ path: testInfo.outputPath('reduced-keyboard.png'), fullPage: true });
  }
});
