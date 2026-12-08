export const TASK_TITLE_LIMIT = 200;

export const priorities = {
  normal: 'Обычный',
  medium: 'Средний',
  high: 'Высокий',
} as const;

export type Priority = keyof typeof priorities;

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  priority: Priority;
  createdAt: string;
  updatedAt: string;
}

export type TaskDetails = Pick<Task, 'title' | 'priority'>;

export function isPriority(value: unknown): value is Priority {
  return typeof value === 'string' && Object.hasOwn(priorities, value);
}

export function titleError(title: string): string | undefined {
  const length = title.trim().length;
  if (!length) return 'Введите название задачи.';
  if (length > TASK_TITLE_LIMIT) return `Максимум ${TASK_TITLE_LIMIT} символов.`;
}

export function activeTaskText(count: number) {
  const lastDigit = count % 10;
  const lastTwoDigits = count % 100;

  if (lastTwoDigits >= 11 && lastTwoDigits <= 14) return `${count} активных задач`;
  if (lastDigit === 1) return `${count} активная задача`;
  if (lastDigit >= 2 && lastDigit <= 4) return `${count} активные задачи`;
  return `${count} активных задач`;
}
