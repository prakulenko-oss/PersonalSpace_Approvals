// @ts-nocheck
/* Погода в ІТ — зворотний звʼязок про якість ІТ-сервісів.
   Настрій колег = погода над горою: банер із 5 сценами, швидка оцінка одним кліком,
   оцінка системи за 4 критеріями, відгуки з підписом, «Ви сказали — ми робимо»,
   топ-10 систем і демо фактичної доступності. Усі дані умовні, нічого не надсилається. */
import { useEffect, useRef, useState } from 'react';
import { BadgeCheck, BookOpen, Check, ChevronDown, CloudSun, Crosshair, Ear, Headset, LayoutGrid, MessageSquarePlus, RotateCcw, Settings, ShieldCheck, Sparkles, Wifi } from 'lucide-react';
import { TopBar } from '../components/TopBar';
import { Card, CardTitle, Chip, IconBubble, Pill, T, TONE } from './credit/ui';
import { ActionButton, FaceButton, SCENES, TopicChip, WeatherArt, WifiMascot } from './it-feedback/art';
import { DeskDialog, FeedbackPanel, SystemPanel } from './it-feedback/dialogs';
import { Rankings } from './it-feedback/rankings';
import { average, axes, fmt, statuses, themes } from './it-feedback/data';

const CONFIRMATIONS = ['Схоже, сьогодні було непросто. Дякуємо, що сказали.', 'Дякуємо, що розповіли, що варто покращити.', 'Дякуємо! Оцінку враховано в демо.', 'Раді, що ІТ-сервіси допомогли. Дякуємо!', 'Чудово, що все спрацювало! Дякуємо за оцінку.'];
const STATUS_TONE = ['blue', 'yellow', 'mint'];
const STATUS_FX = [
  { Icon: Ear, cls: 'ksw-ping', title: 'Слухаємо' },
  { Icon: Settings, cls: '', iconCls: 'ksw-spin', title: 'Працюємо' },
  { Icon: BadgeCheck, cls: '', iconCls: 'ksw-breathe', title: 'Зроблено' },
];
const AVERAGE_LEVEL = Math.round(average);
const REACTION_MS = 2500;

/* ───── Hero: світлий банер Кабінету з погодною сценою та настроєм ───── */
function Hero({ score, source, impulse }) {
  return (
    <section className="ks-in" style={{ position: 'relative', overflow: 'hidden', borderRadius: 16, background: 'linear-gradient(100deg,#ffffff 0%,#f6faff 40%,#eaf4fd 75%,#e2f0fb 100%)', border: '1px solid #e3eefb', boxShadow: T.shadow }}>
      <span aria-hidden className="ks-hero-art" style={{ pointerEvents: 'none', position: 'absolute', top: '50%', right: '18%', width: 380, height: 380, transform: 'translateY(-50%)', borderRadius: '50%', background: 'radial-gradient(circle,rgba(127,214,245,.26) 0%,transparent 65%)' }} />
      <div className="ksw-hero" style={{ position: 'relative', padding: '24px 48px' }}>
        <div>
          <p style={{ margin: 0, display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 11.5, fontWeight: 800, letterSpacing: '.09em', textTransform: 'uppercase', color: '#295b83' }}><CloudSun size={15} /> Зворотний звʼязок про ІТ</p>
          <h1 style={{ margin: '6px 0 0', fontSize: 30, lineHeight: 1.15, fontWeight: 800, letterSpacing: '-.01em', color: T.navy }}>Погода в ІТ</h1>
          <p style={{ margin: '8px 0 0', maxWidth: 460, fontSize: 15.5, lineHeight: 1.5, color: '#4a5b71' }}>Оцініть, як працюють ІТ-сервіси, і подивіться, що змінюється завдяки відгукам колег.</p>
        </div>
        <div className="ks-hero-art" style={{ position: 'relative', width: '100%', display: 'grid', justifyItems: 'center' }}>
          <WeatherArt score={score} source={source} impulse={impulse} />
        </div>
        <div className="ksw-mood">
          <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: '#174369' }}>Настрій колег <span style={{ color: '#45647e', fontWeight: 500 }}>· 30 днів</span></p>
          <p style={{ margin: '2px 0 0', fontVariantNumeric: 'tabular-nums' }}>
            <strong style={{ fontSize: 34, fontWeight: 800, letterSpacing: '-.02em', color: T.navy }}>{fmt(average)}</strong>
            <span style={{ marginLeft: 6, fontSize: 14, fontWeight: 600, color: '#45647e' }}>із 5</span>
          </p>
          <p style={{ margin: '6px 0 0', fontSize: 12, color: T.muted, whiteSpace: 'nowrap' }}>Публічна дошка — у планах</p>
        </div>
      </div>
    </section>
  );
}

/* ───── Демо-перемикач погоди (патерн StageSwitch) ───── */
function WeatherDemoSwitch({ preview, isAverage, onPreview }) {
  return (
    <div className="ks-in" style={{ marginTop: 20, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, borderRadius: 16, background: '#fff', padding: '12px 16px', border: '1px dashed #c9d6e4', animationDelay: '80ms' }}>
      <span style={{ marginRight: 4, display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, letterSpacing: '.04em', textTransform: 'uppercase', color: T.muted }}><Sparkles size={14} /> Демо погоди</span>
      {SCENES.map((scene, i) => (
        <Chip key={scene.sky} active={preview === i + 1} onClick={() => onPreview(i + 1)}>
          <span aria-hidden>{i + 1}</span><span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)' }}> — {scene.label}</span>
        </Chip>
      ))}
      <Chip active={isAverage} onClick={() => onPreview(null)}>За середнім</Chip>
      <span style={{ margin: '0 4px', height: 20, width: 1, background: '#d5dfea' }} aria-hidden />
      <span style={{ fontSize: 11.5, color: T.muted }}>Не змінює оцінку й показники</span>
      <span style={{ marginLeft: 'auto' }}><Pill tone="yellow" bold>Демо · дані умовні</Pill></span>
    </div>
  );
}

/* ───── Швидка оцінка ───── */
function QuickRating({ onRate }) {
  const [draft, setDraft] = useState(0);
  const [comment, setComment] = useState('');
  const [topics, setTopics] = useState([]);
  const [saved, setSaved] = useState(null);
  const facesRef = useRef(null);
  const low = draft > 0 && draft <= 3;
  const focusChoice = score => requestAnimationFrame(() => facesRef.current?.querySelectorAll('button')[score - 1]?.focus());
  const save = () => {
    setSaved({ score: draft, comment: comment.trim(), topics });
    onRate(draft);
    focusChoice(draft);
    setDraft(0);
  };
  return (
    <Card>
      <CardTitle title="Як вам ІТ-сервіси сьогодні?" caption="Один клік — без форм. Коментар — за бажанням, оцінюйте хоч щодня." />
      <div ref={facesRef} role="group" aria-label="Оцінка ІТ-сервісів від 1 до 5" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 16 }}>
        {[1, 2, 3, 4, 5].map(value => (
          <FaceButton key={value} value={value} size={58} active={(draft || saved?.score) === value}
            onClick={() => { if (!draft) { setComment(saved?.comment ?? ''); setTopics(saved?.topics ?? []); } setDraft(value); }} />
        ))}
      </div>
      <div aria-hidden style={{ display: 'flex', justifyContent: 'space-between', maxWidth: 330, marginTop: 6, fontSize: 11.5, color: T.muted }}><span>Дуже складно</span><span>Чудово</span></div>
      <div aria-live="polite">
        {saved && !draft && (
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', borderRadius: 10, background: T.blue050, padding: '9px 12px', marginTop: 12, fontSize: 13, lineHeight: 1.45 }}>
            <Check size={16} style={{ flexShrink: 0, color: T.blueText, marginTop: 1 }} />
            <span>{CONFIRMATIONS[saved.score - 1]} Оцінку збережено в демо.{saved.comment && ' Коментар збережено.'}{!!saved.topics.length && <> Теми: {saved.topics.join(', ')}.</>}</span>
          </div>
        )}
      </div>
      {!!draft && (
        <div style={{ marginTop: 14, display: 'grid', gap: 12 }}>
          <div>
            <p style={{ margin: '0 0 6px', fontSize: 13.5, fontWeight: 700, color: T.ink }}>Коментар (необовʼязково)</p>
            {low && <p style={{ margin: '0 0 6px', fontSize: 12, color: T.muted }}>Два-три слова про те, що саме пішло не так, дуже допоможуть команді розібратись.</p>}
            <textarea value={comment} maxLength={300} rows={3} onChange={e => setComment(e.target.value)} placeholder="Що вплинуло на вашу оцінку?"
              style={{ width: '100%', boxSizing: 'border-box', resize: 'vertical', borderRadius: 10, border: `1px solid ${T.line}`, padding: '10px 13px', fontSize: 14, fontFamily: 'inherit', color: T.ink, outlineColor: T.blue }} />
          </div>
          <div>
            <p style={{ margin: '0 0 6px', fontSize: 13.5, fontWeight: 700, color: T.ink }}>Влучити в тему <span style={{ fontWeight: 500, color: T.muted }}>· за бажанням, можна кілька</span></p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }} role="group" aria-label="Теми оцінки">
              {axes.map(label => {
                const active = topics.includes(label);
                return <TopicChip key={label} label={label} Icon={Crosshair} active={active} onClick={() => setTopics(active ? topics.filter(t => t !== label) : [...topics, label])} />;
              })}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <ActionButton primary onClick={save}>Зберегти оцінку</ActionButton>
            <ActionButton onClick={() => { const current = draft; setDraft(0); focusChoice(current); }}>Скасувати</ActionButton>
          </div>
        </div>
      )}
    </Card>
  );
}

/* ───── Пауза на хвилину: маскот відновлює Wi-Fi ───── */
const WIFI_STEPS = ['Перевірити роутер', 'Перезапустити мережу', 'Підключити Wi-Fi'];
const WIFI_PROGRESS = ['Маскот шукає сигнал.', 'Роутер знайдено.', 'Мережа знову доступна.', 'Готово! Wi-Fi відновлено.'];
function WifiBreak() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  return (
    <Card delay={160} style={{ padding: 0, overflow: 'hidden' }}>
      <button type="button" onClick={() => setOpen(v => !v)} aria-expanded={open}
        style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', padding: '14px 16px', border: 'none', background: 'transparent', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left' }}>
        <IconBubble Icon={Wifi} tone="mint" size={34} />
        <span style={{ minWidth: 0, flex: 1 }}>
          <span style={{ display: 'block', fontSize: 14.5, fontWeight: 700, color: T.ink }}>Пауза на хвилину</span>
          <span style={{ display: 'block', fontSize: 12.5, color: T.muted }}>Міні-гра: поверніть маскоту Wi-Fi</span>
        </span>
        <ChevronDown size={17} style={{ flexShrink: 0, color: T.muted, transition: 'transform .3s', transform: open ? 'rotate(180deg)' : undefined }} />
      </button>
      {open && (
        <div style={{ margin: '0 16px 16px', display: 'grid', justifyItems: 'center', gap: 10, borderRadius: 12, border: `1px solid ${TONE.mint.bg}`, background: TONE.mint.soft, padding: '12px 14px' }}>
          <WifiMascot step={step} />
          <p role="status" style={{ margin: 0, fontSize: 12.5, fontWeight: 600, color: T.mintText, textAlign: 'center' }}>{WIFI_PROGRESS[step]} {step} із {WIFI_STEPS.length}.</p>
          {step < WIFI_STEPS.length
            ? <ActionButton primary onClick={() => setStep(step + 1)}>{WIFI_STEPS[step]}</ActionButton>
            : <ActionButton onClick={() => setStep(0)}><RotateCcw size={14} /> Зіграти ще раз</ActionButton>}
        </div>
      )}
    </Card>
  );
}

function SectionHead({ title, caption }) {
  return (
    <div className="ks-in" style={{ margin: '32px 0 16px' }}>
      <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, letterSpacing: '-.01em', color: T.navy }}>{title}</h2>
      <p style={{ margin: '4px 0 0', fontSize: 14, color: T.muted }}>{caption}</p>
    </div>
  );
}

const RailCard = ({ children, style }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 12, borderRadius: 12, padding: '14px 16px', background: '#fff', border: `1px solid ${T.cardLine}`, boxShadow: T.shadow, ...style }}>{children}</div>
);

/* ───── Сторінка ───── */
export const ItFeedback = () => {
  const [{ round, score }, setRating] = useState({ round: 0, score: 0 });
  const [preview, setPreview] = useState(null); // { score, replay }
  const [reaction, setReaction] = useState(false);
  const [desk, setDesk] = useState(false);
  const [panel, setPanel] = useState(null); // 'system' | 'feedback' | null
  const trigger = useRef(null);
  const [filter, setFilter] = useState(null);

  useEffect(() => {
    if (panel) window.setTimeout(() => document.querySelector('.ksw-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
  }, [panel]);

  useEffect(() => {
    if (!reaction) return;
    const timer = window.setTimeout(() => setReaction(false), REACTION_MS);
    return () => window.clearTimeout(timer);
  }, [reaction, round]);

  const rate = next => { setPreview(null); setReaction(true); setRating(v => ({ round: v.round + 1, score: next })); };
  const previewWeather = next => { setReaction(false); setPreview(v => next === null ? null : { score: next, replay: (v?.replay ?? 0) + 1 }); };
  const togglePanel = name => setPanel(p => (p === name ? null : name));
  const openDesk = e => { trigger.current = e.currentTarget; setDesk(true); };
  const closeDesk = () => { setDesk(false); requestAnimationFrame(() => trigger.current?.focus()); };

  const visible = filter === null ? themes.slice(0, 3) : themes.filter(t => t.status === filter);
  const heroScore = preview?.score ?? (reaction ? score : AVERAGE_LEVEL);
  const heroSource = preview ? 'demo' : reaction ? 'vote' : 'average';
  const heroImpulse = preview ? `demo-${preview.replay}` : reaction ? `vote-${round}` : null;

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <TopBar />
      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', background: T.canvas }}>
        <div className="ks-credit" style={{ fontSize: 13.5, color: '#374151', padding: '12px 20px', borderBottom: '1px solid #f0f0f0' }}><span style={{ fontWeight: 600 }}>Головна</span><span style={{ color: '#9ca3af', margin: '0 7px' }}>›</span>Погода в ІТ</div>
        <div className="ks-credit" style={{ margin: '0 auto', width: '100%', maxWidth: 1180, padding: '20px 32px 64px' }}>

          <div key={`hero-${heroImpulse ?? 'avg'}`}><Hero score={heroScore} source={heroSource} impulse={heroImpulse} /></div>
          <WeatherDemoSwitch preview={preview?.score ?? null} isAverage={!preview && !reaction} onPreview={previewWeather} />

          <SectionHead title="Ваш голос" caption="Оцінка за хвилину — або детальніше про конкретну систему" />
          <div className="ksw-main-grid">
            <div style={{ display: 'grid', gap: 16, alignContent: 'start' }}>
              <QuickRating onRate={rate} />
              <div className="ksw-entry-row">
                <RailCard>
                  <IconBubble Icon={LayoutGrid} tone="blue" size={38} />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <p style={{ margin: 0, fontSize: 14.5, fontWeight: 700, color: T.ink }}>Оцінити конкретну систему</p>
                    <p style={{ margin: '2px 0 0', fontSize: 12.5, color: T.muted }}>4 критерії: {axes.join(' · ').toLowerCase()}</p>
                  </div>
                  <ActionButton onClick={() => togglePanel('system')} aria-expanded={panel === 'system'}>{panel === 'system' ? 'Згорнути' : 'Обрати'}</ActionButton>
                </RailCard>
                <RailCard>
                  <IconBubble Icon={MessageSquarePlus} tone="mint" size={38} />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <p style={{ margin: 0, fontSize: 14.5, fontWeight: 700, color: T.ink }}>Залишити відгук</p>
                    <p style={{ margin: '2px 0 0', fontSize: 12.5, color: T.muted }}>Пропозиція, зауваження або подяка.</p>
                  </div>
                  <ActionButton onClick={() => togglePanel('feedback')} aria-expanded={panel === 'feedback'}>{panel === 'feedback' ? 'Згорнути' : 'Написати'}</ActionButton>
                </RailCard>
              </div>
              {panel === 'system' && <SystemPanel onClose={() => setPanel(null)} />}
              {panel === 'feedback' && <FeedbackPanel onClose={() => setPanel(null)} />}
            </div>
            <div style={{ display: 'grid', gap: 14, alignContent: 'start' }}>
              <RailCard style={{ background: TONE.yellow.soft, border: `1px solid ${TONE.yellow.bg}`, boxShadow: 'none' }}>
                <IconBubble Icon={Headset} tone="yellow" size={38} />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <p style={{ margin: 0, fontSize: 14.5, fontWeight: 700, color: T.ink }}>Щось не працює?</p>
                  <p style={{ margin: '2px 0 0', fontSize: 12.5, color: T.muted }}>Термінові проблеми й заявки — у Service Desk.</p>
                </div>
                <ActionButton onClick={openDesk}>Перейти</ActionButton>
              </RailCard>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 4px', fontSize: 13, color: T.muted }}>
                <BookOpen size={15} /> Порадник з ІТ <Pill tone="grey">У планах</Pill>
              </div>
              <RailCard style={{ alignItems: 'flex-start', background: '#f8fbff' }}>
                <IconBubble Icon={ShieldCheck} tone="blue" size={34} />
                <div style={{ minWidth: 0 }}>
                  <p style={{ margin: 0, fontSize: 13.5, fontWeight: 700, color: T.ink }}>Як працює приватність</p>
                  <p style={{ margin: '4px 0 0', fontSize: 12.5, lineHeight: 1.5, color: '#4a5b71' }}>
                    Відгуки та оцінки <strong>не анонімні</strong> — ІТ може повернутись за деталями. Публічно — лише зведені показники, без імен і текстів. У рейтингу система зʼявляється від 5 відповідей. У прототипі нічого не надсилається.
                  </p>
                </div>
              </RailCard>
              <WifiBreak />
            </div>
          </div>

          <SectionHead title="Ви сказали — ми робимо" caption="Теми, які порушують колеги, і що команда ІТ робить із ними" />
          <div className="ks-in" style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }} role="group" aria-label="Фільтр тем за статусом">
            <Chip active={filter === null} onClick={() => setFilter(null)}>Огляд</Chip>
            {statuses.map((status, i) => <Chip key={status} active={filter === i} onClick={() => setFilter(i)}>{status}</Chip>)}
          </div>
          <div className="ks-grid-3">
            {visible.length ? visible.map((t, i) => (
              <Card key={t.title} delay={i * 70} style={{ padding: 18, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, width: '100%' }}>
                  <Pill tone={STATUS_TONE[t.status]} bold>{statuses[t.status]}</Pill>
                  {(() => { const fx = STATUS_FX[t.status]; const tone = TONE[STATUS_TONE[t.status]]; return (
                    <span className={`ksw-ib ${fx.cls}`} title={fx.title} style={{ background: tone.bg, color: tone.fg }}>
                      <fx.Icon size={16} className={fx.iconCls} aria-hidden="true" />
                    </span>
                  ); })()}
                </div>
                <p style={{ margin: 0, fontSize: 15, fontWeight: 700, lineHeight: 1.3, color: T.ink }}>{t.title}</p>
                <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.45, color: T.muted }}>{t.note}</p>
                <span style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', width: '100%', fontSize: 11, fontWeight: 700, color: T.blueText }}>{t.area}<time style={{ fontWeight: 500, color: T.muted }}>{t.date}</time></span>
              </Card>
            )) : <Card><p style={{ margin: 0, fontSize: 13.5, color: T.muted }}>Поки немає тем із цим статусом.</p></Card>}
          </div>

          <SectionHead title="У фокусі ІТ" caption="Системи, яким зараз потрібна найбільша увага" />
          <Rankings />

        </div>
      </div>

      <DeskDialog open={desk} onClose={closeDesk} />
    </div>
  );
};

export default ItFeedback;
