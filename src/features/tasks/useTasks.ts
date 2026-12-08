import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  archiveWorkspace,
  createId,
  type GrowthCycle,
  type HerbariumEntry,
  type WorkspaceSnapshot,
} from '../cycles/cycleModel';
import { readWorkspace, writeWorkspace, type WorkspaceAccess } from '../cycles/cycleStorage';
import { titleError, type Task, type TaskDetails } from './taskModel';

interface TaskEntry {
  task: Task;
  deletedAtRevision?: number;
}

interface TaskState {
  currentCycle: Omit<GrowthCycle, 'tasks'>;
  herbarium: readonly HerbariumEntry[];
  nextSpecimenNumber: number;
  entries: TaskEntry[];
  revision: number;
  access: WorkspaceAccess;
  needsMigration?: boolean;
  storageIssue?: string;
}

type Action =
  | { type: 'add'; task: Task }
  | { type: 'example'; tasks: Task[] }
  | { type: 'edit'; id: string; details: TaskDetails; at: string }
  | { type: 'toggle'; id: string; at: string }
  | { type: 'delete'; id: string }
  | { type: 'undo'; id: string }
  | { type: 'dismiss' };

const example: TaskDetails[] = [
  { title: 'Записать одну идею на неделю', priority: 'high' },
  { title: 'Навести порядок на рабочем столе', priority: 'medium' },
  { title: 'Почитать десять минут', priority: 'normal' },
  { title: 'Прогуляться после обеда', priority: 'normal' },
  { title: 'Полить растения', priority: 'normal' },
];

function initialize(): TaskState {
  const { snapshot, access, issue, needsMigration } = readWorkspace();
  return { ...fromSnapshot(snapshot, access), storageIssue: issue, needsMigration };
}

function fromSnapshot(snapshot: WorkspaceSnapshot, access: WorkspaceAccess): TaskState {
  const { tasks, ...currentCycle } = snapshot.currentCycle;
  return {
    currentCycle,
    entries: tasks.map((task) => ({ task })),
    herbarium: snapshot.herbarium,
    nextSpecimenNumber: snapshot.nextSpecimenNumber,
    revision: 0,
    access,
  };
}

function currentTasks(entries: readonly TaskEntry[]): Task[] {
  return entries.filter((entry) => entry.deletedAtRevision === undefined).map(({ task }) => task);
}

function toSnapshot(state: TaskState): WorkspaceSnapshot {
  return {
    version: 2,
    currentCycle: { ...state.currentCycle, tasks: currentTasks(state.entries) },
    herbarium: state.herbarium,
    nextSpecimenNumber: state.nextSpecimenNumber,
  };
}

function taskReducer(state: TaskState, action: Action): TaskState {
  const revision = state.revision + 1;

  switch (action.type) {
    case 'add':
      return { ...state, revision, entries: [{ task: action.task }, ...state.entries] };
    case 'example':
      if (state.entries.some((entry) => entry.deletedAtRevision === undefined)) return state;
      return {
        ...state,
        revision,
        entries: [...action.tasks.map((task) => ({ task })), ...state.entries],
      };
    case 'dismiss':
      return {
        ...state,
        entries: state.entries.filter((entry) => entry.deletedAtRevision === undefined),
      };
  }

  const index = state.entries.findIndex(({ task }) => task.id === action.id);
  const entry = state.entries[index];
  if (!entry || (entry.deletedAtRevision !== undefined) !== (action.type === 'undo')) return state;

  const entries = [...state.entries];
  switch (action.type) {
    case 'edit':
      entries[index] = { task: { ...entry.task, ...action.details, updatedAt: action.at } };
      break;
    case 'toggle':
      entries[index] = {
        task: { ...entry.task, completed: !entry.task.completed, updatedAt: action.at },
      };
      break;
    case 'delete':
      entries[index] = { ...entry, deletedAtRevision: revision };
      break;
    case 'undo':
      entries[index] = { task: entry.task };
      break;
  }

  return { ...state, revision, entries };
}

function createTask(details: TaskDetails): Task {
  const now = new Date().toISOString();
  return { ...details, id: createId(), completed: false, createdAt: now, updatedAt: now };
}

export function useTasks() {
  const [state, setState] = useState(initialize);
  const latest = useRef(state);
  const { currentCycle, herbarium, nextSpecimenNumber, entries, storageIssue } = state;
  const commit = useCallback((next: TaskState) => {
    latest.current = next;
    setState(next);
  }, []);

  const { tasks, completed, lastDeleted, deletedCount } = useMemo(() => {
    const tasks = currentTasks(entries);
    const completed = tasks.filter((task) => task.completed).length;
    let lastDeleted: TaskEntry | undefined;
    let deletedCount = 0;

    for (const entry of entries) {
      if (entry.deletedAtRevision === undefined) continue;

      deletedCount += 1;
      if (entry.deletedAtRevision > (lastDeleted?.deletedAtRevision ?? 0)) lastDeleted = entry;
    }

    return { tasks, completed, lastDeleted: lastDeleted?.task, deletedCount };
  }, [entries]);

  useEffect(() => {
    const previous = latest.current;
    if (!previous.needsMigration) return;
    const result = writeWorkspace(toSnapshot(previous), previous.access);
    commit({
      ...previous,
      needsMigration: false,
      access: result.ok ? result.access : previous.access,
      storageIssue: result.ok ? previous.storageIssue : result.error,
    });
  }, [commit]);

  function dispatch(action: Action) {
    const previous = latest.current;
    const next = taskReducer(previous, action);
    if (next === previous) return;
    if (next.revision === previous.revision) {
      commit(next);
      return;
    }

    const result = writeWorkspace(toSnapshot(next), previous.access);
    commit({
      ...next,
      needsMigration: false,
      access: result.ok ? result.access : previous.access,
      storageIssue: result.ok ? undefined : result.error,
    });
  }

  function archiveCycle(expectedCycleId: string, customTitle: string) {
    const previous = latest.current;
    const archive = archiveWorkspace(
      toSnapshot(previous),
      expectedCycleId,
      customTitle,
      new Date().toISOString(),
    );
    if (!archive.ok) return archive;

    const result = writeWorkspace(archive.snapshot, previous.access);
    if (!result.ok) return result;

    commit(fromSnapshot(archive.snapshot, result.access));
    return { ok: true as const, entry: archive.entry };
  }

  function removeSpecimen(id: string) {
    const previous = latest.current;
    const herbarium = previous.herbarium.filter((entry) => entry.id !== id);
    if (herbarium.length === previous.herbarium.length) {
      return { ok: false as const, error: 'Экземпляр уже отсутствует в гербарии.' };
    }

    const next = { ...previous, herbarium };
    const result = writeWorkspace(toSnapshot(next), previous.access);
    if (!result.ok) return result;

    commit({ ...next, access: result.access, storageIssue: undefined, needsMigration: false });
    return { ok: true as const };
  }

  function addTask(details: TaskDetails) {
    if (titleError(details.title)) return;
    dispatch({ type: 'add', task: createTask({ ...details, title: details.title.trim() }) });
  }

  function updateTask(id: string, details: TaskDetails) {
    if (titleError(details.title)) return;
    dispatch({
      type: 'edit',
      id,
      details: { ...details, title: details.title.trim() },
      at: new Date().toISOString(),
    });
  }

  return {
    tasks,
    completed,
    currentCycle,
    herbarium,
    nextSpecimenNumber,
    entries,
    storageIssue,
    lastDeleted,
    deletedCount,
    addTask,
    updateTask,
    toggleTask: (id: string) => dispatch({ type: 'toggle', id, at: new Date().toISOString() }),
    deleteTask: (id: string) => dispatch({ type: 'delete', id }),
    restoreTask: (id: string) => dispatch({ type: 'undo', id }),
    dismissDeletions: () => dispatch({ type: 'dismiss' }),
    loadExample: () => dispatch({ type: 'example', tasks: example.map(createTask) }),
    archiveCycle,
    removeSpecimen,
  };
}
