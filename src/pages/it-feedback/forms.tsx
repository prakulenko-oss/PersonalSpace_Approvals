import { Button, Dialog, DialogActions, DialogBody, DialogContent, DialogSurface, DialogTitle, Field, Input, Textarea } from '@fluentui/react-components';
import { Check, ChevronRight, Info, LifeBuoy, Search, Star, X } from 'lucide-react';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { accessibleSystems, axes, catalog, catalogByName, fmt, getSystemRating, hasDemoAccess, ratingCount, systemRatingPeriods, types, type SystemScope } from './data';

import { Face, moods } from './visuals';
import { SystemScopeSwitch } from './system-scope';

function InlineSystemRating({ name }: { name: string }) {
  const rating = getSystemRating(name);
  return <span className="it-inline-rating">
    {rating ? <><span className="it-system-score"><Star size={13} aria-hidden="true"/>{fmt(rating.mean)} із 5</span><small>{ratingCount(rating.count)}</small></> : <small>Недостатньо оцінок</small>}
  </span>;
}

export type Mode = 'system' | 'feedback' | 'desk';

function Catalog({ selected, onSelect, optional }: { selected: string; onSelect: (name: string) => void; optional: boolean }) {
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<SystemScope>('mine');
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const change = useRef<HTMLButtonElement>(null);
  const previous = useRef(selected);
  useEffect(() => {
    if (selected === previous.current) return;
    previous.current = selected;
    if (selected) change.current?.focus();
    else input.current?.focus();
  }, [selected]);
  const filter = query.trim().toLocaleLowerCase('uk');
  const matches = (item: (typeof catalog)[number]) => item.name.toLocaleLowerCase('uk').includes(filter);
  const results = (scope === 'mine' ? accessibleSystems : catalogByName).filter(matches);
  if (selected) return <div className="it-catalog-select"><span><Check size={16} />{selected}</span><Button ref={change} size="small" appearance="subtle" onClick={() => { onSelect(''); setQuery(''); }}>Змінити</Button>
    {!optional && <div className="it-selected-rating"><InlineSystemRating name={selected} /><span>За 30 днів</span></div>}
  </div>;
  return <div className="it-catalog">
    <Field label={optional ? 'Система (необов’язково)' : 'Оберіть систему'}>
      <Input ref={input} type="text" value={query} placeholder="Пошук за назвою" onChange={(_, data) => setQuery(data.value)} onKeyDown={event => { if (event.key === 'Enter') event.preventDefault(); }} contentBefore={<Search size={16} />} contentAfter={query ? <button type="button" className="it-icon-button" aria-label="Очистити пошук" onClick={() => { setQuery(''); input.current?.focus(); }}><X size={16} /></button> : undefined} />
    </Field>
    <SystemScopeSwitch scope={scope} onChange={setScope} controls={id} />
    <p className="it-catalog-help">{scope === 'all' ? 'Системи з демодоступом позначені «Є доступ».' : 'Системи, до яких ви маєте доступ у демо.'}</p>
    {!optional && <p className="it-catalog-period">Середня за 30 днів <span>· {systemRatingPeriods.month.dates}</span></p>}
    <div id={id}>
      {filter && <div className="it-catalog-caption" role="status">{results.length ? `Знайдено: ${results.length}` : 'У цьому списку збігів немає. Змініть запит або список.'}</div>}
      {results.length > 0 && <ul className="it-results it-system-results" aria-label="Системи">{results.map(item => <li key={item.name}><button type="button" onClick={() => onSelect(item.name)}>
        <span>{item.name}<small>{item.area}</small></span>
        {!optional && <InlineSystemRating name={item.name} />}
        {scope === 'all' && hasDemoAccess(item.name) ? <span className="it-access-label">Є доступ</span> : <ChevronRight size={16} aria-hidden="true" />}
      </button></li>)}</ul>}
    </div>
  </div>;
}

function SystemRatingSummary({ system }: { system: string }) {
  const rating = getSystemRating(system);
  return <section className="it-system-summary" aria-label="Деморейтинг системи">
    <div className="it-system-summary-line">
      <strong>{system}</strong>
      {rating && <span className="it-system-score"><Star size={15} aria-hidden="true"/>{fmt(rating.mean)} із 5</span>}
    </div>
    <p>{rating ? `Середня за останні 30 днів · ${ratingCount(rating.count)}` : 'Ще недостатньо оцінок за останні 30 днів.'}</p>
  </section>;
}

function AxisRating({ axis, value, change }: { axis: string; value?: number; change: (value: number) => void }) {
  const name = useId();
  return <fieldset className="it-axis"><legend>{axis}</legend><div className="it-axis-options">{moods.map((mood, i) => <label key={mood} title={mood}><input type="radio" name={name} value={i+1} aria-label={`${i+1} — ${mood}`} checked={value === i+1} onChange={() => change(i+1)} /><span><Face value={i+1}/></span></label>)}</div></fieldset>;
}

export function FeedbackDialog({ mode, close }: { mode: Mode | null; close: () => void }) {
  return <Dialog open={mode !== null} onOpenChange={(_, data) => { if (!data.open) close(); }}>
    {mode ? <DialogSurface className="it-dialog"><DialogForm mode={mode} close={close} /></DialogSurface> : <></>}
  </Dialog>;
}

function DialogForm({ mode, close }: { mode: Mode; close: () => void }) {
  const [system, setSystem] = useState('');
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [type, setType] = useState<(typeof types)[number]>('Зауваження');
  const [comment, setComment] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const acknowledgment = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (done) acknowledgment.current?.focus();
  }, [done]);
  const commentInput = useRef<HTMLTextAreaElement>(null);
  const commentRequired = mode === 'feedback';
  const lowAxes = mode === 'system' && axes.some(axis => ratings[axis] >= 1 && ratings[axis] <= 3);
  const [commentError, setCommentError] = useState(false);
  const title = {system:'Оцінити систему',feedback:'Залишити відгук',desk:'Звернення до Service Desk'}[mode];
  function submit(event: FormEvent) {
    event.preventDefault();
    if (mode === 'system' && (!system || !axes.every(axis => ratings[axis]))) { setError('Оберіть систему й оцініть усі чотири критерії.'); return; }
    if (commentRequired && !comment.trim()) { setCommentError(true); commentInput.current?.focus(); return; }
    setDone(true);
  }
  return <form onSubmit={submit} className="it-dialog-form" noValidate><DialogBody>
    <DialogTitle action={<Button type="button" appearance="subtle" icon={<X size={20} />} aria-label="Закрити" onClick={close} />}>{done ? 'Дякуємо за відгук' : title}</DialogTitle>
    <DialogContent>
      {done ? <><div className="it-done" role="status"><Check size={22}/><div><strong>{mode === 'system' ? `Оцінку для «${system}» зафіксовано в демо` : `${type}: відгук зафіксовано в демо`}</strong><p>Нічого не надіслано. Публічні показники не змінилися.</p></div></div>{mode === 'system' && <SystemRatingSummary system={system} />}</> : mode === 'desk' ? <><p className="it-dialog-intro">Якщо сервіс не працює або потрібна термінова допомога, звертайтеся до Service Desk. Ця сторінка збирає відгуки, а не реєструє інциденти.</p><div className="it-form-note"><LifeBuoy size={19}/><span>У прототипі посилання на внутрішній Service Desk ще не підключено.</span></div></> : <>
        {mode === 'feedback' && <fieldset className="it-type"><legend>Тип відгуку</legend><div className="it-chips">{types.map(option => <label key={option}><input type="radio" name="feedbackType" checked={type === option} onChange={() => setType(option)} /><span>{option}</span></label>)}</div></fieldset>}
        <Catalog selected={system} onSelect={name => { setSystem(name); setRatings({}); setError(''); setCommentError(false); if (mode === 'system') setComment(''); }} optional={mode === 'feedback'} />
        {mode === 'feedback' && !system && <p className="it-field-hint">Без вибору системи — відгук про ІТ загалом.</p>}
        {mode === 'system' && system && <div className="it-axes"><p className="it-field-hint">Від «Дуже складно» до «Чудово».</p>{axes.map(axis => <AxisRating key={axis} axis={axis} value={ratings[axis]} change={score => { setRatings(r => ({...r,[axis]:score})); setError(''); }} />)}</div>}
        {(mode === 'feedback' || system) && <Field className="it-comment" label={mode === 'feedback' ? 'Ваш відгук' : 'Коментар (необов’язково)'} required={commentRequired} hint={lowAxes ? 'Є оцінки 1–3 — пара слів про те, що саме не так, дуже допоможе розібратись.' : undefined} validationState={commentError ? 'error' : 'none'} validationMessage={commentError ? 'Додайте текст відгуку.' : undefined}>
          <Textarea ref={commentInput} value={comment} onChange={(_, data) => { setComment(data.value); if (data.value.trim()) setCommentError(false); }} maxLength={600} resize="vertical" placeholder={mode === 'system' ? 'Що варто зберегти чи змінити?' : 'Розкажіть, що сталося або що можна покращити.'} />
        </Field>}
        {(mode === 'feedback' || (mode === 'system' && system)) && <div className="it-form-note"><Info size={18}/><span><strong>Від вашого імені: С. Хоменко (демо).</strong> {mode === 'system' ? 'Оцінка підписана — команда ІТ зможе уточнити деталі напряму. На публічній дошці лише зведені показники.' : 'Команда ІТ зможе уточнити деталі напряму. Ім’я й текст не з’являться на публічній дошці.'}</span></div>}
        {error && <p className="it-form-error" role="alert">{error}</p>}
      </>}
    </DialogContent>
    <DialogActions>
      {done || mode === 'desk' ? <Button ref={acknowledgment} type="button" appearance="primary" onClick={close}>Зрозуміло</Button> : <><Button type="button" appearance="secondary" onClick={close}>Скасувати</Button><Button appearance="primary" type="submit" disabled={mode === 'system' && !system}>{mode === 'system' ? 'Зберегти оцінку' : 'Залишити відгук'}</Button></>}
    </DialogActions>
  </DialogBody></form>;
}
