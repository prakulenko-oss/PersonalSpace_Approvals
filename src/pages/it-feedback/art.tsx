// @ts-nocheck
/* Погода в ІТ — арт і дрібні візуальні атоми: погодна сцена банера (5 станів),
   смайли оцінок, маскот Wi-Fi. Стилі анімацій інжектуються раз (патерн credit/ui). */
import { useId } from 'react';
import { TONE } from '../credit/ui';

/* ───────── Анімації сцени та маскота ───────── */
const CSS = `
  @keyframes ksw-lightning{0%{opacity:0}26%{opacity:1;filter:drop-shadow(0 0 4px #ffd989)}100%{opacity:.72;filter:none}}
  @keyframes ksw-rain{0%{opacity:0;transform:translate(9px,-19px)}58%{opacity:.84;transform:translate(-3px,5px)}100%{transform:none}}
  @keyframes ksw-glow{0%{opacity:.2;transform:scale(.72)}70%{opacity:1;transform:scale(1.09)}100%{opacity:1;transform:scale(1)}}
  @keyframes ksw-rays{0%{opacity:0;transform:rotate(-14deg) scale(.64)}34%{opacity:.5}75%{opacity:1;transform:rotate(2deg) scale(1.06)}100%{opacity:1;transform:rotate(0) scale(1)}}
  @keyframes ksw-cloud-arrive{from{opacity:.5;transform:translate(23px,-7px)}to{opacity:1;transform:none}}
  @keyframes ksw-drift{from{transform:translate(-79px,-10px) scale(1.28)}}
  .ksw-bolt{opacity:.72}
  .ksw-action .ksw-bolt{animation:ksw-lightning .62s ease-out 1 both}
  .ksw-action .ksw-drops path{animation:ksw-rain .64s cubic-bezier(.24,.5,.52,1) 2 backwards}
  .ksw-action .ksw-cloud{animation:ksw-cloud-arrive 1.3s cubic-bezier(.2,.75,.25,1) both}
  .ksw-action .ksw-halo{transform-box:fill-box;transform-origin:center;animation:ksw-glow 1.55s ease-out both}
  .ksw-action .ksw-rays{transform-box:fill-box;transform-origin:center;animation:ksw-rays 1.42s ease-out both}
  .ksw-action .ksw-drift{transform-box:fill-box;transform-origin:center;animation:ksw-drift 1.45s cubic-bezier(.21,.72,.26,1) 1 both}
  @keyframes ksw-hop{0%{transform:translateY(0)}35%{transform:translateY(-9px)}70%{transform:translateY(2px)}100%{transform:translateY(0)}}
  .ksw-hop{animation:ksw-hop .5s ease-out}
  .ksw-face{transition:all .15s;background:#fff;border:1px solid #d7e5f2;color:#0072a8;cursor:pointer}
  .ksw-face:hover{border-color:#00A0E3;background:#e6f6fd;transform:translateY(-2px);box-shadow:0 4px 12px rgba(0,160,227,.25)}
  .ksw-face[aria-pressed=true]{background:#e6f6fd;border-color:#b6e4f8;color:#0072a8}
  .ksw-face[aria-pressed=true]:hover{background:#cfeefb;border-color:#00A0E3}
  .ksw-face:active{transform:scale(.96)}
  .ksw-face:focus-visible{outline:2px solid #00A0E3;outline-offset:2px}
  @keyframes ksw-land{from{opacity:0;transform:translate(12px,-10px) scale(.65)}to{opacity:1;transform:none}}
  @keyframes ksw-ring{0%{transform:scale(.35);opacity:.7}100%{transform:scale(1.35);opacity:0}}
  .ksw-target{position:relative;display:grid;place-items:center;width:21px;height:21px;flex:none}
  .ksw-target i,.ksw-target b{position:absolute;inset:0;margin:auto;border-radius:50%;pointer-events:none}
  .ksw-target i{width:6px;height:6px;background:#0072a8;animation:ksw-land .3s cubic-bezier(.18,.68,.28,1) both}
  .ksw-target b{width:17px;height:17px;border:2px solid #00A0E3;opacity:0;animation:ksw-ring .44s .18s ease-out both}
  .ksw-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;border-radius:10px;padding:9px 16px;font-size:13.5px;font-weight:700;font-family:inherit;cursor:pointer;transition:all .15s;background:#fff;color:#003f7d;border:1px solid #d7e5f2}
  .ksw-btn:hover:not(:disabled){border-color:#00A0E3;background:#f4fbff;transform:translateY(-1px);box-shadow:0 4px 12px rgba(0,160,227,.18)}
  .ksw-btn:active:not(:disabled){transform:scale(.97)}
  .ksw-btn:focus-visible{outline:2px solid #00A0E3;outline-offset:2px}
  .ksw-btn:disabled{opacity:.45;cursor:not-allowed}
  .ksw-btn-pri{background:#e6f6fd;border-color:#b6e4f8;color:#0072a8}
  .ksw-btn-pri:hover:not(:disabled){background:#cfeefb;border-color:#00A0E3;box-shadow:0 4px 12px rgba(0,160,227,.25)}
  .ksw-ib{position:relative;display:grid;place-items:center;width:32px;height:32px;border-radius:10px;flex:none}
  .ksw-ping::after{content:'';position:absolute;inset:0;border-radius:inherit;border:2px solid currentColor;opacity:.5;animation:ksw-ping 2.6s ease-out infinite}
  @keyframes ksw-ping{0%{transform:scale(.72);opacity:.6}70%,100%{transform:scale(1.5);opacity:0}}
  .ksw-spin{animation:ksw-spin 7s linear infinite}
  @keyframes ksw-spin{to{transform:rotate(360deg)}}
  .ksw-breathe{animation:ksw-breathe 2.8s ease-in-out infinite}
  @keyframes ksw-breathe{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}
  .ksw-hero{display:grid;grid-template-columns:minmax(0,1.02fr) minmax(0,.9fr) auto;gap:24px;align-items:center}
  .ksw-main-grid{display:grid;grid-template-columns:minmax(0,1fr) 330px;gap:20px;align-items:start}
  .ksw-entry-row{display:grid;grid-template-columns:1fr 1fr;gap:14px}
  @media(max-width:960px){.ksw-main-grid{grid-template-columns:1fr}}
  @media(max-width:640px){.ksw-entry-row{grid-template-columns:1fr}}
  .ksw-mood{border-left:1px solid #abcbe2;padding-left:22px}
  @media(max-width:960px){
    .ksw-hero{grid-template-columns:1fr;gap:14px}
    .ksw-mood{border-left:0;border-top:1px solid #abcbe2;padding:12px 0 0}
  }
  @media(prefers-reduced-motion:reduce){
    .ksw-action .ksw-bolt,.ksw-action .ksw-drops path,.ksw-action .ksw-cloud,.ksw-action .ksw-halo,.ksw-action .ksw-rays,.ksw-action .ksw-drift,.ksw-hop,.ksw-target i,.ksw-target b,.ksw-ping::after,.ksw-spin,.ksw-breathe{animation:none!important}
    .ksw-target i{opacity:1}
    .ksw-face:hover{transform:none}
  }
`;
if (typeof document !== 'undefined') {
  let el = document.getElementById('ks-weather-css');
  if (!el) { el = document.createElement('style'); el.id = 'ks-weather-css'; document.head.appendChild(el); }
  if (el.textContent !== CSS) el.textContent = CSS;
}

/* ───────── Погодна сцена банера ───────── */
export const SCENES = [
  { sky: 'storm', label: 'Гроза' },
  { sky: 'rain', label: 'Дощ' },
  { sky: 'break', label: 'Сонце визирає з-за хмар' },
  { sky: 'fair', label: 'Сонце й маленька хмаринка' },
  { sky: 'clear', label: 'Чисте небо' },
];
const SOURCES = { average: 'За середнім балом · 30 днів', demo: 'Демо · оцінка', vote: 'Ваша швидка оцінка' };
const cloudShape = 'M43 143c-19 0-34-14-34-32 0-19 16-34 35-34 4 0 8 1 12 2 7-20 25-32 47-32 26 0 44 16 49 37 5-2 11-3 16-3 18 0 33 14 33 31 0 17-15 31-34 31Z';
const rays = Array.from({ length: 12 }, (_, i) => i * 30);

const Cloud = ({ prefix, kind, transform }) => (
  <g transform={transform}><g className="ksw-cloud">
    <path d={cloudShape} transform="translate(1 4)" fill="#306b9a" opacity=".11" />
    <path d={cloudShape} fill={`url(#${prefix}-${kind})`} />
    <ellipse cx="102" cy="76" rx="47" ry="29" fill={`url(#${prefix}-soft)`} opacity=".71" />
    <ellipse cx="48" cy="101" rx="33" ry="20" fill={`url(#${prefix}-soft)`} opacity=".54" />
    <ellipse cx="158" cy="103" rx="31" ry="19" fill={`url(#${prefix}-soft)`} opacity=".37" />
  </g></g>
);

export const WeatherArt = ({ score, source, impulse }) => {
  const id = useId();
  const { sky, label } = SCENES[score - 1] ?? SCENES[2];
  const wet = sky === 'storm' || sky === 'rain';
  const sun = sky === 'clear' ? [160, 82] : sky === 'fair' ? [146, 78] : [187, 58];
  return (
    <div style={{ display: 'grid', justifyItems: 'center', width: '100%', maxWidth: 350, justifySelf: 'center', pointerEvents: 'none' }}>
      <svg viewBox="0 0 320 162" aria-hidden="true" focusable="false" style={{ display: 'block', width: '100%', height: 'clamp(112px, 12vw, 162px)' }}>
        <defs>
          <radialGradient id={`${id}-sun`} cx="32%" cy="24%" r="77%"><stop stopColor="#fffbe3" /><stop offset=".48" stopColor="#ffe297" /><stop offset="1" stopColor="#ffb641" /></radialGradient>
          <radialGradient id={`${id}-halo`}><stop stopColor="#ffe1a1" stopOpacity=".65" /><stop offset="1" stopColor="#ffe1a1" stopOpacity="0" /></radialGradient>
          <linearGradient id={`${id}-cloud`} x2=".22" y2="1"><stop stopColor="#ffffff" /><stop offset=".55" stopColor="#ecf7ff" /><stop offset="1" stopColor="#9cc5e3" /></linearGradient>
          <linearGradient id={`${id}-storm`} x2=".22" y2="1"><stop stopColor="#c2d5ea" /><stop offset=".55" stopColor="#869fc3" /><stop offset="1" stopColor="#57729c" /></linearGradient>
          <linearGradient id={`${id}-rain`} x2=".22" y2="1"><stop stopColor="#f1f9ff" /><stop offset=".45" stopColor="#c8dff2" /><stop offset="1" stopColor="#84adcf" /></linearGradient>
          <radialGradient id={`${id}-soft`}><stop stopColor="#ffffff" stopOpacity=".64" /><stop offset="1" stopColor="#ffffff" stopOpacity="0" /></radialGradient>
        </defs>
        <g key={impulse ?? 'still'} className={impulse ? 'ksw-action' : undefined}>
          {!wet && (
            <g transform={`translate(${sun[0]} ${sun[1]})`}>
              <g>
                <circle className="ksw-halo" r={sky === 'clear' ? 80 : 70} fill={`url(#${id}-halo)`} />
                {(sky === 'clear' || sky === 'fair') && (
                  <g className="ksw-rays" stroke="#eaa634" strokeOpacity=".78" strokeWidth={sky === 'clear' ? 2.8 : 2.3} strokeLinecap="round">
                    {rays.map(angle => <path key={angle} d={sky === 'clear' ? 'M0 -51v-9' : 'M0 -45v-6'} transform={`rotate(${angle})`} />)}
                  </g>
                )}
                <circle r={sky === 'clear' ? 41 : 35} fill={`url(#${id}-sun)`} stroke="#f5c15d" strokeWidth=".8" />
              </g>
            </g>
          )}
          {wet && (
            <>
              <Cloud prefix={id} kind={sky} transform="translate(149 -20) scale(.60)" />
              <g className="ksw-drops" stroke="#3579b0" strokeLinecap="round" strokeWidth="2.6">
                {(sky === 'rain' ? [[108, 123], [128, 134], [148, 124], [167, 139], [188, 125], [209, 133], [228, 122]] : [[117, 125], [136, 134], [197, 132], [218, 125]]).map(([x, y], i) => (
                  <path key={x} d={`M${x} ${y}l-6 12`} opacity={sky === 'rain' ? '.73' : '.46'} style={{ animationDelay: `${i * 75}ms` }} />
                ))}
              </g>
              {sky === 'storm' && <path className="ksw-bolt" d="M166 107l-18 25h13l-8 23 26-30h-13l8-18Z" fill="#ffda79" stroke="#b38938" strokeWidth=".8" />}
              <Cloud prefix={id} kind={sky} transform="translate(61 -12) scale(.91)" />
            </>
          )}
          {sky === 'break' && (
            <>
              <Cloud prefix={id} kind="cloud" transform="translate(176 47) scale(.52)" />
              <Cloud prefix={id} kind="cloud" transform="translate(52 13) scale(.88)" />
            </>
          )}
          {sky === 'fair' && <g transform="translate(164 63) scale(.48)"><g className="ksw-drift"><Cloud prefix={id} kind="cloud" transform="translate(0 0)" /></g></g>}
        </g>
      </svg>
      <div role="status" style={{ color: '#42627d', fontSize: 11, textAlign: 'center', lineHeight: 1.25 }}>
        <span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)' }}>{label}. </span>
        <span>{SOURCES[source]}{source !== 'average' && <>: {score} із 5</>}</span>
      </div>
    </div>
  );
};

/* ───────── Смайли оцінок ───────── */
const MOUTHS = ['M9 18q5-5 10 0', 'M9 17q5-3 10 0', 'M9 16h10', 'M9 15q5 5 10 0', 'M8 14h12q-1 7-6 7t-6-7Z'];
export const MOODS = ['Дуже складно', 'Складно', 'Нормально', 'Добре', 'Чудово'];
export const Face = ({ value, size = 30 }) => (
  <svg viewBox="0 0 28 28" width={size} height={size} fill="none" aria-hidden="true">
    <circle cx="14" cy="14" r="12" stroke="currentColor" strokeWidth="1.6" />
    <circle cx="10" cy="11" r="1.25" fill="currentColor" /><circle cx="18" cy="11" r="1.25" fill="currentColor" />
    <path d={MOUTHS[value - 1]} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const FaceButton = ({ value, active, onClick, size = 56, labelPrefix = '' }) => (
  <button
    type="button" className="ksw-face" aria-label={`${labelPrefix}${value} — ${MOODS[value - 1]}`} aria-pressed={active} onClick={onClick}
    style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, width: size, height: size, borderRadius: 12, fontFamily: 'inherit' }}
  >
    <Face value={value} size={size * 0.52} />
    <span style={{ fontSize: 11, fontWeight: 700 }}>{value}</span>
  </button>
);

/* Кнопки сторінки: прозора заливка, легка підсвітка при наведенні (консистентно з чипами) */
export const ActionButton = ({ children, onClick, primary = false, disabled = false, type = 'button', ...rest }) => (
  <button type={type} onClick={onClick} disabled={disabled} className={primary ? 'ksw-btn ksw-btn-pri' : 'ksw-btn'} {...rest}>{children}</button>
);

/* Зірочка у стилі лого Київстар — гостра пʼятикутна, чистий fill без штриха (різкість на малих розмірах) */
export const KsStar = ({ size = 12 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" style={{ flex: 'none' }}>
    <path d="M12 1.6l3.1 6.6 7.2.9-5.3 5 1.4 7.1-6.4-3.6-6.4 3.6 1.4-7.1-5.3-5 7.2-.9z" fill="currentColor" />
  </svg>
);

/* Плитка іконки з квадратним фоном (як у Просторі менеджера) */
export const IconTile = ({ Icon, tone, size = 38 }) => {
  const t = TONE[tone];
  return (
    <span style={{ display: 'inline-flex', flexShrink: 0, alignItems: 'center', justifyContent: 'center', borderRadius: 10, width: size, height: size, background: t.bg, color: t.fg }}>
      <Icon size={size * 0.5} strokeWidth={2.1} />
    </span>
  );
};

/* Чип «Влучити в тему» з анімацією влучання (крапка + кільце) */
export const TopicChip = ({ label, active, onClick, Icon }) => (
  <button type="button" onClick={onClick} aria-pressed={active} className={active ? 'ks-chip ks-chip-active' : 'ks-chip'} style={{ gap: 6 }}>
    <span className="ksw-target" aria-hidden="true">
      <Icon size={15} />
      {active && <><i /><b /></>}
    </span>
    {label}
  </button>
);

/* ───────── Маскот Wi-Fi (пауза на хвилину) ───────── */
const SIGNAL = ['M166 37q23-20 46 0', 'M173 46q16-14 32 0', 'M181 55q8-7 16 0'];
export const WifiMascot = ({ step }) => (
  <svg viewBox="0 0 240 150" aria-hidden="true" focusable="false" style={{ display: 'block', width: '100%', maxWidth: 240, height: 'auto' }}>
    <circle cx="111" cy="76" r="53" fill="#e1f0ff" />
    <ellipse cx="117" cy="132" rx="69" ry="8" fill="#d2e8f9" />
    <g key={step} className={step ? 'ksw-hop' : undefined}>
      <path d="M91 118v11H78v-6l6-5m41 0v11h14v-6l-6-5" fill="#12466e" />
      <path d="M80 82q-17 3-21 20m68-21q15 5 25 15" fill="none" stroke="#df9d22" strokeWidth="8" strokeLinecap="round" />
      <rect x="77" y="37" width="59" height="87" rx="29" fill="#ffda58" stroke="#9d6919" strokeWidth="1.5" />
      <path d="M80 94h53v8a27 27 0 0 1-53 0z" fill="#2875ad" /><path d="M83 89l12 12m35-12-12 12" fill="none" stroke="#2875ad" strokeWidth="7" strokeLinecap="round" />
      <path d="M79 64h55" stroke="#184966" strokeWidth="8" />
      <rect x="86" y="50" width="42" height="29" rx="13" fill="#fbfeff" stroke="#426078" strokeWidth="4" />
      <circle cx="99" cy="64" r="3" fill="#163c63" /><circle cx="115" cy="64" r="3" fill="#163c63" />
      <path d={step === 3 ? 'M100 84q7 9 14 0z' : 'M103 84q4 2 8 0'} fill={step === 3 ? '#59361c' : 'none'} stroke="#59361c" strokeWidth="2" strokeLinecap="round" />
      <path d="M103 34q-4-8 0-13m3 13q1-8 7-11" fill="none" stroke="#785738" strokeWidth="2" strokeLinecap="round" />
    </g>
    <path d="M163 114v-22m42 22V92" fill="none" stroke="#547792" strokeWidth="2" strokeLinecap="round" />
    <rect x="151" y="111" width="65" height="16" rx="5" fill="#163e65" />
    {[0, 1, 2].map(index => <circle key={index} cx={161 + 8 * index} cy="119" r="2" fill={step > index ? '#8ce9b6' : '#7694ab'} />)}
    <g fill="none" strokeWidth="3.5" strokeLinecap="round">{SIGNAL.map((path, i) => <path key={path} d={path} stroke={step >= 3 - i ? '#107346' : '#9cb9d1'} />)}</g>
    <circle cx="189" cy="63" r="2.8" fill={step ? '#107346' : '#9cb9d1'} />
  </svg>
);
