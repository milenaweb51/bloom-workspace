import { PencilLine, Trash2 } from 'lucide-react';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { PrioritySelect } from './TaskComposer';
import { priorities, TASK_TITLE_LIMIT, titleError, type Task, type TaskDetails } from './taskModel';

interface TaskItemProps {
  task: Task;
  draft?: TaskDetails;
  leaving: boolean;
  onDraftChange: (value?: TaskDetails) => void;
  onSave: (value: TaskDetails) => void;
  onToggle: (checkbox: HTMLInputElement) => void;
  onDelete: (button: HTMLButtonElement) => void;
}

export function TaskItem({
  task,
  draft,
  leaving,
  onDraftChange,
  onSave,
  onToggle,
  onDelete,
}: TaskItemProps) {
  const editButton = useRef<HTMLButtonElement>(null);
  const editInput = useRef<HTMLInputElement>(null);
  const editing = Boolean(draft);
  const wasEditing = useRef(editing);
  const errorId = useId();
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (editing && !wasEditing.current) {
      editInput.current?.focus();
      editInput.current?.select();
    } else if (!editing && wasEditing.current) {
      editButton.current?.focus();
    }
    wasEditing.current = editing;
  }, [editing]);

  function saveEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft) return;
    const issue = titleError(draft.title);
    setError(issue);
    if (!issue) onSave({ ...draft, title: draft.title.trim() });
  }

  function cancelEdit() {
    setError(undefined);
    onDraftChange(undefined);
  }

  return (
    <li
      className="task-item"
      data-completed={task.completed}
      data-leaving={leaving}
      inert={leaving}
      aria-hidden={leaving || undefined}
    >
      {draft ? (
        <form
          className="task-edit"
          onSubmit={saveEdit}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              event.preventDefault();
              cancelEdit();
            }
          }}
        >
          <input
            aria-label="Название задачи"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            autoComplete="off"
            ref={editInput}
            maxLength={TASK_TITLE_LIMIT}
            value={draft.title}
            onChange={(event) => {
              onDraftChange({ ...draft, title: event.currentTarget.value });
              if (error) setError(undefined);
            }}
          />
          <div className="task-edit-controls">
            <PrioritySelect
              label="Приоритет задачи"
              value={draft.priority}
              onChange={(priority) => onDraftChange({ ...draft, priority })}
            />
            <button type="submit">Сохранить</button>
            <button aria-label="Отменить редактирование" type="button" onClick={cancelEdit}>
              Отмена
            </button>
          </div>
          {error && (
            <p className="task-error" id={errorId} role="alert">
              {error}
            </p>
          )}
        </form>
      ) : (
        <>
          <label className="task-check">
            <input
              type="checkbox"
              checked={task.completed}
              aria-label={`${task.completed ? 'Вернуть в активные' : 'Отметить выполненной'}: ${task.title}`}
              onChange={(event) => onToggle(event.currentTarget)}
            />
            <span aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 18 18" fill="none">
                <path
                  d="M3.3 9.3l3.6 3.6L14.9 5"
                  pathLength="1"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </label>
          <div className="task-item-details">
            <span className="task-name">{task.title}</span>
            {task.priority !== 'normal' && (
              <span className="task-priority" data-priority={task.priority}>
                {priorities[task.priority]}
              </span>
            )}
          </div>
          <div className="task-item-actions">
            <button
              ref={editButton}
              data-task-edit=""
              aria-label={`Редактировать: ${task.title}`}
              title="Редактировать"
              type="button"
              onClick={() => onDraftChange({ title: task.title, priority: task.priority })}
            >
              <PencilLine aria-hidden="true" size={16} />
            </button>
            <button
              aria-label={`Удалить: ${task.title}`}
              title="Удалить"
              type="button"
              onClick={(event) => onDelete(event.currentTarget)}
            >
              <Trash2 aria-hidden="true" size={16} />
            </button>
          </div>
        </>
      )}
    </li>
  );
}
