import { isStoredDate, parseTasks, TASKS_STORAGE_KEY } from '../tasks/taskStorage';
import {
  CYCLE_TITLE_LIMIT,
  createWorkspace,
  isSpeciesId,
  type HerbariumEntry,
  type WorkspaceSnapshot,
} from './cycleModel';

export const WORKSPACE_STORAGE_KEY = 'bloom.workspace.v2';

const READ_ERROR = 'Не удалось восстановить сохранённые задачи.';
const WRITE_ERROR = 'Не удалось сохранить задачи на этом устройстве.';
const DAMAGED_WORKSPACE =
  'Сохранение BLOOM повреждено. Исходная копия осталась в браузере, правки доступны в этой вкладке.';
const UNKNOWN_VERSION =
  'Формат сохранения BLOOM несовместим с этой версией. Правки доступны в этой вкладке.';

export interface WorkspaceAccess {
  raw: string | null;
  legacyRaw?: string | null;
  protection?: string;
}

interface LoadedWorkspace {
  snapshot: WorkspaceSnapshot;
  access: WorkspaceAccess;
  needsMigration?: boolean;
  issue?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isId(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isSpecimenNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 1;
}

function readSpecimen(value: unknown): HerbariumEntry | undefined {
  if (!isRecord(value)) return;
  const { id, specimenNumber, cycleId, speciesId, customTitle, startedAt, completedAt } = value;
  if (
    !isId(id) ||
    !isSpecimenNumber(specimenNumber) ||
    !isId(cycleId) ||
    !isSpeciesId(speciesId) ||
    !isStoredDate(startedAt) ||
    !isStoredDate(completedAt) ||
    (customTitle !== undefined &&
      (typeof customTitle !== 'string' || customTitle.trim().length > CYCLE_TITLE_LIMIT))
  ) {
    return;
  }

  const { tasks, valid } = parseTasks(value.tasksSnapshot);
  if (!valid || !tasks.length || tasks.some((task) => !task.completed)) return;
  return {
    id,
    specimenNumber,
    cycleId,
    speciesId,
    customTitle: customTitle?.trim() || undefined,
    startedAt,
    completedAt,
    tasksSnapshot: tasks,
  };
}

function readHerbarium(value: unknown) {
  const herbarium: HerbariumEntry[] = [];
  let maxNumber = 0;
  if (!Array.isArray(value)) return { herbarium, maxNumber, valid: false };

  const ids = new Set<string>();
  const cycles = new Set<string>();
  const numbers = new Set<number>();
  for (const candidate of value) {
    if (isRecord(candidate) && isSpecimenNumber(candidate.specimenNumber)) {
      maxNumber = Math.max(maxNumber, candidate.specimenNumber);
    }

    const entry = readSpecimen(candidate);
    if (
      !entry ||
      ids.has(entry.id) ||
      cycles.has(entry.cycleId) ||
      numbers.has(entry.specimenNumber)
    ) {
      continue;
    }
    herbarium.push(entry);
    ids.add(entry.id);
    cycles.add(entry.cycleId);
    numbers.add(entry.specimenNumber);
  }
  return { herbarium, maxNumber, valid: herbarium.length === value.length };
}

function readSnapshot(value: unknown, raw: string): LoadedWorkspace {
  if (!isRecord(value) || value.version !== 2) {
    const issue =
      isRecord(value) && typeof value.version === 'number' ? UNKNOWN_VERSION : DAMAGED_WORKSPACE;
    return { snapshot: createWorkspace(), issue, access: { raw, protection: issue } };
  }

  const cycle = isRecord(value.currentCycle) ? value.currentCycle : {};
  const { tasks, valid: tasksValid } = parseTasks(cycle.tasks);
  const { herbarium, maxNumber, valid: herbariumValid } = readHerbarium(value.herbarium);
  const { id, startedAt, speciesId } = cycle;
  const idValid = isId(id) && !herbarium.some((entry) => entry.cycleId === id);
  const dateValid = isStoredDate(startedAt);
  const speciesValid = isSpeciesId(speciesId);
  const cycleValid = idValid && dateValid && speciesValid;
  const nextSpecimenNumber = value.nextSpecimenNumber;
  const numberValid = isSpecimenNumber(nextSpecimenNumber) && nextSpecimenNumber > maxNumber;
  const issue =
    tasksValid && cycleValid && herbariumValid && numberValid ? undefined : DAMAGED_WORKSPACE;
  const currentCycle = cycleValid
    ? { id, startedAt, speciesId, tasks }
    : {
        ...createWorkspace(tasks).currentCycle,
        ...(idValid ? { id } : {}),
        ...(dateValid ? { startedAt } : {}),
        ...(speciesValid ? { speciesId } : {}),
      };

  return {
    snapshot: {
      version: 2,
      currentCycle,
      herbarium,
      nextSpecimenNumber: numberValid
        ? nextSpecimenNumber
        : Math.min(Number.MAX_SAFE_INTEGER, maxNumber + 1),
    },
    issue,
    access: { raw, protection: issue },
  };
}

function readLegacy(legacyRaw: string | null): LoadedWorkspace {
  const access = { raw: null, legacyRaw };
  if (legacyRaw === null) return { snapshot: createWorkspace(), access };

  try {
    const value: unknown = JSON.parse(legacyRaw);
    const { tasks, valid } = parseTasks(value);
    const needsMigration = tasks.length > 0;
    return {
      snapshot: createWorkspace(tasks),
      access,
      needsMigration,
      issue: valid
        ? undefined
        : needsMigration
          ? 'Часть сохранённых задач не удалось восстановить.'
          : READ_ERROR,
    };
  } catch {
    return { snapshot: createWorkspace(), access, issue: READ_ERROR };
  }
}

export function readWorkspace(): LoadedWorkspace {
  try {
    const storage = window.localStorage;
    const raw = storage.getItem(WORKSPACE_STORAGE_KEY);
    if (raw === null) return readLegacy(storage.getItem(TASKS_STORAGE_KEY));

    try {
      const value: unknown = JSON.parse(raw);
      return readSnapshot(value, raw);
    } catch {
      return {
        snapshot: createWorkspace(),
        issue: DAMAGED_WORKSPACE,
        access: { raw, protection: DAMAGED_WORKSPACE },
      };
    }
  } catch {
    return {
      snapshot: createWorkspace(),
      issue: READ_ERROR,
      access: { raw: null, legacyRaw: null },
    };
  }
}

export function writeWorkspace(
  snapshot: WorkspaceSnapshot,
  previous: WorkspaceAccess,
): { ok: true; access: WorkspaceAccess } | { ok: false; error: string } {
  if (previous.protection) return { ok: false, error: previous.protection };

  try {
    const storage = window.localStorage;
    const raw = JSON.stringify(snapshot);
    if (
      storage.getItem(WORKSPACE_STORAGE_KEY) !== previous.raw ||
      (previous.raw === null && storage.getItem(TASKS_STORAGE_KEY) !== previous.legacyRaw)
    ) {
      return {
        ok: false,
        error: 'Данные BLOOM изменились в другой вкладке. Эти правки доступны в текущей вкладке.',
      };
    }
    storage.setItem(WORKSPACE_STORAGE_KEY, raw);
    return { ok: true, access: { raw } };
  } catch {
    return { ok: false, error: WRITE_ERROR };
  }
}
