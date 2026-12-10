// @ts-nocheck
/* Погода в ІТ — «У фокусі ІТ»: топ-10 систем із найнижчими оцінками
   + колонка фактичної доступності з демо-моніторингу. Стиль таблиці — токени Кабінету. */
import { useState } from 'react';
import { ListOrdered } from 'lucide-react';
import { Card, CardTitle, Chip, T } from '../credit/ui';
import { IconTile } from './art';
import { availabilityDates, availabilityPercent, demoAvailability } from './availability';
import { fmt, getSystemRating, getSystemRatingChange, lowestRatedSystems, minimumSystemResponses, systemRatingPeriods } from './data';

const WINDOWS = ['month', 'year'];
const MONITORING_DAYS = 30;
const dash = label => <span aria-label={label} style={{ color: T.muted }}>—</span>;

export function Rankings() {
  const [window_, setWindow] = useState('month');
  const [scope, setScope] = useState('all');
  const rows = lowestRatedSystems(window_, scope);
  const th = { padding: '9px 10px', fontSize: 12, fontWeight: 700, color: T.muted, textAlign: 'center', background: '#f6faff', borderBottom: `1px solid ${T.line}`, whiteSpace: 'nowrap' };
  const td = { padding: '9px 10px', fontSize: 13.5, textAlign: 'center', borderBottom: `1px solid ${T.line}`, fontVariantNumeric: 'tabular-nums' };
  return (
    <Card delay={60}>
      <CardTitle
        title="Топ-10 систем із найнижчими оцінками"
        caption="Порівняйте оцінки у двох періодах і подивіться, як вони змінилися за місяць"
        aside={<IconTile Icon={ListOrdered} tone="blue" size={36} />}
      />
      <div style={{ margin: '16px 0 12px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <div style={{ display: 'flex', gap: 6 }} role="group" aria-label="Список систем">
          <Chip active={scope === 'mine'} onClick={() => setScope('mine')}>Мої системи</Chip>
          <Chip active={scope === 'all'} onClick={() => setScope('all')}>Усі системи</Chip>
        </div>
        <div style={{ display: 'flex', gap: 6 }} role="group" aria-label="Період">
          {WINDOWS.map(key => <Chip key={key} active={window_ === key} onClick={() => setWindow(key)}>{systemRatingPeriods[key].label}</Chip>)}
        </div>
        <p role="status" style={{ margin: 0, fontSize: 12, color: T.muted, fontVariantNumeric: 'tabular-nums' }}><strong>Сортування:</strong> {systemRatingPeriods[window_].label} · {systemRatingPeriods[window_].dates}</p>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 640 }} aria-describedby="it-rankings-notes">
          <thead>
            <tr>
              <th scope="col" style={{ ...th, width: 36 }}>№</th>
              <th scope="col" style={{ ...th, textAlign: 'left' }}>Система</th>
              {WINDOWS.map(key => <th key={key} scope="col" style={{ ...th, ...(key === window_ ? { background: T.blue050, color: T.blueText } : null) }} aria-sort={key === window_ ? 'ascending' : undefined}>{systemRatingPeriods[key].label}</th>)}
              <th scope="col" style={th}>Зміна за місяць</th>
              <th scope="col" style={th}>Фактична доступність<br /><span style={{ fontWeight: 500 }}>{MONITORING_DAYS} днів · демо</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ name, area }, index) => {
              const month = getSystemRating(name);
              const year = getSystemRating(name, 'year');
              const delta = getSystemRatingChange(name);
              const { percent } = demoAvailability(name, MONITORING_DAYS);
              return (
                <tr key={name} style={{ background: index % 2 ? '#fbfdff' : '#fff' }}>
                  <td style={{ ...td, color: T.muted, fontSize: 12 }}>{index + 1}</td>
                  <th scope="row" style={{ ...td, textAlign: 'left', fontWeight: 700, color: T.ink }}>
                    {name}
                    <span style={{ display: 'block', fontSize: 11.5, fontWeight: 500, color: T.muted }}>{area}</span>
                  </th>
                  <td style={{ ...td, fontWeight: 700, ...(window_ === 'month' ? { background: window_ === 'month' && index % 2 ? '#eef6fd' : T.blue050, color: T.blueText } : null) }}>{month ? fmt(month.mean) : dash('Недостатньо оцінок')}</td>
                  <td style={{ ...td, fontWeight: 700, ...(window_ === 'year' ? { background: index % 2 ? '#eef6fd' : T.blue050, color: T.blueText } : null) }}>{year ? fmt(year.mean) : dash('Недостатньо оцінок')}</td>
                  <td style={td}>
                    {delta === undefined ? dash('Недостатньо оцінок для порівняння') : (
                      <span style={{ display: 'inline-block', borderRadius: 6, padding: '2px 7px', fontSize: 12.5, fontWeight: 700, whiteSpace: 'nowrap', ...(delta > 0 ? { background: T.mint050, color: T.mintText } : delta < 0 ? { background: '#fff0e9', color: '#8e341c' } : { color: T.muted }) }}>
                        {delta > 0 ? '+' : delta < 0 ? '−' : ''}{fmt(Math.abs(delta))}
                      </span>
                    )}
                  </td>
                  <td style={{ ...td, background: index % 2 ? '#f6f9fc' : '#f8fafc' }}>{percent === null ? <span style={{ fontSize: 12, color: T.muted }}>Немає даних</span> : <strong>{availabilityPercent(percent)}</strong>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div id="it-rankings-notes" style={{ display: 'grid', gap: 4, marginTop: 12, fontSize: 11.5, color: T.muted, lineHeight: 1.45 }}>
        <p style={{ margin: 0 }}><strong>Як читати:</strong> оцінки за шкалою від 1 до 5; сортування — від найнижчої за обраний період. «Зміна за місяць» — останні 30 днів мінус попередні 30 ({systemRatingPeriods.previous.dates}).</p>
        <p style={{ margin: 0 }}>Показуємо оцінку від {minimumSystemResponses} відгуків за період; «—» означає, що даних недостатньо. Дані умовні.</p>
        <p style={{ margin: 0 }}><strong>Демо-моніторинг:</strong> фактична доступність за {MONITORING_DAYS} днів ({availabilityDates(MONITORING_DAYS)}) — частка часу, коли система працювала, серед часу з вимірами. Не впливає на оцінки й порядок у рейтингу.</p>
      </div>
    </Card>
  );
}
