import { Check, Circle, Clock3 } from 'lucide-react';
import { useId } from 'react';
import { average, fmt, scores, statuses } from './data';

export function Chart({ board = false }: { board?: boolean }) {
  const id = useId();
  const w = board ? 780 : 400, h = board ? 255 : 108;
  const x = (i: number) => 30 + i * (w - 47) / (scores.length - 1);
  const y = (s: number) => 9 + (5 - s) * (h - 36) / 2;
  const points = scores.map((score, i) => `${x(i)},${y(score)}`).join(' ');
  const end = scores.length - 1, bottom = y(3);
  return <svg className="it-chart" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`Денні оцінки за 30 днів: від ${fmt(scores[0]!)} до ${fmt(scores[end]!)} наприкінці періоду; середня ${fmt(average)} з 5. Шкала графіка від 3 до 5.`}>
    <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1" gradientUnits="objectBoundingBox"><stop offset="0" stopColor="#57BCFF" stopOpacity=".38"/><stop offset="1" stopColor="#57BCFF" stopOpacity=".02"/></linearGradient></defs>
    {[5,4,3].map(n => <g key={n}><line x1="30" x2={w-8} y1={y(n)} y2={y(n)} className="it-chart-grid"/><text x="3" y={y(n)+4}>{n}</text></g>)}
    <polygon points={`${x(0)},${bottom} ${points} ${x(end)},${bottom}`} fill={`url(#${id})`}/>
    <polyline points={points} className="it-chart-line" />
    <circle cx={x(end)} cy={y(scores[end]!)} r={board ? 6 : 4} className="it-chart-point"/>
    <text x="30" y={h-4}>31 жовт.</text><text x={x(14)} y={h-4} textAnchor="middle">14 лист.</text><text x={w-8} y={h-4} textAnchor="end">29 лист.</text>
  </svg>;
}

const mouths = ['M9 18q5-5 10 0','M9 17q5-3 10 0','M9 16h10','M9 15q5 5 10 0','M8 14h12q-1 7-6 7t-6-7Z'];
export const moods = ['Дуже складно', 'Складно', 'Нормально', 'Добре', 'Чудово'];
export function Face({ value }: { value: number }) {
  return <svg viewBox="0 0 28 28" width="31" height="31" fill="none" aria-hidden="true"><circle cx="14" cy="14" r="12" stroke="currentColor" strokeWidth="1.6"/><circle cx="10" cy="11" r="1.25" fill="currentColor"/><circle cx="18" cy="11" r="1.25" fill="currentColor"/><path d={mouths[value-1]} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

export function Status({ status }: { status: number }) {
  const Icon = [Circle, Clock3, Check][status]!;
  return <span className={`it-status it-status-${status}`}><Icon size={14} aria-hidden="true"/>{statuses[status]}</span>;
}
