// @ts-nocheck
/* Мій дохід — калькулятор середньомісячного доходу: порівняння «до / після 01.12.2024»
   (військовий збір 1,5% → 5%). Перенесено зі standalone-демо, переписано на атомах кабінету (credit/ui). */
import { useEffect, useRef, useState } from 'react';
import { Calculator, ChevronDown, CircleHelp, ReceiptText, Sparkles, Wallet } from 'lucide-react';
import { TopBar } from '../components/TopBar';
import { Card, Segmented, T } from './credit/ui';

/* ───────── Дані розрахунку (логіка від C&B, не змінювати без погодження) ───────── */
const GRADES = ['S1', 'S2', 'E1', 'E2', 'E3', 'E4', 'M1', 'M2', 'M3', 'M4', 'M5', 'T1', 'T2'];
const RATE = { S1: 5, S2: 5, E1: 10, E2: 10, E3: 15, E4: 15, M1: 20, M2: 20, M3: 25, M4: 30, M5: 35, T1: 40, T2: 50 };
const BONUS = ['Без врахування премії за продажі', 'Річна премія', 'Квартальна премія підтримки продажу', 'Квартальна премія Tech'];
const PERIODS = [
  { title: 'До 01.12.2024', levy: '1,5%', tax: 0.195 },
  { title: 'Після 01.12.2024', levy: '5%', tax: 0.23 },
];
const MAX_UAH = 10_000_000, MAX_RATE = 200;

const fmt = n => n.toLocaleString('uk-UA', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const readNum = (raw, max) => { const v = parseFloat(String(raw).replace(',', '.')); if (!isFinite(v) || v < 0) return null; return Math.min(v, max); };

/* ───────── Локальні стилі сторінки (інжектуються раз, як у credit/ui) ───────── */
const CSS = `
  @keyframes ksi-calc {0%,100%{transform:rotate(-10deg) translateY(0)}50%{transform:rotate(-10deg) translateY(-8px)}}
  .ksi-calc{animation:ksi-calc 6s ease-in-out infinite}
  @keyframes ksi-spark{0%,100%{opacity:.25;transform:scale(.8)}50%{opacity:1;transform:scale(1.15)}}
  .ksi-spark{animation:ksi-spark 1.8s ease-in-out infinite}
  .ksi-field{width:100%;min-width:0;min-height:37px;border-radius:12px;border:1px solid ${T.line};background:#fafcfe;color:${T.ink};padding:6px 12px;font-size:13px;outline:none;transition:border-color .15s;font-family:inherit}
  .ksi-field:hover,.ksi-field:focus{border-color:#95d9f5}
  select.ksi-field{appearance:none;-webkit-appearance:none;padding-right:34px;cursor:pointer}
  .ksi-table{width:100%;table-layout:fixed;border-collapse:separate;border-spacing:0;font-size:13.5px}
  .ksi-table th,.ksi-table td{text-align:left;padding:8px 9px;border-bottom:1px solid ${T.line};vertical-align:middle}
  .ksi-table th:first-child{width:35%;padding-left:0}
  .ksi-table th{font-weight:700;color:${T.ink}}
  .ksi-table thead th{border:0;padding-top:0;padding-bottom:8px}
  .ksi-table small{display:block;color:${T.muted};font-size:11px;font-weight:400;margin-top:2px}
  .ksi-table tr.actions th,.ksi-table tr.actions td{border-bottom:none;padding-top:14px;padding-bottom:0;vertical-align:top}
  @media(max-width:960px){.ksi-table{font-size:12px}.ksi-table th:first-child{width:31%;overflow-wrap:anywhere}}
  @media(prefers-reduced-motion:reduce){.ksi-calc,.ksi-spark{animation:none!important}}
`;
if (typeof document !== 'undefined') {
  let el = document.getElementById('ks-income-css');
  if (!el) { el = document.createElement('style'); el.id = 'ks-income-css'; document.head.appendChild(el); }
  if (el.textContent !== CSS) el.textContent = CSS;
}

/* ───────── Hero: «калькулятор-друг» (CSS-арт) ───────── */
function Hero() {
  const keyStyle = extra => ({ display: 'grid', placeItems: 'center', height: 19, borderRadius: 5, background: 'linear-gradient(#fff,#d6eefa)', border: '1px solid #f4fcff', boxShadow: '0 2px 2px rgba(49,111,150,.15)', fontStyle: 'normal', fontSize: 13, fontWeight: 800, color: '#0068a5', ...extra });
  const blueKey = { background: 'linear-gradient(#c3edff,#92d2f2)' };
  const goldKey = { background: 'linear-gradient(#ffea87,#ffd339)', border: '1px solid #fff3b0', color: '#654900' };
  const keys = [{}, {}, blueKey, {}, {}, { ...blueKey, label: '−' }, {}, {}, { ...goldKey, label: '+' }];
  const spark = (st, cls = 'ksi-spark') => <span aria-hidden className={cls} style={{ position: 'absolute', borderRadius: '50%', width: 7, height: 7, background: '#1aa2e4', opacity: 0.7, ...st }} />;
  return (
    <section className="ks-in" style={{ position: 'relative', overflow: 'hidden', borderRadius: 16, border: '1px solid #e3eefb', boxShadow: T.shadow, background: 'radial-gradient(ellipse at 78% 54%,rgba(127,214,245,.30) 0%,transparent 52%),linear-gradient(100deg,#ffffff 0%,#f6faff 40%,#eaf4fd 75%,#e2f0fb 100%)' }}>
      <div className="ks-hero-grid" style={{ position: 'relative', padding: '26px 48px', minHeight: 230, alignItems: 'center' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 11, fontWeight: 800, letterSpacing: '.12em', color: T.blueText }}>
            <span style={{ display: 'grid', placeItems: 'center', width: 37, height: 37, borderRadius: 11, border: '1px solid #b6e4f8', background: 'rgba(255,255,255,.75)', color: T.blueText }}><Calculator size={19} /></span>
            МІЙ ДОХІД
          </div>
          <h1 style={{ margin: '9px 0 10px', fontSize: 'clamp(26px,4vw,38px)', lineHeight: 1.12, letterSpacing: '-.03em', fontWeight: 800, color: T.navy }}>Калькулятор<br />середньомісячного доходу</h1>
          <p style={{ margin: 0, maxWidth: 440, fontSize: 14.5, lineHeight: 1.55, color: '#4a5b71' }}>Порівняйте два сценарії оплати за окладом, доплатами й цільовою премією — до та після сплати податків.</p>
        </div>
        <div className="ks-hero-art" aria-hidden style={{ position: 'relative', width: 'min(100%,330px)', height: 200, justifySelf: 'center', pointerEvents: 'none' }}>
          {spark({ top: '12%', left: '36%', background: '#e5ad00' })}
          {spark({ bottom: '15%', left: '22%' })}
          {spark({ right: '4%', top: '48%', width: 5, height: 5 })}
          <div className="ksi-calc" style={{ position: 'absolute', left: '50%', top: '50%', margin: '-74px 0 0 -58px', width: 116, height: 148, padding: 12, borderRadius: 22, transform: 'rotate(-10deg)', background: 'linear-gradient(150deg,#f9fdff 1%,#e5f4ff 49%,#b2d9f7)', border: '1px solid #fff', boxShadow: 'inset 0 1px 2px #fff,6px 6px rgba(109,169,220,.5),12px 20px 31px rgba(7,81,134,.22)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 34, padding: '0 9px', fontWeight: 800, fontSize: 19, color: '#075991', borderRadius: 8, background: 'linear-gradient(160deg,#bfeaff,#e6f7ff 80%)', boxShadow: 'inset 0 2px 4px rgba(19,87,135,.15)', border: '1px solid #a2cfe9' }}>
              ₴<span style={{ width: 26, height: 3, borderRadius: 20, background: 'rgba(109,165,201,.5)', boxShadow: '0 6px rgba(109,165,201,.3)' }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 5, marginTop: 9 }}>
              {keys.map((k, i) => <i key={i} style={keyStyle(k)}>{k.label || ''}</i>)}
            </div>
          </div>
          <span className="ks-float-b ks-d1" style={{ position: 'absolute', top: '22%', left: '9%', display: 'grid', placeItems: 'center', width: 40, height: 40, borderRadius: 12, background: 'linear-gradient(145deg,#fff,#e0f4ff)', border: '1px solid #fff', boxShadow: '0 8px 18px rgba(27,118,166,.18)', color: '#0866a0' }}><ReceiptText size={19} /></span>
          <span className="ks-float-c ks-d2" style={{ position: 'absolute', top: '10%', right: '10%', display: 'grid', placeItems: 'center', width: 40, height: 40, borderRadius: 12, background: 'linear-gradient(145deg,#fff,#e0f4ff)', border: '1px solid #fff', boxShadow: '0 8px 18px rgba(27,118,166,.18)', color: '#0866a0' }}><Sparkles size={19} /></span>
          <span className="ks-float-c ks-d3" style={{ position: 'absolute', bottom: '12%', right: '11%', display: 'grid', placeItems: 'center', width: 44, height: 44, borderRadius: '50%', background: 'linear-gradient(145deg,#fff2b6,#ffd54f)', border: '1px solid #fff0ae', color: '#775000', fontSize: 24, fontWeight: 800, boxShadow: 'inset 0 0 0 4px rgba(255,223,115,.25),3px 3px #d99c28,2px 8px 19px rgba(136,112,46,.22)' }}>₴</span>
        </div>
      </div>
    </section>
  );
}

/* ───────── Дрібні елементи ───────── */
const PeriodPill = ({ idx, levy }) => (
  <div style={{ border: `1px solid ${idx ? '#f3d36b' : '#b6e4f8'}`, background: idx ? T.yellow050 : T.blue050, color: idx ? T.yellowText : T.blueText, borderRadius: 10, padding: '8px 12px', fontSize: 13, fontWeight: 700 }}>
    <span>{PERIODS[idx].title}</span>
    {levy && <small style={{ display: 'block', color: 'inherit', opacity: 0.85, fontWeight: 500 }}>Військовий збір {PERIODS[idx].levy}</small>}
  </div>
);

const Select = ({ value, onChange, options, label }) => (
  <div style={{ position: 'relative' }}>
    <select className="ksi-field" value={value} onChange={e => onChange(e.target.value)} aria-label={label}>
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
    <ChevronDown size={16} style={{ pointerEvents: 'none', position: 'absolute', top: '50%', right: 12, transform: 'translateY(-50%)', color: T.muted }} />
  </div>
);

const SectionHead = ({ Icon, title, caption }) => (
  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 11, marginBottom: 14 }}>
    <span style={{ display: 'grid', placeItems: 'center', width: 37, height: 37, flex: 'none', borderRadius: 11, border: '1px solid #b6e4f8', background: T.blue050, color: T.blueText }}><Icon size={19} /></span>
    <div>
      <h2 style={{ margin: 0, display: 'inline-block', fontSize: 17, fontWeight: 700, color: '#1b1b1b', borderBottom: `2px solid ${T.accent}`, paddingBottom: 3 }}>{title}</h2>
      <p style={{ margin: '5px 0 0', fontSize: 13, color: T.muted }}>{caption}</p>
    </div>
  </div>
);

/* Плавна докрутка числа (мікроанімація результатів) */
function CountUp({ value, suffix = '' }) {
  const [shown, setShown] = useState(value);
  const prev = useRef(0);
  useEffect(() => {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || value === null) { prev.current = value ?? 0; setShown(value); return; }
    const from = prev.current, t0 = performance.now(), D = 450;
    let raf;
    const step = t => { const k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 3); setShown(from + (value - from) * e); if (k < 1) raf = requestAnimationFrame(step); else prev.current = value; };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return value === null ? <>—</> : <>{fmt(shown)}{suffix}</>;
}

const OutCell = ({ res, field, suffix = '' }) => (
  <span style={{ fontVariantNumeric: 'tabular-nums', overflowWrap: 'anywhere', color: res ? T.ink : T.muted }}>
    {res ? <CountUp value={res[field]} suffix={suffix} /> : '—'}
  </span>
);

/* ───────── Сторінка ───────── */
export const Income = () => {
  const [cols, setCols] = useState(PERIODS.map(() => ({ mode: 'gross', grade: 'S1', bonus: BONUS[0], salary: '', extra: '0', rate: String(RATE.S1) })));
  const [res, setRes] = useState([null, null]);
  const [errs, setErrs] = useState(['', '']);

  const patch = (c, next, recalcIfReady = true) => {
    setCols(cs => { const out = cs.map((x, i) => (i === c ? { ...x, ...next } : x)); if (recalcIfReady && res[c]) calc(c, out[c]); return out; });
  };

  const calc = (c, col = cols[c]) => {
    const m = readNum(col.salary, MAX_UAH), d = readNum(col.extra, MAX_UAH), p = readNum(col.rate, MAX_RATE);
    const fail = msg => { setErrs(e => e.map((x, i) => (i === c ? msg : x))); setRes(r => r.map((x, i) => (i === c ? null : x))); };
    if (m === null || m === 0) return fail('Вкажіть розмір окладу більше 0');
    if (d === null) return fail('Доплати не можуть бути відʼємними');
    if (p === null) return fail('Вкажіть коректний відсоток премії');
    setErrs(e => e.map((x, i) => (i === c ? '' : x)));
    const f = col.mode === 'net' ? 1 - PERIODS[c].tax : 1;
    const mb = m * f, ad = d * f, fx = mb + ad, ya = m * 12 * p / 100 * f, vm = ya / 12;
    setRes(r => r.map((x, i) => (i === c ? { mb, ad, fx, p, ya, vm, tot: fx + vm } : x)));
  };

  const both = res[0] && res[1];
  const diff = both ? res[1].tot - res[0].tot : 0;

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <TopBar />
      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', background: T.canvas }}>
        <div className="ks-credit" style={{ fontSize: 13.5, color: '#374151', padding: '12px 20px', borderBottom: '1px solid #f0f0f0' }}><span style={{ fontWeight: 600 }}>Головна</span><span style={{ color: '#9ca3af', margin: '0 7px' }}>›</span>Мій дохід</div>
        <div className="ks-credit" style={{ margin: '0 auto', width: '100%', maxWidth: 1180, padding: '20px 32px 64px' }}>

          <Hero />

          {/* 1. Вхідні дані */}
          <Card delay={80} style={{ marginTop: 16 }}>
            <SectionHead Icon={Calculator} title="Заповніть ваші дані" caption="Введіть суми окремо для кожного періоду." />
            <table className="ksi-table" aria-label="Вхідні дані за періодами">
              <thead><tr>
                <th scope="col" style={{ fontSize: 11, color: T.muted, letterSpacing: '.07em', textTransform: 'uppercase', fontWeight: 700 }}>Показник</th>
                {PERIODS.map((p, i) => <th key={p.title} scope="col"><PeriodPill idx={i} levy /></th>)}
              </tr></thead>
              <tbody>
                <tr>
                  <th scope="row">До / після сплати податків<small>Gross / Net</small></th>
                  {cols.map((col, c) => (
                    <td key={c}><Segmented options={['gross', 'net']} value={col.mode} onChange={m => patch(c, { mode: m })} render={o => (o === 'gross' ? 'Gross' : 'Net')} /></td>
                  ))}
                </tr>
                <tr>
                  <th scope="row">Грейд<small>Grade</small></th>
                  {cols.map((col, c) => (
                    <td key={c}><Select label={`Грейд · ${PERIODS[c].title}`} options={GRADES} value={col.grade} onChange={g => patch(c, { grade: g, rate: String(RATE[g]) })} /></td>
                  ))}
                </tr>
                <tr>
                  <th scope="row">Тип премії<small>Bonus</small></th>
                  {cols.map((col, c) => (
                    <td key={c}><Select label={`Тип премії · ${PERIODS[c].title}`} options={BONUS} value={col.bonus} onChange={b => patch(c, { bonus: b }, false)} /></td>
                  ))}
                </tr>
                <tr>
                  <th scope="row">Розмір посадового окладу за місяць, грн<small>MBS</small></th>
                  {cols.map((col, c) => (
                    <td key={c}><input className="ksi-field" type="number" inputMode="decimal" min={0} max={MAX_UAH} step="any" placeholder="Вкажіть суму" value={col.salary} onChange={e => patch(c, { salary: e.target.value }, false)} aria-label={`Оклад · ${PERIODS[c].title}`} /></td>
                  ))}
                </tr>
                <tr>
                  <th scope="row">Інші доплати за місяць, грн<small>Additional payment, UAH</small></th>
                  {cols.map((col, c) => (
                    <td key={c}><input className="ksi-field" type="number" inputMode="decimal" min={0} max={MAX_UAH} step="any" value={col.extra} onChange={e => patch(c, { extra: e.target.value }, false)} aria-label={`Доплати · ${PERIODS[c].title}`} /></td>
                  ))}
                </tr>
                <tr>
                  <th scope="row">Цільовий відсоток премії, %<span style={{ display: 'inline-block', borderRadius: 15, padding: '1px 6px', marginLeft: 6, background: T.yellow050, color: T.yellowText, fontSize: 10, fontWeight: 700 }}>Демо</span><small>APB, %</small></th>
                  {cols.map((col, c) => (
                    <td key={c}><input className="ksi-field" type="number" inputMode="decimal" min={0} max={MAX_RATE} step="any" value={col.rate} onChange={e => patch(c, { rate: e.target.value }, false)} aria-label={`Відсоток премії · ${PERIODS[c].title}`} /></td>
                  ))}
                </tr>
                <tr className="actions">
                  <th scope="row"><small>Суми в гривнях, премія у відсотках.</small></th>
                  {cols.map((col, c) => (
                    <td key={c}>
                      <button type="button" onClick={() => calc(c)} aria-label={`Розрахувати · ${PERIODS[c].title}`} style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, width: '100%', minHeight: 40, borderRadius: 10, border: 'none', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', transition: 'filter .18s',
                        ...(c === 0 ? { background: T.blue, color: '#fff', boxShadow: '0 8px 20px rgba(0,160,227,.28)' } : { background: T.yellow, color: '#654900', boxShadow: '0 8px 20px rgba(255,209,0,.32)' }),
                      }} onMouseEnter={e => (e.currentTarget.style.filter = 'brightness(.94)')} onMouseLeave={e => (e.currentTarget.style.filter = 'none')}>
                        <Calculator size={16} /> Розрахувати
                      </button>
                      <p aria-live="polite" style={{ fontSize: 12, color: '#C4314B', margin: '6px 0 0', minHeight: 15 }}>{errs[c]}</p>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </Card>

          {/* 2. Підсумок */}
          <Card delay={160} style={{ marginTop: 16, background: 'linear-gradient(110deg,#fbfdff,#f0f8ff)' }}>
            <SectionHead Icon={Wallet} title="Загальний середньомісячний дохід" caption="Фіксований дохід плюс середньомісячна премія." />
            <div aria-live="polite">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {PERIODS.map((p, c) => (
                  <div key={p.title} style={{ minWidth: 0, background: c ? '#fffdf4' : '#fff', border: `1px solid ${c ? '#f3d36b' : '#b6e4f8'}`, borderRadius: 12, padding: '12px 15px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 700, color: T.ink }}>
                      {p.title} <span style={{ borderRadius: 20, background: c ? T.yellow050 : T.blue050, color: c ? T.yellowText : T.blueText, padding: '2px 7px', fontSize: 10, fontWeight: 700 }}>збір {p.levy}</span>
                    </div>
                    <strong style={{ display: 'block', marginTop: 3, fontVariantNumeric: 'tabular-nums', fontSize: 'clamp(22px,3.4vw,32px)', fontWeight: 800, letterSpacing: '-.03em', color: T.navy, overflowWrap: 'anywhere' }}>
                      {res[c] ? <CountUp value={res[c].tot} suffix=" ₴" /> : '—'}
                    </strong>
                  </div>
                ))}
              </div>
              {both ? (
                <div className="ks-in" style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 7, marginTop: 11, padding: '9px 12px', background: T.blue050, border: '1px solid #b6e4f8', borderRadius: 10, color: T.blueText, fontSize: 13, fontWeight: 600 }}>
                  <span>Різниця «після» vs «до»</span>
                  <strong style={{ marginLeft: 'auto', fontVariantNumeric: 'tabular-nums' }}>{(diff >= 0 ? '+' : '−') + fmt(Math.abs(diff))} грн/міс</strong>
                </div>
              ) : (
                <p style={{ margin: '9px 0 0', color: T.muted, fontSize: 12 }}>Розрахуйте обидва сценарії, щоб побачити різницю.</p>
              )}
            </div>
          </Card>

          {/* 3. Деталі */}
          <Card delay={240} style={{ marginTop: 16 }}>
            <SectionHead Icon={ReceiptText} title="Деталі розрахунку" caption="З чого складається підсумок у кожному сценарії." />
            <table className="ksi-table" aria-label="Деталі розрахунку">
              <thead><tr>
                <th scope="col" style={{ fontSize: 11, color: T.muted, letterSpacing: '.07em', textTransform: 'uppercase', fontWeight: 700 }}>Показник</th>
                {PERIODS.map((p, i) => <th key={p.title} scope="col"><PeriodPill idx={i} /></th>)}
              </tr></thead>
              <tbody>
                <tr><th colSpan={3} scope="colgroup" style={{ padding: '9px 8px', background: '#edf6ff', color: '#155385', borderBottom: 'none', fontSize: 13, borderRadius: 8 }}>Фіксований дохід</th></tr>
                <tr><th scope="row">Розмір посадового окладу за місяць, грн<small>MBS</small></th>{res.map((r, c) => <td key={c}><OutCell res={r} field="mb" /></td>)}</tr>
                <tr><th scope="row">Інші доплати за місяць, грн<small>Additional payment, UAH</small></th>{res.map((r, c) => <td key={c}><OutCell res={r} field="ad" /></td>)}</tr>
                <tr style={{ background: '#f7fbff' }}><th scope="row">Разом фіксований дохід на місяць, грн<small>Total fixed income</small></th>{res.map((r, c) => <td key={c} style={{ fontWeight: 800 }}><OutCell res={r} field="fx" /></td>)}</tr>
                <tr><th colSpan={3} scope="colgroup" style={{ padding: '9px 8px', background: '#edf6ff', color: '#155385', borderBottom: 'none', fontSize: 13, borderRadius: 8 }}>Змінний дохід</th></tr>
                <tr><th scope="row">Цільовий відсоток премії, %<small>APB, %</small></th>{res.map((r, c) => <td key={c}><span style={{ color: r ? T.ink : T.muted }}>{r ? `${r.p} %` : '—'}</span></td>)}</tr>
                <tr><th scope="row">Цільовий розмір премії за календарний рік, грн<small>Target APB</small></th>{res.map((r, c) => <td key={c}><OutCell res={r} field="ya" /></td>)}</tr>
                <tr style={{ background: '#f7fbff' }}><th scope="row">Разом змінний дохід на місяць, грн<small>Total variable income</small></th>{res.map((r, c) => <td key={c} style={{ fontWeight: 800 }}><OutCell res={r} field="vm" /></td>)}</tr>
              </tbody>
            </table>
          </Card>

          <footer className="ks-in" style={{ display: 'flex', gap: 9, color: T.muted, fontSize: 12, lineHeight: 1.5, margin: '16px 2px 0', animationDelay: '320ms' }}>
            <CircleHelp size={18} style={{ flexShrink: 0 }} />
            <div>
              <strong style={{ color: T.navy }}>Про розрахунок</strong>
              <p style={{ margin: '2px 0 0' }}>Це цільова оцінка за умови відпрацювання місячної норми годин. Фактичний дохід може відрізнятися.</p>
              <p style={{ margin: '2px 0 0' }}>У демо розмір премії визначає поле «Цільовий відсоток премії». Вибір типу премії формулу не змінює.</p>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
};

export default Income;
