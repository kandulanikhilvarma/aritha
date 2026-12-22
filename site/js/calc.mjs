// Every sum the site does, with no page code, so each one can be tested.

/** Money left after spoilage, fees and transport. */
export function takeHome({ quintals, price, feePct = 0, spoilPct = 0, transport = 0 }) {
  const sold = quintals * (1 - spoilPct / 100);
  return Math.round(sold * price * (1 - feePct / 100) - transport);
}

export function rankBuyers(quintals, buyers) {
  return buyers
    .map((b, index) => ({ ...b, index, net: takeHome({ ...b, quintals }) }))
    .filter((b) => b.price > 0)
    .sort((a, b) => b.net - a.net);
}

/** Dry residue in tonnes, from grain (or cane) yield and a residue-to-product ratio. */
export function residueTonnes({ acres, quintalsPerAcre, ratio }) {
  return (acres * quintalsPerAcre * ratio) / 10;
}

/** Jeevamrit for one round, scaled from the common one-acre batch. */
export function jeevamrit(acres) {
  const k = Math.max(0, acres);
  return { water: 200 * k, dung: 10 * k, urineMin: 5 * k, urineMax: 10 * k, jaggery: 2 * k, flour: 2 * k };
}

/** Peel cleaner, 1 part jaggery : 3 parts peel : 10 parts water by weight. */
export function peelCleaner(peelGrams) {
  const part = peelGrams / 3;
  const water = part * 10;
  return { jaggery: part, water, vessel: (peelGrams + part + water) * 1.25 };
}

export function addDays(isoDate, days) {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Wet-bulb temperature in °C (Stull, 2011), valid for normal field weather. */
export function wetBulb(t, rh) {
  return t * Math.atan(0.151977 * Math.sqrt(rh + 8.313659)) + Math.atan(t + rh) - Math.atan(rh - 1.676331)
    + 0.00391838 * rh ** 1.5 * Math.atan(0.023101 * rh) - 4.686035;
}

export const deltaT = (t, rh) => t - wetBulb(t, rh);

const RAIN_FREE_HOURS = 4;

/** Rates one hour for spraying: 'good', 'care' or 'no', with the reason. */
export function rateHour(hours, i) {
  const h = hours[i];
  const ahead = hours.slice(i, i + RAIN_FREE_HOURS + 1);
  if (ahead.some((x) => x.rain > 0.1 || x.rainChance >= 50)) return { rating: 'no', why: 'rain' };
  if (h.wind > 15) return { rating: 'no', why: 'windy' };
  const d = deltaT(h.temp, h.humidity);
  if (d > 10) return { rating: 'no', why: 'dry' };
  if (h.wind < 4) return { rating: 'care', why: 'still' };
  if (d > 8) return { rating: 'care', why: 'dry' };
  if (d < 2) return { rating: 'care', why: 'damp' };
  return { rating: 'good', why: 'good' };
}

/** Longest run of good daylight hours; the earliest wins a tie. */
export function bestWindow(rated) {
  let best = null, run = null;
  for (const h of rated) {
    if (h.rating !== 'good') { run = null; continue; }
    const t = Date.parse(`${h.time}:00Z`);
    run = run && t - run.last === 3600e3 ? { ...run, last: t, hours: run.hours + 1 } : { start: h.time, last: t, hours: 1 };
    if (!best || run.hours > best.hours) best = run;
  }
  return best && { start: best.start, hours: best.hours };
}

// --- batch passport: the whole record lives in the link -----------------------
const LIMITS = { p: 60, b: 30, g: 60, v: 60, s: 40, n: 40 };
const CERTS = ['none', 'pgs', 'npop', 'nfcs'];
export const PRACTICES = ['nospray', 'jeevamrit', 'neem', 'noburn', 'compost'];

export function cleanPassport(raw) {
  const out = {};
  for (const [key, max] of Object.entries(LIMITS)) out[key] = String(raw?.[key] ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
  out.d = /^\d{4}-\d{2}-\d{2}$/.test(raw?.d) && !Number.isNaN(Date.parse(raw.d)) ? raw.d : '';
  out.c = CERTS.includes(raw?.c) ? raw.c : 'none';
  if (out.c === 'none') out.n = '';
  out.m = PRACTICES.filter((x) => Array.isArray(raw?.m) && raw.m.includes(x));
  return out;
}

export function encodePassport(data) {
  const p = cleanPassport(data);
  const small = Object.fromEntries(Object.entries(p).filter(([, v]) => v.length && v !== 'none'));
  const bytes = new TextEncoder().encode(JSON.stringify(small));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodePassport(text) {
  try {
    const bin = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
    const p = cleanPassport(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)))));
    return p.p ? p : null;
  } catch {
    return null;
  }
}

export function calendarFile({ title, date, note, stamp }) {
  const esc = (s) => s.replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n');
  const day = date.replace(/-/g, '');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Aritha//EN', 'BEGIN:VEVENT', `UID:${day}-peel@aritha`, `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${day}`, `SUMMARY:${esc(title)}`, `DESCRIPTION:${esc(note)}`, 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
}

// --- place names --------------------------------------------------------------
// Hindi and Telugu letters sit at the same offsets in their Unicode blocks, so one table spells both in Latin.
const LETTERS = { 5: 'a', 6: 'a', 7: 'i', 8: 'i', 9: 'u', 10: 'u', 11: 'ri', 14: 'e', 15: 'e', 16: 'ai', 18: 'o', 19: 'o', 20: 'au' };
const SIGNS = { 0x3e: 'a', 0x3f: 'i', 0x40: 'i', 0x41: 'u', 0x42: 'u', 0x43: 'ri', 0x46: 'e', 0x47: 'e', 0x48: 'ai', 0x4a: 'o', 0x4b: 'o', 0x4c: 'au', 0x4d: '' };
// Towns whose English spelling does not follow from the letters.
const IRREGULAR = { Nasik: 'Nashik', Haidarabad: 'Hyderabad', Haidarabadu: 'Hyderabad', Mahabubnagar: 'Mahbubnagar', Vishakhapatnam: 'Visakhapatnam' };
const CONSONANTS = 'k kh g gh n ch chh j jh n t th d dh n t th d dh n n p ph b bh m y r r l l l v sh sh s h'.split(' ');

/** Latin spellings worth searching for, best guess first. Empty when the name is already in Latin letters. */
export function latinSpellings(name) {
  let out = '';
  let open = false; // the last consonant still carries its built-in "a"
  for (const ch of name.normalize('NFC')) {
    const code = ch.codePointAt(0);
    const at = code >= 0x900 && code < 0x980 ? code - 0x900 : code >= 0xc00 && code < 0xc80 ? code - 0xc00 : -1;
    if (at === 0x3c || code === 0x200c || code === 0x200d) continue;
    if (at in SIGNS) { out += SIGNS[at]; open = false; continue; }
    if (open) out += 'a';
    open = false;
    if (at in LETTERS) out += LETTERS[at];
    else if (at >= 0x15 && at <= 0x39) { out += CONSONANTS[at - 0x15]; open = true; }
    else if (at === 1 || at === 2) out += '~';
    else if (at === -1) out += ch;
  }
  out = out.replace(/~(?=[pbmn]|$)/g, 'm').replace(/~/g, 'n').trim();
  if (!out || out === name.trim()) return [];
  const title = (f) => f[0].toUpperCase() + f.slice(1);
  const bare = out.replace(/u$/, '');
  const forms = [out, bare, bare.replace(/v/g, 'w'), bare.replace(/v(?!.*v)/, 'w'), bare.replace(/^sh/, 's')].map(title);
  return [...new Set([IRREGULAR[forms[0]] ?? forms[0], ...forms])].slice(0, 5);
}

/** The biggest town among search results, or the first place of any kind. */
export function pickPlace(results = []) {
  const here = results.filter((r) => r.country_code === 'IN');
  const towns = here.filter((r) => /^(PPL|ADM)/.test(r.feature_code));
  return towns.sort((a, b) => (b.population ?? 0) - (a.population ?? 0))[0] ?? here[0];
}
