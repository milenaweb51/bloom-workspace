export const stages = [
  {
    key: 'seed',
    name: 'Семя',
    figure: 'SEED',
    message: 'У каждого роста есть начало.',
    description: 'Увеличенное семя с тонкой золотистой оболочкой.',
  },
  {
    key: 'sprout',
    name: 'Росток',
    figure: 'SPROUT',
    message: 'Первые шаги уже сделаны.',
    description: 'Молодой стебель с двумя листьями и тонкими корнями.',
  },
  {
    key: 'growth',
    name: 'Развитие',
    figure: 'GROWTH',
    message: 'Продолжай в своём темпе.',
    description: 'Изогнутый стебель с несколькими раскрытыми листьями.',
  },
  {
    key: 'bud',
    name: 'Бутон',
    figure: 'BUD',
    message: 'Совсем немного до цветения.',
    description: 'На верхушке растения показался тёпло-жёлтый бутон.',
  },
  {
    key: 'bloom',
    name: 'Цветение',
    figure: 'BLOOM',
    message: 'Посмотри, сколько удалось сделать.',
    description: 'На верхушке растения раскрылся цветок с золотистой сердцевиной.',
  },
] as const;

export type StageIndex = 0 | 1 | 2 | 3 | 4;
export type GrowthStage = (typeof stages)[StageIndex];

export function getProgress(completed: number, total: number) {
  const ratio = total === 0 ? 0 : completed / total;
  let index: StageIndex = 0;

  if (ratio === 1) index = 4;
  else if (ratio >= 0.75) index = 3;
  else if (ratio >= 0.4) index = 2;
  else if (ratio > 0) index = 1;

  const percent = total === 0 ? 0 : Math.floor((completed * 100) / total);
  return { percent, ratio, index, stage: stages[index] };
}
