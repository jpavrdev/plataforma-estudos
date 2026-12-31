/// <reference types="node" />
import assert from 'node:assert/strict';
import test from 'node:test';
import { DAY, HOUR, bandFor, formatClock, formatClockLong, remaining, tickFor, type Translate } from './clock.ts';

const MINUTE = 60_000;
const SECOND = 1000;
const at = (days: number, hours: number, minutes: number, seconds: number) =>
  days * DAY + hours * HOUR + minutes * MINUTE + seconds * SECOND;

// Stands in for i18next: interpolates the template and resolves the plural
// form the way the catalog declares it (key_one for a count of one).
const templates: Record<string, string> = {
  clockCompactDays: '{{d}}d {{h}}h',
  clockCompactHours: '{{h}}h {{m}}m',
  clockCompactMinutes: '{{m}}m {{s}}s',
  deadlineOver: 'Prazo encerrado',
  unitDays_one: 'dia',
  unitDays: 'dias',
  unitHours_one: 'hora',
  unitHours: 'horas',
  unitMinutes: 'min',
  unitSeconds: 'seg',
  andWord: 'e',
};
const text: Translate = (key, values) => {
  const plural = values?.count === 1 ? templates[`${key}_one`] : undefined;
  return (plural ?? templates[key] ?? '').replace(/{{(\w+)}}/g, (_, name: string) => String(values?.[name] ?? ''));
};

test('remaining splits the time left into units', () => {
  assert.deepEqual(remaining(at(2, 7, 9, 12)), { days: 2, hours: 7, minutes: 9, seconds: 12 });
  assert.deepEqual(remaining(-5), { days: 0, hours: 0, minutes: 0, seconds: 0 });
});

test('above a day the clock shows days and hours and ticks by the hour', () => {
  const ms = at(2, 7, 9, 12);
  assert.equal(formatClock(ms, text), '2d 07h');
  assert.equal(bandFor(ms), 'days');
  assert.equal(tickFor(ms), HOUR);
  assert.equal(formatClock(DAY + 1, text), '1d 00h');
});

test('below a day it shows hours and minutes and ticks by the minute', () => {
  const ms = at(0, 7, 9, 12);
  assert.equal(formatClock(ms, text), '07h 09m');
  assert.equal(bandFor(ms), 'hours');
  assert.equal(tickFor(ms), MINUTE);
  assert.equal(formatClock(DAY - 1, text), '23h 59m');
  assert.equal(formatClock(DAY, text), '1d 00h');
});

test('in the last hour it shows minutes and seconds and ticks by the second', () => {
  const ms = at(0, 0, 9, 30);
  assert.equal(formatClock(ms, text), '09m 30s');
  assert.equal(bandFor(ms), 'last-hour');
  assert.equal(tickFor(ms), SECOND);
  assert.equal(formatClock(HOUR - 1, text), '59m 59s');
  assert.equal(formatClock(HOUR, text), '01h 00m');
});

test('at zero and past it the deadline is over', () => {
  for (const ms of [0, -1, -DAY]) {
    assert.equal(formatClock(ms, text), 'Prazo encerrado');
    assert.equal(formatClockLong(ms, text), 'Prazo encerrado');
    assert.equal(tickFor(ms), HOUR);
  }
});

test('the long format spells every unit that is left, in the right plural', () => {
  assert.equal(formatClockLong(at(2, 7, 9, 12), text), '2 dias, 7 horas, 9 min e 12 seg');
  assert.equal(formatClockLong(at(1, 1, 0, 5), text), '1 dia, 1 hora e 5 seg');
  assert.equal(formatClockLong(at(0, 0, 0, 30), text), '30 seg');
  assert.equal(formatClockLong(500, text), '0 seg');
});
