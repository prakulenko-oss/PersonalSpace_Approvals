import { useId } from 'react';

const scenes = [
  { sky: 'storm', label: 'Гроза' },
  { sky: 'rain', label: 'Дощ' },
  { sky: 'break', label: 'Сонце визирає з-за хмар' },
  { sky: 'fair', label: 'Сонце й маленька хмаринка' },
  { sky: 'clear', label: 'Чисте небо' },
] as const;
const sources = { average: 'За середнім балом · 30 днів', demo: 'Демо · оцінка', vote: 'Ваша швидка оцінка' };
const cloudShape = 'M43 143c-19 0-34-14-34-32 0-19 16-34 35-34 4 0 8 1 12 2 7-20 25-32 47-32 26 0 44 16 49 37 5-2 11-3 16-3 18 0 33 14 33 31 0 17-15 31-34 31Z';
const rays = Array.from({ length: 12 }, (_, i) => i * 30);

function Cloud({ prefix, kind, transform }: { prefix: string; kind: 'cloud' | 'storm' | 'rain'; transform: string }) {
  return <g transform={transform}><g className="it-weather-cloud">
    <path d={cloudShape} transform="translate(1 4)" fill="#306b9a" opacity=".11"/>
    <path d={cloudShape} fill={`url(#${prefix}-${kind})`}/>
    <ellipse cx="102" cy="76" rx="47" ry="29" fill={`url(#${prefix}-soft)`} opacity=".71"/>
    <ellipse cx="48" cy="101" rx="33" ry="20" fill={`url(#${prefix}-soft)`} opacity=".54"/>
    <ellipse cx="158" cy="103" rx="31" ry="19" fill={`url(#${prefix}-soft)`} opacity=".37"/>
  </g></g>;
}

export function CabinetWeather({ score, source, impulse }: { score: number; source: keyof typeof sources; impulse: string | null }) {
  const id = useId();
  const { sky, label } = scenes[score - 1] ?? scenes[2];
  const wet = sky === 'storm' || sky === 'rain';
  const sun = sky === 'clear' ? [160, 82] : sky === 'fair' ? [146, 78] : [187, 58];
  return <div className="it-cabinet-weather-art" data-sky={sky} data-source={source}>
      <svg viewBox="0 0 320 162" aria-hidden="true" focusable="false">
        <defs>
          <radialGradient id={`${id}-sun`} cx="32%" cy="24%" r="77%"><stop stopColor="#fffbe3"/><stop offset=".48" stopColor="#ffe297"/><stop offset="1" stopColor="#ffb641"/></radialGradient>
          <radialGradient id={`${id}-halo`}><stop stopColor="#ffe1a1" stopOpacity=".65"/><stop offset="1" stopColor="#ffe1a1" stopOpacity="0"/></radialGradient>
          <linearGradient id={`${id}-cloud`} x2=".22" y2="1"><stop stopColor="#ffffff"/><stop offset=".55" stopColor="#ecf7ff"/><stop offset="1" stopColor="#9cc5e3"/></linearGradient>
          <linearGradient id={`${id}-storm`} x2=".22" y2="1"><stop stopColor="#c2d5ea"/><stop offset=".55" stopColor="#869fc3"/><stop offset="1" stopColor="#57729c"/></linearGradient>
          <linearGradient id={`${id}-rain`} x2=".22" y2="1"><stop stopColor="#f1f9ff"/><stop offset=".45" stopColor="#c8dff2"/><stop offset="1" stopColor="#84adcf"/></linearGradient>
          <radialGradient id={`${id}-soft`}><stop stopColor="#ffffff" stopOpacity=".64"/><stop offset="1" stopColor="#ffffff" stopOpacity="0"/></radialGradient>
        </defs>
        <g key={impulse ?? 'still'} className={impulse ? 'it-cabinet-weather-action' : undefined}>
          {!wet && <g transform={`translate(${sun[0]} ${sun[1]})`}>
            <g className="it-weather-solar">
              <circle className="it-weather-halo" r={sky === 'clear' ? 80 : 70} fill={`url(#${id}-halo)`}/>
              {(sky === 'clear' || sky === 'fair') && <g className="it-weather-rays" stroke="#eaa634" strokeOpacity=".78" strokeWidth={sky === 'clear' ? 2.8 : 2.3} strokeLinecap="round">
                {rays.map(angle => <path key={angle} d={sky === 'clear' ? 'M0 -51v-9' : 'M0 -45v-6'} transform={`rotate(${angle})`}/>)}
              </g>}
              <circle r={sky === 'clear' ? 41 : 35} fill={`url(#${id}-sun)`} stroke="#f5c15d" strokeWidth=".8"/>
            </g>
          </g>}
          {wet && <>
            <Cloud prefix={id} kind={sky} transform="translate(149 -20) scale(.60)"/>
            <g className="it-weather-drops" stroke="#3579b0" strokeLinecap="round" strokeWidth="2.6">
              {(sky === 'rain' ? [[108, 123], [128, 134], [148, 124], [167, 139], [188, 125], [209, 133], [228, 122]] : [[117, 125], [136, 134], [197, 132], [218, 125]]).map(([x, y], i) => <path key={x} d={`M${x} ${y}l-6 12`} opacity={sky === 'rain' ? '.73' : '.46'} style={{ animationDelay: `${i * 75}ms` }}/>)}
            </g>
            {sky === 'storm' && <path className="it-weather-bolt" d="M166 107l-18 25h13l-8 23 26-30h-13l8-18Z" fill="#ffda79" stroke="#b38938" strokeWidth=".8"/>}
            <Cloud prefix={id} kind={sky} transform="translate(61 -12) scale(.91)"/>
          </>}
          {sky === 'break' && <>
            <Cloud prefix={id} kind="cloud" transform="translate(176 47) scale(.52)"/>
            <Cloud prefix={id} kind="cloud" transform="translate(52 13) scale(.88)"/>
          </>}
          {sky === 'fair' && <g transform="translate(164 63) scale(.48)"><g className="it-weather-drift"><Cloud prefix={id} kind="cloud" transform="translate(0 0)"/></g></g>}
        </g>
      </svg>
      <div className="it-weather-caption" role="status"><span className="it-sr">{label}. </span><span>{sources[source]}{source !== 'average' && <>: {score} із 5</>}</span></div>
  </div>;
}

export const weatherSceneLabels = scenes.map(scene => scene.label);

export function BannerPreviewControls({ title, labels, previewScore, isAverage, onPreview }: { title: string; labels: readonly string[]; previewScore: number | null; isAverage: boolean; onPreview: (score: number | null) => void }) {
  const id = useId();
  return <div className="it-weather-picker" role="group" aria-labelledby={`${id}-picker`} aria-describedby={`${id}-hint`}>
    <div className="it-weather-picker-copy"><strong id={`${id}-picker`}>{title}</strong><span id={`${id}-hint`}>Не змінює оцінку</span></div>
    <div className="it-weather-picker-buttons">{labels.map((label, index) => <button key={label} type="button" aria-label={`${index + 1} — ${label}`} aria-pressed={previewScore === index + 1} onClick={() => onPreview(index + 1)}>{index + 1}</button>)}</div>
    <button className="it-weather-average" type="button" aria-pressed={isAverage} onClick={() => onPreview(null)}>За середнім</button>
  </div>;
}
