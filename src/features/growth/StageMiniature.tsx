import type { SpeciesId } from '../cycles/cycleModel';
import type { StageIndex } from './progress';

const stem = 'M15.5 29c1-5.3-3-7.9-2-12.1.4-2 2-3.6 3.2-5.3';
const leafPair =
  'M13.9 20.7c-5.7.4-8.6-2.6-9.6-6.2 4.7.1 8 2.4 9.6 6.2Zm.8 2.5c2.4-4.8 7.3-5.9 11.6-6-2.5 4-5.9 6.9-11.6 6Z';
const tallerLeaves =
  'M16.5 14.8c-4-.7-6.8-3.2-7.4-6.7 4.3.8 6.7 3.4 7.4 6.7Zm.3 2.6c2.2-4.2 6.3-5.8 10-5.6-2.4 3.6-5.8 6.4-10 5.6Z';
const baseStems = {
  aurora: `${stem}${leafPair}`,
  calendula: `${stem}M13.8 20.6C8.6 21 5.1 19 3.6 16.8c4.3-2.1 8.6-.4 10.2 3.8Zm1.1 3.3c3.1-4.3 7-5.1 10.8-3.9-2.7 3.4-6.6 5-10.8 3.9Z`,
  lavender: `${stem}M14.2 20.8c-4.1-2.9-6-5.1-7.4-8.3 3.5 2.3 6.4 5.4 7.4 8.3Zm.4 3.3c4.2-3.2 7.4-3.9 11.4-4.2-3.5 2.6-7.4 4.1-11.4 4.2Z`,
} satisfies Record<SpeciesId, string>;

const buds = {
  aurora: 'M16 12c-4.1-2.2-4.9-5.9-2.4-7.8 2.3-1.6 5.4-.7 6.1 1.8.8 2.6-1.1 5.2-3.7 6Z',
  calendula:
    'M16.3 12c-3.8-1-5.5-3.7-5.5-6l3 .9.3-2.5 2.6 1.2 1.8-1.5 1.2 2.4 2.5-1.1c.1 3-2.4 5.9-5.9 6.6Z',
  lavender: 'M17.3 13c-2.6-3.1-2.5-6.4-.3-9.5 2.3 3.3 2.2 6.3.3 9.5Z',
} satisfies Record<SpeciesId, string>;

const flowers = {
  aurora:
    'M16.3 11c-2.1 2.2-5 .3-4.4-1.5-2.6.1-3.1-2.9-.9-3.9-1.3-2.5 1.9-3.8 3.3-2.1 1.2-2.5 4-2.2 4.7.2 2.5-1 4.3.7 3 2.8 2.3 1.8.9 4.4-1.7 3.5-.6 2.5-3.4 2.8-4 1Z',
  calendula:
    'M16.7 5c-1.8-5.8-4.5-3.4-2.2.9-3.9-4.3-7-2.8-2.2 1-5.7-2.8-6.3.7-.5 1.7-5.5.3-4.4 3.8 1.1 2-4 3.5-1.1 5 2 1.1-.9 4.4 2.4 3.5 2.5.1 2.5 3.5 5.7 2 2.2-1.3 4.3 2 6.2-.3 1.5-2.3 5.4.4 4.4-2.8-.4-1.8 3.7-2.8 1-4.6-1.9-1.1 1.2-4.5-1.6-5-2.1-.3Z',
  lavender:
    'M17.3 13c-3.3-1.8-3-3.6-1.9-3.7-1.8-2.2-.7-3.1.7-2.8-.7-1.9 0-3.3.9-4.5 1.3 1.5 2 3.1 1 4.7 1.4-.6 2.5.9.9 2.7 1.2-.1 1.5 1.9-1.6 3.6ZM11.8 17.5c-3.7-2.1-4.8-5.6-4.6-8 2.7 1 4.6 3.4 4.6 8Zm8.5 1.8c.3-4.2 2-6.4 5.1-7.9-.1 3.4-1.8 6.4-5.1 7.9Z',
} satisfies Record<SpeciesId, string>;

export function StageMiniature({
  index,
  speciesId = 'aurora',
  className,
}: {
  index: StageIndex;
  speciesId?: SpeciesId;
  className?: string;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 32 32"
      width="28"
      height="28"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.15"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {index === 0 ? (
        <path d="M22.6 5.4c3 7.7-1.3 15.9-10.7 17.4C7.2 15.8 11 8.1 22.6 5.4ZM12 22.7c2.1-5.6 4.6-9.6 8.2-13.2M12 22.7c-.8 2.2-2.3 3.1-3.8 4.2" />
      ) : (
        <>
          <path d={baseStems[speciesId]} />
          {index === 2 && <path d={tallerLeaves} />}
          {index >= 3 && <path d={index === 3 ? buds[speciesId] : flowers[speciesId]} />}
        </>
      )}
    </svg>
  );
}
