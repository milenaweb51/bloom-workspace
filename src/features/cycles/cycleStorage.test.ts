import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TASKS_STORAGE_KEY } from '../tasks/taskStorage';
import { useTasks } from '../tasks/useTasks';
import { createWorkspace, type WorkspaceSnapshot } from './cycleModel';
import { readWorkspace, WORKSPACE_STORAGE_KEY, writeWorkspace } from './cycleStorage';

const legacyTask = {
  id: 'existing-id',
  title: 'Сохранённая задача',
  priority: 'high',
  completed: true,
  createdAt: '2026-03-04T10:00:00.000Z',
  updatedAt: '2026-03-05T10:00:00.000Z',
} as const;

describe('Workspace storage', () => {
  it('does not write on a fresh visit, and migrates legacy tasks with their metadata intact', () => {
    const fresh = renderHook(useTasks);
    expect(localStorage.getItem(WORKSPACE_STORAGE_KEY)).toBeNull();
    fresh.unmount();

    const legacy = JSON.stringify([legacyTask]);
    localStorage.setItem(TASKS_STORAGE_KEY, legacy);
    localStorage.setItem('bloom.theme.v1', 'dark');
    const migration = renderHook(useTasks);

    expect(migration.result.current.tasks).toEqual([legacyTask]);
    const firstCycle = migration.result.current.currentCycle;
    expect(firstCycle).toMatchObject({
      speciesId: 'aurora',
      startedAt: legacyTask.createdAt,
    });
    expect(localStorage.getItem(TASKS_STORAGE_KEY)).toBe(legacy);
    expect(localStorage.getItem('bloom.theme.v1')).toBe('dark');
    expect(readWorkspace().snapshot).toEqual({
      version: 2,
      currentCycle: { ...firstCycle, tasks: [legacyTask] },
      herbarium: [],
      nextSpecimenNumber: 1,
    });
    migration.unmount();
    expect(renderHook(useTasks).result.current.currentCycle).toEqual(firstCycle);
  });

  it.each(['{', '{"version":99,"saved":"keep me"}'])(
    'protects damaged or unsupported snapshots while allowing task work in memory (%s)',
    (raw) => {
      localStorage.setItem(WORKSPACE_STORAGE_KEY, raw);
      const { result } = renderHook(useTasks);
      expect(result.current.storageIssue).toBeTruthy();

      act(() => result.current.addTask({ title: 'Черновик', priority: 'normal' }));
      expect(result.current.tasks[0].title).toBe('Черновик');
      expect(result.current.storageIssue).toContain('в этой вкладке');
      expect(localStorage.getItem(WORKSPACE_STORAGE_KEY)).toBe(raw);
    },
  );

  it('recovers known tasks and unique supported specimens from a partially damaged snapshot', () => {
    const base = createWorkspace([legacyTask]);
    const entry = {
      id: 'specimen',
      specimenNumber: 3,
      cycleId: 'older-cycle',
      speciesId: 'lavender',
      startedAt: legacyTask.createdAt,
      completedAt: legacyTask.updatedAt,
      tasksSnapshot: [legacyTask],
    };
    const raw = JSON.stringify({
      ...base,
      currentCycle: {
        ...base.currentCycle,
        speciesId: 'future-plant',
        tasks: [legacyTask, legacyTask, { invalid: true }],
      },
      herbarium: [
        entry,
        { ...entry, specimenNumber: 8 },
        { ...entry, id: 'other', specimenNumber: 3 },
      ],
      nextSpecimenNumber: 9,
    });
    localStorage.setItem(WORKSPACE_STORAGE_KEY, raw);
    const loaded = readWorkspace();

    expect(loaded.issue).toBeTruthy();
    expect(loaded.snapshot.currentCycle).toMatchObject({
      id: base.currentCycle.id,
      startedAt: base.currentCycle.startedAt,
      speciesId: 'aurora',
      tasks: [legacyTask],
    });
    expect(loaded.snapshot.herbarium).toEqual([entry]);
    expect(loaded.snapshot.nextSpecimenNumber).toBe(9);
    expect(writeWorkspace(loaded.snapshot, loaded.access).ok).toBe(false);
    expect(localStorage.getItem(WORKSPACE_STORAGE_KEY)).toBe(raw);
  });

  it('keeps current tasks and pending undo when archiving fails, and clears both only after success', () => {
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify([legacyTask]));
    const { result, unmount } = renderHook(useTasks);
    act(() => result.current.addTask({ title: 'Соседняя задача', priority: 'normal' }));
    const removed = result.current.tasks[0];
    act(() => result.current.deleteTask(removed.id));

    const oldCycle = result.current.currentCycle;
    const previous = localStorage.getItem(WORKSPACE_STORAGE_KEY);
    const save = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Storage quota reached', 'QuotaExceededError');
    });
    act(() => expect(result.current.archiveCycle(oldCycle.id, 'Сад').ok).toBe(false));
    expect(result.current.currentCycle).toEqual(oldCycle);
    expect(result.current.tasks).toEqual([legacyTask]);
    expect(result.current.lastDeleted).toEqual(removed);
    expect(result.current.herbarium).toHaveLength(0);
    expect(localStorage.getItem(WORKSPACE_STORAGE_KEY)).toBe(previous);

    save.mockRestore();
    act(() => {
      expect(result.current.archiveCycle(oldCycle.id, 'Сад').ok).toBe(true);
      expect(result.current.archiveCycle(oldCycle.id, 'Повтор').ok).toBe(false);
      result.current.restoreTask(removed.id);
    });
    expect(result.current.tasks).toHaveLength(0);
    expect(result.current.lastDeleted).toBeUndefined();
    expect(result.current.herbarium).toHaveLength(1);
    expect(result.current.herbarium[0].tasksSnapshot).toEqual([legacyTask]);
    const newCycle = result.current.currentCycle;
    unmount();
    expect(renderHook(useTasks).result.current.currentCycle).toEqual(newCycle);
    expect(readWorkspace().snapshot.herbarium[0].customTitle).toBe('Сад');
  });

  it('keeps specimen numbers monotonic and does not change current tasks when deleting a specimen', () => {
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify([legacyTask]));
    const { result } = renderHook(useTasks);
    act(() => {
      expect(result.current.archiveCycle(result.current.currentCycle.id, '').ok).toBe(true);
    });
    const first = result.current.herbarium[0];
    act(() => result.current.addTask({ title: 'Второй цикл', priority: 'medium' }));
    const secondCycle = result.current.currentCycle;
    const task = result.current.tasks[0];
    act(() => {
      expect(result.current.removeSpecimen(first.id).ok).toBe(true);
      result.current.toggleTask(task.id);
    });
    expect(result.current.currentCycle).toEqual(secondCycle);
    expect(result.current.tasks[0]).toMatchObject({
      ...task,
      completed: true,
      updatedAt: expect.any(String),
    });
    expect(result.current.herbarium).toHaveLength(0);

    act(() => expect(result.current.archiveCycle(secondCycle.id, '').ok).toBe(true));
    expect(result.current.herbarium[0]).toMatchObject({
      specimenNumber: 2,
      speciesId: 'calendula',
    });
    expect(result.current.currentCycle.speciesId).toBe('lavender');
  });

  it('does not overwrite a completed cycle when another open view holds an older snapshot', () => {
    const snapshot: WorkspaceSnapshot = createWorkspace([legacyTask]);
    localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(snapshot));
    const first = renderHook(useTasks);
    const second = renderHook(useTasks);

    act(() =>
      expect(first.result.current.archiveCycle(snapshot.currentCycle.id, 'Первый').ok).toBe(true),
    );
    act(() => {
      expect(second.result.current.archiveCycle(snapshot.currentCycle.id, 'Дубль')).toMatchObject({
        ok: false,
        error: expect.stringContaining('другой вкладке'),
      });
    });
    expect(second.result.current.tasks).toEqual([legacyTask]);
    expect(readWorkspace().snapshot.herbarium).toMatchObject([{ customTitle: 'Первый' }]);
  });
});
