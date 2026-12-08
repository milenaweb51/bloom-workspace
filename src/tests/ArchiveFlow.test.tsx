import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import App from '../App';
import type { WorkspaceSnapshot } from '../features/cycles/cycleModel';
import { WORKSPACE_STORAGE_KEY } from '../features/cycles/cycleStorage';

const userSetup = () => userEvent.setup();
const archiveAction = () => screen.getByRole('button', { name: 'Сохранить в гербарий' });
const getProgressbar = () => screen.getByRole('progressbar', { name: /прогресс/i });
const archiveDialog = () => screen.getByRole('dialog', { name: 'Сохранить этот цветок?' });
const completeArchive = () =>
  within(archiveDialog()).getByRole('button', { name: 'Сохранить и начать новый цикл' });

async function addTask(user: ReturnType<typeof userSetup>, title: string) {
  const field = screen.getByRole('textbox', { name: 'Название новой задачи' });
  await user.click(field);
  await user.paste(title);
  await user.keyboard('{Enter}');
}

function storedWorkspace(): WorkspaceSnapshot {
  return JSON.parse(localStorage.getItem(WORKSPACE_STORAGE_KEY) ?? 'null') as WorkspaceSnapshot;
}

describe('Completing a growth cycle', () => {
  it('only offers archival at full bloom and cancels without changing the saved cycle', async () => {
    const user = userSetup();
    render(<App />);
    expect(screen.queryByRole('button', { name: 'Сохранить в гербарий' })).toBeNull();
    await addTask(user, 'Прочитать главу');
    expect(screen.queryByRole('button', { name: 'Сохранить в гербарий' })).toBeNull();
    await user.click(screen.getByRole('checkbox'));
    expect(getProgressbar()).toHaveAttribute('aria-valuenow', '100');
    await user.click(archiveAction());
    await user.type(within(archiveDialog()).getByLabelText(/Название цикла/), 'Весенний день');
    await user.click(within(archiveDialog()).getByRole('button', { name: 'Отмена' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(archiveAction()).toHaveFocus();
    expect(storedWorkspace().herbarium).toHaveLength(0);
    await user.click(archiveAction());
    fireEvent(archiveDialog(), new Event('cancel', { cancelable: true }));
    expect(screen.queryByRole('dialog')).toBeNull();
    await addTask(user, 'Подготовить заметку');
    expect(screen.queryByRole('button', { name: 'Сохранить в гербарий' })).toBeNull();
    expect(getProgressbar()).toHaveAttribute('aria-valuenow', '50');
  });

  it('archives an immutable snapshot, clears undo and restores the new species and herbarium on reload', async () => {
    const user = userSetup();
    const { unmount } = render(<App />);
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Приоритет новой задачи' }),
      'high',
    );
    await addTask(user, 'Собрать материалы');
    await addTask(user, 'Лишняя задача');
    await user.click(screen.getByRole('button', { name: 'Удалить: Лишняя задача' }));
    await user.click(screen.getByRole('checkbox'));
    const before = storedWorkspace();
    await user.click(archiveAction());
    await user.type(within(archiveDialog()).getByLabelText(/Название цикла/), 'Первый лист');
    await user.click(completeArchive());
    const after = storedWorkspace();
    expect(after.currentCycle.tasks).toEqual([]);
    expect(after.currentCycle.id).not.toBe(before.currentCycle.id);
    expect(after.currentCycle.speciesId).toBe('calendula');
    expect(after.herbarium).toMatchObject([
      {
        cycleId: before.currentCycle.id,
        specimenNumber: 1,
        speciesId: 'aurora',
        customTitle: 'Первый лист',
        tasksSnapshot: before.currentCycle.tasks,
      },
    ]);
    expect(screen.queryByRole('button', { name: /^Отменить$/ })).toBeNull();
    expect(getProgressbar()).toHaveAttribute('aria-valuenow', '0');
    await addTask(user, 'Следующий шаг');
    expect(storedWorkspace().herbarium).toEqual(after.herbarium);
    unmount();
    render(<App />);
    expect(storedWorkspace().currentCycle.speciesId).toBe('calendula');
    expect(screen.getByRole('checkbox', { name: /Следующий шаг/ })).toBeVisible();
    await user.click(screen.getByRole('link', { name: /^Гербарий/ }));
    expect(await screen.findByRole('button', { name: /^Открыть экземпляр 001/ })).toBeVisible();
  });

  it('retains the dialog, cycle, and task state on write failure and allows a retry', async () => {
    const user = userSetup();
    render(<App />);
    await addTask(user, 'Записать идею');
    await user.click(screen.getByRole('checkbox'));
    const before = storedWorkspace();
    const setItem = Storage.prototype.setItem;
    const failing = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (
      this: Storage,
      key: string,
      value: string,
    ) {
      if (key === WORKSPACE_STORAGE_KEY) throw new DOMException('Full', 'QuotaExceededError');
      setItem.call(this, key, value);
    });
    await user.click(archiveAction());
    await user.click(completeArchive());
    expect(within(archiveDialog()).getByRole('alert')).toHaveTextContent('Не удалось сохранить');
    expect(storedWorkspace()).toEqual(before);
    expect(screen.queryByText('Цветок сохранён. Начался новый цикл.')).toBeNull();
    failing.mockRestore();
    await user.click(completeArchive());
    expect(storedWorkspace().herbarium).toHaveLength(1);
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
