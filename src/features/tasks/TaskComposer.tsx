import { Plus } from 'lucide-react';
import { useState, type FormEvent, type RefObject } from 'react';
import {
  TASK_TITLE_LIMIT,
  isPriority,
  priorities,
  titleError,
  type Priority,
  type TaskDetails,
} from './taskModel';

export function PrioritySelect({
  label,
  value,
  onChange,
}: {
  label: string;
  value: Priority;
  onChange: (value: Priority) => void;
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(event) => {
        const next = event.currentTarget.value;
        if (isPriority(next)) onChange(next);
      }}
    >
      {Object.entries(priorities).map(([priority, name]) => (
        <option key={priority} value={priority}>
          {name}
        </option>
      ))}
    </select>
  );
}

export function TaskComposer({
  inputRef,
  onAdd,
}: {
  inputRef: RefObject<HTMLInputElement | null>;
  onAdd: (details: TaskDetails) => void;
}) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<Priority>('normal');
  const [error, setError] = useState<string>();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const issue = titleError(title);
    setError(issue);

    if (!issue) {
      onAdd({ title: title.trim(), priority });
      setTitle('');
      setPriority('normal');
    }

    inputRef.current?.focus();
  }

  return (
    <form className="task-composer" onSubmit={submit}>
      <div className="task-composer-fields">
        <input
          ref={inputRef}
          aria-label="Название новой задачи"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'task-composer-error' : undefined}
          autoComplete="off"
          enterKeyHint="done"
          maxLength={TASK_TITLE_LIMIT}
          placeholder="Что хочется сделать?"
          value={title}
          onChange={(event) => {
            setTitle(event.currentTarget.value);
            if (error) setError(undefined);
          }}
        />
        <PrioritySelect label="Приоритет новой задачи" value={priority} onChange={setPriority} />
        <button className="task-add" type="submit">
          <Plus aria-hidden="true" size={17} />
          Добавить
        </button>
      </div>
      {error && (
        <p className="task-error" id="task-composer-error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
