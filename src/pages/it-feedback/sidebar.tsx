import { ChevronDown, RotateCcw, Wifi } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

const steps = ['Перевірити роутер', 'Перезапустити мережу', 'Підключити Wi-Fi'];
const progress = ['Маскот шукає сигнал.', 'Роутер знайдено.', 'Мережа знову доступна.', 'Готово! Wi-Fi відновлено.'];
const signal = ['M166 37q23-20 46 0', 'M173 46q16-14 32 0', 'M181 55q8-7 16 0'];

function Mascot({ step }: { step: number }) {
  return <svg className="it-wifi-art" viewBox="0 0 240 150" aria-hidden="true" focusable="false">
    <circle cx="111" cy="76" r="53" fill="#e1f0ff"/>
    <ellipse cx="117" cy="132" rx="69" ry="8" fill="#d2e8f9"/>
    <g key={step} className={step ? 'it-wifi-bounce' : undefined}>
      <path d="M91 118v11H78v-6l6-5m41 0v11h14v-6l-6-5" fill="#12466e"/>
      <path d="M80 82q-17 3-21 20m68-21q15 5 25 15" fill="none" stroke="#df9d22" strokeWidth="8" strokeLinecap="round"/>
      <rect x="77" y="37" width="59" height="87" rx="29" fill="#ffda58" stroke="#9d6919" strokeWidth="1.5"/>
      <path d="M80 94h53v8a27 27 0 0 1-53 0z" fill="#2875ad"/><path d="M83 89l12 12m35-12-12 12" fill="none" stroke="#2875ad" strokeWidth="7" strokeLinecap="round"/>
      <path d="M79 64h55" stroke="#184966" strokeWidth="8"/>
      <rect x="86" y="50" width="42" height="29" rx="13" fill="#fbfeff" stroke="#426078" strokeWidth="4"/>
      <circle cx="99" cy="64" r="3" fill="#163c63"/><circle cx="115" cy="64" r="3" fill="#163c63"/>
      <path d={step === 3 ? 'M100 84q7 9 14 0z' : 'M103 84q4 2 8 0'} fill={step === 3 ? '#59361c' : 'none'} stroke="#59361c" strokeWidth="2" strokeLinecap="round"/>
      <path d="M103 34q-4-8 0-13m3 13q1-8 7-11" fill="none" stroke="#785738" strokeWidth="2" strokeLinecap="round"/>
    </g>
    <path d="M163 114v-22m42 22V92" fill="none" stroke="#547792" strokeWidth="2" strokeLinecap="round"/>
    <rect x="151" y="111" width="65" height="16" rx="5" fill="#163e65"/>
    {[0,1,2].map(index => <circle key={index} cx={161 + 8 * index} cy="119" r="2" fill={step > index ? '#8ce9b6' : '#7694ab'}/>)}
    <g fill="none" strokeWidth="3.5" strokeLinecap="round">{signal.map((path, i) => <path key={path} d={path} stroke={step >= 3 - i ? '#107346' : '#9cb9d1'}/>)}</g>
    <circle cx="189" cy="63" r="2.8" fill={step ? '#107346' : '#9cb9d1'}/>
  </svg>;
}

export function WifiBreak() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const action = useRef<HTMLButtonElement>(null);
  const restore = useRef(false);
  useEffect(() => { if (restore.current) { action.current?.focus(); restore.current = false; } }, [step]);
  return <section className="it-card it-break" aria-labelledby="it-break-title">
    <div className="it-rail-title"><span className="it-mini-mark"><Wifi size={17} aria-hidden="true"/></span><h2 id="it-break-title">Пауза на хвилину</h2></div>
    <p>Допоможіть ІТ-маскоту повернути Wi-Fi за три кроки.</p>
    <button className="it-break-toggle" type="button" onClick={() => setOpen(value => !value)} aria-expanded={open} aria-controls="it-wifi-game">{open ? 'Згорнути гру' : 'Відновити Wi-Fi'} <ChevronDown size={15} aria-hidden="true"/></button>
    <div id="it-wifi-game" className="it-wifi-game" hidden={!open}>
      {open && <><div className="it-wifi-stage"><Mascot step={step}/>{step < steps.length && <button ref={action} type="button" onClick={() => { if (step === steps.length - 1) restore.current = true; setStep(step + 1); }}>{steps[step]}</button>}</div>
        <p className="it-wifi-status" role="status">{progress[step]} {step} із {steps.length}.</p>
        {step === steps.length && <button className="it-inline" type="button" ref={action} onClick={() => { restore.current = true; setStep(0); }}><RotateCcw size={14} aria-hidden="true"/> Зіграти ще раз</button>}
      </>}
    </div>
  </section>;
}
