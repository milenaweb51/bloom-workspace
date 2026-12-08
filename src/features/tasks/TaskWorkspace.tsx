import { AlertCircle, ArrowUpRight, Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { TaskComposer } from './TaskComposer';
import { TaskItem } from './TaskItem';
import { activeTaskText, type Task, type TaskDetails } from './taskModel';
import type { useTasks } from './useTasks';
import './tasks.css';

const filters = {
  all: 'Все',
  active: 'Активные',
  completed: 'Выполненные',
} as const;

type Filter = keyof typeof filters;

function matchesSearch(title: string, search: string) {
  return title.toLocaleLowerCase('ru').includes(search);
}

function matchesFilter(task: Task, filter: Filter) {
  return filter === 'all' || task.completed === (filter === 'completed');
}

function TaskFilters({
  filter,
  counts,
  onChange,
}: {
  filter: Filter;
  counts: Record<Filter, number>;
  onChange: (value: Filter) => void;
}) {
  return (
    <div className="task-filters" role="group" aria-label="Статус задач">
      {(Object.keys(filters) as Filter[]).map((value) => (
        <button
          key={value}
          aria-label={`${filters[value]} ${counts[value]}`}
          aria-pressed={filter === value}
          type="button"
          onClick={() => onChange(value)}
        >
          {filters[value]} <span>{counts[value]}</span>
        </button>
      ))}
    </div>
  );
}

const emptyCopy = {
  first: {
    title: 'Время начать.',
    body: 'Добавь первую задачу. Начать можно с одного маленького шага.',
  },
  active: { title: 'Все дела завершены.', body: 'Новые задачи появятся здесь.' },
  completed: { title: 'Пока без завершений.', body: 'Отмечай сделанное, и задачи появятся здесь.' },
  search: { title: 'Задачи не найдены.', body: 'Попробуй изменить запрос или сбросить поиск.' },
};

function EmptyState({
  state,
  onExample,
  onClear,
}: {
  state: keyof typeof emptyCopy;
  onExample: () => void;
  onClear: () => void;
}) {
  const { title, body } = emptyCopy[state];

  return (
    <div className="task-empty" key={state}>
      {state === 'first' && (
        <svg
          aria-hidden="true"
          className="task-empty-mark"
          width="64"
          height="58"
          viewBox="0 0 64 58"
          fill="none"
        >
          <path
            d="M16 43c4-5 10-7 16-7s12 2 16 7M22 48h20M32 36c-.5-9 3.2-15 9-21m-9 15C24 29 18 24 16 16c9 0 16 4 17 10m2-4c.5-8 6.2-13 14-14-1 8-5.7 13-13 15"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M7 38v8m-4-4h8m43-26v6m-3-3h6"
            stroke="currentColor"
            strokeWidth=".9"
            strokeLinecap="round"
          />
        </svg>
      )}
      <h3>{title}</h3>
      <p>{body}</p>
      {state === 'first' && (
        <>
          <button
            className="task-text-button"
            onClick={onExample}
            type="button"
            aria-describedby="example-note"
          >
            Показать пример <ArrowUpRight aria-hidden="true" size={14} />
          </button>
          <small className="task-example-note" id="example-note">
            Пять примерных задач добавятся в текущий цикл.
          </small>
        </>
      )}
      {state === 'search' && (
        <button className="task-text-button" onClick={onClear} type="button">
          Сбросить поиск
        </button>
      )}
    </div>
  );
}

function Toast({
  count,
  onUndo,
  onClose,
}: {
  count: number;
  onUndo: () => void;
  onClose: () => void;
}) {
  return (
    <div className="task-toast">
      <span>{count === 1 ? 'Задача удалена.' : `Удалено задач: ${count}.`}</span>
      <button onClick={onUndo} type="button">
        Отменить
      </button>
      <button
        aria-label="Закрыть уведомление об удалении"
        className="task-toast-close"
        onClick={onClose}
        type="button"
      >
        <X aria-hidden="true" size={16} />
      </button>
    </div>
  );
}

export function TaskWorkspace({ workspace }: { workspace: ReturnType<typeof useTasks> }) {
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [drafts, setDrafts] = useState(() => new Map<string, TaskDetails>());
  const [exitingIds, setExitingIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState('');
  const composer = useRef<HTMLInputElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const exitTimeouts = useRef(new Map<string, number>());
  const { entries, tasks, completed, storageIssue, lastDeleted, deletedCount } = workspace;
  const active = tasks.length - completed;
  const counts = { all: tasks.length, active, completed };
  const normalizedQuery = query.trim().toLocaleLowerCase('ru');
  const visibleEntries = entries.filter(
    ({ task, deletedAtRevision }) =>
      (deletedAtRevision === undefined || exitingIds.includes(task.id)) &&
      matchesFilter(task, filter) &&
      matchesSearch(task.title, normalizedQuery),
  );

  useEffect(() => {
    const timeouts = exitTimeouts.current;
    return () => timeouts.forEach((timeout) => window.clearTimeout(timeout));
  }, []);

  function changeDraft(id: string, value?: TaskDetails) {
    setDrafts((current) => {
      const next = new Map(current);
      if (value) next.set(id, value);
      else next.delete(id);
      return next;
    });
  }

  function focusNextTask(control: HTMLElement) {
    const item = control.closest('li');
    const nextTask = item?.nextElementSibling?.querySelector<HTMLButtonElement>('[data-task-edit]');
    const previousTask =
      item?.previousElementSibling?.querySelector<HTMLButtonElement>('[data-task-edit]');
    const replacement = [nextTask, previousTask].find(
      (button) => button && !button.closest('[inert]'),
    );
    const target = replacement ?? composer.current;
    target?.focus();
  }

  function deleteTask(id: string, button: HTMLButtonElement) {
    focusNextTask(button);
    if (!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      window.clearTimeout(exitTimeouts.current.get(id));
      setExitingIds((current) => (current.includes(id) ? current : [...current, id]));
      const timeout = window.setTimeout(() => {
        setExitingIds((current) => current.filter((entry) => entry !== id));
        exitTimeouts.current.delete(id);
      }, 200);
      exitTimeouts.current.set(id, timeout);
    }
    setFeedback(`Удалено задач: ${deletedCount + 1}. Доступна отмена удаления.`);
    workspace.deleteTask(id);
  }

  function addTask(value: TaskDetails) {
    workspace.addTask(value);
    if (filter === 'completed') setFilter('all');
    if (!matchesSearch(value.title, normalizedQuery)) setQuery('');
    setFeedback('Задача добавлена.');
  }

  function showExample() {
    workspace.loadExample();
    setFilter('all');
    setQuery('');
    setFeedback('Добавлено пять примерных задач в текущий цикл.');
    composer.current?.focus();
  }

  function undoDeletion() {
    if (!lastDeleted) return;
    workspace.restoreTask(lastDeleted.id);
    if (deletedCount === 1) composer.current?.focus();
    setFeedback('Задача восстановлена.');
  }

  const emptyState =
    tasks.length === 0
      ? 'first'
      : normalizedQuery
        ? 'search'
        : filter === 'active'
          ? 'active'
          : 'completed';

  return (
    <section aria-labelledby="task-heading" className="task-workspace">
      <div className="task-workspace-heading">
        <h2 id="task-heading">Мои задачи</h2>
        <span>{activeTaskText(active)}</span>
      </div>

      <TaskComposer inputRef={composer} onAdd={addTask} />

      <div className="task-controls">
        <TaskFilters filter={filter} counts={counts} onChange={setFilter} />
        <div className="task-search">
          <Search aria-hidden="true" size={17} />
          <input
            ref={search}
            type="search"
            aria-label="Поиск по задачам"
            placeholder="Поиск"
            value={query}
            onChange={(event) => setQuery(event.currentTarget.value)}
          />
        </div>
      </div>

      {storageIssue && (
        <p className="task-storage-issue" role="alert">
          <AlertCircle aria-hidden="true" size={17} />
          {storageIssue}
        </p>
      )}

      {visibleEntries.length ? (
        <ul className="task-list" aria-label="Список задач">
          {visibleEntries.map(({ task, deletedAtRevision }) => (
            <TaskItem
              key={task.id}
              task={task}
              draft={drafts.get(task.id)}
              leaving={deletedAtRevision !== undefined}
              onDraftChange={(value) => changeDraft(task.id, value)}
              onSave={(value) => {
                workspace.updateTask(task.id, value);
                changeDraft(task.id);
                if (!matchesSearch(value.title, normalizedQuery)) search.current?.focus();
                setFeedback('Задача обновлена.');
              }}
              onToggle={(checkbox) => {
                if (filter !== 'all') focusNextTask(checkbox);
                workspace.toggleTask(task.id);
              }}
              onDelete={(button) => deleteTask(task.id, button)}
            />
          ))}
        </ul>
      ) : (
        <EmptyState
          state={emptyState}
          onExample={showExample}
          onClear={() => {
            setQuery('');
            search.current?.focus();
          }}
        />
      )}

      <span className="task-announcement" role="status">
        {feedback}
      </span>
      {lastDeleted && (
        <Toast
          count={deletedCount}
          onUndo={undoDeletion}
          onClose={() => {
            workspace.dismissDeletions();
            composer.current?.focus();
          }}
        />
      )}
    </section>
  );
}
