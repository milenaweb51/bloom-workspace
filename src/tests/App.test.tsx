import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import App from '../App';

const tasksKey = 'bloom.workspace.v2';
const legacyTasksKey = 'bloom.tasks.v1';
const themeKey = 'bloom.theme.v1';

function composer() {
  return screen.getByRole('textbox', { name: 'Название новой задачи' });
}

function taskButton(name: string) {
  return screen.getByRole('button', { name });
}

function taskCheckbox(title: string, completed = false) {
  const action = completed ? 'Вернуть в активные' : 'Отметить выполненной';
  return screen.getByRole('checkbox', { name: `${action}: ${title}` });
}

async function addTask(user: ReturnType<typeof userEvent.setup>, title: string) {
  await user.click(composer());
  await user.paste(title);
  await user.keyboard('{Enter}');
}

describe('Task workspace', () => {
  it('starts empty and adds trimmed titles by button and Enter', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Время начать.' })).toBeVisible();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
    expect(screen.getByText('Семя', { selector: '.growth-journal__name' })).toBeVisible();

    await user.type(composer(), '  Прочитать главу  ');
    await user.click(taskButton('Добавить'));
    await addTask(user, 'Полить растения');

    expect(screen.getByText('Прочитать главу').textContent).toBe('Прочитать главу');
    expect(taskCheckbox('Прочитать главу')).not.toBeChecked();
    expect(taskCheckbox('Полить растения')).not.toBeChecked();
    expect(composer()).toHaveValue('');
  });

  it('rejects whitespace-only titles', async () => {
    const user = userEvent.setup();
    render(<App />);

    await addTask(user, '    ');

    expect(screen.getByText('Введите название задачи.')).toBeVisible();
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    expect(composer()).toHaveFocus();
  });

  it('accepts 200 characters and caps titles at that limit', async () => {
    const user = userEvent.setup();
    const title = 'я'.repeat(200);
    render(<App />);

    await user.click(composer());
    await user.paste(`${title}ю`);
    expect(composer()).toHaveValue(title);
    await user.keyboard('{Enter}');

    expect(taskCheckbox(title)).toBeInTheDocument();
  });

  it('updates overall progress when marking a task complete and active again', async () => {
    const user = userEvent.setup();
    render(<App />);
    await addTask(user, 'Прочитать главу');
    await addTask(user, 'Полить растения');
    await user.click(taskButton('Выполненные 0'));
    expect(screen.getByRole('heading', { name: 'Пока без завершений.' })).toBeVisible();
    await user.click(taskButton('Все 2'));

    await user.click(taskCheckbox('Прочитать главу'));
    expect(taskCheckbox('Прочитать главу', true)).toBeChecked();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '50');
    expect(screen.getByText('Развитие', { selector: '.growth-journal__name' })).toBeVisible();

    await user.click(taskCheckbox('Полить растения'));
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
    expect(screen.getByText('Цветение', { selector: '.growth-journal__name' })).toBeVisible();
    await user.click(taskButton('Активные 0'));
    expect(screen.getByRole('heading', { name: 'Все дела завершены.' })).toBeVisible();
    await user.click(taskButton('Все 2'));

    await user.click(taskCheckbox('Прочитать главу', true));
    expect(taskCheckbox('Прочитать главу')).not.toBeChecked();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '50');
  });

  it('sets priority on creation and keeps the original title and priority if editing is cancelled', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Приоритет новой задачи' }),
      'high',
    );
    await addTask(user, 'Полить растения');
    await user.click(taskButton('Редактировать: Полить растения'));

    const title = screen.getByRole('textbox', { name: 'Название задачи' });
    const priority = screen.getByRole('combobox', { name: 'Приоритет задачи' });
    expect(priority).toHaveValue('high');
    await user.selectOptions(priority, 'medium');
    await user.clear(title);
    await user.keyboard('{Enter}');
    expect(screen.getByText('Введите название задачи.')).toBeVisible();
    expect(title).toBeInTheDocument();
    await user.type(title, 'Незавершённое изменение{Escape}');
    expect(taskCheckbox('Полить растения')).toBeInTheDocument();
    expect(screen.queryByRole('textbox', { name: 'Название задачи' })).not.toBeInTheDocument();

    await user.click(taskButton('Редактировать: Полить растения'));
    expect(screen.getByRole('combobox', { name: 'Приоритет задачи' })).toHaveValue('high');
  });

  it('saves an edited title and priority and restores both after a reload', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    await addTask(user, 'Полить растения');
    await user.click(taskCheckbox('Полить растения'));
    await user.click(taskButton('Редактировать: Полить растения'));

    const title = screen.getByRole('textbox', { name: 'Название задачи' });
    await user.selectOptions(screen.getByRole('combobox', { name: 'Приоритет задачи' }), 'medium');
    await user.clear(title);
    await user.type(title, 'Полить базилик{Enter}');

    expect(taskCheckbox('Полить базилик', true)).toBeChecked();
    unmount();
    render(<App />);

    expect(taskCheckbox('Полить базилик', true)).toBeChecked();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
    await user.click(taskButton('Редактировать: Полить базилик'));
    expect(screen.getByRole('combobox', { name: 'Приоритет задачи' })).toHaveValue('medium');
  });

  it('filters by status and searches in Cyrillic without changing counts or progress', async () => {
    const user = userEvent.setup();
    render(<App />);
    await addTask(user, 'Полить растения');
    await addTask(user, 'Полить базилик');
    await addTask(user, 'Прочитать главу');
    await user.click(taskCheckbox('Полить растения'));

    await user.click(taskButton('Активные 2'));
    expect(taskButton('Активные 2')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getAllByRole('checkbox')).toHaveLength(2);

    const search = screen.getByRole('searchbox', { name: 'Поиск по задачам' });
    await user.type(search, 'ПОЛИТЬ');
    expect(screen.getAllByRole('checkbox')).toHaveLength(1);
    expect(taskCheckbox('Полить базилик')).toBeInTheDocument();
    expect(taskButton('Все 3')).toBeVisible();
    expect(taskButton('Выполненные 1')).toBeVisible();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '33');

    await user.click(taskButton('Выполненные 1'));
    expect(screen.getAllByRole('checkbox')).toHaveLength(1);
    expect(taskCheckbox('Полить растения', true)).toBeInTheDocument();
    await user.clear(search);
    await user.type(search, 'Несуществующая задача');
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Задачи не найдены.' })).toBeVisible();

    await user.click(taskButton('Сбросить поиск'));
    expect(search).toHaveValue('');
    expect(search).toHaveFocus();
    expect(taskCheckbox('Полить растения', true)).toBeInTheDocument();
  });

  it('deletes a task, updates statistics immediately and keeps the deletion after reload', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    await addTask(user, 'Полить растения');
    await addTask(user, 'Прочитать главу');
    await user.click(taskCheckbox('Полить растения'));

    await user.click(taskButton('Удалить: Полить растения'));
    expect(screen.getByText('Задача удалена.')).toBeVisible();
    expect(taskButton('Все 1')).toBeVisible();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');

    unmount();
    render(<App />);
    expect(screen.queryByRole('checkbox', { name: /Полить растения/ })).not.toBeInTheDocument();
    expect(taskCheckbox('Прочитать главу')).toBeInTheDocument();
  });

  it('restores two consecutive deletions with their original ids, order and priorities', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Приоритет новой задачи' }),
      'high',
    );
    await addTask(user, 'Полить растения');
    await addTask(user, 'Прочитать главу');
    await addTask(user, 'Подписать открытку');
    await user.click(taskCheckbox('Полить растения'));
    const savedBeforeDeletion = localStorage.getItem(tasksKey);

    await user.click(taskButton('Удалить: Полить растения'));
    await user.click(taskButton('Удалить: Прочитать главу'));
    expect(screen.getAllByRole('checkbox')).toHaveLength(1);
    await user.click(taskButton('Отменить'));
    await user.click(taskButton('Отменить'));

    expect(taskCheckbox('Полить растения', true)).toBeChecked();
    expect(taskCheckbox('Прочитать главу')).not.toBeChecked();
    expect(taskCheckbox('Подписать открытку')).not.toBeChecked();
    expect(localStorage.getItem(tasksKey)).toBe(savedBeforeDeletion);
  });

  it('populates example tasks only after the user requests them', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();

    await user.click(taskButton('Показать пример'));

    expect(screen.getAllByRole('checkbox')).toHaveLength(5);
    expect(screen.queryByRole('button', { name: 'Показать пример' })).not.toBeInTheDocument();
  });
});

describe('Local storage', () => {
  it('recovers gracefully from corrupted JSON and lets the user create a new list', async () => {
    const user = userEvent.setup();
    localStorage.setItem(legacyTasksKey, '[{');
    render(<App />);

    expect(screen.getByText('Не удалось восстановить сохранённые задачи.')).toBeVisible();
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();

    await addTask(user, 'Начать заново');
    expect(taskCheckbox('Начать заново')).toBeInTheDocument();
    expect(localStorage.getItem(tasksKey)).toContain('Начать заново');
    expect(localStorage.getItem(legacyTasksKey)).toBe('[{');
  });

  it('keeps valid records when a stored list contains an invalid task', () => {
    localStorage.setItem(
      legacyTasksKey,
      JSON.stringify([
        {
          id: 'existing-id',
          title: 'Сохранённая задача',
          priority: 'medium',
          completed: true,
          createdAt: '2026-03-04T10:00:00.000Z',
          updatedAt: '2026-03-04T10:00:00.000Z',
          futureField: 'ignored',
        },
        { id: 'invalid-id', title: 'Повреждённая задача', completed: 'true' },
      ]),
    );
    render(<App />);

    expect(taskCheckbox('Сохранённая задача', true)).toBeChecked();
    expect(screen.queryByText('Повреждённая задача')).not.toBeInTheDocument();
    expect(screen.getByText('Часть сохранённых задач не удалось восстановить.')).toBeVisible();
  });

  it('warns when saving fails and keeps the new task usable for the current session', async () => {
    const user = userEvent.setup();
    const setItem = Storage.prototype.setItem;
    const save = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (
      this: Storage,
      key: string,
      value: string,
    ) {
      if (key === tasksKey) throw new DOMException('Storage quota reached', 'QuotaExceededError');
      setItem.call(this, key, value);
    });
    render(<App />);

    await addTask(user, 'Прочитать главу');
    expect(screen.getByText('Не удалось сохранить задачи на этом устройстве.')).toBeVisible();
    expect(localStorage.getItem(tasksKey)).toBeNull();

    await user.click(taskCheckbox('Прочитать главу'));
    expect(taskCheckbox('Прочитать главу', true)).toBeChecked();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');

    await user.click(taskButton('Редактировать: Прочитать главу'));
    const title = screen.getByRole('textbox', { name: 'Название задачи' });
    await user.clear(title);
    await user.type(title, 'Прочитать две главы{Enter}');
    expect(taskCheckbox('Прочитать две главы', true)).toBeChecked();
    expect(screen.queryByText('Задача сохранена.')).not.toBeInTheDocument();

    save.mockRestore();
    await addTask(user, 'Сохранить новую задачу');
    expect(localStorage.getItem(tasksKey)).toContain('Прочитать две главы');
    expect(localStorage.getItem(tasksKey)).toContain('Сохранить новую задачу');
    expect(screen.queryByText('Не удалось сохранить задачи на этом устройстве.')).toBeNull();
  });

  it('can open and edit a list when the browser denies storage access', async () => {
    const user = userEvent.setup();
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('Storage access denied', 'SecurityError');
    });
    render(<App />);

    expect(screen.getByText('Не удалось восстановить сохранённые задачи.')).toBeVisible();
    await addTask(user, 'Записать идею');
    expect(taskCheckbox('Записать идею')).toBeInTheDocument();
    expect(screen.getByText('Не удалось сохранить задачи на этом устройстве.')).toBeVisible();
  });

  it('restores the selected color theme after a reload', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    await user.click(taskButton('Включить тёмную тему'));
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
    expect(localStorage.getItem(themeKey)).toBe('dark');

    unmount();
    document.documentElement.removeAttribute('data-theme');
    render(<App />);
    expect(taskButton('Включить светлую тему')).toBeVisible();
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');

    await user.click(taskButton('Включить светлую тему'));
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
    expect(localStorage.getItem(themeKey)).toBe('light');
  });
});
