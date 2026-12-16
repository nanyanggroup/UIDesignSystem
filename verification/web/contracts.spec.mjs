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
