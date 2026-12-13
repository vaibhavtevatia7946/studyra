const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const FULL_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const SHORT_DOWS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const FULL_DOWS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const TWO_DOWS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export function getTodayIso(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(dateStr: string, delta: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + delta));
  return dt.toISOString().slice(0, 10);
}

export function formatTime24(now: Date = new Date()): string {
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function formatTime12(now: Date = new Date()): { time: string; ampm: 'AM' | 'PM' } {
  const hh24 = now.getHours();
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ampm: 'AM' | 'PM' = hh24 >= 12 ? 'PM' : 'AM';
  const hh12 = hh24 % 12 === 0 ? 12 : hh24 % 12;
  return { time: `${String(hh12).padStart(2, '0')}:${mm}`, ampm };
}

export function formatLongDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return `${FULL_DOWS[dt.getUTCDay()]}, ${d} ${FULL_MONTHS[m - 1]} ${y}`;
}

export function formatShortDay(dateStr: string): { dow: string; label: string } {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return {
    dow: TWO_DOWS[dt.getUTCDay()],
    label: `${SHORT_DOWS[dt.getUTCDay()]} ${d} ${SHORT_MONTHS[m - 1]}`,
  };
}

export function formatDueDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  return `${d} ${SHORT_MONTHS[m - 1]} ${y}`;
}

export function getGreeting(hour: number): string {
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  if (hour >= 17 && hour < 22) return 'Good evening';
  return 'Good night';
}

function parseHHMMToMinutes(hhmm: string, fallbackMins: number): number {
  const match = hhmm.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return fallbackMins;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (Number.isNaN(h) || Number.isNaN(m)) return fallbackMins;
  return h * 60 + m;
}

export function getWakingProgressPct(now: Date, wakeTime: string, bedTime: string): number {
  const wakeMins = parseHHMMToMinutes(wakeTime, 6 * 60 + 30);
  const bedMins = parseHHMMToMinutes(bedTime, 23 * 60);
  const nowMins = now.getHours() * 60 + now.getMinutes();

  const totalAwake = bedMins > wakeMins ? bedMins - wakeMins : 24 * 60 - wakeMins + bedMins;
  if (totalAwake <= 0) return 0;

  let elapsed = 0;
  if (bedMins > wakeMins) {
    if (nowMins <= wakeMins) elapsed = 0;
    else if (nowMins >= bedMins) elapsed = totalAwake;
    else elapsed = nowMins - wakeMins;
  } else {
    if (nowMins >= wakeMins) elapsed = nowMins - wakeMins;
    else if (nowMins <= bedMins) elapsed = 24 * 60 - wakeMins + nowMins;
    else elapsed = totalAwake;
  }
  return Math.max(0, Math.min(100, Math.round((elapsed / totalAwake) * 100)));
}
