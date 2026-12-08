import { describe, expect, it } from 'vitest';
import type { Task } from '../tasks/taskModel';
import { archiveWorkspace, createWorkspace } from './cycleModel';

const start = '2026-03-01T10:00:00.000Z';
const end = '2026-03-02T10:00:00.000Z';

const done: Task = {
  id: 'existing-id',
  title: 'Прочитать главу',
  priority: 'high',
  completed: true,
  createdAt: start,
  updatedAt: end,
};

describe('Cycle transaction', () => {
  it('rejects empty or incomplete cycles', () => {
    const empty = createWorkspace();
    const incomplete = createWorkspace([done, { ...done, id: 'active', completed: false }]);
    expect(archiveWorkspace(empty, empty.currentCycle.id, '', end).ok).toBe(false);
    expect(archiveWorkspace(incomplete, incomplete.currentCycle.id, '', end).ok).toBe(false);
  });

  it('copies task history and creates a fresh cycle with the next species', () => {
    const source = { ...done };
    const workspace = createWorkspace([source]);
    const archive = archiveWorkspace(workspace, workspace.currentCycle.id, '  Март  ', end);
    expect(archive.ok).toBe(true);
    if (!archive.ok) return;

    expect(archive.entry).toMatchObject({
      cycleId: workspace.currentCycle.id,
      customTitle: 'Март',
      speciesId: 'aurora',
      specimenNumber: 1,
      startedAt: start,
      completedAt: end,
      tasksSnapshot: [done],
    });
    expect(archive.snapshot.currentCycle).toMatchObject({
      startedAt: end,
      speciesId: 'calendula',
      tasks: [],
    });
    expect(archive.snapshot.currentCycle.id).not.toBe(workspace.currentCycle.id);
    expect(archive.snapshot.nextSpecimenNumber).toBe(2);
    expect(archiveWorkspace(archive.snapshot, workspace.currentCycle.id, 'Дубликат', end).ok).toBe(
      false,
    );

    source.title = 'Новое название';
    expect(archive.entry.tasksSnapshot[0].title).toBe(done.title);
  });

  it('cycles deterministically after the final species and keeps advancing the archive number', () => {
    let workspace = createWorkspace([done]);
    const order = ['aurora', 'calendula', 'lavender', 'aurora'];
    for (const [index, species] of order.entries()) {
      expect(workspace.currentCycle.speciesId).toBe(species);
      const archive = archiveWorkspace(workspace, workspace.currentCycle.id, '', end);
      if (!archive.ok) throw new Error(archive.error);
      expect(archive.entry.specimenNumber).toBe(index + 1);
      expect(archive.entry).not.toHaveProperty('customTitle');
      workspace = {
        ...archive.snapshot,
        currentCycle: { ...archive.snapshot.currentCycle, tasks: [done] },
      };
    }
    expect(new Set(workspace.herbarium.map(({ id }) => id)).size).toBe(4);
  });
});
