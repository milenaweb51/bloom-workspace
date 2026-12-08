import { ArrowLeft } from 'lucide-react';
import { specimenNumber } from './herbariumPresentation';

export function EmptyHerbarium({
  nextSpecimenNumber,
  onBack,
}: {
  nextSpecimenNumber: number;
  onBack: () => void;
}) {
  return (
    <section className="herbarium-empty archive-paper" aria-labelledby="herbarium-empty-heading">
      <div className="herbarium-empty-copy">
        <p className="archive-label">СЛЕДУЮЩИЙ ЭКЗЕМПЛЯР / {specimenNumber(nextSpecimenNumber)}</p>
        <h2 id="herbarium-empty-heading">
          Здесь вырастет
          <br />
          твоя история.
        </h2>
        <p>Заверши цикл задач, чтобы сохранить цветок на этом листе.</p>
        <button type="button" className="herbarium-back" onClick={onBack}>
          <ArrowLeft size={17} aria-hidden="true" />
          Вернуться к задачам
        </button>
      </div>
      <svg className="herbarium-outline" viewBox="0 0 450 330" aria-hidden="true">
        <g fill="none" stroke="currentColor">
          <path
            opacity=".42"
            d="M37 43V29h14m345 0h14v14m0 244v14h-14m-345 0H37v-14M225 36v250M57 165h338m-188-4v8m36-8v8"
          />
          <circle cx="225" cy="158" r="118" opacity=".34" strokeDasharray="1 4" />
          <path
            opacity=".72"
            d="M207 271c2-42-9-53-4-85 4-28 15-54 30-80m-19 38c-26-31-54-26-72-38 4 22 17 42 39 47 13 3 21 3 31 1m-6 28c21-26 54-22 80-38-11 20-30 47-51 49-10 1-19-2-29-3m-2 26c-20-10-37-23-54-32 4 15 13 26 25 32 9 5 17 4 29 4m3 13c20-11 41-9 58-19-9 16-25 29-56 26m-3 29c-4 11-11 16-12 30m12-29c2 15 19 18 23 30m-25-25c-8 6-14 3-20 13m26-16c11 7 11 0 21 4"
          />
          <path
            opacity=".7"
            d="M234 105c-11 4-26-1-31-10-4-7-2-16 5-18-8-4-10-16-5-23 4-8 13-10 19-4 0-11 7-16 17-15 9 1 11 9 12 16 6-6 15-5 20 1 6 8 3 18-3 23 10 0 14 8 12 15-2 8-11 11-20 10-2 9-9 13-17 11-4 0-7-3-9-6Z"
          />
          <circle cx="240" cy="77" r="14" opacity=".7" strokeDasharray="2 2" />
          <path
            opacity=".6"
            d="m229 68-14-10m23 6-1-22m12 24 11-10m-9 22 23 6m-25 2 7 13m-13-9 1 15m-12-17-13 13m7-25-17 3m-61 32c16 10 39 26 62 38m2 32c19-13 41-17 64-29m-121 40c16 12 26 20 50 24m55 2c-12 7-30 13-48 18"
          />
          <path
            opacity=".82"
            d="M92 256c-4-11 5-25 27-32-3 9-2 27-14 32-4 2-8 3-13 0Zm1-1c9-8 14-16 20-24m6 22 12 7h27M89 259c-1 6-4 8-9 9m11-7c1 6 4 7 6 12"
          />
          <path opacity=".55" d="M361 279h28m-28 0v-4m7 4v-3m7 3v-4m7 4v-3m7 3v-4" />
        </g>
      </svg>
    </section>
  );
}
