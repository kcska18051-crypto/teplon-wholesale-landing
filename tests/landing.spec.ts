import { expect, test } from '@playwright/test';

test('shows the approved wholesale offer and opens the quiz', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { level: 1 })).toContainText('Домашний текстиль оптом');
  await expect(page.getByText('От 10 штук', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Одеяло «Оптима»/ })).toBeVisible();

  await page.getByRole('link', { name: 'Получить персональное предложение' }).click();

  await expect(page).toHaveURL(/#quiz$/);
  await expect(page.getByText('Шаг 1 из 4')).toBeVisible();
});
