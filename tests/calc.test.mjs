import test from 'node:test';
import assert from 'node:assert/strict';
import * as c from '../site/js/calc.mjs';

test('take-home subtracts spoilage, fees and transport', () => {
  assert.equal(c.takeHome({ quintals: 20, price: 2441 }), 48820);
  assert.equal(c.takeHome({ quintals: 10, price: 1000, feePct: 5, spoilPct: 10, transport: 500 }), 8050);
});

test('the highest price is not always the best buyer', () => {
  const r = c.rankBuyers(20, [{ price: 2300 }, { price: 2500, feePct: 4, transport: 6000 }, { price: 0 }]);
  assert.deepEqual(r.map((b) => b.index), [0, 1]);
});

test('residue uses the ratio and converts quintals to tonnes', () => {
  assert.ok(Math.abs(c.residueTonnes({ acres: 2, quintalsPerAcre: 20, ratio: 1.4 }) - 5.6) < 1e-9);
});

test('peel cleaner keeps the 1:3:10 ratio', () => {
  const r = c.peelCleaner(300);
  assert.equal(r.jaggery, 100);
  assert.equal(r.water, 1000);
  assert.ok(r.vessel > 1400);
});

test('ninety days crosses a year end', () => assert.equal(c.addDays('2026-12-22', 90), '2027-03-22'));

test('wet bulb matches the published example (20°C, 50% → 13.7°C)', () => assert.ok(Math.abs(c.wetBulb(20, 50) - 13.7) < 0.05));

const hour = (o = {}) => ({ time: '2026-12-22T07:00', temp: 24, humidity: 65, wind: 8, rain: 0, rainChance: 0, ...o });
test('spray hours are rated by wind, rain ahead and dryness', () => {
  assert.equal(c.rateHour([hour()], 0).rating, 'good');
  assert.deepEqual(c.rateHour([hour({ wind: 1 })], 0), { rating: 'care', why: 'still' });
  assert.deepEqual(c.rateHour([hour({ wind: 22 })], 0), { rating: 'no', why: 'windy' });
  assert.deepEqual(c.rateHour([hour({ temp: 40, humidity: 20 })], 0), { rating: 'no', why: 'dry' });
  assert.equal(c.rateHour([hour(), hour(), hour(), hour({ rainChance: 80 })], 0).why, 'rain');
});

test('best window is the longest unbroken good run and never joins two days', () => {
  const at = (t, rating) => ({ time: `2026-12-${t}:00`, rating });
  assert.deepEqual(c.bestWindow([at('22T17', 'good'), at('22T18', 'good'), at('23T06', 'good'), at('23T07', 'good'), at('23T08', 'good'), at('23T09', 'no')]), { start: '2026-12-23T06:00', hours: 3 });
  assert.equal(c.bestWindow([at('22T06', 'no')]), null);
});

test('passport survives a round trip in Telugu and Hindi', () => {
  const data = { p: 'కుంకుడు కాయలు', b: 'A-07', g: 'सीता देवी', v: 'Warangal', s: 'Telangana', d: '2026-12-01', c: 'pgs', n: 'TG123', m: ['neem', 'noburn'] };
  assert.deepEqual(c.decodePassport(c.encodePassport(data)), { ...data });
});

test('passport rejects junk and drops unknown fields', () => {
  assert.equal(c.decodePassport('not a passport'), null);
  assert.equal(c.decodePassport(''), null);
  const p = c.cleanPassport({ p: 'x'.repeat(500), c: 'gold', m: ['neem', 'evil'], d: '2026-99-99', extra: 1 });
  assert.equal(p.p.length, 60);
  assert.equal(p.c, 'none');
  assert.deepEqual(p.m, ['neem']);
  assert.equal(p.d, '');
  assert.ok(!('extra' in p));
});

test('calendar file is a valid all-day event', () => {
  const f = c.calendarFile({ title: 'Strain, bottle', date: '2027-03-22', note: 'a;b', stamp: '20261222T000000Z' });
  assert.match(f, /DTSTART;VALUE=DATE:20270322\r\n/);
  assert.match(f, /SUMMARY:Strain\\, bottle/);
});

test('Hindi and Telugu town names are spelled in Latin letters for the weather search', () => {
  for (const [name, latin] of [['గుంటూరు', 'Guntur'], ['విజయవాడ', 'Vijayawad'], ['కరీంనగర్', 'Karimnagar'], ['హైదరాబాద్', 'Hyderabad'], ['नासिक', 'Nashik'], ['इंदौर', 'Indaur']]) assert.ok(c.latinSpellings(name).includes(latin), name);
  assert.deepEqual(c.latinSpellings('Warangal'), []);
});

test('the biggest Indian town wins over hamlets, airports and other countries', () => {
  const place = (name, feature_code, population, country_code = 'IN') => ({ name, feature_code, population, country_code });
  assert.equal(c.pickPlace([place('hamlet', 'PPL'), place('airport', 'AIRP', 9e9), place('city', 'PPLA2', 5e5), place('abroad', 'PPL', 9e6, 'PK')]).name, 'city');
  assert.equal(c.pickPlace([place('airport', 'AIRP')]).name, 'airport');
  assert.equal(c.pickPlace([]), undefined);
});
