import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('RFM filters and paginates customer data', async ({ page }) => {
  await page.goto('/data/rfm-segmentation/');
  await page.getByRole('link', { name: 'Explore the dashboard' }).click();
  const dashboard = page.locator('#data-dashboard');
  await expect(dashboard.locator('tbody tr')).toHaveCount(8);
  const first = await dashboard.locator('tbody tr').first().innerText();
  await dashboard.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(dashboard.locator('tbody tr').first()).not.toHaveText(first);

  await dashboard.getByRole('button', { name: /Champions/ }).click();
  await expect(dashboard.getByLabel('Segment', { exact: true })).toHaveValue('Champions');
  await expect(dashboard.locator('tbody tr').first()).toContainText('Champions');
  await expect(dashboard.getByRole('button', { name: 'Previous', exact: true })).toBeDisabled();

  await dashboard.getByLabel('Segment', { exact: true }).selectOption('All segments');
  const total = dashboard.locator('[data-kpis] dd').first();
  const initial = await total.innerText();
  await dashboard.getByLabel('Lookback').selectOption('90');
  await expect(total).not.toHaveText(initial);
  expect((await new AxeBuilder({ page }).include('#data-dashboard').analyze()).violations).toEqual([]);
});

test('Forecast scenarios and horizon update the mobile chart and table', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/data/market-forecasting/#data-dashboard');
  const dashboard = page.locator('#data-dashboard');
  await expect(dashboard.locator('tbody tr')).toHaveCount(6);
  const forecastLine = dashboard.locator('.forecast-projected');
  const baseline = await forecastLine.getAttribute('points');
  await dashboard.getByLabel('Scenario').selectOption('upside');
  await expect(forecastLine).not.toHaveAttribute('points', baseline!);
  await dashboard.getByLabel('Horizon').selectOption('3');
  await expect(dashboard.locator('tbody tr')).toHaveCount(3);
  await dashboard.getByLabel('Category').selectOption('seasonal');
  await expect(dashboard.getByText('Seasonal · Upside (+8%) · Jan–Mar 2026', { exact: true })).toBeVisible();
  await expect(dashboard.getByRole('img', { name: /Forecast through Mar 2026/ })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  expect((await new AxeBuilder({ page }).include('#data-dashboard').analyze()).violations).toEqual([]);
});

test('KirimLaju filters routes and calculates on-time rates from comparable deliveries', async ({ page }) => {
  await page.goto('/work/');
  await page.getByRole('button', { name: 'Data', exact: true }).click();
  await page.getByRole('list', { name: 'Projects' }).getByRole('link', { name: /KirimLaju/ }).click();
  await page.getByRole('link', { name: 'Explore the dashboard' }).click();
  const dashboard = page.locator('#data-dashboard');
  await dashboard.getByLabel('Pickup year').selectOption({ label: 'All years' });
  await expect(dashboard.locator('[data-kpis] strong').first()).toHaveText('4,000');
  await expect(dashboard.getByText('1,432 of 3,150 with both dates')).toBeVisible();
  await expect(dashboard.locator('[data-case-rows] tr')).toHaveCount(80);

  await dashboard.getByLabel('Pickup year').selectOption('2024');
  await dashboard.getByLabel('Service', { exact: true }).selectOption('express');
  await dashboard.getByLabel('Origin city').selectOption('Jakarta');
  await expect(dashboard.locator('[data-kpis] strong').first()).toHaveText('79');
  await expect(dashboard.getByText('29 of 62 with both dates')).toBeVisible();
  await expect(dashboard.locator('[data-case-rows] tr')).toHaveCount(19);
  expect((await new AxeBuilder({ page }).include('#data-dashboard').analyze()).violations).toEqual([]);
});

test('Gayanara counts distinct orders and switches the breakdown to brands', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/data/gayanara/#data-dashboard');
  const dashboard = page.locator('#data-dashboard');
  await dashboard.getByLabel('Order year').selectOption({ label: 'All years' });
  await expect(dashboard.locator('[data-kpis] strong')).toHaveText(['Rp 899.9M', '1,776', '3,783', 'Rp 506.7K']);
  await expect(dashboard.locator('[data-case-rows] tr')).toHaveCount(6);

  await dashboard.getByLabel('Order year').selectOption('2025');
  await dashboard.getByLabel('Category', { exact: true }).selectOption('Accessories');
  await expect(dashboard.getByRole('heading', { name: 'Sales by brand' })).toBeVisible();
  await expect(dashboard.locator('[data-kpis] strong').nth(1)).toHaveText('50');
  await dashboard.getByText('View monthly values', { exact: true }).click();
  await expect(dashboard.locator('[data-trend-rows] tr')).toHaveCount(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  expect((await new AxeBuilder({ page }).include('#data-dashboard').analyze()).violations).toEqual([]);
});
