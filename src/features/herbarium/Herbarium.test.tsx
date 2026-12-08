import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { HerbariumEntry, SpeciesId } from '../cycles/cycleModel';
import { Herbarium } from './Herbarium';

const date = (day: number) => `2026-03-0${day}T08:40:00.000Z`;

function specimen(specimenNumber: number, speciesId: SpeciesId, taskCount: number): HerbariumEntry {
  const completedAt = date(specimenNumber + 2);
  return {
    id: `entry-${specimenNumber}`,
    specimenNumber,
    cycleId: `cycle-${specimenNumber}`,
    speciesId,
    customTitle: `Цикл ${specimenNumber}`,
    startedAt: date(1),
    completedAt,
    tasksSnapshot: Array.from({ length: taskCount }, (_, index) => ({
      id: `task-${specimenNumber}-${index + 1}`,
      title: `Архивная задача ${specimenNumber}.${index + 1}`,
      completed: true,
      priority: index === 0 ? 'high' : 'medium',
      createdAt: date(1),
      updatedAt: completedAt,
    })),
  };
}

const entries = [specimen(2, 'calendula', 4), specimen(3, 'aurora', 2), specimen(1, 'aurora', 1)];
const unused = () => ({ ok: true as const });

describe('Herbarium', () => {
  it('shows the next specimen and a path to the tasks when empty', async () => {
    const user = userEvent.setup();
    const onBack = vi.fn();
    render(<Herbarium entries={[]} nextSpecimenNumber={5} onBack={onBack} onRemove={unused} />);

    expect(screen.getByText('СЛЕДУЮЩИЙ ЭКЗЕМПЛЯР / 005')).toBeVisible();
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
    expect(screen.queryByRole('list', { name: 'Сохранённые экземпляры' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Вернуться к задачам' }));
    expect(onBack).toHaveBeenCalledOnce();
  });

  it('calculates collection statistics and sorts the gallery with explicit choices', async () => {
    const user = userEvent.setup();
    render(
      <Herbarium entries={entries} nextSpecimenNumber={4} onBack={unused} onRemove={unused} />,
    );

    const stats = within(screen.getByLabelText('Статистика гербария'));
    expect(stats.getByText('Сохранено растений').nextElementSibling).toHaveTextContent('3');
    expect(stats.getByText('Выполнено задач').nextElementSibling).toHaveTextContent('7');
    expect(stats.getByText('Видов растений').nextElementSibling).toHaveTextContent('2');
    const cards = () =>
      within(screen.getByRole('list', { name: 'Сохранённые экземпляры' })).getAllByRole('button');
    const sort = screen.getByRole('combobox', { name: 'Сортировка экземпляров' });
    expect(cards()[0]).toHaveAccessibleName('Открыть экземпляр 003 — Аврора');
    await user.selectOptions(sort, 'oldest');
    expect(cards()[0]).toHaveAccessibleName('Открыть экземпляр 001 — Аврора');
    await user.selectOptions(sort, 'tasks');
    expect(cards()[0]).toHaveAccessibleName('Открыть экземпляр 002 — Календула');

    await user.selectOptions(screen.getByRole('combobox', { name: 'Вид растения' }), 'aurora');
    expect(cards()).toHaveLength(2);
    expect(cards()[0]).toHaveAccessibleName('Открыть экземпляр 003 — Аврора');
    expect(stats.getByText('Выполнено задач').nextElementSibling).toHaveTextContent('7');
  });

  it('shows the historical snapshot with priorities and returns focus on close', async () => {
    const user = userEvent.setup();
    render(
      <Herbarium entries={entries} nextSpecimenNumber={4} onBack={unused} onRemove={unused} />,
    );

    const opener = screen.getByRole('button', { name: 'Открыть экземпляр 002 — Календула' });
    await user.click(opener);
    const dialog = screen.getByRole('dialog', { name: 'Календула' });
    const detail = within(dialog);
    expect(detail.getByText('Цикл 2')).toBeVisible();
    expect(detail.getByText('Цикл начат')).toBeVisible();
    expect(detail.getByText('Цикл завершён')).toBeVisible();
    const tasks = within(detail.getByRole('list', { name: 'Архивный список задач' }));
    expect(tasks.getAllByRole('listitem')).toHaveLength(4);
    expect(tasks.getByText('Архивная задача 2.4')).toBeVisible();
    expect(tasks.getByText('Высокий')).toBeVisible();
    expect(tasks.queryByRole('checkbox')).not.toBeInTheDocument();
    // Simulate the native dialog cancel event emitted for Escape.
    fireEvent(dialog, new Event('cancel', { bubbles: true, cancelable: true }));
    expect(dialog).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
  });

  it('keeps the card until deletion is confirmed and the write succeeds', async () => {
    const user = userEvent.setup();
    const remove = vi
      .fn()
      .mockReturnValueOnce({ ok: false, error: 'Не удалось сохранить изменения.' })
      .mockReturnValueOnce({ ok: true });

    function Collection() {
      const [current, setCurrent] = useState(entries);
      return (
        <Herbarium
          entries={current}
          nextSpecimenNumber={4}
          onBack={unused}
          onRemove={(id) => {
            const result: ReturnType<Parameters<typeof Herbarium>[0]['onRemove']> = remove(id);
            if (result.ok) setCurrent((value) => value.filter((entry) => entry.id !== id));
            return result;
          }}
        />
      );
    }

    render(<Collection />);
    const card = screen.getByRole('button', { name: 'Открыть экземпляр 002 — Календула' });
    await user.click(card);
    await user.click(screen.getByRole('button', { name: 'Удалить экземпляр' }));
    await user.click(screen.getByRole('button', { name: 'Оставить экземпляр' }));
    expect(remove).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Удалить экземпляр' }));
    const confirm = screen.getByRole('button', { name: 'Удалить из гербария' });
    await user.click(confirm);
    expect(screen.getByRole('alert')).toHaveTextContent('Не удалось сохранить изменения.');
    expect(card).toBeInTheDocument();
    await user.click(confirm);
    expect(remove).toHaveBeenCalledTimes(2);
    expect(card).not.toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Открыть экземпляр 003 — Аврора' })).toBeVisible();
  });
});
