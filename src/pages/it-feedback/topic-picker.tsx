import { Check, Crosshair } from 'lucide-react';
import { axes } from './data';

export function TopicPicker({ selected, onChange }: { selected: string[]; onChange: (topics: string[]) => void }) {
  return <fieldset className="it-topic it-topic-panel">
    <legend><Crosshair size={16} aria-hidden="true"/> Влучити в тему</legend>
    <p className="it-field-hint">За бажанням оберіть одну або кілька тем.</p>
    <div className="it-topic-grid">
      {axes.map(label => {
        const active = selected.includes(label);
        return <button type="button" key={label} aria-pressed={active} onClick={() => onChange(active ? selected.filter(topic => topic !== label) : [...selected, label])}>
          <span className="it-topic-target" aria-hidden="true"><Crosshair size={19}/>{active && <><i/><b/></>}</span>
          <span>{label}</span>
          {active && <Check className="it-topic-check" size={16} aria-hidden="true"/>}
        </button>;
      })}
    </div>
  </fieldset>;
}
