import type { SpeciesId } from '../cycles/cycleModel';
import type { StageIndex } from './progress';

type Variant = Exclude<SpeciesId, 'aurora'>;

const leafShapes = {
  calendula: {
    outline:
      'M0 0C11 -10 15 -19 25 -25C36 -35 49 -38 64 -38C81 -41 99 -35 103 -28C102 -20 92 -11 77 -5C57 4 27 -3 0 0Z',
    vein: 'M6 -2Q34 -14 58 -19T98 -27',
    ribs: 'M24 -9Q30 -19 43 -28M29 -11Q42 -6 53 -4M36 -13Q45 -24 58 -33M44 -16Q58 -10 68 -8M51 -18Q61 -28 73 -35M63 -21Q74 -18 83 -12M71 -23Q80 -29 87 -33M81 -25Q89 -22 92 -20',
    hatching:
      'M26 -16l9 -12m-5 11 12 -14m-7 12 13 -15m-4 14 12 -14m-7 13 13 -15m-5 12 12 -13m-4 12 9 -10m-9 12 13 -12m-42 23 12 3m-6 -5 16 4m-10 -5 17 4m-10 -6 18 2m-11 -4 17 2m-10 -3 15 0',
    stroke: '#81946d',
    shine: '#d2d3a0',
    shadow: '#46573a',
  },
  lavender: {
    outline:
      'M0 0C17 -12 30 -17 53 -22C69 -26 86 -27 111 -29C96 -21 71 -16 53 -12C31 -7 18 -7 0 0Z',
    vein: 'M7 -3Q37 -14 60 -18T107 -28',
    ribs: 'M31 -11q9 -5 15 -8m0 4 13 -8m1 4 14 -6m-42 15q13 -1 19 -3m-4 -1 14 0m-1 -3 14 0m-2 -3 13 -1',
    hatching: 'M19 -8l9 -5m-2 2 10 -5m2 3 12 -6m7 4 12 -5m-7 5 15 -5m-2 3 17 -8',
    stroke: '#91a59a',
    shine: '#d0dace',
    shadow: '#435c54',
  },
};

const palettes = {
  calendula: { leaf: ['#b2bb84', '#799360', '#435d42'], stem: ['#c0c48d', '#738853'] },
  lavender: { leaf: ['#b9c9b2', '#7c9b89', '#46675d'], stem: ['#c0c8ac', '#79977d'] },
};

function VariantInk({ species, id }: { species: Variant; id: string }) {
  const { outline, vein, ribs, hatching, stroke, shine, shadow } = leafShapes[species];
  const { leaf, stem } = palettes[species];
  return (
    <defs>
      <linearGradient id={`${id}-leaf-color`} x1="0.35" y1="0" x2="0.53" y2="1">
        <stop stopColor={leaf[0]} />
        <stop offset=".46" stopColor={leaf[1]} />
        <stop offset="1" stopColor={leaf[2]} />
      </linearGradient>
      <linearGradient id={`${id}-stem-color`}>
        <stop stopColor={stem[0]} />
        <stop offset="1" stopColor={stem[1]} />
      </linearGradient>
      <g id={`${id}-leaf`}>
        <path d={outline} fill={`url(#${id}-leaf-color)`} stroke={stroke} strokeWidth=".95" />
        <path d={ribs} fill="none" stroke={shine} strokeOpacity=".64" strokeWidth=".82" />
        <path d={hatching} fill="none" stroke={shadow} strokeOpacity=".68" strokeWidth=".64" />
        <path d={vein} fill="none" stroke={shine} strokeOpacity=".9" strokeWidth=".92" />
      </g>
    </defs>
  );
}

function Stalk({ d, id, width = 3.4 }: { d: string; id: string; width?: number }) {
  return (
    <>
      <path
        className="plant-stem"
        d={d}
        pathLength="1"
        stroke={`url(#${id}-stem-color)`}
        strokeWidth={width}
      />
      <path
        className="plant-stem"
        d={d}
        pathLength="1"
        stroke="#f1dfb1"
        strokeOpacity=".62"
        strokeWidth=".68"
        transform="translate(-.65 -.3)"
      />
    </>
  );
}

const ringAngles = Array.from({ length: 22 }, (_, i) => i * (360 / 22));
const calendarFlorets = Array.from({ length: 66 }, (_, i) => {
  const radius = Math.sqrt((i + 1) / 66) * 23;
  const angle = i * 2.399963;
  return {
    x: Math.cos(angle) * radius,
    y: Math.sin(angle) * radius * 0.9,
    angle: (angle * 180) / Math.PI,
  };
});

function CalendulaBloom({ id }: { id: string }) {
  const ray =
    'M0 5C-3 -8 -9 -27 -10 -42C-12 -54 -11 -65 -7 -70L-4 -68L-1 -74L2 -70L6 -73C13 -65 13 -53 11 -43C10 -25 4 -8 0 5Z';
  return (
    <g transform="translate(221 98) rotate(-17) scale(1.03 .87)">
      <defs>
        <linearGradient id={`${id}-ray-ink`} x1=".7" x2=".3" y1="0" y2="1">
          <stop stopColor="#f3c06b" />
          <stop offset=".35" stopColor="#e9a048" />
          <stop offset=".73" stopColor="#af612e" />
          <stop offset="1" stopColor="#613f29" />
        </linearGradient>
        <radialGradient id={`${id}-disc`} cx=".4" cy=".35" r=".72">
          <stop stopColor="#9b663b" />
          <stop offset=".64" stopColor="#6d462e" />
          <stop offset="1" stopColor="#503829" />
        </radialGradient>
        <g id={`${id}-ray`}>
          <path d={ray} fill={`url(#${id}-ray-ink)`} stroke="#b27138" strokeWidth=".7" />
          <path
            d="M0 -3C-4 -29 -5 -52 -4 -66M2 -6C6 -29 8 -49 6 -68M-3 -16C-7 -35 -10 -56 -8 -63"
            fill="none"
            stroke="#844725"
            strokeOpacity=".57"
            strokeWidth=".68"
          />
          <path
            d="M0 -11Q0 -41 2 -68M3 -22Q8 -49 7 -62"
            fill="none"
            stroke="#ffd398"
            strokeOpacity=".77"
            strokeWidth="1"
          />
          <path
            d="M-9 -52l4 4m-4 -10 5 5m-4 -10 4 5m8 18 5 -8m-4 4 5 -9m-4 4 5 -10"
            fill="none"
            stroke="#985323"
            strokeOpacity=".47"
            strokeWidth=".66"
          />
        </g>
      </defs>
      <g className="plant-petal-ring plant-petal-ring--outer">
        {ringAngles.map((angle, i) => (
          <use
            key={angle}
            href={`#${id}-ray`}
            transform={`rotate(${angle + (i % 3) * 2}) scale(${i % 3 === 0 ? '.83 1.03' : '1 .96'})`}
          />
        ))}
      </g>
      <g className="plant-petal-ring plant-petal-ring--inner">
        {ringAngles
          .filter((_, i) => i % 2 === 0)
          .map((angle, i) => (
            <use
              key={angle}
              href={`#${id}-ray`}
              transform={`rotate(${angle + 9}) scale(.83 ${i % 3 === 0 ? '.69' : '.74'})`}
            />
          ))}
      </g>
      <ellipse rx="25" ry="23" fill={`url(#${id}-disc)`} stroke="#bd8650" strokeWidth="1.5" />
      {calendarFlorets.map(({ x, y, angle }, i) => (
        <path
          key={i}
          d="M0 2q-2.6-.4-1.6-2l.8-.4.8-1.3.8 1.3.8.4Q2.6 1.6 0 2Z"
          fill={i % 3 === 0 ? '#e5af62' : i % 3 === 1 ? '#b6753e' : '#9a5d37'}
          stroke="#6b402c"
          strokeWidth=".47"
          transform={`translate(${x} ${y}) rotate(${angle})`}
        />
      ))}
    </g>
  );
}

function CalendulaBud({ id }: { id: string }) {
  return (
    <g transform="translate(219 99) rotate(9)">
      <path
        d="M-1 6C-16 3-28-1-30-14L-28-30l3 2 2-11 5 4 5-10 5 7 6-9 5 7 4-6 7 8 6-5 4 11 5-3 3 18C28-4 15 6-1 6Z"
        fill="#d89c51"
        stroke="#d4aa60"
      />
      <path
        d="M-1 4Q-4-16-2-45M5 4Q12-16 8-44M11 3q18-17 11-35M-9 3Q-18-14-14-39m-6 35q-8-13-5-25"
        stroke="#92582c"
        strokeOpacity=".8"
        fill="none"
      />
      <path
        d="M-2 9C-15 6-26 4-31-18Q-19-15-13-6l-4-24q10 6 15 22l6-23q8 11 7 23 9-12 21-14C26-6 13 4-2 9Z"
        fill={`url(#${id}-leaf-color)`}
        stroke="#a2ad7e"
      />
      <path
        d="M-4 5Q-16 1-26-13M-4 4Q-7-8-14-24M-2 6Q5-3 5-23M2 5q13-6 25-22"
        fill="none"
        stroke="#c6ca95"
        strokeWidth=".9"
      />
    </g>
  );
}

function CalendulaPlant({ id, index }: { id: string; index: StageIndex }) {
  return (
    <>
      <g className={layer('sprout', index >= 1)}>
        <Stalk id={id} d="M204 305C207 279 209 251 197 227C195 213 192 192 195 173" width={4.5} />
        <g className="plant-foliage plant-foliage--base">
          <use href={`#${id}-leaf`} transform="translate(208 263) rotate(207) scale(.91 -.82)" />
          <use href={`#${id}-leaf`} transform="translate(199 231) rotate(3) scale(.98 .89)" />
          <use href={`#${id}-leaf`} transform="translate(199 186) rotate(194) scale(.49 -.42)" />
        </g>
      </g>
      <g className={layer('growth', index >= 2)}>
        <Stalk id={id} d="M195 181C195 164 203 147 214 133" />
        <Stalk id={id} d="M202 243Q174 220 157 199Q148 189 147 169" width={2.2} />
        <g className="plant-foliage plant-foliage--middle">
          <use href={`#${id}-leaf`} transform="translate(157 201) rotate(207) scale(.76 -.64)" />
          <use href={`#${id}-leaf`} transform="translate(146 173) rotate(215) scale(.53 -.59)" />
          <use href={`#${id}-leaf`} transform="translate(202 153) rotate(19) scale(.86 .7)" />
        </g>
      </g>
      <g className={layer('tip', index >= 3)}>
        <Stalk id={id} d="M212 135C218 124 220 111 221 98" width={2.85} />
        <use href={`#${id}-leaf`} transform="translate(214 130) rotate(190) scale(.47 -.54)" />
      </g>
      <g className={layer('bud', index === 3)}>
        <CalendulaBud id={id} />
      </g>
      <g className={layer('flower', index === 4)}>
        <CalendulaBloom id={id} />
      </g>
    </>
  );
}

const lavenderTwigs = [
  { y: -3, span: 14, size: 1.05 },
  { y: -17, span: 13, size: 0.96 },
  { y: -32, span: 14, size: 1 },
  { y: -45, span: 12, size: 0.94 },
  { y: -57, span: 11, size: 0.86 },
  { y: -68, span: 10, size: 0.7 },
  { y: -77, span: 7, size: 0.54 },
];

function LavenderSpike({ id, transform, open }: { id: string; transform: string; open: boolean }) {
  return (
    <g transform={transform}>
      <path d="M0 4Q1-43 0-91" fill="none" stroke="#9eaa8f" strokeWidth="1.6" />
      {lavenderTwigs.map(({ y, span, size }, i) => (
        <g key={y} transform={`translate(0 ${y})`}>
          <path
            d={`M-${span + 1} -6Q-8 -3 0 2Q7 -3 ${span} -7`}
            stroke="#899481"
            strokeWidth="1.28"
            fill="none"
          />
          <use
            href={`#${id}-calyx`}
            transform={`translate(-${span * 0.7} -3) rotate(-57) scale(${size})`}
          />
          <use
            href={`#${id}-calyx`}
            transform={`translate(${span * 0.66} -4) rotate(62) scale(${size * 0.89})`}
          />
          <use
            href={`#${id}-calyx`}
            transform={`translate(${i % 2 === 0 ? 1.6 : -2.2} -4) rotate(${i % 2 === 0 ? 24 : -20}) scale(${size * 0.83})`}
          />
          {open && (
            <g className="lavender-corollas">
              <use
                href={`#${id}-corolla`}
                transform={`translate(-${span * 0.78} -6) rotate(-51) scale(${size})`}
              />
              <use
                href={`#${id}-corolla`}
                transform={`translate(${span * 0.68} -6) rotate(57) scale(${size * 0.9})`}
              />
              {i % 2 === 0 && (
                <use
                  href={`#${id}-corolla`}
                  transform={`translate(-.8 -7) rotate(-7) scale(${size * 0.69})`}
                />
              )}
            </g>
          )}
        </g>
      ))}
      <use href={`#${id}-calyx`} transform="translate(0 -79) rotate(4) scale(.58)" />
      {open && <use href={`#${id}-corolla`} transform="translate(1 -81) rotate(6) scale(.6)" />}
    </g>
  );
}

function LavenderInflorescences({ id, open }: { id: string; open: boolean }) {
  return (
    <>
      <LavenderSpike id={id} transform="translate(210 111) rotate(4) scale(1.06)" open={open} />
      <LavenderSpike id={id} transform="translate(153 145) rotate(-21) scale(.78)" open={open} />
      <LavenderSpike id={id} transform="translate(273 158) rotate(20) scale(.87)" open={open} />
    </>
  );
}

function LavenderPlant({ id, index }: { id: string; index: StageIndex }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-calyx-color`} x1="0" y1="0" x2=".6" y2="1">
          <stop stopColor="#b59bbf" />
          <stop offset=".47" stopColor="#806f86" />
          <stop offset="1" stopColor="#666f64" />
        </linearGradient>
        <linearGradient id={`${id}-corolla-color`} x1=".25" y1="0" x2=".64" y2="1">
          <stop stopColor="#dbcae8" />
          <stop offset=".52" stopColor="#ac91bd" />
          <stop offset="1" stopColor="#735d86" />
        </linearGradient>
        <g id={`${id}-calyx`}>
          <path
            d="M0 1C-5-3-7-12-4-16l3 1 1-3 2 3 3-1C7-10 5-2 0 1Z"
            fill={`url(#${id}-calyx-color)`}
            stroke="#b4a1b6"
            strokeWidth=".62"
          />
          <path
            d="M0-1Q-1-6-1-15M-2-2q-3-5-2-12M1-2q3-4 3-12"
            fill="none"
            stroke="#d5c6d6"
            strokeOpacity=".66"
            strokeWidth=".63"
          />
        </g>
        <g id={`${id}-corolla`}>
          <path
            d="M0 1C-3-3-4-6-3-9c-2-1-6-3-5-6 0-3 4-2 5-2-3-4 2-7 4-3 3-4 7 0 5 3 4 0 6 4 3 6l-5 3c0 3-2 7-4 9Z"
            fill={`url(#${id}-corolla-color)`}
            stroke="#7d6690"
            strokeWidth=".7"
          />
          <path
            d="M0-4Q-2-12-5-14M1-5q0-9 1-13M2-6q1-5 4-8"
            fill="none"
            stroke="#ead7ed"
            strokeOpacity=".86"
            strokeWidth=".63"
          />
          <path d="M-1-10q3 1 4-1" fill="none" stroke="#725780" strokeWidth="1.1" />
        </g>
      </defs>
      <g className={layer('sprout', index >= 1)}>
        <Stalk id={id} d="M204 305C207 275 195 234 198 180" width={3.5} />
        <g className="plant-foliage plant-foliage--base">
          <use href={`#${id}-leaf`} transform="translate(201 271) rotate(211) scale(.96 -.88)" />
          <use href={`#${id}-leaf`} transform="translate(201 266) rotate(-8) scale(1 .89)" />
          <use href={`#${id}-leaf`} transform="translate(198 242) rotate(206) scale(.8 -.74)" />
          <use href={`#${id}-leaf`} transform="translate(198 235) rotate(-14) scale(.77 .67)" />
          <use href={`#${id}-leaf`} transform="translate(198 202) rotate(215) scale(.58 -.71)" />
        </g>
      </g>
      <g className={layer('growth', index >= 2)}>
        <Stalk id={id} d="M198 186Q198 152 206 130" width={2.5} />
        <Stalk id={id} d="M201 257Q173 220 159 168" width={2.4} />
        <Stalk id={id} d="M203 279Q239 239 265 185" width={2.5} />
        <g className="plant-foliage plant-foliage--middle">
          <use href={`#${id}-leaf`} transform="translate(179 214) rotate(201) scale(.69 -.65)" />
          <use href={`#${id}-leaf`} transform="translate(169 197) rotate(198) scale(.57 -.69)" />
          <use href={`#${id}-leaf`} transform="translate(241 226) rotate(-10) scale(.71 .67)" />
          <use href={`#${id}-leaf`} transform="translate(256 202) rotate(-25) scale(.52 .72)" />
          <use href={`#${id}-leaf`} transform="translate(201 161) rotate(204) scale(.54 -.63)" />
        </g>
      </g>
      <g className={layer('tip', index >= 3)}>
        <Stalk
          id={id}
          d="M205 134Q210 120 210 109M160 170Q154 155 153 145M264 188Q269 171 274 154"
          width={2}
        />
      </g>
      <g className={layer('bud', index === 3)}>
        <LavenderInflorescences id={id} open={false} />
      </g>
      <g className={layer('flower', index === 4)}>
        <LavenderInflorescences id={id} open />
      </g>
    </>
  );
}

function layer(name: string, active: boolean) {
  return `plant-layer plant-layer--${name}${active ? ' is-visible' : ''}`;
}

export function PlantVariants({
  index,
  species,
  id,
}: {
  index: StageIndex;
  species: Variant;
  id: string;
}) {
  return (
    <>
      <VariantInk id={id} species={species} />
      {species === 'calendula' ? (
        <CalendulaPlant id={id} index={index} />
      ) : (
        <LavenderPlant id={id} index={index} />
      )}
    </>
  );
}
