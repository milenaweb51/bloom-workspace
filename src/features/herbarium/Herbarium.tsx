import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { useRef, useState } from 'react';
import type { HerbariumEntry, SpeciesId } from '../cycles/cycleModel';
import { BotanicalPlant } from '../growth/BotanicalPlant';
import { getProgress } from '../growth/progress';
import { plantSpecies } from '../growth/species';
import { EmptyHerbarium } from './EmptyHerbarium';
import { formatArchiveDate, specimenNumber, taskCount } from './herbariumPresentation';
import { SpecimenDetails } from './SpecimenDetails';
import './herbarium.css';

interface HerbariumProps {
  entries: readonly HerbariumEntry[];
  nextSpecimenNumber: number;
  onBack: () => void;
  onRemove: (id: string) => { ok: true } | { ok: false; error: string };
}

type SortOrder = 'recent' | 'oldest' | 'tasks';

const fullBloom = getProgress(1, 1).stage;
const sortLabels = {
  recent: 'Сначала новые',
  oldest: 'Сначала старые',
  tasks: 'По количеству задач',
} satisfies Record<SortOrder, string>;

function newestFirst(left: HerbariumEntry, right: HerbariumEntry) {
  const difference = Date.parse(right.completedAt) - Date.parse(left.completedAt);
  return difference || right.specimenNumber - left.specimenNumber;
}

const specimenComparators: Record<
  SortOrder,
  (left: HerbariumEntry, right: HerbariumEntry) => number
> = {
  recent: newestFirst,
  oldest: (left, right) => newestFirst(right, left),
  tasks: (left, right) =>
    right.tasksSnapshot.length - left.tasksSnapshot.length || newestFirst(left, right),
};

function SpecimenCard({ entry, onOpen }: { entry: HerbariumEntry; onOpen: () => void }) {
  const species = plantSpecies[entry.speciesId];
  const number = specimenNumber(entry.specimenNumber);

  return (
    <article className="specimen-card archive-paper">
      <span className="specimen-card-index archive-label">
        <span lang="en">SPECIMEN {number}</span>
        <ArrowUpRight size={17} aria-hidden="true" />
      </span>
      <span className="specimen-card-plate" aria-hidden="true">
        <BotanicalPlant
          index={4}
          stage={fullBloom}
          speciesId={entry.speciesId}
          variant="specimen"
        />
      </span>
      <span className="specimen-card-taxon">
        <button
          type="button"
          className="specimen-card-name"
          aria-label={`Открыть экземпляр ${number} — ${species.name}`}
          onClick={onOpen}
        >
          {species.name}
        </button>
        {species.scientificName && (
          <span className="specimen-card-latin" lang="la">
            {species.scientificName}
          </span>
        )}
      </span>
      {entry.customTitle && <span className="specimen-card-cycle">{entry.customTitle}</span>}
      <span className="specimen-card-meta">
        <time dateTime={entry.completedAt}>{formatArchiveDate(entry.completedAt)}</time>
        <span>{taskCount(entry.tasksSnapshot.length)}</span>
      </span>
    </article>
  );
}

export function Herbarium({ entries, nextSpecimenNumber, onBack, onRemove }: HerbariumProps) {
  const [sort, setSort] = useState<SortOrder>('recent');
  const [species, setSpecies] = useState<SpeciesId | ''>('');
  const [selectedId, setSelectedId] = useState<string>();
  const [notice, setNotice] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  const selected = entries.find((entry) => entry.id === selectedId);
  const representedSpecies = [...new Set(entries.map((entry) => entry.speciesId))];
  const activeSpecies = representedSpecies.find((value) => value === species) ?? '';
  const completedTasks = entries.reduce((sum, entry) => sum + entry.tasksSnapshot.length, 0);
  const sortedEntries = entries
    .filter((entry) => activeSpecies === '' || entry.speciesId === activeSpecies)
    .sort(specimenComparators[sort]);

  function removeSelected() {
    if (!selected) return;
    const result = onRemove(selected.id);
    if (!result.ok) return result.error;
    setNotice(`Экземпляр ${specimenNumber(selected.specimenNumber)} удалён.`);
    setSelectedId(undefined);
    // The card that opened the dialog is now gone.
    requestAnimationFrame(() => heading.current?.focus());
  }

  return (
    <div className="herbarium-page">
      <section className="herbarium-intro" aria-labelledby="herbarium-heading">
        <p className="editorial-kicker" lang="en">
          THE LIVING HERBARIUM.
        </p>
        <h1 id="herbarium-heading" ref={heading} tabIndex={-1}>
          Всё, что удалось <em>вырастить.</em>
        </h1>
        <p className="editorial-caption">Каждый цветок хранит историю маленьких достижений.</p>
      </section>

      <dl className="herbarium-stats" aria-label="Статистика гербария">
        <div>
          <dt>Сохранено растений</dt>
          <dd>{entries.length}</dd>
        </div>
        <div>
          <dt>Выполнено задач</dt>
          <dd>{completedTasks}</dd>
        </div>
        <div>
          <dt>Видов растений</dt>
          <dd>{representedSpecies.length}</dd>
        </div>
      </dl>

      {entries.length === 0 ? (
        <EmptyHerbarium nextSpecimenNumber={nextSpecimenNumber} onBack={onBack} />
      ) : (
        <section className="herbarium-collection" aria-labelledby="herbarium-collection-heading">
          <div className="herbarium-toolbar">
            <h2 id="herbarium-collection-heading">Коллекция</h2>
            <div className="herbarium-controls">
              {representedSpecies.length > 1 && (
                <span className="herbarium-select">
                  <select
                    value={activeSpecies}
                    aria-label="Вид растения"
                    onChange={(event) => {
                      const next = representedSpecies.find(
                        (id) => id === event.currentTarget.value,
                      );
                      setSpecies(next ?? '');
                    }}
                  >
                    <option value="">Все виды</option>
                    {representedSpecies.map((id) => (
                      <option key={id} value={id}>
                        {plantSpecies[id].name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={14} aria-hidden="true" />
                </span>
              )}
              <span className="herbarium-select">
                <select
                  value={sort}
                  aria-label="Сортировка экземпляров"
                  onChange={(event) => {
                    const value = event.currentTarget.value;
                    if (value === 'recent' || value === 'oldest' || value === 'tasks')
                      setSort(value);
                  }}
                >
                  {Object.entries(sortLabels).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
                <ChevronDown size={14} aria-hidden="true" />
              </span>
            </div>
          </div>
          <ul className="herbarium-gallery" aria-label="Сохранённые экземпляры">
            {sortedEntries.map((entry) => (
              <li key={entry.id}>
                <SpecimenCard entry={entry} onOpen={() => setSelectedId(entry.id)} />
              </li>
            ))}
          </ul>
        </section>
      )}
      {selected && (
        <SpecimenDetails
          key={selected.id}
          entry={selected}
          onClose={() => setSelectedId(undefined)}
          onRemove={removeSelected}
        />
      )}
      <p className="sr-only" role="status">
        {notice}
      </p>
    </div>
  );
}
