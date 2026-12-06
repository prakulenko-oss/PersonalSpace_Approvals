import { Button, Field, FluentProvider, Textarea, webLightTheme } from '@fluentui/react-components';
import { ArrowDown, ArrowRight, BookOpen, ChartNoAxesCombined, Check, CloudSun, Headset, LayoutGrid, MessageSquarePlus, ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from 'react';
import { TopBar } from '../components/TopBar';
import { WifiBreak } from './it-feedback/sidebar';
import { SystemRankings } from './it-feedback/system-rankings';
import { TopicPicker } from './it-feedback/topic-picker';
import { FeedbackDialog, type Mode } from './it-feedback/forms';
import { BannerPreviewControls, CabinetWeather, weatherSceneLabels } from './it-feedback/cabinet-weather';
import { Face, moods, Status } from './it-feedback/visuals';
import { average, fmt, statuses, themes } from './it-feedback/data';
import './it-feedback/it-feedback.css';
import './it-feedback/it-cabinet-weather.css';

const theme = { ...webLightTheme, fontFamilyBase: 'Onest, system-ui, sans-serif', colorBrandBackground: '#0B63C4', colorBrandBackgroundHover: '#0955A8', colorBrandBackgroundPressed: '#002B5C', colorStrokeFocus2: '#0B63C4' };
const confirmations = ['Схоже, сьогодні було непросто. Дякуємо, що сказали.', 'Дякуємо, що розповіли, що варто покращити.', 'Дякуємо! Оцінку враховано в демо.', 'Раді, що ІТ-сервіси допомогли. Дякуємо!', 'Чудово, що все спрацювало! Дякуємо за оцінку.'];
const averageLevel = Math.round(average);
const weatherReactionMs = 2500;

function QuickRating({ onRate }: { onRate: (score: number) => void }) {
  const [draft, setDraft] = useState(0);
  const [comment, setComment] = useState('');
  const [topics, setTopics] = useState<string[]>([]);
  const [saved, setSaved] = useState<{ score: number; comment: string; topics: string[] } | null>(null);
  const activeFace = useRef<HTMLDivElement>(null);
  const low = draft > 0 && draft <= 3;
  function focusChoice(score: number) {
    requestAnimationFrame(() => activeFace.current?.querySelectorAll<HTMLButtonElement>('button')[score - 1]?.focus());
  }
  function save(event: FormEvent) {
    event.preventDefault();
    setSaved({ score: draft, comment: comment.trim(), topics });
    setDraft(0);
    onRate(draft);
    focusChoice(draft);
  }
  return <section className="it-card it-quick" aria-labelledby="it-quick-heading">
    <div className="it-card-kicker"><span className="it-mini-mark"><ChartNoAxesCombined size={17}/></span> ШВИДКА ОЦІНКА</div>
    <h2 id="it-quick-heading">Як вам ІТ-сервіси сьогодні?</h2>
    <p className="it-subtle">Оберіть оцінку — одного натискання достатньо. Коментар — за бажанням.</p>
    <div className="it-faces" ref={activeFace} role="group" aria-label="Оцінка ІТ-сервісів від 1 до 5">{moods.map((mood, i) => <button type="button" key={mood} aria-label={`${i+1} — ${mood}`} aria-pressed={(draft || saved?.score) === i+1} aria-expanded={draft === i+1} onClick={() => { if (!draft) { setComment(saved?.comment ?? ''); setTopics(saved?.topics ?? []); } setDraft(i+1); }}><Face value={i+1}/><span>{i+1}</span></button>)}</div>
    <div className="it-face-labels" aria-hidden="true"><span>Дуже складно</span><span>Чудово</span></div>
    <div aria-live="polite" className={saved && !draft ? 'it-quick-response' : 'it-sr'}>{saved && !draft && <div className="it-response-line"><Check size={16}/><span>{confirmations[saved.score-1]} {saved.score !== 3 && 'Оцінку збережено в демо.'}{saved.comment && ' Коментар збережено.'}{!!saved.topics.length && <> Теми: {saved.topics.join(', ')}.</>}</span></div>}</div>
    {!!draft && <form className="it-quick-comment it-quick-draft" onSubmit={save} noValidate>
      <Field label="Коментар (необов’язково)" hint={low ? 'Два-три слова про те, що саме пішло не так, дуже допоможуть команді розібратись.' : undefined}>
        <Textarea value={comment} maxLength={300} onChange={(_, data) => setComment(data.value)} placeholder="Що вплинуло на вашу оцінку?" />
      </Field>
      <TopicPicker selected={topics} onChange={setTopics} />
      <div className="it-quick-actions"><Button type="submit" size="small" appearance="primary">Зберегти оцінку</Button><Button type="button" size="small" appearance="subtle" onClick={() => { setDraft(0); focusChoice(draft); }}>Скасувати</Button></div>
    </form>}
  </section>;
}

function HeroMood() {
  return <section className="it-hero-mood" aria-labelledby="it-mood-heading">
    <h2 id="it-mood-heading">Настрій колег <span>· 30 днів</span></h2>
    <div className="it-mood-value"><strong>{fmt(average)}</strong><span>із 5</span></div>
    <p>Публічна дошка — у планах <ArrowUpRight size={13} aria-hidden="true"/></p>
  </section>;
}

export function ItFeedback() {
  const [{ round, score }, setRating] = useState({ round: 0, score: 0 });
  const [weatherPreview, setWeatherPreview] = useState<{ score: number; replay: number } | null>(null);
  const [weatherReaction, setWeatherReaction] = useState(false);
  useEffect(() => {
    if (!weatherReaction) return;
    const timer = window.setTimeout(() => setWeatherReaction(false), weatherReactionMs);
    return () => window.clearTimeout(timer);
  }, [weatherReaction, round]);
  function rate(next: number) {
    setWeatherPreview(null);
    setWeatherReaction(true);
    setRating(value => ({ round: value.round + 1, score: next }));
  }
  function previewWeather(next: number | null) {
    setWeatherReaction(false);
    setWeatherPreview(value => next === null ? null : { score: next, replay: (value?.replay ?? 0) + 1 });
  }
  const [mode, setMode] = useState<Mode | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  function open(mode: Mode, event: MouseEvent<HTMLButtonElement>) {
    trigger.current = event.currentTarget;
    setMode(mode);
  }
  function close() {
    setMode(null);
    requestAnimationFrame(() => trigger.current?.focus());
  }
  const [filter, setFilter] = useState<number | null>(null);
  const visible = filter === null ? themes.slice(0, 3) : themes.filter(t => t.status === filter);
  return <div style={{ height: '100vh', overflowY: 'auto', background: '#f4f8fd' }}>
    <TopBar />
    <FluentProvider theme={theme} className="it-ui it-page" style={{ background: 'transparent', minHeight: 0 }}>
    <div className="it-shell">
      <main className="it-main">
        <div className="it-cabinet-banner-tools">
          <BannerPreviewControls title="Демо погоди" labels={weatherSceneLabels} previewScore={weatherPreview?.score ?? null} isAverage={!weatherPreview && !weatherReaction} onPreview={previewWeather} />
          <span className="it-demo"><span/> ДЕМО · ДАНІ УМОВНІ</span>
        </div>
        <section className="it-hero it-cabinet-hero" data-banner="weather" aria-labelledby="it-title">
          <div className="it-hero-copy"><div className="it-hero-kicker"><span className="it-mark" aria-hidden="true"><CloudSun size={16}/></span> ЗВОРОТНИЙ ЗВ’ЯЗОК ПРО ІТ</div><h1 id="it-title">Погода в ІТ</h1><p>Оцініть, як працюють ІТ-сервіси, і подивіться, що змінюється завдяки відгукам колег.</p></div>
          <CabinetWeather
            score={weatherPreview?.score ?? (weatherReaction ? score : averageLevel)}
            source={weatherPreview ? 'demo' : weatherReaction ? 'vote' : 'average'}
            impulse={weatherPreview ? `demo-${weatherPreview.replay}` : weatherReaction ? `vote-${round}` : null}
          />
          <HeroMood />
        </section>
        <div className="it-workspace">
          <section className="it-desk it-desk-rail" aria-labelledby="it-desk-title">
            <span className="it-desk-icon"><Headset size={20}/></span>
            <div><span className="it-eyebrow">ШВИДКА ДІЯ</span><strong id="it-desk-title">Щось не працює?</strong><p>Для термінових проблем і заявок — Service Desk.</p></div>
            <button type="button" onClick={event => open('desk', event)}>До Service Desk <ArrowUpRight size={16}/></button>
          </section>
          <div className="it-workspace-core">
            <QuickRating onRate={rate} />
            <section className="it-card it-system-entry" aria-labelledby="it-system-entry-title">
              <span className="it-system-entry-icon"><LayoutGrid size={21} aria-hidden="true"/></span>
              <div><h2 id="it-system-entry-title">Оцінити конкретну систему</h2><p>Оберіть систему й оцініть її за чотирма критеріями.</p></div>
              <button className="it-system-entry-button" type="button" onClick={event => open('system', event)}>Обрати систему <ArrowRight size={16} aria-hidden="true"/></button>
            </section>
          </div>
          <section className="it-card it-feedback-entry" aria-labelledby="it-feedback-entry-title">
            <span className="it-mini-mark"><MessageSquarePlus size={17} aria-hidden="true"/></span>
            <div><h2 id="it-feedback-entry-title"><button className="it-inline" type="button" onClick={event => open('feedback', event)}>Залишити відгук <ArrowRight size={14} aria-hidden="true"/></button></h2><p>Пропозиція, зауваження або подяка — без оцінки.</p></div>
          </section>
          <section className="it-themes" aria-labelledby="it-themes-heading">
            <div className="it-themes-head"><div><span className="it-eyebrow">ВІД ВІДГУКІВ ДО ЗМІН</span><h2 id="it-themes-heading">Ви сказали — ми робимо</h2><p>Теми, які порушують колеги, і що команда ІТ робить із ними.</p></div><a className="it-privacy-note" href="#it-privacy"><ArrowDown size={14}/> Як працює приватність</a></div>
            <div className="it-chips it-filters" role="group" aria-label="Фільтр тем за статусом"><button type="button" aria-pressed={filter === null} onClick={() => setFilter(null)}>Огляд</button>{statuses.map((status, i) => <button type="button" key={status} aria-pressed={filter === i} onClick={() => setFilter(i)}>{status}</button>)}</div>
            <p className="it-sr" role="status">Показано тем: {visible.length}</p>
            <div className="it-theme-grid">{visible.length ? visible.map(t => <article className="it-card it-theme" key={t.title}><div className="it-theme-meta"><Status status={t.status}/><time>{t.date}</time></div><h3>{t.title}</h3><p>{t.note}</p><span className="it-theme-area">{t.area}</span></article>) : <p>Поки немає тем із цим статусом.</p>}</div>
          </section>
          <aside className="it-workspace-side" aria-label="Порадник і мінігра">
            <div className="it-adviser-row"><BookOpen size={16} aria-hidden="true"/><span>Порадник з ІТ</span><span className="it-period">У планах</span></div>
            <WifiBreak />
          </aside>
        </div>
        <SystemRankings />
        <footer className="it-footer" id="it-privacy"><span>Публічно — лише загальні показники й теми, без імен і текстів відгуків.</span><span>У прототипі нічого не надсилається.</span></footer>
      </main>
    </div>
    <FeedbackDialog mode={mode} close={close} />
    </FluentProvider>
  </div>;
}
