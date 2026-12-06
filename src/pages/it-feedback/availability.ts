const end = Date.UTC(2026, 10, 29);
const dayMs = 86_400_000;
const minutesPerDay = 1440;
const dateLabel = new Intl.DateTimeFormat('uk-UA', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' });
const percentLabel = new Intl.NumberFormat('uk-UA', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const availabilityPeriods = [7, 30, 90] as const;
export type AvailabilityPeriod = (typeof availabilityPeriods)[number];
const dateAt = (offset: number) => dateLabel.format(end - offset * dayMs);
export const availabilityDates = (days: AvailabilityPeriod) => `${dateAt(days - 1)} – ${dateAt(0)}`;
export function availabilityPercent(value: number) {
  return `${percentLabel.format(value < 100 ? Math.min(value, 99.99) : 100)}%`;
}

const unmonitored = new Set(['Календар команди', 'Спільні документи']);
const explicit = new Set(['VPN', 'Корпоративна пошта', 'ІТ-портал', 'Єдиний вхід', 'Робочий чат', 'Відеозустрічі']);

// Synthetic monitored and unavailable minutes. Each day is independent of the selected window.
export function demoAvailability(name: string, window: AvailabilityPeriod) {
  const seed = Array.from(name).reduce((sum, char, i) => sum + char.charCodeAt(0) * (i + 1), 0);
  const hasMonitor = !unmonitored.has(name) && (explicit.has(name) || seed % 4 !== 0);
  const days = Array.from({ length: window }, (_, index) => {
    const offset = window - index - 1;
    const n = (seed * 17 + offset * offset * 11 + offset * 53) % 311;
    const missing = !hasMonitor || (name === 'Відеозустрічі' && [1, 2, 8, 15, 16, 26].includes(offset)) || n === 28;
    const unavailable = name === 'VPN' && offset === 4 ? 104 : n < 33 ? 8 + n * 3 : n < 67 ? n % 7 : 0;
    return { date: dateAt(offset), unavailable: missing ? null : unavailable };
  });
  const measuredDays = days.filter(day => day.unavailable !== null).length;
  const unavailableMinutes = days.reduce((total, day) => total + (day.unavailable ?? 0), 0);
  const observed = measuredDays * minutesPerDay;
  return { days, measuredDays, percent: observed ? 100 * (observed - unavailableMinutes) / observed : null };
}
