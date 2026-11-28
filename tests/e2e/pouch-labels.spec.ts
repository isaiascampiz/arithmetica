import { test, expect } from '@playwright/test';
import { login, state } from './helpers';

test('Settings → Pouch labels previews the label and prints one sheet of 12 per page', async ({
  page,
}) => {
  await login(page);
  const db = await state(page),
    active = db.students.filter((s) => db.operations?.students[s.id]?.active !== false);
  await page.goto('/?view=settings');
  const settings = page.getByRole('dialog', { name: 'Settings', exact: true });
  await settings.getByRole('button', { name: 'Pouch labels', exact: true }).click();
  await expect(settings.getByRole('heading', { name: 'Pouch labels', exact: true })).toBeVisible();
  await expect(settings.getByRole('img', { name: 'Sample label QR code' })).toBeVisible();
  await expect(settings.getByText(`${active.length} active student`)).toBeVisible();
  // Keep the real print dialog out of the test; assert the sheet it would print.
  await page.evaluate(() => {
    (window as unknown as { printed: number }).printed = 0;
    window.print = () => {
      (window as unknown as { printed: number }).printed++;
    };
  });
  await settings.getByRole('button', { name: 'Print all labels', exact: true }).click();
  await expect
    .poll(() => page.evaluate(() => (window as never as { printed: number }).printed))
    .toBe(1);
  const sheets = page.locator('.pouch-sheet-page');
  await expect(sheets).toHaveCount(Math.ceil(active.length / 12));
  await expect(page.locator('.pouch-sheet-cell')).toHaveCount(active.length);
  await page.emulateMedia({ media: 'print' });
  const cell = await page.locator('.pouch-sheet-cell').first().boundingBox();
  expect(cell!.width).toBe(240);
  expect(cell!.height).toBe(240);
  await expect(page.locator('.pouch-sheet-page').first()).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeHidden();
  await page.screenshot({ path: 'test-results/pouch-sheet-print.png' });
  await page.emulateMedia({ media: 'screen' });
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  await expect(page.locator('.pouch-sheet-root')).toHaveCount(0);
  // Labels reuse existing tokens; nothing is reissued.
  expect((await state(page)).students.map((s) => s.token)).toEqual(db.students.map((s) => s.token));
});
