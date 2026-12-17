import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('Audit UX & aksesibilitas halaman utama', async ({ page }) => {
  await test.step('Buka halaman utama', async () => {
    await page.goto('/');
  });

  const hasilAudit = await test.step('Jalankan axe-core', () =>
    new AxeBuilder({ page }).analyze(),
  );

  if (hasilAudit.violations.length > 0) {
    console.log(JSON.stringify(hasilAudit.violations, null, 2));
  }

  expect(hasilAudit.violations).toEqual([]);
});

test('Tombol iPhone di kiri membuka dialog dan menerima kembali fokus', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto('/');
  const launcher = page.locator('.phone-tab');
  const phone = page.getByRole('dialog', { name: 'My iPhone', exact: true });

  await expect(launcher).toBeInViewport();
  await launcher.click();
  await expect(phone).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(phone).toBeHidden();
  await expect(launcher).toBeFocused();
});
