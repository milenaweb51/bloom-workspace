import { useState, type FormEvent } from 'react';
import { CYCLE_TITLE_LIMIT } from '../features/cycles/cycleModel';
import { BotanicalPlant } from '../features/growth/BotanicalPlant';
import { getProgress } from '../features/growth/progress';
import { plantSpecies } from '../features/growth/species';
import type { useTasks } from '../features/tasks/useTasks';
import { Dialog } from './Dialog';

const dateFormatter = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'long' });

interface ArchiveCycleDialogProps {
  workspace: ReturnType<typeof useTasks>;
  onClose: () => void;
  onSaved: () => void;
}

export function ArchiveCycleDialog({ workspace, onClose, onSaved }: ArchiveCycleDialogProps) {
  const [expectedCycleId] = useState(workspace.currentCycle.id);
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');
  const { speciesId } = workspace.currentCycle;
  const now = new Date();
  const progress = getProgress(workspace.completed, workspace.tasks.length);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = workspace.archiveCycle(expectedCycleId, title);
    if (result.ok) {
      onSaved();
    } else {
      setError(result.error);
    }
  }

  return (
    <Dialog title="Сохранить этот цветок?" className="archive-cycle-dialog" onClose={onClose}>
      <div className="archive-candidate">
        <div className="archive-candidate-illustration">
          <BotanicalPlant
            index={4}
            stage={getProgress(1, 1).stage}
            speciesId={speciesId}
            variant="specimen"
          />
        </div>
        <div>
          <p className="archive-candidate-number">
            Экземпляр {String(workspace.nextSpecimenNumber).padStart(3, '0')}
          </p>
          <p className="archive-candidate-species">{plantSpecies[speciesId].name}</p>
          <p>
            Выполнено {workspace.completed} из {workspace.tasks.length}
          </p>
          <time dateTime={now.toISOString()}>{dateFormatter.format(now)}</time>
        </div>
      </div>
      <p className="archive-cycle-explanation">
        В гербарии останутся цветок и выполненные задачи. В рабочем пространстве начнётся новый
        цикл.
      </p>
      {workspace.deletedCount > 0 && (
        <p className="archive-cycle-explanation">
          После сохранения отмена удаления в этом цикле завершится.
        </p>
      )}
      <form className="archive-cycle-form" onSubmit={save}>
        <label htmlFor="archive-cycle-title">
          Название цикла <span>(необязательно)</span>
        </label>
        <input
          id="archive-cycle-title"
          value={title}
          onChange={(event) => setTitle(event.currentTarget.value)}
          maxLength={CYCLE_TITLE_LIMIT}
          autoComplete="off"
        />
        {error && (
          <p className="archive-cycle-error" role="alert">
            {error}
          </p>
        )}
        <div className="bloom-dialog-actions">
          <button type="button" className="dialog-action-secondary" onClick={onClose}>
            Отмена
          </button>
          <button
            type="submit"
            className="dialog-action-primary"
            disabled={progress.percent !== 100}
          >
            Сохранить и начать новый цикл
          </button>
        </div>
      </form>
    </Dialog>
  );
}
