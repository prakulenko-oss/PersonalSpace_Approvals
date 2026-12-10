// @ts-nocheck
/* «Пошук багів» — класичний сапер в ІТ-рескіні: замість мін — баги, замість прапорців — тікети.
   8×8, 10 багів, перший клік безпечний. Правий клік — тікет; для тача — перемикач режиму. */
import { useState } from 'react';
import { Bug, ChevronDown, RotateCcw, Search, Sparkles, Tag } from 'lucide-react';
import { Card, T, TONE } from '../credit/ui';
import { ActionButton, IconTile } from './art';

const SIZE = 8;
const BUGS = 10;
const CELLS = SIZE * SIZE;
const NUM_COLORS = ['', '#0072a8', '#176B33', '#a21e26', '#003f7d', '#7a3e00', '#0f766e', '#1b1b1b', '#6b7a90'];

const neighbors = i => {
  const r = Math.floor(i / SIZE), c = i % SIZE, out = [];
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
    if (!dr && !dc) continue;
    const nr = r + dr, nc = c + dc;
    if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE) out.push(nr * SIZE + nc);
  }
  return out;
};

function makeBoard(safe) {
  const spots = Array.from({ length: CELLS }, (_, i) => i).filter(i => i !== safe);
  for (let i = spots.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [spots[i], spots[j]] = [spots[j], spots[i]]; }
  const bugs = new Set(spots.slice(0, BUGS));
  const counts = Array.from({ length: CELLS }, (_, i) => (bugs.has(i) ? -1 : neighbors(i).filter(n => bugs.has(n)).length));
  return { bugs, counts };
}

export function BugHunt() {
  const [open, setOpen] = useState(false);
  const [board, setBoard] = useState(null);
  const [revealed, setRevealed] = useState(new Set());
  const [flags, setFlags] = useState(new Set());
  const [status, setStatus] = useState('play'); // play | won | lost
  const [mode, setMode] = useState('dig'); // dig | flag

  const reset = () => { setBoard(null); setRevealed(new Set()); setFlags(new Set()); setStatus('play'); setMode('dig'); };

  const toggleFlag = i => {
    if (status !== 'play' || revealed.has(i)) return;
    setFlags(f => {
      const next = new Set(f);
      if (next.has(i)) next.delete(i);
      else if (next.size < BUGS) next.add(i);
      return next;
    });
  };

  const reveal = i => {
    if (status !== 'play' || flags.has(i) || revealed.has(i)) return;
    const b = board ?? makeBoard(i);
    if (!board) setBoard(b);
    if (b.bugs.has(i)) {
      setRevealed(r => new Set([...r, ...b.bugs]));
      setStatus('lost');
      return;
    }
    const next = new Set(revealed);
    const queue = [i];
    while (queue.length) {
      const cell = queue.pop();
      if (next.has(cell) || b.bugs.has(cell)) continue;
      next.add(cell);
      if (b.counts[cell] === 0) neighbors(cell).forEach(n => { if (!next.has(n)) queue.push(n); });
    }
    setRevealed(next);
    if (next.size === CELLS - BUGS) setStatus('won');
  };

  const click = i => (mode === 'flag' ? toggleFlag(i) : reveal(i));
  const line = status === 'won' ? 'Реліз стабільний! Усі баги знайдено.' : status === 'lost' ? 'Ой, критичний баг. Багфікс — і ще раз!' : `Тікетів лишилось: ${BUGS - flags.size} · багів на полі: ${BUGS}`;

  return (
    <Card delay={160} style={{ padding: 0, overflow: 'hidden' }}>
      <button type="button" onClick={() => setOpen(v => !v)} aria-expanded={open}
        style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', padding: '14px 16px', border: 'none', background: 'transparent', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left' }}>
        <IconTile Icon={Bug} tone="mint" size={34} />
        <span style={{ minWidth: 0, flex: 1 }}>
          <span style={{ display: 'block', fontSize: 14.5, fontWeight: 700, color: T.ink }}>Пауза на хвилину</span>
          <span style={{ display: 'block', fontSize: 12.5, color: T.muted }}>«Пошук багів» — міні-сапер</span>
        </span>
        <ChevronDown size={17} style={{ flexShrink: 0, color: T.muted, transition: 'transform .3s', transform: open ? 'rotate(180deg)' : undefined }} />
      </button>
      {open && (
        <div style={{ margin: '0 14px 14px', display: 'grid', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ display: 'flex', gap: 4, flex: 1 }} role="group" aria-label="Режим">
              <button type="button" className={mode === 'dig' ? 'ks-chip ks-chip-active' : 'ks-chip'} aria-pressed={mode === 'dig'} onClick={() => setMode('dig')} style={{ padding: '6px 10px' }}><Search size={14} style={{ marginRight: 4 }} />Відкривати</button>
              <button type="button" className={mode === 'flag' ? 'ks-chip ks-chip-active' : 'ks-chip'} aria-pressed={mode === 'flag'} onClick={() => setMode('flag')} style={{ padding: '6px 10px' }}><Tag size={14} style={{ marginRight: 4 }} />Тікет</button>
            </div>
            <ActionButton onClick={reset} aria-label="Почати заново" style={{ padding: '7px 10px' }}><RotateCcw size={14} /></ActionButton>
          </div>
          <div role="grid" aria-label="Поле пошуку багів 8 на 8" style={{ display: 'grid', gridTemplateColumns: `repeat(${SIZE}, 1fr)`, gap: 3 }}>
            {Array.from({ length: CELLS }, (_, i) => {
              const isOpen = revealed.has(i);
              const isBug = isOpen && board?.bugs.has(i);
              const count = isOpen && board ? board.counts[i] : 0;
              const flagged = flags.has(i);
              return (
                <button key={i} type="button" role="gridcell" disabled={status !== 'play' && !isOpen}
                  aria-label={isBug ? 'Баг' : isOpen ? (count ? `Поруч багів: ${count}` : 'Порожньо') : flagged ? 'Тікет' : 'Закрита клітинка'}
                  onClick={() => click(i)} onContextMenu={e => { e.preventDefault(); toggleFlag(i); }}
                  style={{
                    aspectRatio: '1', display: 'grid', placeItems: 'center', padding: 0, borderRadius: 7, cursor: status === 'play' ? 'pointer' : 'default',
                    fontFamily: 'inherit', fontSize: 13.5, fontWeight: 800, transition: 'background .12s',
                    ...(isOpen
                      ? { background: isBug ? '#fdebec' : '#fff', border: `1px solid ${isBug ? '#f3c2c5' : T.line}`, color: NUM_COLORS[Math.max(count, 0)] }
                      : { background: flagged ? TONE.yellow.bg : '#dcebfa', border: '1px solid #c3d9ee', color: TONE.yellow.fg }),
                  }}>
                  {isBug ? <Bug size={15} color="#a21e26" /> : isOpen ? (count || '') : flagged ? <Tag size={13} /> : ''}
                </button>
              );
            })}
          </div>
          <p role="status" style={{ margin: 0, minHeight: 18, display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 600, color: status === 'won' ? T.mintText : status === 'lost' ? '#a21e26' : T.muted }}>
            {status === 'won' && <Sparkles size={14} />}{line}
          </p>
          {status !== 'play' && <ActionButton primary onClick={reset}><RotateCcw size={14} /> Зіграти ще раз</ActionButton>}
          <p style={{ margin: 0, fontSize: 11, color: T.muted }}>Цифра — скільки багів у сусідніх клітинках. Правий клік або режим «Тікет» — позначити підозрілу.</p>
        </div>
      )}
    </Card>
  );
}
