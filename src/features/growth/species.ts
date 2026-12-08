import type { SpeciesId } from '../cycles/cycleModel';

interface Species {
  name: string;
  scientificName?: string;
  accent: string;
  budDescription?: string;
  bloomDescription?: string;
}

export const plantSpecies: Record<SpeciesId, Species> = {
  aurora: {
    name: 'Аврора',
    accent: '#dbc88f',
  },
  calendula: {
    name: 'Календула',
    scientificName: 'Calendula',
    accent: '#e9b46b',
    budDescription: 'На разветвлённом стебле развивается ребристый оранжевый бутон.',
    bloomDescription: 'Янтарные язычковые лепестки окружают тёмную сердцевину календулы.',
  },
  lavender: {
    name: 'Лаванда',
    scientificName: 'Lavandula',
    accent: '#d8c6e8',
    budDescription: 'На тонких стеблях с серебристыми листьями сформировались сиреневые бутоны.',
    bloomDescription: 'На трёх тонких стеблях раскрылись вытянутые кисти сиреневых цветков.',
  },
};
