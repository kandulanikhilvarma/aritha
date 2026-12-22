import * as calc from './calc.mjs';

const T = JSON.parse(document.getElementById('t').textContent);
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const LOCALE = `${T.code}-IN-u-nu-latn`;
const money = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`.replace('₹-', '−₹');
const amount = (n, digits = 1) => n.toLocaleString('en-IN', { maximumFractionDigits: digits });
const litres = (n) => n.toLocaleString(LOCALE, { style: 'unit', unit: 'liter', unitDisplay: 'long', maximumFractionDigits: 1 });
const longDate = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString(LOCALE, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k]).replace(/(?<![\d.,])1 (litre|tonne)s\b/g, '1 $1');
const val = (id) => Math.max(0, Number(document.getElementById(id).value) || 0);
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };

// Private browsing can refuse storage. The tools still work, they just forget.
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* not saved */ } },
};

// --- menu ---------------------------------------------------------------------
const menu = $('.menu');
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', open);
  document.body.classList.toggle('nav-open', open);
});
addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('nav-open')) { menu.click(); menu.focus(); } });

// --- hero picture comes to life, unless the visitor prefers stillness or low data ---
const hero = $('.hero-pic');
if (hero && !matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData && matchMedia('(min-width: 900px) and (min-aspect-ratio: 5/4)').matches) {
  const button = $('.motion');
  addEventListener('load', () => {
    const v = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, src: '/img/field.mp4' });
    v.setAttribute('aria-hidden', 'true');
    v.addEventListener('playing', () => { v.classList.add('on'); button.hidden = false; }, { once: true });
    button.addEventListener('click', () => {
      if (v.paused) v.play(); else v.pause();
      button.classList.toggle('paused', v.paused);
      button.setAttribute('aria-label', v.paused ? T.home.play : T.home.pause);
    });
    hero.append(v);
    v.play().catch(() => v.remove());
  });
}

// --- listen -------------------------------------------------------------------
const speech = window.speechSynthesis;
function offerListen() {
  const voice = speech.getVoices().find((v) => v.lang.replace('_', '-').toLowerCase().startsWith(T.code));
  if (!voice) return;
  for (const b of $$('.listen')) {
    if (!b.hidden) continue;
    b.hidden = false;
    b.addEventListener('click', () => {
      const speaking = b.classList.contains('on');
      speech.cancel();
      if (speaking) return;
      const box = document.getElementById(b.dataset.listen);
      const u = new SpeechSynthesisUtterance($$('p, div', box).filter((x) => !x.children.length || x.tagName === 'DIV').map((x) => x.textContent).join('. ') || box.textContent);
      Object.assign(u, { voice, lang: T.voice, rate: 0.92 });
      const reset = () => { b.classList.remove('on'); $('span', b).textContent = T.farm.listen; };
      u.onend = u.onerror = reset;
      b.classList.add('on'); $('span', b).textContent = T.farm.stop;
      speech.speak(u);
    });
  }
}
if (speech) { offerListen(); speech.addEventListener?.('voiceschanged', offerListen); }

// --- rupee --------------------------------------------------------------------
for (const b of $$('[data-veg]')) b.addEventListener('click', () => {
  const n = T.share[b.dataset.veg];
  $$('[data-veg]').forEach((x) => x.setAttribute('aria-pressed', x === b));
  $$('.nuts i').forEach((x, i) => x.classList.toggle('on', i < n));
  $('.rupee-out strong').textContent = fill(T.home.rupeeOut, { n });
  $('.rupee-out span').textContent = fill(T.home.rupeeRest, { n: 100 - n });
});

// --- tools --------------------------------------------------------------------
const tools = {
  price(form) {
    const t = T.farm.price, out = $('#price-out'), key = `price-${T.code}`;
    const inputs = $$('input, select', form);
    const saved = store.get(key);
    if (saved) for (const i of inputs) if (typeof saved[i.id] === 'string') i.value = saved[i.id];
    if (!$('#crop').value) $('#crop').value = 'paddy';
    const draw = () => {
      const sets = $$('.buyer', form);
      const buyers = sets.map((f) => Object.fromEntries($$('[data-k]', f).map((i) => [i.dataset.k, i.dataset.k === 'name' ? i.value.trim() || i.defaultValue : Math.max(0, Number(i.value) || 0)])));
      const ranked = calc.rankBuyers(val('qty'), buyers);
      const top = Math.max(1, ...ranked.map((b) => b.net));
      sets.forEach((f, i) => {
        const r = ranked.find((b) => b.index === i);
        $('output', f).textContent = r ? money(r.net) : '–';
        $('.bar b', f).style.width = `${r ? Math.max(0, (r.net / top) * 100) : 0}%`;
        f.classList.toggle('best', ranked.length > 1 && r === ranked[0] && ranked[0].net > ranked[1].net);
      });
      out.replaceChildren();
      if (!val('qty') || !ranked.length) return out.append(el('p', t.empty));
      const [first, second] = ranked;
      out.append(el('p', fill(t.best, { name: first.name, net: money(first.net) }), 'big'));
      if (second) out.append(el('p', first.net === second.net ? fill(t.same, second) : fill(t.diff, { diff: money(first.net - second.net), name: second.name })));
      const { msp } = T.crops[$('#crop').value];
      const low = msp ? buyers.filter((b) => b.price && b.price < msp) : [];
      if (!msp) out.append(el('p', t.noMsp));
      else if (low.length) low.forEach((b) => out.append(el('p', fill(t.below, { name: b.name, msp: money(msp) }))));
      else out.append(el('p', fill(t.mspOk, { msp: money(msp) })));
    };
    form.addEventListener('input', () => { store.set(key, Object.fromEntries(inputs.map((i) => [i.id, i.value]))); draw(); });
    draw();
  },

  spray(form) {
    const t = T.farm.spray, out = $('#spray-out'), hours = $('#hours'), key = $('.key');
    const say = (s, big) => { out.hidden = false; out.replaceChildren(el('p', s, big ? 'big' : '')); };
    const get = async (url) => { const r = await fetch(url, { signal: AbortSignal.timeout(15000) }); if (!r.ok) throw new Error(r.status); return r.json(); };
    const clock = (iso) => new Date(`${iso}:00Z`).toLocaleTimeString(LOCALE, { hour: 'numeric', hour12: true, timeZone: 'UTC' });
    const dayName = (iso) => iso.slice(0, 10) === days[0] ? t.today : t.tomorrow;
    let days = [], run = 0;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const place = $('#place').value.trim(), mine = ++run;
      if (!place) return;
      say(fill(t.loading, { place })); hours.replaceChildren(); key.hidden = true;
      try {
        const search = async (name, lang) => (await get(`https://geocoding-api.open-meteo.com/v1/search?${new URLSearchParams({ name, count: 10, language: lang, countryCode: 'IN' })}`)).results ?? [];
        // The service knows few Telugu names, so also try the name spelled in Latin letters.
        const spot = calc.pickPlace(await search(place, T.code)) ?? calc.pickPlace((await Promise.all(calc.latinSpellings(place).map((s) => search(s, 'en')))).flat());
        if (mine !== run) return;
        if (!spot) return say(t.notFound);
        const w = (await get(`https://api.open-meteo.com/v1/forecast?${new URLSearchParams({ latitude: spot.latitude, longitude: spot.longitude, hourly: 'temperature_2m,relative_humidity_2m,precipitation_probability,precipitation,wind_speed_10m', forecast_days: 3, timezone: 'Asia/Kolkata' })}`)).hourly;
        if (mine !== run) return;
        const all = w.time.map((time, i) => ({ time, temp: w.temperature_2m[i], humidity: w.relative_humidity_2m[i], rainChance: w.precipitation_probability[i] ?? 0, rain: w.precipitation[i], wind: w.wind_speed_10m[i] }));
        const now = new Date(Date.now() + 19800e3).toISOString().slice(0, 13);
        days = [...new Set(all.map((h) => h.time.slice(0, 10)))].slice(0, 2);
        const rated = all.map((h, i) => ({ ...h, ...calc.rateHour(all, i) })).filter((h) => { const n = +h.time.slice(11, 13); return days.includes(h.time.slice(0, 10)) && h.time.slice(0, 13) >= now && n >= 6 && n <= 18; });
        const best = calc.bestWindow(rated), name = [spot.name, spot.admin1].filter(Boolean).join(', ');
        if (best) {
          const end = new Date(Date.parse(`${best.start}:00Z`) + best.hours * 3600e3).toISOString().slice(0, 16);
          say(fill(t.best, { place: name, day: dayName(best.start), from: clock(best.start), to: clock(end) }), true);
        } else say(fill(t.none, { place: name }), true);
        for (const d of days) {
          const list = rated.filter((h) => h.time.startsWith(d));
          if (!list.length) continue;
          const ol = el('ol');
          for (const h of list) {
            const li = el('li', null, h.rating);
            li.append(el('b', clock(h.time)), el('span', t.why[h.why]), el('small', `${Math.round(h.temp)}°C, ${t.wind} ${amount(h.wind)} km/h`));
            ol.append(li);
          }
          hours.append(el('h3', `${dayName(d)}, ${new Date(`${d}T00:00:00Z`).toLocaleDateString(LOCALE, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })}`), ol);
        }
        key.hidden = false;
      } catch {
        if (mine === run) say(t.offline);
      }
    });
  },

  residue(form) {
    const t = T.farm.residue, out = $('#residue-out');
    const draw = () => {
      const crop = T.crops[$('#rcrop').value];
      const tonnes = calc.residueTonnes({ acres: val('racres'), quintalsPerAcre: val('ryield'), ratio: crop.ratio });
      out.replaceChildren(el('p', fill(t.out, { t: amount(tonnes) }), 'big'), el('p', fill(t.sold, { money: money(tonnes * val('rrate')) })));
      if ($('#rcrop').value === 'paddy') out.append(el('p', fill(t.keep, { n: amount(tonnes * 5.5, 0), k: amount(tonnes * 25, 0) })));
    };
    $('#rcrop').addEventListener('change', () => { $('#ryield').value = T.crops[$('#rcrop').value].perAcre; draw(); });
    form.addEventListener('input', draw);
    draw();
  },

  soil(form) {
    const t = T.farm.soil, i = t.items;
    const draw = () => {
      const r = calc.jeevamrit(val('sacres'));
      recipe($('#soil-out'), [[i.water, litres(r.water)], [i.dung, `${amount(r.dung)} ${t.kg}`], [i.urine, `${amount(r.urineMin)}–${amount(r.urineMax)} ${t.l}`], [i.jaggery, `${amount(r.jaggery)} ${t.kg}`], [i.flour, `${amount(r.flour)} ${t.kg}`], [i.soil, t.handful]]);
    };
    form.addEventListener('input', draw);
    draw();
  },

  nut(form) {
    const draw = () => { const l = val('litres'); $('#nut-out').replaceChildren(el('p', fill(T.clean.nut.out, { g: amount(l * 100, 0), l: amount(l) }), 'big')); };
    form.addEventListener('input', draw);
    draw();
  },

  peel(form) {
    const t = T.clean.peel, s = T.farm.soil, start = $('#start');
    const weight = (g) => g >= 1000 ? `${amount(g / 1000, 2)} ${s.kg}` : `${amount(g, 0)} g`;
    const volume = (ml) => ml >= 1000 ? litres(ml / 1000) : `${amount(ml, 0)} ml`;
    start.value = store.get('peel-start') ?? today();
    const ready = () => calc.addDays(start.value || today(), 90);
    const draw = () => {
      const r = calc.peelCleaner(val('peelg'));
      recipe($('#peel-out'), [[t.jaggery, weight(r.jaggery)], [t.water, volume(r.water)], [t.vessel, volume(r.vessel)]]);
      $('#ready').textContent = fill(t.ready, { date: longDate(ready()) });
    };
    form.addEventListener('input', () => { store.set('peel-start', start.value); draw(); });
    $('#cal').addEventListener('click', () => {
      const stamp = `${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`;
      const a = el('a');
      a.href = URL.createObjectURL(new Blob([calc.calendarFile({ title: t.calTitle, note: t.calNote, date: ready(), stamp })], { type: 'text/calendar' }));
      a.download = 'aritha.ics';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
    draw();
  },

  passport(root) {
    const form = $('#pass-form'), result = $('.result', root), t = T.passport;
    const link = (code) => `${location.origin}${location.pathname}#b=${code}`;
    let current = '';
    const show = async (data, code) => {
      current = link(code);
      result.hidden = false;
      await drawLabel($('.label', result), data, current);
    };
    const fromHash = async () => {
      const code = /^#b=(.+)$/.exec(location.hash)?.[1];
      const data = code && calc.decodePassport(code);
      $('.bad', root).hidden = !code || !!data;
      root.classList.toggle('reading', !!data);
      if (data) await show(data, code);
    };
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = new FormData(form);
      const data = calc.cleanPassport({ ...Object.fromEntries(f), m: f.getAll('m') });
      $('.need', form).hidden = !!data.p;
      if (!data.p) return $('#p-p').focus();
      await show(data, calc.encodePassport(data));
      result.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    });
    const cert = $('#p-c'), number = $('#p-n').closest('.field');
    const toggle = () => { number.hidden = cert.value === 'none'; };
    cert.addEventListener('change', toggle); toggle();
    $('#print').addEventListener('click', () => print());
    $('#share').addEventListener('click', async (e) => {
      try { await navigator.clipboard.writeText(current); e.target.textContent = t.copied; setTimeout(() => { e.target.textContent = t.share; }, 2000); } catch { prompt(t.share, current); }
    });
    $('.edit', root).addEventListener('click', (e) => { e.preventDefault(); history.replaceState(null, '', location.pathname); root.classList.remove('reading'); result.hidden = true; form.reset(); toggle(); $('#p-p').focus(); });
    addEventListener('hashchange', fromHash);
    fromHash();
  },

  schemes(root) {
    const buttons = $$('button[data-need]', root);
    buttons.forEach((b) => b.addEventListener('click', () => {
      buttons.forEach((x) => x.setAttribute('aria-pressed', x === b));
      $$('li[data-need]', root).forEach((li) => { li.hidden = !!b.dataset.need && li.dataset.need !== b.dataset.need; });
    }));
  },
};

function recipe(dl, rows) {
  dl.replaceChildren(...rows.map(([a, b]) => { const d = el('div'); d.append(el('dt', a), el('dd', b)); return d; }));
}

async function drawLabel(box, d, url) {
  const t = T.passport;
  $('h3', box).textContent = d.p;
  const rows = [[t.batch, d.b], [t.grown, d.g], [t.from, [d.v, d.s].filter(Boolean).join(', ')], [t.on, d.d && longDate(d.d)]].filter((r) => r[1]);
  recipe($('dl', box), rows);
  const foot = $('.label-foot', box);
  foot.replaceChildren();
  const said = el('div'); said.append(el('h4', t.declared));
  if (d.m.length) { const ul = el('ul'); d.m.forEach((k) => ul.append(el('li', t.pr[k]))); said.append(ul); }
  said.append(el('p', t.declaredP));
  const cert = el('div'); cert.append(el('h4', t.cert));
  if (d.c === 'none') cert.append(el('p', t.noCert)); else cert.append(el('p', [t.certs[d.c], d.n].filter(Boolean).join(', '), 'num'), el('p', t.certP));
  foot.append(said, cert);

  // The facts are on screen before the QR library has loaded.
  const { default: qrcode } = await import('./qrcode.mjs');
  const qr = qrcode(0, 'L');
  qr.addData(url, 'Byte');
  qr.make();
  const n = qr.getModuleCount();
  let path = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) path += `M${x + 4} ${y + 4}h1v1h-1z`;
  $('.qr', box).innerHTML = `<svg viewBox="0 0 ${n + 8} ${n + 8}" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${n + 8}v${n + 8}H0z"/><path d="${path}"/></svg>`;
}

for (const node of $$('[data-tool]')) {
  tools[node.dataset.tool](node);
  if (node.tagName === 'FORM' && node.dataset.tool !== 'spray') node.addEventListener('submit', (e) => e.preventDefault());
}

const sample = $('[data-sample]');
if (sample) {
  const d = calc.cleanPassport({ ...T.passport.sample, d: '2026-12-01', m: ['nospray', 'noburn', 'compost'] });
  drawLabel(sample, d, `${location.origin}${T.code === 'en' ? '' : `/${T.code}`}/passport#b=${calc.encodePassport(d)}`);
}

if ('serviceWorker' in navigator && (location.protocol === 'https:')) navigator.serviceWorker.register('/sw.js');
