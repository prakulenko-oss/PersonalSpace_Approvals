import { ListOrdered } from 'lucide-react';
import { useState } from 'react';
import { availabilityDates, availabilityPercent, demoAvailability } from './availability';
import { fmt, getSystemRating, getSystemRatingChange, lowestRatedSystems, minimumSystemResponses, systemRatingPeriods, type SystemScope } from './data';

import { SystemScopeSwitch } from './system-scope';

const windows = ['month', 'year'] as const;
const monitoringDays = 30;
const printedScore = (rating: ReturnType<typeof getSystemRating>) => rating ? fmt(rating.mean) : <span aria-label="Недостатньо оцінок">—</span>;

export function SystemRankings() {
  const [window, setWindow] = useState<(typeof windows)[number]>('month');
  const [scope, setScope] = useState<SystemScope>('all');
  const rows = lowestRatedSystems(window, scope);
  return <section className="it-rankings" id="it-rankings" tabIndex={-1} aria-labelledby="it-rankings-heading">
    <div className="it-rankings-head">
      <div className="it-card-kicker"><span className="it-mini-mark"><ListOrdered size={17}/></span> У ФОКУСІ ІТ</div>
      <h2 id="it-rankings-heading">Топ-10 систем із найнижчими оцінками</h2>
      <p>Порівняйте оцінки систем у двох періодах і подивіться, як вони змінилися за місяць.</p>
    </div>
    <div className="it-card it-rankings-card">
      <div className="it-rankings-controls">
        <SystemScopeSwitch scope={scope} onChange={setScope} controls="it-rankings-table" />
        <div className="it-chips" role="group" aria-label="Період рейтингу">{windows.map(key => <button key={key} type="button" aria-controls="it-rankings-table" aria-pressed={window === key} onClick={() => setWindow(key)}>{systemRatingPeriods[key].label}</button>)}</div>
        <p className="it-rankings-period" role="status"><strong>Сортування:</strong> {systemRatingPeriods[window].label} · {systemRatingPeriods[window].dates}</p>
      </div>
      <table id="it-rankings-table" className="it-rankings-table" aria-labelledby="it-rankings-heading" aria-describedby="it-rankings-notes" data-period={window}>
        <colgroup><col className="it-rank-col"/><col/><col className="it-rank-score-col"/><col className="it-rank-score-col"/><col className="it-rank-delta-col"/><col className="it-rank-availability-col"/></colgroup>
        <thead><tr><th scope="col">№</th><th scope="col">Система</th>{windows.map(key => <th key={key} scope="col" aria-sort={key === window ? 'ascending' : undefined}>{systemRatingPeriods[key].label}</th>)}<th scope="col">Зміна за місяць</th><th scope="col" className="it-rank-availability">Фактична доступність системи<small>{monitoringDays} днів · демо</small></th></tr></thead>
        <tbody>{rows.map(({ name, area }, index) => {
          const month = getSystemRating(name);
          const year = getSystemRating(name, 'year');
          const delta = getSystemRatingChange(name);
          const { percent } = demoAvailability(name, monitoringDays);
          return <tr key={name}>
            <td className="it-rank-position">{index + 1}</td>
            <th scope="row">{name}<small>{area}</small></th>
            <td>{printedScore(month)}</td><td>{printedScore(year)}</td>
            <td>{delta === undefined ? <span aria-label="Недостатньо оцінок для порівняння">—</span> : <span className={`it-rank-delta${delta > 0 ? ' is-up' : delta < 0 ? ' is-down' : ''}`}>{delta > 0 ? '+' : delta < 0 ? '−' : ''}{fmt(Math.abs(delta))}</span>}</td>
            <td className="it-rank-availability">{percent === null ? <small>Немає даних</small> : <strong>{availabilityPercent(percent)}</strong>}</td>
          </tr>;
        })}</tbody>
      </table>
      <div className="it-rankings-notes" id="it-rankings-notes">
        <p><strong>Як читати:</strong> оцінки за шкалою від 1 до 5; сортування — від найнижчої за обраний період. «Зміна за місяць» — оцінка за останні 30 днів мінус оцінка за попередні 30 днів ({systemRatingPeriods.previous.dates}). Це не порівняння з 12 місяцями.</p>
        <p>30 днів: {systemRatingPeriods.month.dates}. 12 місяців: {systemRatingPeriods.year.dates}. Показуємо оцінку від {minimumSystemResponses} відгуків за період; «—» означає, що даних недостатньо. Дані умовні.</p>
        <p><strong>Демо-дані моніторингу:</strong> фактична доступність за {monitoringDays} днів ({availabilityDates(monitoringDays)}) — частка часу, коли система працювала, серед часу з вимірами. Цей показник не впливає на оцінки чи порядок у рейтингу.</p>
      </div>
    </div>
  </section>;
}
