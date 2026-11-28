export const TIME_ZONE = 'Asia/Kolkata';
export const VENUE_MAP_URL = 'https://maps.app.goo.gl/WFydXJS1BdYDo2zPA?g_st=aw';

export type WeddingEvent = {
  id: 'haldi' | 'wedding';
  title: string;
  weekday: string;
  dateLabel: string;
  timeLabel: string;
  start: string;
  theme: 'haldi' | 'wedding';
};

export const events: WeddingEvent[] = [
  {
    id: 'haldi',
    title: 'साखरपुडा व हळदी समारंभ',
    weekday: 'रविवार',
    dateLabel: '२९ नोव्हेंबर २०२६',
    timeLabel: 'सायंकाळी ५:०० वाजता',
    start: '2026-11-29T17:00:00+05:30',
    theme: 'haldi',
  },
  {
    id: 'wedding',
    title: 'शुभविवाह सोहळा',
    weekday: 'सोमवार',
    dateLabel: '३० नोव्हेंबर २०२६',
    timeLabel: 'दुपारी १:२१ वाजता',
    start: '2026-11-30T13:21:00+05:30',
    theme: 'wedding',
  },
];

const devanagariDigits = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];

/** 7 → "७", 12 → "१२". Pads to `minLength` with leading zeros first. */
export function toMarathiDigits(value: number | string, minLength = 0) {
  return String(value).padStart(minLength, '0').replace(/\d/g, (digit) => devanagariDigits[Number(digit)]);
}

export function formatCountdown(target: string, now = Date.now()) {
  const delta = new Date(target).getTime() - now;
  if (delta <= 0) return null;
  const totalSeconds = Math.floor(delta / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

export function eventStatus(target: string, now = new Date()) {
  const start = new Date(target);
  if (now.getTime() < start.getTime()) return 'upcoming' as const;
  const sameCalendarDay = now.toLocaleDateString('en-CA', { timeZone: TIME_ZONE }) ===
    start.toLocaleDateString('en-CA', { timeZone: TIME_ZONE });
  return sameCalendarDay ? 'today' as const : 'past' as const;
}