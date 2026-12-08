import type { Task } from '../tasks/taskModel';

export const SPECIES_ORDER = ['aurora', 'calendula', 'lavender'] as const;
export const CYCLE_TITLE_LIMIT = 80;

export type SpeciesId = (typeof SPECIES_ORDER)[number];

export interface GrowthCycle {
  id: string;
  startedAt: string;
  speciesId: SpeciesId;
  tasks: readonly Task[];
}

export interface HerbariumEntry {
  readonly id: string;
  readonly specimenNumber: number;
  readonly cycleId: string;
  readonly speciesId: SpeciesId;
  readonly customTitle?: string;
  readonly startedAt: string;
  readonly completedAt: string;
  readonly tasksSnapshot: readonly Readonly<Task>[];
}

export interface WorkspaceSnapshot {
  version: 2;
  currentCycle: GrowthCycle;
  herbarium: readonly HerbariumEntry[];
  nextSpecimenNumber: number;
}

type FailedMutation = { ok: false; error: string };

export function isSpeciesId(value: unknown): value is SpeciesId {
  return SPECIES_ORDER.some((species) => species === value);
}

export function createId() {
  // getRandomValues is also available on local network addresses without HTTPS.
  return Array.from(crypto.getRandomValues(new Uint32Array(4)), (number) =>
    number.toString(16).padStart(8, '0'),
  ).join('');
}

export function createWorkspace(tasks: readonly Task[] = []): WorkspaceSnapshot {
  const startedAt =
    tasks.reduce<string | undefined>((earliest, task) => {
      if (!earliest || Date.parse(task.createdAt) < Date.parse(earliest)) return task.createdAt;
      return earliest;
    }, undefined) ?? new Date().toISOString();

  return {
    version: 2,
    currentCycle: { id: createId(), startedAt, speciesId: SPECIES_ORDER[0], tasks },
    herbarium: [],
    nextSpecimenNumber: 1,
  };
}

export function archiveWorkspace(
  workspace: WorkspaceSnapshot,
  expectedCycleId: string,
  title: string,
  completedAt: string,
): { ok: true; snapshot: WorkspaceSnapshot; entry: HerbariumEntry } | FailedMutation {
  const { currentCycle, herbarium, nextSpecimenNumber } = workspace;
  if (
    currentCycle.id !== expectedCycleId ||
    herbarium.some(({ cycleId }) => cycleId === expectedCycleId)
  ) {
    return { ok: false, error: 'Этот цикл уже сменился. Открой сохранение заново.' };
  }
  if (!currentCycle.tasks.length || currentCycle.tasks.some((task) => !task.completed)) {
    return { ok: false, error: 'Для сохранения цветка нужно завершить все задачи цикла.' };
  }

  const customTitle = title.trim();
  if (customTitle.length > CYCLE_TITLE_LIMIT) {
    return { ok: false, error: `Название цикла может содержать до ${CYCLE_TITLE_LIMIT} символов.` };
  }
  if (!Number.isSafeInteger(nextSpecimenNumber + 1)) {
    return { ok: false, error: 'Не удалось назначить следующий архивный номер.' };
  }
  const entry: HerbariumEntry = {
    id: createId(),
    specimenNumber: nextSpecimenNumber,
    cycleId: currentCycle.id,
    speciesId: currentCycle.speciesId,
    ...(customTitle ? { customTitle } : {}),
    startedAt: currentCycle.startedAt,
    completedAt,
    tasksSnapshot: currentCycle.tasks.map((task) => ({ ...task })),
  };
  const nextSpecies =
    SPECIES_ORDER[(SPECIES_ORDER.indexOf(currentCycle.speciesId) + 1) % SPECIES_ORDER.length];

  return {
    ok: true,
    entry,
    snapshot: {
      ...workspace,
      currentCycle: { id: createId(), startedAt: completedAt, speciesId: nextSpecies, tasks: [] },
      herbarium: [...herbarium, entry],
      nextSpecimenNumber: nextSpecimenNumber + 1,
    },
  };
}
