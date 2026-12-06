import type { SystemScope } from './data';

const labels = { mine: 'Мої системи', all: 'Усі системи' } as const;

export function SystemScopeSwitch({ scope, onChange, controls }: { scope: SystemScope; onChange: (scope: SystemScope) => void; controls: string }) {
  return <div className="it-chips it-catalog-views" role="group" aria-label="Список систем">
    {(['mine', 'all'] as const).map(view => <button key={view} type="button" aria-controls={controls} aria-pressed={scope === view} onClick={() => onChange(view)}>{labels[view]}</button>)}
  </div>;
}
