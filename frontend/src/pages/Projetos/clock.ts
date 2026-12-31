// The deadline clock of the sprint board. The text shows two units at a time
// and the time left picks the pair: days and hours above a day, hours and
// minutes below it, minutes and seconds in the last hour. The tick follows the
// same band, so the board only re-renders when a unit on screen can change.
// Words come from the catalog through `t`; this module stays free of React and
// i18next so it runs under node --test.

export type ClockKey =
  | 'clockCompactDays'
  | 'clockCompactHours'
  | 'clockCompactMinutes'
  | 'deadlineOver'
  | 'unitDays'
  | 'unitHours'
  | 'unitMinutes'
  | 'unitSeconds'
  | 'andWord';

export type Translate = (key: ClockKey, values?: Record<string, string | number>) => string;

export type ClockBand = 'over' | 'last-hour' | 'hours' | 'days';

export type ClockUnits = { days: number; hours: number; minutes: number; seconds: number };

export const HOUR = 3_600_000;
export const DAY = 24 * HOUR;
const MINUTE = 60_000;
const SECOND = 1000;

const BAND_TICK: Record<ClockBand, number> = {
  over: HOUR,
  'last-hour': SECOND,
  hours: MINUTE,
  days: HOUR,
};

export function remaining(ms: number): ClockUnits {
  const left = Math.max(0, ms);
  return {
    days: Math.floor(left / DAY),
    hours: Math.floor((left % DAY) / HOUR),
    minutes: Math.floor((left % HOUR) / MINUTE),
    seconds: Math.floor((left % MINUTE) / SECOND),
  };
}

// The cuts are strict so an exact day or hour stays in the band above it:
// one day left reads "1d 00h", never "00h 00m".
export function bandFor(ms: number): ClockBand {
  if (ms <= 0) return 'over';
  if (ms < HOUR) return 'last-hour';
  if (ms < DAY) return 'hours';
  return 'days';
}

export function tickForBand(band: ClockBand): number {
  return BAND_TICK[band];
}

export function tickFor(ms: number): number {
  return tickForBand(bandFor(ms));
}

const pad = (n: number) => String(n).padStart(2, '0');

export function formatClock(ms: number, t: Translate): string {
  const u = remaining(ms);
  const band = bandFor(ms);
  if (band === 'over') return t('deadlineOver');
  if (band === 'days') return t('clockCompactDays', { d: u.days, h: pad(u.hours) });
  if (band === 'hours') return t('clockCompactHours', { h: pad(u.hours), m: pad(u.minutes) });
  return t('clockCompactMinutes', { m: pad(u.minutes), s: pad(u.seconds) });
}

// The accessible name spells every unit that is left, so a screen reader never
// meets "2d 07h". Units come from the catalog with `count`, which lets each
// language pick its own plural.
export function formatClockLong(ms: number, t: Translate): string {
  if (ms <= 0) return t('deadlineOver');
  const u = remaining(ms);
  const parts: Array<[number, ClockKey]> = [
    [u.days, 'unitDays'],
    [u.hours, 'unitHours'],
    [u.minutes, 'unitMinutes'],
    [u.seconds, 'unitSeconds'],
  ];
  const said = parts
    .filter(([n]) => n > 0)
    .map(([n, key]) => `${n} ${t(key, { count: n })}`);
  if (said.length === 0) return `0 ${t('unitSeconds', { count: 0 })}`;
  if (said.length === 1) return said[0];
  return `${said.slice(0, -1).join(', ')} ${t('andWord')} ${said[said.length - 1]}`;
}
