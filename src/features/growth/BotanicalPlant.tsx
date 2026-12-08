import { useId } from 'react';
import type { SpeciesId } from '../cycles/cycleModel';
import { PlantVariants } from './PlantVariants';
import type { GrowthStage, StageIndex } from './progress';
import { plantSpecies } from './species';

interface BotanicalPlantProps {
  index: StageIndex;
  stage: GrowthStage;
  speciesId?: SpeciesId;
  variant?: 'journal' | 'specimen';
}

const broadLeaf =
  'M0 0C11 -17 32 -38 58 -39C82 -40 98 -34 119 -34C114 -27 111 -18 98 -12C86 -4 73 3 55 5C35 7 15 -2 0 0Z';
const petal =
  'M0 3C-7 -3 -20 -10 -24 -22C-31 -37 -24 -52 -20 -61C-17 -69 -10 -73 -7 -76C-4 -80 -2 -76 2 -78C8 -81 12 -75 16 -75C24 -71 28 -63 29 -54C32 -37 21 -10 0 3Z';
const seedCoat =
  'M1 -83C8 -77 14 -75 21 -72C39 -63 50 -43 50 -18C50 14 33 49 12 70C6 77 3 85 -3 83C-9 80 -8 75 -14 70C-36 55 -48 32 -49 5C-52 -22 -39 -57 -15 -73C-8 -78 -3 -78 1 -83Z';

const roots = [
  'M204 300C208 320 195 333 193 354C192 360 194 365 195 368',
  'M204 306C197 321 181 322 172 333C162 342 156 345 143 347',
  'M197 325C189 330 185 346 178 351',
  'M192 341C186 352 184 357 179 362',
  'M204 309C217 321 211 336 232 348C237 351 239 355 239 360',
  'M215 330C224 335 226 333 239 340C246 345 248 348 256 348',
  'M203 314C209 323 205 336 210 345C213 351 211 358 210 362',
  'M183 326C180 335 174 338 173 344',
];

const petalAngles = [-7, 27, 62, 93, 123, 151, 185, 218, 249, 278, 307, 337];
const innerPetalAngles = [12, 61, 110, 150, 210, 268, 317];
const specimenMarks = {
  aurora: { leaf: [271, 134], bud: [204, 62], flower: [184, 66] },
  calendula: { leaf: [244, 154], bud: [199, 70], flower: [173, 79] },
  lavender: { leaf: [282, 208], bud: [203, 54], flower: [196, 50] },
} satisfies Record<
  SpeciesId,
  { leaf: [number, number]; bud: [number, number]; flower: [number, number] }
>;

const florets = Array.from({ length: 83 }, (_, index) => {
  const radius = Math.sqrt((index + 0.5) / 83) * 22;
  const angle = index * 2.399963;
  return {
    x: Math.cos(angle) * radius,
    y: Math.sin(angle) * radius * 0.88,
    size: index % 5 === 0 ? 1.65 : 1.05,
  };
});

export function BotanicalPlant({
  index,
  stage,
  speciesId = 'aurora',
  variant = 'journal',
}: BotanicalPlantProps) {
  const prefix = useId();
  const species = plantSpecies[speciesId];
  const isJournal = variant === 'journal';
  const description =
    stage.key === 'bloom'
      ? species.bloomDescription
      : stage.key === 'bud'
        ? species.budDescription
        : undefined;
  const marks = specimenMarks[speciesId];
  const [leafX, leafY] = marks.leaf;
  const [flowerX, flowerY] = index === 4 ? marks.flower : marks.bud;
  const narrowLeaves = speciesId === 'lavender';
  const ref = (fragment: string) => `#${prefix}-${fragment}`;
  const paint = (fragment: string) => `url(${ref(fragment)})`;
  const layer = (name: string, visible: boolean) =>
    `plant-layer plant-layer--${name}${visible ? ' is-visible' : ''}`;

  return (
    <svg
      className={`botanical-plant botanical-plant--${variant}`}
      viewBox={isJournal ? '0 0 420 377' : '75 5 270 365'}
      data-species={speciesId}
      role="img"
      aria-labelledby={`${prefix}-title`}
      aria-describedby={`${prefix}-description`}
    >
      <title id={`${prefix}-title`}>
        {species.name} · {stage.name}
      </title>
      <desc id={`${prefix}-description`}>{description ?? stage.description}</desc>
      <defs>
        <radialGradient id={`${prefix}-wash`} cx=".49" cy=".45" r=".48">
          <stop stopColor="#abbc8b" stopOpacity=".17" />
          <stop offset="1" stopColor="#9baf7a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${prefix}-seed-skin`} x1="0" x2="1" y1=".15" y2=".71">
          <stop stopColor="#8d713c" />
          <stop offset=".34" stopColor="#dac286" />
          <stop offset=".57" stopColor="#b69a59" />
          <stop offset="1" stopColor="#584c30" />
        </linearGradient>
        <linearGradient id={`${prefix}-seed-core`} x1="0" x2="1" y1=".15" y2=".7">
          <stop stopColor="#e9d096" />
          <stop offset=".53" stopColor="#b78543" />
          <stop offset="1" stopColor="#675432" />
        </linearGradient>
        <linearGradient id={`${prefix}-stem`} x1="0" x2="1" y1="0" y2="0">
          <stop stopColor="#789268" />
          <stop offset=".6" stopColor="#c6d39e" />
          <stop offset="1" stopColor="#9bb77c" />
        </linearGradient>
        <linearGradient id={`${prefix}-leaf`} x1=".7" x2=".2" y1=".05" y2="1">
          <stop stopColor="#acbd87" />
          <stop offset=".39" stopColor="#6d8d64" />
          <stop offset=".48" stopColor="#809761" />
          <stop offset="1" stopColor="#36493a" />
        </linearGradient>
        <linearGradient id={`${prefix}-root`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#c2ba8a" />
          <stop offset="1" stopColor="#b9b186" stopOpacity=".19" />
        </linearGradient>
        <linearGradient id={`${prefix}-petal-ink`} x1=".35" x2=".65" y1="0" y2="1">
          <stop stopColor="#f5e6bf" />
          <stop offset=".37" stopColor="#e8c999" />
          <stop offset=".72" stopColor="#bd8a61" />
          <stop offset="1" stopColor="#806047" />
        </linearGradient>
        <radialGradient id={`${prefix}-disc`} cx=".39" cy=".27" r=".7">
          <stop stopColor="#e5c181" />
          <stop offset=".6" stopColor="#ad743f" />
          <stop offset="1" stopColor="#664f35" />
        </radialGradient>
        <clipPath id={`${prefix}-seed-outline`}>
          <path d={seedCoat} />
        </clipPath>

        <g id={`${prefix}-leaf-engraving`}>
          <path d={broadLeaf} fill={paint('leaf')} stroke="#aec297" strokeWidth="1.1" />
          <path
            d="M5 -2C39 -17 68 -28 115 -33"
            fill="none"
            stroke="#d7ddac"
            strokeOpacity=".78"
            strokeWidth=".9"
          />
          <path
            d="M17 -8Q23 -17 33 -28M24 -11Q28 -5 39 2M29 -13Q36 -26 45 -33M37 -16Q43 -6 55 4M43 -18Q49 -29 56 -36M50 -21Q56 -12 68 2M55 -22Q61 -32 66 -37M62 -24Q68 -16 81 -3M66 -26Q73 -34 76 -36M72 -27Q81 -20 93 -10M79 -28Q83 -33 90 -35M88 -29Q94 -24 103 -19M99 -31L107 -27"
            fill="none"
            stroke="#d6ddaa"
            strokeOpacity=".37"
            strokeWidth=".7"
          />
          <path
            d="M19 -12Q32 -26 43 -30M35 -13Q48 -8 56 1M45 -23Q53 -28 58 -34M61 -21Q70 -14 78 -9M69 -29Q74 -31 82 -34M84 -26Q90 -22 96 -20"
            fill="none"
            stroke="#304838"
            strokeOpacity=".81"
            strokeWidth=".7"
          />
        </g>

        <g id={`${prefix}-petal-engraving`}>
          <path d={petal} fill={paint('petal-ink')} stroke="#e0c393" strokeWidth=".65" />
          <path
            d="M-1 -5C-8 -29 -9 -43 -6 -72M2 -5C10 -29 13 -46 10 -71M0 -7C3 -38 5 -51 1 -76M-5 -9C-17 -29 -18 -46 -13 -64M5 -11C18 -28 19 -46 17 -64M-10 -16C-23 -37 -24 -53 -18 -59M12 -19C22 -34 26 -49 22 -61M-10 -36C-14 -52 -10 -60 -10 -68"
            fill="none"
            stroke="#9e6d52"
            strokeOpacity=".52"
            strokeWidth=".72"
          />
          <path
            d="M-4 -20C-10 -40 -11 -53 -10 -65M2 -21C7 -42 8 -53 5 -69M10 -23C18 -41 18 -52 15 -65"
            fill="none"
            stroke="#fff1cd"
            strokeOpacity=".71"
            strokeWidth=".7"
          />
        </g>
      </defs>

      <g aria-hidden="true">
        {isJournal && (
          <>
            <rect x="28" y="12" width="364" height="329" fill={paint('wash')} />
            <g className="plant-grid" fill="none">
              <path d="M28 34V14H48M372 14H392V34M28 323V343H48M372 343H392V323" />
              <path d="M28 300H392M210 16V343M28 168H392" strokeDasharray="2 5" />
              <circle cx="210" cy="168" r="118" />
              <circle cx="210" cy="168" r="140" strokeDasharray="1 5" />
              <path d="M203 168H217M210 161V175M35 168H45M40 163V173M375 168H385M380 163V173M205 28H215M205 308H215" />
              <path d="M51 275H58M51 249H55M51 222H58M51 194H55M51 142H55M51 114H58M51 87H55M51 61H58M362 275H369M365 249H369M362 222H369M365 194H369M365 142H369M362 114H369M365 87H369M362 61H369" />
            </g>
          </>
        )}

        <g className={layer('seed', index === 0)}>
          <g transform="translate(207 169) rotate(25) scale(1.05)">
            <path
              d="M-3 80C-2 94 -19 103 -19 118C-20 130 -13 135 -8 141M-1 80C-8 95 -32 97 -41 111C-46 118 -48 124 -57 127M-12 99C-15 110 -26 114 -30 124M-3 81C4 92 0 107 9 119C14 126 21 128 23 137M4 93C9 102 23 104 29 111"
              fill="none"
              stroke={paint('root')}
              strokeWidth="1"
            />
            <path d={seedCoat} fill={paint('seed-skin')} stroke="#a98f58" strokeWidth="3" />
            <path
              d="M0 -80C15 -65 23 -43 20 -15C16 18 2 34 -3 56C-7 69 -4 77 -3 82C1 77 5 75 13 68C32 48 47 16 48 -13C49 -42 34 -66 16 -73C9 -76 3 -77 0 -80Z"
              fill={paint('seed-core')}
              stroke="#e2c888"
              strokeWidth=".7"
            />
            <g clipPath={paint('seed-outline')} fill="none" strokeLinecap="round">
              <path
                d="M0 -78C-27 -57 -45 -25 -44 6C-43 43 -19 62 -8 74M-2 -76C-25 -53 -40 -17 -36 11C-31 45 -18 57 -8 72M0 -75C-14 -56 -28 -18 -26 13C-25 46 -16 54 -8 71M1 -74C-6 -54 -18 -30 -18 3C-17 32 -20 42 -8 66M3 -73C-2 -47 -10 -24 -10 4C-11 24 -14 46 -7 66M5 -70C6 -47 -3 -18 -3 9C-3 36 -11 46 -8 62M9 -67C13 -46 6 -21 5 -1C4 24 -2 37 -6 48M12 -65C21 -43 15 -16 12 -1C7 20 3 31 -2 43"
                stroke="#f6db9c"
                strokeOpacity=".7"
                strokeWidth=".85"
              />
              <path
                d="M-12 -69C-33 -40 -43 -12 -39 15C-35 42 -20 56 -10 69M-2 -69C-20 -37 -29 -10 -30 16C-31 41 -18 58 -11 66M1 -68C-9 -44 -17 -5 -15 12C-13 30 -15 50 -9 63M4 -66C2 -46 -8 -2 -7 10C-6 28 -11 44 -8 64M7 -62C13 -44 3 -18 1 4C-1 19 -3 33 -6 46M13 -53C15 -31 11 -16 7 -4C4 8 4 24 -2 37"
                stroke="#55452c"
                strokeOpacity=".59"
                strokeWidth=".8"
              />
              <path
                d="M12 -70C32 -64 45 -44 44 -19C43 13 29 52 6 72M17 -65C32 -51 41 -28 37 -7C31 33 21 48 8 67M20 -59C34 -40 35 -17 30 4C24 27 15 50 6 63M23 -50C31 -25 28 -4 24 12C20 29 13 47 7 58M24 -40C29 -12 20 14 11 35"
                stroke="#f5da99"
                strokeOpacity=".71"
                strokeWidth=".85"
              />
              <path
                d="M21 -65C36 -52 40 -32 40 -15C39 11 24 47 15 59M23 -56C34 -39 33 -14 31 0C24 33 18 45 12 53M23 -45C29 -27 25 -4 19 14C17 22 15 29 12 35"
                stroke="#523f2c"
                strokeOpacity=".8"
                strokeWidth=".9"
              />
              {Array.from({ length: 25 }, (_, i) => (
                <path
                  key={i}
                  d={`M-49 ${i * 6 - 72}q39 20 96 10`}
                  stroke={i % 3 === 0 ? '#e5c37f' : '#594831'}
                  strokeOpacity={i % 3 === 0 ? '.35' : '.26'}
                  strokeWidth=".6"
                />
              ))}
            </g>
            <path
              d="M1 -80C15 -59 21 -31 17 -10C13 15 -1 39 -5 58C-7 71 -5 79 -3 82"
              fill="none"
              stroke="#ebcc91"
              strokeWidth="1.45"
            />
            <path d={seedCoat} fill="none" stroke="#dac28a" strokeOpacity=".8" strokeWidth=".8" />
          </g>
          {isJournal && (
            <g className="plant-annotation">
              <path d="M247 110H274L300 82H334M163 214H138L114 239H80" />
              <circle cx="247" cy="110" r="2" />
              <circle cx="163" cy="214" r="2" />
              <text x="298" y="74">
                ОБОЛОЧКА
              </text>
              <text x="80" y="253">
                ЗАРОДЫШ
              </text>
            </g>
          )}
        </g>

        <g className={layer('sprout', index >= 1)}>
          <g
            className="plant-roots"
            fill="none"
            stroke={paint('root')}
            strokeWidth="1"
            strokeLinecap="round"
          >
            {roots.map((root, i) => (
              <path d={root} key={root} strokeWidth={i === 0 ? 1.5 : 0.85} />
            ))}
            <path
              d="M194 303Q199 297 204 306Q201 318 194 315Q188 310 194 303Z"
              fill={paint('seed-skin')}
              stroke="#c6b679"
            />
          </g>
        </g>
        {speciesId === 'aurora' ? (
          <>
            <g className={layer('sprout', index >= 1)}>
              <path
                className="plant-stem"
                d="M204 305C210 280 189 252 192 221C193 202 203 186 210 176"
                pathLength="1"
                stroke={paint('stem')}
                strokeWidth="4"
              />
              <path
                className="plant-stem"
                d="M205 304C210 280 193 254 194 226C194 209 200 188 208 178"
                pathLength="1"
                stroke="#e1dfaf"
                strokeWidth=".8"
              />
              <g className="plant-foliage plant-foliage--base">
                <use
                  href={ref('leaf-engraving')}
                  transform="translate(195 241) rotate(204) scale(.73 -.72)"
                />
                <use
                  href={ref('leaf-engraving')}
                  transform="translate(201 270) rotate(13) scale(.71)"
                />
                <use
                  href={ref('leaf-engraving')}
                  transform="translate(207 181) rotate(-23) scale(.54)"
                />
              </g>
            </g>

            <g className={layer('growth', index >= 2)}>
              <path
                className="plant-stem"
                d="M209 178C228 158 242 145 236 126C233 113 218 112 218 101"
                pathLength="1"
                stroke={paint('stem')}
                strokeWidth="3"
              />
              <path
                className="plant-stem"
                d="M210 178C229 158 244 145 237 126C234 114 220 111 220 102"
                pathLength="1"
                stroke="#cbdba7"
                strokeWidth=".7"
              />
              <g className="plant-foliage plant-foliage--middle">
                <use
                  href={ref('leaf-engraving')}
                  transform="translate(219 167) rotate(167) scale(.82 -.83)"
                />
                <use
                  href={ref('leaf-engraving')}
                  transform="translate(237 140) rotate(12) scale(.85 .78)"
                />
                <use
                  href={ref('leaf-engraving')}
                  transform="translate(228 115) rotate(196) scale(.51 -.51)"
                />
              </g>
            </g>

            <g className={layer('tip', index >= 3)}>
              <path
                className="plant-stem"
                d="M218 105C213 93 214 81 220 75"
                pathLength="1"
                stroke={paint('stem')}
                strokeWidth="2.6"
              />
              <use
                href={ref('leaf-engraving')}
                transform="translate(215 97) rotate(9) scale(.42 .37)"
              />
            </g>

            <g className={layer('bud', index === 3)}>
              <g transform="translate(218 81) rotate(11)">
                <path
                  d="M1 4C-12 0 -20 -11 -19 -24C-28 -31 -26 -45 -17 -53C-7 -61 11 -60 19 -48C27 -38 20 -31 19 -24C18 -9 10 2 1 4Z"
                  fill={paint('petal-ink')}
                  stroke="#edcd93"
                  strokeWidth=".9"
                />
                <path
                  d="M2 1C-5 -17 0 -37 5 -55M-4 0C-14 -19 -13 -39 -6 -57M7 1C13 -14 14 -39 12 -54M0 2C-6 -16 -4 -38 0 -51M-8 -5C-18 -21 -16 -40 -13 -49M10 -6C19 -23 20 -34 16 -47"
                  fill="none"
                  stroke="#9d754e"
                  strokeWidth=".85"
                />
                <path
                  d="M1 7C-12 5 -22 -4 -26 -22C-11 -18 -9 -13 -5 -9C-6 -22 -2 -28 1 -35C5 -26 6 -17 6 -9C12 -17 20 -22 26 -23C23 -9 12 6 1 7Z"
                  fill={paint('leaf')}
                  stroke="#b4c092"
                  strokeWidth=".85"
                />
                <path
                  d="M0 5C-1 -8 1 -16 0 -26M-1 5Q-15 -4 -22 -16M1 5Q16 -9 22 -18"
                  fill="none"
                  stroke="#bdc591"
                  strokeWidth=".7"
                />
              </g>
            </g>

            <g className={layer('flower', index === 4)}>
              <g transform="translate(219 81) rotate(-11) scale(1 .82)">
                <g className="plant-petal-ring plant-petal-ring--outer">
                  {petalAngles.map((angle, i) => (
                    <use
                      href={ref('petal-engraving')}
                      transform={`rotate(${angle}) scale(${i % 3 === 0 ? '.85 1.03' : '1 .96'})`}
                      key={angle}
                    />
                  ))}
                </g>
                <g className="plant-petal-ring plant-petal-ring--inner">
                  {innerPetalAngles.map((angle, i) => (
                    <use
                      href={ref('petal-engraving')}
                      transform={`rotate(${angle}) scale(${i % 2 === 0 ? '.6 .65' : '.64 .73'})`}
                      key={angle}
                    />
                  ))}
                </g>
                <ellipse rx="25" ry="22" fill={paint('disc')} stroke="#d4ab69" strokeWidth="1.15" />
                <ellipse rx="21.4" ry="18.2" fill="none" stroke="#8f623c" strokeWidth=".75" />
                {florets.map(({ x, y, size }, i) => (
                  <circle
                    key={i}
                    cx={x}
                    cy={y}
                    r={size}
                    fill={i % 3 === 0 ? '#ffe4a3' : i % 2 === 0 ? '#a0693d' : '#dba965'}
                    stroke="#795333"
                    strokeWidth=".47"
                  />
                ))}
              </g>
            </g>
          </>
        ) : (
          <PlantVariants species={speciesId} index={index} id={`${prefix}-variant`} />
        )}

        {isJournal && (
          <>
            <g className={`plant-annotation ${layer('specimen-label', index > 0)}`}>
              <path d="M196 248H143L115 272H79" />
              <circle cx="196" cy="248" r="2" />
              <text x="79" y="285">
                СТЕБЕЛЬ
              </text>
            </g>
            <g
              className={`plant-annotation ${layer('specimen-label', index === 1 && speciesId === 'aurora')}`}
            >
              <path d="M229 165H255L296 119H339" />
              <circle cx="229" cy="165" r="2" />
              <text x="297" y="111">
                ЛИСТ
              </text>
            </g>
            <g className={`plant-annotation ${layer('specimen-label', index >= 2)}`}>
              <path d={`M${leafX} ${leafY}h12${narrowLeaves ? 'L322 222H350' : 'L318 113H342'}`} />
              <circle cx={leafX} cy={leafY} r="2" />
              <text x={narrowLeaves ? 325 : 303} y={narrowLeaves ? 211 : 104}>
                ЛИСТ
              </text>
            </g>
            <g className={`plant-annotation ${layer('specimen-label', index >= 3)}`}>
              <path d={`M${flowerX} ${flowerY}L139 48H57`} />
              <circle cx={flowerX} cy={flowerY} r="2" />
              <text x="57" y="39">
                {index === 4 ? 'СОЦВЕТИЕ' : 'БУТОН'}
              </text>
            </g>

            <g className="plant-scale">
              <text x="32" y="365">
                {stage.figure}
              </text>
              <path d="M326 358V365M326 365H390M342 362V365M358 358V365M374 362V365M390 358V365" />
            </g>
          </>
        )}
      </g>
    </svg>
  );
}
