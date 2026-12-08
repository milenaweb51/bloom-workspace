import { ChevronRight } from 'lucide-react';
import { useEffect, useId, useState, type CSSProperties } from 'react';
import type { SpeciesId } from '../cycles/cycleModel';
import { BotanicalPlant } from './BotanicalPlant';
import { getProgress, stages, type StageIndex } from './progress';
import { plantSpecies } from './species';
import { StageMiniature } from './StageMiniature';
import './growth.css';

interface GrowthJournalProps {
  completed: number;
  total: number;
  speciesId?: SpeciesId;
  onArchive?: () => void;
  active?: boolean;
}

interface ProgressIndicatorProps {
  progress: ReturnType<typeof getProgress>;
  completed: number;
  total: number;
  pulse?: number | null;
}

function ProgressIndicator({ progress, completed, total, pulse }: ProgressIndicatorProps) {
  return (
    <div
      className="garden-meter"
      role="progressbar"
      aria-label="Прогресс выполнения задач"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={progress.percent}
      aria-valuetext={`Выполнено ${completed} из ${total}`}
    >
      <div className="garden-meter__fill" style={{ width: `${progress.ratio * 100}%` }}>
        {pulse !== undefined && pulse !== null && (
          <span className="garden-meter__pulse" key={pulse} />
        )}
      </div>
      <div className="garden-meter__ticks" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
    </div>
  );
}

function StageScale({ index, speciesId }: { index: StageIndex; speciesId: SpeciesId }) {
  return (
    <ol aria-label="Пять стадий роста" className="growth-scale">
      {stages.map((stage, position) => (
        <li
          key={stage.key}
          aria-current={position === index ? 'step' : undefined}
          data-step-state={position === index ? 'current' : position < index ? 'past' : 'future'}
        >
          <StageMiniature index={position as StageIndex} speciesId={speciesId} />
          <span>{stage.name}</span>
        </li>
      ))}
    </ol>
  );
}

function ArchiveButton({ onArchive }: { onArchive: () => void }) {
  return (
    <button className="growth-archive-button" type="button" onClick={onArchive}>
      <svg
        viewBox="0 0 24 24"
        width="21"
        height="21"
        fill="none"
        stroke="currentColor"
        aria-hidden="true"
      >
        <rect x="3.7" y="2.5" width="16.6" height="19" rx="1" strokeWidth="1.15" />
        <path
          d="M10 15.9c.4-3 2-4.8 4.7-6.5m-4.1 3.9c-2.7-.5-3.6-2-3.8-4 2.4.4 3.8 1.8 3.8 4Zm1.9-2.6c.4-2.9 1.9-4.2 4.3-4.8-.2 2.5-1.6 4.4-4.3 4.8ZM8.1 18h7.8"
          strokeWidth="1.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      Сохранить в гербарий
    </button>
  );
}

function percentDisplay({ percent, ratio }: ReturnType<typeof getProgress>) {
  return percent === 0 && ratio > 0 ? '<1' : percent;
}

// A reloaded or newly opened journal starts with its actual ratio and no transient effects.
function useGrowthMotion(ratio: number, active: boolean) {
  const [motion, setMotion] = useState({ ratio, sequence: 0, pulse: false, flowering: false });
  if (motion.ratio !== ratio) {
    setMotion({
      ratio,
      sequence: motion.sequence + 1,
      pulse: active && ratio > motion.ratio,
      flowering: active && ratio === 1,
    });
  } else if (!active && (motion.flowering || motion.pulse)) {
    setMotion({ ...motion, pulse: false, flowering: false });
  }

  useEffect(() => {
    if (!motion.pulse && !motion.flowering) return;
    const timer = window.setTimeout(() => {
      setMotion((current) =>
        current.sequence === motion.sequence
          ? { ...current, pulse: false, flowering: false }
          : current,
      );
    }, 1400);
    return () => window.clearTimeout(timer);
  }, [motion.sequence, motion.flowering, motion.pulse]);

  return motion;
}

export function GrowthJournal({
  completed,
  total,
  speciesId = 'aurora',
  onArchive,
  active = true,
}: GrowthJournalProps) {
  const labelId = useId();
  const progress = getProgress(completed, total);
  const { index, stage, ratio } = progress;
  const displayedPercent = percentDisplay(progress);
  const motion = useGrowthMotion(ratio, active);
  const species = plantSpecies[speciesId];

  return (
    <section
      className="growth-journal"
      aria-labelledby={labelId}
      data-stage={stage.key}
      style={{ '--journal-species': species.accent } as CSSProperties}
    >
      <div className="growth-journal__header">
        <h2 id={labelId} lang="en">
          The Growth Journal
        </h2>
        <span className="growth-journal__figure" aria-hidden="true" lang="en">
          Fig. 01
        </span>
      </div>
      <div className="growth-journal__plate">
        <BotanicalPlant index={index} stage={stage} speciesId={speciesId} />
        {motion.flowering && (
          <span className="growth-pollen" aria-hidden="true" key={motion.sequence}>
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
          </span>
        )}
      </div>
      <div className="growth-journal__footer">
        <div className="growth-journal__status">
          <div className="growth-journal__stage" aria-live="polite" aria-atomic="true">
            <p className="growth-journal__eyebrow">{species.name}</p>
            <p className="growth-journal__name">{stage.name}</p>
            <p className="growth-journal__note">{stage.message}</p>
          </div>
          <span className="growth-journal__number" key={displayedPercent}>
            {displayedPercent}
            <span>%</span>
          </span>
        </div>
        <ProgressIndicator
          progress={progress}
          completed={completed}
          total={total}
          pulse={motion.pulse ? motion.sequence : null}
        />
        <p className="growth-journal__count">
          Выполнено {completed} из {total}
        </p>
        <StageScale index={index} speciesId={speciesId} />
        {index === 4 && onArchive && (
          <div className="growth-journal__archive">
            <p>Сохрани цветок и историю этого цикла.</p>
            <ArchiveButton onArchive={onArchive} />
          </div>
        )}
      </div>
    </section>
  );
}

export function MobileGrowth({
  completed,
  total,
  speciesId = 'aurora',
  onArchive,
  onViewPlant,
  active = true,
}: GrowthJournalProps & { onViewPlant: () => void }) {
  const progress = getProgress(completed, total);
  const { index, stage, ratio } = progress;
  const motion = useGrowthMotion(ratio, active);
  const species = plantSpecies[speciesId];

  return (
    <section
      className="mobile-growth"
      aria-label="Рост растения"
      data-stage={stage.key}
      style={{ '--journal-species': species.accent } as CSSProperties}
    >
      <button
        className="mobile-growth__open"
        type="button"
        onClick={onViewPlant}
        aria-haspopup="dialog"
      >
        <StageMiniature className="mobile-growth__icon" index={index} speciesId={speciesId} />
        <span className="mobile-growth__stage">
          <span>{species.name}</span>
          <strong>{stage.name}</strong>
        </span>
        <span className="mobile-growth__stats">
          <strong>{percentDisplay(progress)}%</strong>
          <span>
            Выполнено {completed} из {total}
          </span>
        </span>
        <ChevronRight className="mobile-growth__arrow" size={16} aria-hidden="true" />
        <span className="growth-visually-hidden">Рассмотреть растение</span>
      </button>
      <span className="growth-visually-hidden" aria-live="polite" aria-atomic="true">
        {stage.name}. Выполнено {completed} из {total}.
      </span>
      <ProgressIndicator
        progress={progress}
        completed={completed}
        total={total}
        pulse={motion.pulse ? motion.sequence : null}
      />
      {index === 4 && onArchive && (
        <div className="mobile-growth__archive">
          <ArchiveButton onArchive={onArchive} />
        </div>
      )}
    </section>
  );
}
