export const DAY = 86_400_000;
export const NSK_OFFSET = 7 * 3_600_000;

const MONTHS = [
  "янв",
  "фев",
  "мар",
  "апр",
  "мая",
  "июн",
  "июл",
  "авг",
  "сен",
  "окт",
  "ноя",
  "дек",
];
const MONTHS_FULL = [
  "января",
  "февраля",
  "марта",
  "апреля",
  "мая",
  "июня",
  "июля",
  "августа",
  "сентября",
  "октября",
  "ноября",
  "декабря",
];
const WEEKDAYS = ["вс", "пн", "вт", "ср", "чт", "пт", "сб"];
const WEEKDAYS_FULL = [
  "воскресенье",
  "понедельник",
  "вторник",
  "среда",
  "четверг",
  "пятница",
  "суббота",
];

export function nskParts(ts: number) {
  const d = new Date(ts + NSK_OFFSET);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth(),
    date: d.getUTCDate(),
    hours: d.getUTCHours(),
    minutes: d.getUTCMinutes(),
    weekday: d.getUTCDay(),
  };
}

export function startOfNskDay(ts: number): number {
  return Math.floor((ts + NSK_OFFSET) / DAY) * DAY - NSK_OFFSET;
}

export function dayKey(ts: number): number {
  return Math.floor((ts + NSK_OFFSET) / DAY);
}

export function fmtTime(ts: number): string {
  const p = nskParts(ts);
  return `${String(p.hours).padStart(2, "0")}:${String(p.minutes).padStart(2, "0")}`;
}

export function fmtDate(ts: number): string {
  const p = nskParts(ts);
  return `${p.date} ${MONTHS[p.month]}`;
}

export function fmtDateFull(ts: number): string {
  const p = nskParts(ts);
  return `${p.date} ${MONTHS_FULL[p.month]} ${p.year}`;
}

export function fmtWeekday(ts: number): string {
  return WEEKDAYS[nskParts(ts).weekday];
}

export function fmtWeekdayFull(ts: number): string {
  return WEEKDAYS_FULL[nskParts(ts).weekday];
}

export function fmtDayLong(ts: number): string {
  const p = nskParts(ts);
  return `${p.date} ${MONTHS_FULL[p.month]}, ${WEEKDAYS_FULL[p.weekday]}`;
}

export function dayLabel(ts: number, now: number): string {
  const diff = dayKey(ts) - dayKey(now);
  if (diff === 0) return "Сегодня";
  if (diff === -1) return "Вчера";
  if (diff === 1) return "Завтра";
  return `${fmtDate(ts)}, ${fmtWeekday(ts)}`;
}

export function plural(n: number, one: string, few: string, many: string): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return few;
  return many;
}
