import { isPriority, titleError, type Task } from './taskModel';

export const TASKS_STORAGE_KEY = 'bloom.tasks.v1';

export function isStoredDate(value: unknown): value is string {
  return typeof value === 'string' && Number.isFinite(Date.parse(value));
}

function parseTask(value: unknown): Task | undefined {
  if (typeof value !== 'object' || value === null) return;

  const { id, title, completed, priority, createdAt, updatedAt } = value as Record<string, unknown>;
  if (
    typeof id !== 'string' ||
    !id.trim() ||
    typeof title !== 'string' ||
    titleError(title) ||
    typeof completed !== 'boolean' ||
    !isPriority(priority) ||
    !isStoredDate(createdAt) ||
    !isStoredDate(updatedAt)
  ) {
    return;
  }

  return { id, title: title.trim(), completed, priority, createdAt, updatedAt };
}

export function parseTasks(value: unknown) {
  const tasks: Task[] = [];
  if (!Array.isArray(value)) return { tasks, valid: false };

  const ids = new Set<string>();
  for (const rawTask of value) {
    const task = parseTask(rawTask);
    if (task && !ids.has(task.id)) {
      tasks.push(task);
      ids.add(task.id);
    }
  }
  return { tasks, valid: tasks.length === value.length };
}
