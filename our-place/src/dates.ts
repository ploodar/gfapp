export const DAY_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const DAY_LONG = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const pad = (n: number) => String(n).padStart(2, '0');

export const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseYmd = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const addMonths = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth() + n, 1);
/** Monday-based weekday index 0..6 */
export const wd = (d: Date) => (d.getDay() + 6) % 7;
export const startOfWeek = (d: Date) => addDays(startOfDay(d), -wd(d));
export const sameDay = (a: Date, b: Date) => ymd(a) === ymd(b);
/** whole local days from a to b (b - a) */
export const daysBetween = (a: Date, b: Date) =>
  Math.round((startOfDay(b).getTime() - startOfDay(a).getTime()) / 86400000);

export const hoursOf = (d: Date) => d.getHours() + d.getMinutes() / 60;

/** 19.5 -> "7:30 PM", 19 -> "7 PM" */
export const fmtH = (h: number) => {
  const hh = Math.floor(h);
  const m = Math.round((h - hh) * 60);
  const ap = hh >= 12 && hh < 24 ? 'PM' : 'AM';
  const h12 = ((hh + 11) % 12) + 1;
  return m ? `${h12}:${pad(m)} ${ap}` : `${h12} ${ap}`;
};
export const fmtT = (d: Date) => fmtH(hoursOf(d));

/** hours -> "1h 20m" */
export const dur = (hrs: number) => {
  const m = Math.max(1, Math.round(hrs * 60));
  return m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ' ' + (m % 60) + 'm' : ''}` : `${m}m`;
};

export const shortDate = (d: Date) => `${MONTHS[d.getMonth()].slice(0, 3)} ${d.getDate()}`;

export const dueLabel = (days: number) =>
  days < 0 ? `Overdue ${-days} day${days < -1 ? 's' : ''}` : days === 0 ? 'Due today' : days === 1 ? 'Tomorrow' : `In ${days} days`;

export const todoDueLabel = (due: string | undefined, today: Date) => {
  if (!due) return '';
  const d = parseYmd(due);
  const n = daysBetween(today, d);
  if (n < 0) return 'Overdue';
  if (n === 0) return 'Today';
  if (n === 1) return 'Tomorrow';
  if (n < 7) return DAY_SHORT[wd(d)];
  return shortDate(d);
};
