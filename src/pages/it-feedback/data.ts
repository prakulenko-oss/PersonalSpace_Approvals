// Fictional public fixtures. Never derived from the private form state.
export const scores = [3.6,3.65,3.76,3.68,3.8,3.99,3.85,3.93,4.07,3.97,4.12,4.21,4.14,4.06,4.18,4.31,4.22,4.33,4.46,4.32,4.21,4.38,4.45,4.37,4.47,4.58,4.48,4.61,4.68,4.61];
export const average = scores.reduce((a, b) => a + b, 0) / scores.length;
export const previous = 3.86;
export const totals = { ratings: '1 248', working: 4, completed: 8 };
export const period = '31 жовтня – 29 листопада';
export const fmt = (n: number) => n.toFixed(1).replace('.', ',');
export const statuses = ['Почули', 'У роботі', 'Зроблено'] as const;
export const themes = [
  { title: 'Простіший доступ до спільних папок', note: 'Уточнюємо, на яких кроках найчастіше виникають труднощі.', area: 'Доступи', date: '28 лист.', status: 0 },
  { title: 'Зрозуміліші сповіщення про оновлення', note: 'Готуємо новий шаблон: що змінюється, коли і кого це стосується.', area: 'Комунікація', date: '26 лист.', status: 1 },
  { title: 'Підключення до VPN після сну', note: 'Виправили повторне підключення після виходу ноутбука з режиму сну.', area: 'VPN', date: '24 лист.', status: 2 },
  { title: 'Пошук у каталозі сервісів', note: 'Додали пошук за альтернативними назвами сервісів.', area: 'ІТ-портал', date: '19 лист.', status: 2 },
  { title: 'Інструкція для першого входу', note: 'Оновили кроки налаштування доступу для нових колег.', area: 'Онбординг', date: '12 лист.', status: 2 },
];
const groups: Record<string, string[]> = {
  'Робоче середовище': ['Корпоративна пошта','Календар команди','Відеозустрічі','Робочий чат','Спільні документи','Робочі папки','Віртуальний робочий стіл','Корпоративний браузер','Друк документів','Налаштування ноутбука','Оновлення пристрою','Мобільний кабінет'],
  'Доступи': ['VPN','Єдиний вхід','Керування паролями','Багатофакторний вхід','Каталог ролей','Тимчасовий доступ','Доступ до офісу','Запит на нову роль','Перевірка прав','Гостьовий доступ','Доступ підрядника','Доступ до сховищ'],
  'Послуги ІТ': ['ІТ-портал','Каталог сервісів','Статус сервісів','Бронювання обладнання','Облік пристроїв','Кабінет підтримки','Повернення обладнання','Заміна пристрою','Ліцензії ПЗ','Корпоративний Wi-Fi','Телефонія','Повідомлення про роботи'],
  'Люди й навчання': ['Онбординг','Профіль працівника','Каталог команд','Система навчання','План розвитку','Платформа наставництва','Опитування команди','Внутрішні вакансії','Графік відпусток','Компенсації','Робочий час','Календар подій'],
  'Документообіг': ['Електронний підпис','Електронний архів','Погодження документів','Реєстр довіреностей','Договори','Заявки на закупівлю','Внутрішні накази','Шаблони документів','Відрядження','Реєстр рахунків','Погодження витрат','Облік заяв'],
  'Аналітика': ['Портал звітності','Каталог даних','Панель продажів','Панель витрат','Сховище даних','Панель якості','Технічні звіти','Реєстр показників','Звіт за проєктом','Експорт даних','Сервіс прогнозів','Аналітика навантаження'],
  'Розробка': ['Репозиторій коду','Реєстр пакетів','Портал розробника','Трекер завдань','Тестові середовища','Панель релізів','Моніторинг застосунків','Журнал змін','Каталог API','Сховище артефактів','Оцінка якості коду','Сервіс конфігурацій'],
  'Операції': ['Планувальник змін','Бронювання переговорних','Кабінет проєктів','Каталог обладнання','Портал постачальників','Графік робіт','Панель мережі','Облік матеріалів','Кабінет логістики','Координація операцій','Моніторинг ресурсів','Каталог процесів'],
  'Комунікація': ['Внутрішні новини','Розсилки','База знань','Каталог контактів','Пошук по порталу','Дошка оголошень','Відеотека','Редактор сторінок','Зворотний зв’язок','Форум колег','Командний простір','Платформа вебінарів'],
};
export const catalog = Object.entries(groups).flatMap(([area, names]) => names.map(name => ({ name, area })));
export const mine = ['VPN', 'Корпоративна пошта', 'ІТ-портал'];

// The complete access list for the demo employee; `mine` above is the recent shortlist.
const demoAccess = new Set([...mine, 'Відеозустрічі', 'Єдиний вхід', 'Календар команди', 'Робочий чат', 'Спільні документи']);
const byName = new Intl.Collator('uk');
const recentOrder = (name: string) => mine.includes(name) ? mine.indexOf(name) : mine.length;
export const accessibleSystems = catalog.filter(item => demoAccess.has(item.name)).sort((a, b) => recentOrder(a.name) - recentOrder(b.name) || byName.compare(a.name, b.name));
export const hasDemoAccess = (name: string) => demoAccess.has(name);
export const catalogByName = [...catalog].sort((a, b) => byName.compare(a.name, b.name));
export const minimumSystemResponses = 5;
export const systemRatingPeriods = {
  month: { label: '30 днів', dates: '31.10.2026 – 29.11.2026' },
  year: { label: '12 місяців', dates: '30.11.2025 – 29.11.2026' },
  previous: { label: 'Попередні 30 днів', dates: '01.10.2026 – 30.10.2026' },
} as const;
type SystemRatingPeriod = keyof typeof systemRatingPeriods;
type RatingSample = readonly [mean: number, count: number];
const systemRatings = new Map<string, readonly [RatingSample, RatingSample, RatingSample]>([
  // Last 30 days, last 12 months, previous 30 days.
  ['VPN', [[4.2, 86], [3.4, 804], [3.8, 74]]],
  ['Корпоративна пошта', [[4.5, 123], [4.4, 1057], [4.4, 97]]],
  ['ІТ-портал', [[4.1, 52], [3.8, 541], [3.9, 53]]],
  ['Відеозустрічі', [[4.4, 41], [4.2, 392], [4.4, 35]]],
  ['Єдиний вхід', [[4.3, 39], [4.0, 336], [4.1, 36]]],
  ['Календар команди', [[4.5, 24], [4.3, 176], [4.4, 21]]],
  ['Робочий чат', [[4.0, 16], [4.3, 141], [4.2, 17]]],
  ['Спільні документи', [[4.8, 3], [3.6, 71], [3.9, 8]]],
  ['Віртуальний робочий стіл', [[2.8, 27], [3.2, 218], [3.1, 25]]],
  ['Бронювання переговорних', [[3.0, 34], [3.7, 257], [3.4, 28]]],
  ['Електронний архів', [[3.2, 18], [2.9, 191], [3.0, 16]]],
  ['Корпоративний Wi-Fi', [[3.3, 49], [3.9, 463], [3.5, 46]]],
  ['Багатофакторний вхід', [[3.4, 38], [3.3, 306], [3.2, 33]]],
  ['Портал звітності', [[3.5, 21], [3.1, 246], [3.2, 19]]],
  ['Бронювання обладнання', [[3.6, 12], [3.5, 122], [4.0, 4]]],
  ['Пошук по порталу', [[3.7, 32], [4.1, 278], [3.7, 31]]],
  ['Облік матеріалів', [[3.8, 13], [3.6, 139], [3.6, 12]]],
  ['Панель мережі', [[3.9, 9], [3.0, 98], [3.4, 11]]],
]);
const sampleIndex = { month: 0, year: 1, previous: 2 } as const;
export function getSystemRating(name: string, window: SystemRatingPeriod = 'month') {
  const sample = systemRatings.get(name)?.[sampleIndex[window]];
  if (!sample || sample[1] < minimumSystemResponses) return undefined;
  return { mean: sample[0], count: sample[1] };
}
export function getSystemRatingChange(name: string) {
  const month = getSystemRating(name);
  const previous = getSystemRating(name, 'previous');
  return month && previous ? Math.round((month.mean - previous.mean) * 10) / 10 : undefined;
}
export type SystemScope = 'mine' | 'all';
export function lowestRatedSystems(window: 'month' | 'year', scope: SystemScope = 'all') {
  return (scope === 'mine' ? accessibleSystems : catalog).flatMap(item => {
    const rating = getSystemRating(item.name, window);
    return rating ? [{ ...item, mean: rating.mean }] : [];
  }).sort((a, b) => a.mean - b.mean || byName.compare(a.name, b.name)).slice(0, 10);
}
export function ratingCount(count: number) {
  const mod100 = count % 100, mod10 = count % 10;
  return `${count} ${mod100 >= 11 && mod100 <= 14 ? 'оцінок' : mod10 === 1 ? 'оцінка' : mod10 >= 2 && mod10 <= 4 ? 'оцінки' : 'оцінок'}`;
}

export const axes = ['Доступність', 'Процеси', 'Комунікація', 'Розвиток'] as const;
export const types = ['Зауваження', 'Пропозиція', 'Подяка'] as const;
