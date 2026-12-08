import { ArrowLeft, ArrowUpRight, Trash2 } from 'lucide-react';
import { useLayoutEffect, useRef, useState } from 'react';
import { Dialog } from '../../components/Dialog';
import type { HerbariumEntry } from '../cycles/cycleModel';
import { BotanicalPlant } from '../growth/BotanicalPlant';
import { getProgress } from '../growth/progress';
import { plantSpecies } from '../growth/species';
import { priorities } from '../tasks/taskModel';
import { formatArchiveDate, specimenNumber, taskCount } from './herbariumPresentation';

const fullBloom = getProgress(1, 1).stage;

export function SpecimenDetails({
  entry,
  onClose,
  onRemove,
}: {
  entry: HerbariumEntry;
  onClose: () => void;
  onRemove: () => string | undefined;
}) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string>();
  const deleteButton = useRef<HTMLButtonElement>(null);
  const cancelButton = useRef<HTMLButtonElement>(null);
  const species = plantSpecies[entry.speciesId];

  useLayoutEffect(() => {
    if (confirming) cancelButton.current?.focus();
  }, [confirming]);

  return (
    <Dialog title={species.name} className="specimen-dialog" onClose={onClose}>
      <div className="specimen-detail">
        <figure className="specimen-detail-plate archive-paper">
          <figcaption className="archive-label" lang="en" aria-hidden="true">
            SPECIMEN {specimenNumber(entry.specimenNumber)}
          </figcaption>
          <BotanicalPlant
            index={4}
            stage={fullBloom}
            speciesId={entry.speciesId}
            variant="specimen"
          />
        </figure>

        <div className="specimen-history">
          <p className="archive-label specimen-detail-number">
            ЭКЗЕМПЛЯР {specimenNumber(entry.specimenNumber)}
          </p>
          {species.scientificName && (
            <p className="specimen-detail-science" lang="la">
              {species.scientificName}
            </p>
          )}
          {entry.customTitle && <h3 className="specimen-cycle-title">{entry.customTitle}</h3>}
          <dl className="specimen-dates">
            <div>
              <dt>Цикл начат</dt>
              <dd>
                <time dateTime={entry.startedAt}>{formatArchiveDate(entry.startedAt)}</time>
              </dd>
            </div>
            <div>
              <dt>Цикл завершён</dt>
              <dd>
                <time dateTime={entry.completedAt}>{formatArchiveDate(entry.completedAt)}</time>
              </dd>
            </div>
          </dl>
          <h3 className="specimen-history-heading">История цикла</h3>
          <p className="specimen-history-count">{taskCount(entry.tasksSnapshot.length)}</p>
          <ol className="specimen-history-tasks" aria-label="Архивный список задач">
            {entry.tasksSnapshot.map((task) => (
              <li key={task.id}>
                <span>{task.title}</span>
                <small>{priorities[task.priority]}</small>
              </li>
            ))}
          </ol>
          <button
            className="specimen-delete"
            ref={deleteButton}
            type="button"
            hidden={confirming}
            onClick={() => setConfirming(true)}
          >
            <Trash2 size={16} aria-hidden="true" />
            Удалить экземпляр
          </button>
          {confirming && (
            <div className="specimen-confirmation">
              <p>Удалить растение и всю историю этого цикла?</p>
              {error && (
                <p className="specimen-remove-error" role="alert">
                  {error}
                </p>
              )}
              <div className="specimen-confirmation-actions">
                <button
                  type="button"
                  className="specimen-keep"
                  ref={cancelButton}
                  onClick={() => {
                    setConfirming(false);
                    setError(undefined);
                    // The button is hidden until React commits the cancelled state.
                    requestAnimationFrame(() => deleteButton.current?.focus());
                  }}
                >
                  <ArrowLeft size={14} aria-hidden="true" />
                  Оставить экземпляр
                </button>
                <button
                  type="button"
                  className="specimen-remove"
                  onClick={() => setError(onRemove())}
                >
                  Удалить из гербария
                  <ArrowUpRight size={14} aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Dialog>
  );
}
