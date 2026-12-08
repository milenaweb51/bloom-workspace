import { expect, test, type Page } from '@playwright/test';

async function addTask(page: Page, title: string) {
  const field = page.getByRole('textbox', { name: 'Название новой задачи' });
  await field.fill(title);
  await field.press('Enter');
}

async function openArchiveDialog(page: Page) {
  await page.getByRole('button', { name: 'Сохранить в гербарий' }).click();
  return page.getByRole('dialog', { name: 'Сохранить этот цветок?' });
}

test('completes two distinct cycles and keeps their history and numbers on reload', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Приоритет новой задачи' }).selectOption('high');
  await addTask(page, 'Собрать материалы');
  await addTask(page, 'Подготовить черновик');
  await page.getByRole('button', { name: 'Редактировать: Подготовить черновик' }).click();
  await page
    .getByRole('textbox', { name: 'Название задачи', exact: true })
    .fill('Подготовить макет');
  await page.getByRole('textbox', { name: 'Название задачи', exact: true }).press('Enter');
  await page.getByRole('button', { name: 'Удалить: Подготовить макет' }).click();
  await page.getByRole('button', { name: 'Отменить', exact: true }).click();
  await page.getByRole('checkbox', { name: /Собрать материалы/ }).check();
  await page.reload();
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '50');
  await page.getByRole('checkbox', { name: /Подготовить макет/ }).check();

  const dialog = await openArchiveDialog(page);
  await dialog.getByLabel(/Название цикла/).fill('Первые эскизы');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('button', { name: 'Сохранить в гербарий' })).toBeFocused();
  await openArchiveDialog(page);
  await dialog.getByLabel(/Название цикла/).fill('Первые эскизы');
  await dialog.getByRole('button', { name: 'Сохранить и начать новый цикл' }).click();
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
  await expect(page.getByRole('checkbox')).toHaveCount(0);

  await page.getByRole('button', { name: 'Открыть гербарий' }).click();
  const firstSpecimen = page.getByRole('button', { name: 'Открыть экземпляр 001 — Аврора' });
  await expect(firstSpecimen).toBeVisible();
  await page.reload();
  await firstSpecimen.click();
  const record = page.getByRole('dialog', { name: 'Аврора' });
  await expect(record.getByText('Собрать материалы')).toBeVisible();
  await expect(record.getByText('Высокий')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(firstSpecimen).toBeFocused();

  await page.getByRole('link', { name: 'Мои задачи' }).click();
  await addTask(page, 'Завершить обложку');
  await page.getByRole('checkbox').check();
  await openArchiveDialog(page);
  await dialog.getByRole('button', { name: 'Сохранить и начать новый цикл' }).click();
  await page.getByRole('button', { name: 'Открыть гербарий' }).click();
  await expect(
    page.getByRole('button', { name: 'Открыть экземпляр 002 — Календула' }),
  ).toBeVisible();
  await expect(firstSpecimen).toBeVisible();
});

test('guards the task list when the archive write fails in a mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await addTask(page, 'Подписать открытку');
  await page.getByRole('checkbox').check();
  const dialog = await openArchiveDialog(page);
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'bloom.workspace.v2') throw new DOMException('Full', 'QuotaExceededError');
      original.call(this, key, value);
    };
  });
  await dialog.getByRole('button', { name: 'Сохранить и начать новый цикл' }).click();
  await expect(dialog.getByRole('alert')).toContainText('Не удалось сохранить');
  await dialog.getByRole('button', { name: 'Отмена' }).click();
  await expect(page.getByRole('checkbox')).toBeChecked();
  await page.reload();
  await expect(page.getByRole('checkbox')).toBeChecked();
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});
