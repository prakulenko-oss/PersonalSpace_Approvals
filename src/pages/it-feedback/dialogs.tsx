// @ts-nocheck
/* Погода в ІТ — діалоги «Оцінити систему», «Залишити відгук», «Service Desk».
   Нативний <dialog class="ks-credit"> (стилі бекдропа — у credit/ui), атоми й токени Кабінету. */
import { useEffect, useRef, useState } from 'react';
import { Check, ChevronRight, Info, LifeBuoy, Search, Star, X } from 'lucide-react';
import { Chip, GhostButton, PrimaryButton, T } from '../credit/ui';
import { FaceButton } from './art';
import { accessibleSystems, axes, catalog, catalogByName, fmt, getSystemRating, hasDemoAccess, ratingCount, systemRatingPeriods, types } from './data';

const field = { width: '100%', boxSizing: 'border-box', borderRadius: 10, border: `1px solid ${T.cardLine}`, padding: '10px 13px', fontSize: 14, fontFamily: 'inherit', color: T.ink, background: '#fff', outlineColor: T.blue };
const Label = ({ children, hint }) => (
  <div style={{ margin: '0 0 7px' }}>
    <p style={{ margin: 0, fontSize: 13.5, fontWeight: 700, color: T.ink }}>{children}</p>
    {hint && <p style={{ margin: '2px 0 0', fontSize: 12, color: T.muted }}>{hint}</p>}
  </div>
);
const Note = ({ Icon = Info, children }) => (
  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, borderRadius: 10, background: T.blue050, padding: '10px 12px', fontSize: 12.5, lineHeight: 1.45, color: T.ink }}>
    <Icon size={17} style={{ flexShrink: 0, color: T.blueText, marginTop: 1 }} />
    <span>{children}</span>
  </div>
);

const ScoreBadge = ({ name }) => {
  const rating = getSystemRating(name);
  return rating
    ? <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, borderRadius: 999, background: T.blue050, color: T.blueText, fontSize: 11.5, fontWeight: 700, padding: '3px 8px', whiteSpace: 'nowrap' }}><Star size={12} />{fmt(rating.mean)} із 5 · {ratingCount(rating.count)}</span>
    : <span style={{ fontSize: 11.5, color: T.muted, whiteSpace: 'nowrap' }}>Недостатньо оцінок</span>;
};

/* ───── Каталог систем: пошук + «Мої / Усі» ───── */
function Catalog({ selected, onSelect, optional }) {
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState('mine');
  const input = useRef(null);
  const filter = query.trim().toLocaleLowerCase('uk');
  const results = (scope === 'mine' ? accessibleSystems : catalogByName).filter(item => item.name.toLocaleLowerCase('uk').includes(filter));
  if (selected) {
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8, borderRadius: 10, background: T.blue050, padding: '10px 12px' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 14, fontWeight: 700, color: T.ink }}><Check size={16} color={T.mintText} />{selected}</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
          {!optional && <ScoreBadge name={selected} />}
          <button type="button" onClick={() => { onSelect(''); setQuery(''); }} style={{ border: 'none', background: 'transparent', color: T.blueText, fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>Змінити</button>
        </span>
      </div>
    );
  }
  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <Label hint={optional ? 'Без вибору системи — відгук про ІТ загалом.' : `Середня за 30 днів · ${systemRatingPeriods.month.dates}`}>{optional ? 'Система (необов’язково)' : 'Оберіть систему'}</Label>
      <div style={{ position: 'relative' }}>
        <Search size={15} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: T.muted }} />
        <input ref={input} type="text" value={query} placeholder="Пошук за назвою" onChange={e => setQuery(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') e.preventDefault(); }} style={{ ...field, paddingLeft: 32 }} />
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }} role="group" aria-label="Список систем">
        <Chip active={scope === 'mine'} onClick={() => setScope('mine')}>Мої системи ({accessibleSystems.length})</Chip>
        <Chip active={scope === 'all'} onClick={() => setScope('all')}>Усі системи ({catalog.length})</Chip>
        <span style={{ fontSize: 11.5, color: T.muted }}>{scope === 'all' ? 'Системи з демодоступом позначені «Є доступ».' : 'Нещодавно використані — першими.'}</span>
      </div>
      <div role="status" style={{ fontSize: 12, color: T.muted, minHeight: 15 }}>{filter ? (results.length ? `Знайдено: ${results.length}` : 'У цьому списку збігів немає — змініть запит або список.') : ''}</div>
      {results.length > 0 && (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, maxHeight: 'min(260px, 36dvh)', overflow: 'auto', border: `1px solid ${T.cardLine}`, borderRadius: 10 }} aria-label="Системи">
          {results.map((item, i) => (
            <li key={item.name} style={{ borderTop: i ? `1px solid ${T.line}` : 'none' }}>
              <button type="button" onClick={() => onSelect(item.name)} style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto auto', alignItems: 'center', columnGap: 10, width: '100%', padding: '9px 11px', border: 'none', background: 'transparent', textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit', color: T.ink }}
                onMouseEnter={e => (e.currentTarget.style.background = '#f4fbff')} onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                <span style={{ minWidth: 0 }}>
                  <span style={{ display: 'block', fontSize: 14, fontWeight: 600, overflowWrap: 'anywhere' }}>{item.name}</span>
                  <span style={{ display: 'block', fontSize: 11.5, color: T.muted }}>{item.area}</span>
                </span>
                {!optional && <ScoreBadge name={item.name} />}
                {scope === 'all' && hasDemoAccess(item.name)
                  ? <span style={{ borderRadius: 999, background: T.mint050, color: T.mintText, fontSize: 11, fontWeight: 700, padding: '3px 8px', whiteSpace: 'nowrap' }}>Є доступ</span>
                  : <ChevronRight size={15} style={{ color: T.blueText }} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ───── Оболонка нативного діалога ───── */
function Shell({ open, onClose, title, children, width = 560 }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} className="ks-credit" onClose={onClose} onClick={e => { if (e.target === ref.current) onClose(); }}
      style={{ width: `min(${width}px, calc(100vw - 28px))`, maxHeight: 'calc(100dvh - 36px)', border: 'none', borderRadius: 16, padding: 0, boxShadow: T.shadowLg, color: T.ink }}>
      <div style={{ padding: '20px 24px 24px', overflowY: 'auto', maxHeight: 'calc(100dvh - 36px)', boxSizing: 'border-box' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 14 }}>
          <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800, color: T.navy }}>{title}</h2>
          <button type="button" onClick={onClose} aria-label="Закрити" style={{ display: 'grid', placeItems: 'center', width: 32, height: 32, flexShrink: 0, borderRadius: 8, border: `1px solid ${T.line}`, background: '#fff', color: T.muted, cursor: 'pointer' }}><X size={16} /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

const SIGN_NOTE = { system: 'Оцінка підписана — команда ІТ зможе уточнити деталі напряму. Публічно — лише зведені показники.', feedback: 'Команда ІТ зможе уточнити деталі напряму. Ім’я й текст не з’являться публічно.' };

/* ───── Діалог: Service Desk ───── */
export function DeskDialog({ open, onClose }) {
  return (
    <Shell open={open} onClose={onClose} title="Звернення до Service Desk" width={480}>
      <p style={{ margin: '0 0 12px', fontSize: 14, lineHeight: 1.5, color: '#4a5b71' }}>Якщо сервіс не працює або потрібна термінова допомога — звертайтеся до Service Desk. Ця сторінка збирає відгуки, а не реєструє інциденти.</p>
      <Note Icon={LifeBuoy}>У прототипі посилання на внутрішній Service Desk ще не підключено.</Note>
      <div style={{ marginTop: 16, display: 'flex', justifyContent: 'flex-end' }}><PrimaryButton onClick={onClose}>Зрозуміло</PrimaryButton></div>
    </Shell>
  );
}

/* ───── Діалог: оцінка системи за 4 критеріями ───── */
export function SystemDialog({ open, onClose }) {
  const [system, setSystem] = useState('');
  const [ratings, setRatings] = useState({});
  const [comment, setComment] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { if (!open) { setSystem(''); setRatings({}); setComment(''); setDone(false); setError(''); } }, [open]);
  const lowAxes = axes.some(axis => ratings[axis] >= 1 && ratings[axis] <= 3);
  const submit = () => {
    if (!system || !axes.every(axis => ratings[axis])) { setError('Оберіть систему й оцініть усі чотири критерії.'); return; }
    setDone(true);
  };
  const rating = system ? getSystemRating(system) : null;
  return (
    <Shell open={open} onClose={onClose} title={done ? 'Дякуємо за оцінку' : 'Оцінити систему'}>
      {done ? (
        <div style={{ display: 'grid', gap: 12 }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', borderRadius: 10, background: T.mint050, padding: '12px 14px' }}>
            <Check size={20} color={T.mintText} style={{ flexShrink: 0, marginTop: 1 }} />
            <div>
              <p style={{ margin: 0, fontSize: 14.5, fontWeight: 700 }}>Оцінку для «{system}» зафіксовано в демо</p>
              <p style={{ margin: '3px 0 0', fontSize: 12.5, color: T.muted }}>Нічого не надіслано. Публічні показники не змінилися.</p>
            </div>
          </div>
          <div style={{ borderRadius: 10, border: `1px solid ${T.line}`, background: '#f8fbff', padding: '12px 14px' }}>
            <p style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>{system} {rating && <span style={{ fontWeight: 600, color: T.blueText }}>· {fmt(rating.mean)} із 5</span>}</p>
            <p style={{ margin: '3px 0 0', fontSize: 12, color: T.muted }}>{rating ? `Середня за останні 30 днів · ${ratingCount(rating.count)}` : 'Ще недостатньо оцінок за останні 30 днів.'}</p>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}><PrimaryButton onClick={onClose}>Зрозуміло</PrimaryButton></div>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 14 }}>
          <Catalog selected={system} onSelect={name => { setSystem(name); setRatings({}); setComment(''); setError(''); }} optional={false} />
          {system && (
            <div style={{ display: 'grid', gap: 10 }}>
              <p style={{ margin: 0, fontSize: 12.5, color: T.muted }}>Від «Дуже складно» до «Чудово».</p>
              {axes.map(axis => (
                <div key={axis} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8, borderTop: `1px solid ${T.line}`, paddingTop: 10 }}>
                  <span style={{ fontSize: 13.5, fontWeight: 700 }}>{axis}</span>
                  <div style={{ display: 'flex', gap: 6 }} role="group" aria-label={axis}>
                    {[1, 2, 3, 4, 5].map(value => <FaceButton key={value} value={value} size={42} active={ratings[axis] === value} labelPrefix={`${axis}: `} onClick={() => { setRatings(r => ({ ...r, [axis]: value })); setError(''); }} />)}
                  </div>
                </div>
              ))}
            </div>
          )}
          {system && (
            <div>
              <Label hint={lowAxes ? 'Є оцінки 1–3 — пара слів про те, що саме не так, дуже допоможе розібратись.' : undefined}>Коментар (необов’язково)</Label>
              <textarea value={comment} onChange={e => setComment(e.target.value)} rows={3} maxLength={600} placeholder="Що варто зберегти чи змінити?" style={{ ...field, resize: 'vertical' }} />
            </div>
          )}
          {system && <Note><strong>Від вашого імені: С. Хоменко (демо).</strong> {SIGN_NOTE.system}</Note>}
          {error && <p role="alert" style={{ margin: 0, fontSize: 12.5, fontWeight: 700, color: '#a21e26' }}>{error}</p>}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <GhostButton onClick={onClose}>Скасувати</GhostButton>
            <PrimaryButton onClick={submit} disabled={!system}>Зберегти оцінку</PrimaryButton>
          </div>
        </div>
      )}
    </Shell>
  );
}

/* ───── Діалог: відгук / пропозиція / подяка ───── */
export function FeedbackDialog({ open, onClose }) {
  const [type, setType] = useState(types[0]);
  const [system, setSystem] = useState('');
  const [comment, setComment] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => { if (!open) { setType(types[0]); setSystem(''); setComment(''); setDone(false); setError(false); } }, [open]);
  const submit = () => {
    if (!comment.trim()) { setError(true); return; }
    setDone(true);
  };
  return (
    <Shell open={open} onClose={onClose} title={done ? 'Дякуємо за відгук' : 'Залишити відгук'}>
      {done ? (
        <div style={{ display: 'grid', gap: 12 }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', borderRadius: 10, background: T.mint050, padding: '12px 14px' }}>
            <Check size={20} color={T.mintText} style={{ flexShrink: 0, marginTop: 1 }} />
            <div>
              <p style={{ margin: 0, fontSize: 14.5, fontWeight: 700 }}>{type}: відгук зафіксовано в демо</p>
              <p style={{ margin: '3px 0 0', fontSize: 12.5, color: T.muted }}>Нічого не надіслано. Публічні показники не змінилися.</p>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}><PrimaryButton onClick={onClose}>Зрозуміло</PrimaryButton></div>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 14 }}>
          <div>
            <Label>Тип відгуку</Label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }} role="group" aria-label="Тип відгуку">
              {types.map(option => <Chip key={option} active={type === option} onClick={() => setType(option)}>{option}</Chip>)}
            </div>
          </div>
          <Catalog selected={system} onSelect={setSystem} optional />
          <div>
            <Label>Ваш відгук</Label>
            <textarea value={comment} onChange={e => { setComment(e.target.value); if (e.target.value.trim()) setError(false); }} rows={4} maxLength={600} placeholder="Розкажіть, що сталося або що можна покращити." style={{ ...field, resize: 'vertical', borderColor: error ? '#d13438' : T.cardLine }} />
            {error && <p role="alert" style={{ margin: '5px 0 0', fontSize: 12.5, fontWeight: 700, color: '#a21e26' }}>Додайте текст відгуку.</p>}
          </div>
          <Note><strong>Від вашого імені: С. Хоменко (демо).</strong> {SIGN_NOTE.feedback}</Note>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <GhostButton onClick={onClose}>Скасувати</GhostButton>
            <PrimaryButton onClick={submit}>Залишити відгук</PrimaryButton>
          </div>
        </div>
      )}
    </Shell>
  );
}
