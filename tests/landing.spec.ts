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

test('qualifies a lead in four steps', async ({ page }) => {
  await page.goto('/#quiz');

  await page.getByLabel('Продажа на маркетплейсах').check();
  await page.getByRole('button', { name: 'Далее' }).click();
  await page.getByLabel('31–100 штук').check();
  await page.getByRole('button', { name: 'Далее' }).click();
  await page.getByLabel('Город или регион').fill('Москва');
  await page.getByLabel('Желаемый срок').fill('В течение месяца');
  await page.getByRole('button', { name: 'Далее' }).click();
  await page.getByLabel('Имя').fill('Анна');
  await page.getByLabel('Телефон').fill('+7 900 123-45-67');
  await page.getByLabel('Telegram').check();
  await page.getByLabel(/Согласен на обработку/).check();
  await page.getByRole('button', { name: 'Получить расчёт' }).click();

  await expect(page.getByText('Спасибо! Заявка принята.')).toBeVisible();
});
