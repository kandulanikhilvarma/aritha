import { CROPS, SCHEMES, SHARE, SOURCES } from './data.mjs';

const REPO = 'https://github.com/kandulanikhilvarma/aritha';
const src = (id, label) => `<a class="src" href="${SOURCES[id][1]}" title="${SOURCES[id][0]}">${label}</a>`;
const cropOptions = (t, pick, chosen) => CROPS.filter(pick).map((c) => `<option value="${c.id}"${c.id === chosen ? ' selected' : ''}>${c.name[t.code]}</option>`).join('');
const num = (id, label, value, attrs = '') => `<div class="field"><label for="${id}">${label}</label><input id="${id}" type="number" inputmode="decimal" min="0" value="${value}" ${attrs}></div>`;
const listen = (t, target) => `<button class="listen" type="button" data-listen="${target}" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span>${t.farm.listen}</span></button>`;
const nut = '<svg class="mark" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="17" r="12" fill="#f6a81c"/><path d="M16 5c-1 4-1 8 0 12M16 5c3 1 5 3 5.5 6" fill="none" stroke="#0d1c4d" stroke-width="2.2" stroke-linecap="round"/><circle cx="11.5" cy="14" r="2.4" fill="#fff"/></svg>';

export function layout({ t, slug, url, base, site, langs, body, index = true }) {
  const names = { '': t.title, farm: `${t.farm.h1} | Aritha`, clean: `${t.clean.h1} | Aritha`, passport: `${t.passport.h1} | Aritha`, schemes: `${t.schemes.h1} | Aritha`, why: 'Why Aritha, sources and limits', 404: t.nf.h };
  const descs = { '': t.desc, farm: t.farm.lead, clean: t.clean.lead, passport: t.passport.lead, schemes: t.schemes.lead };
  const title = names[slug], desc = descs[slug] ?? t.desc;
  const at = (l) => ((l.code === 'en' ? '/' : `/${l.code}/`) + (slug === '404' || slug === 'why' ? '' : slug)).replace(/(.)\/$/, '$1');
  const link = (s) => `<a href="${s === 'why' ? '/why' : base + s}"${s === slug ? ' aria-current="page"' : ''}>${t.nav[s]}</a>`;
  const js = { code: t.code, voice: t.voice, farm: t.farm, clean: { nut: { out: t.clean.nut.out }, peel: t.clean.peel }, passport: t.passport, home: { rupeeOut: t.home.rupeeOut, rupeeRest: t.home.rupeeRest, pause: t.home.pause, play: t.home.play }, share: SHARE, crops: Object.fromEntries(CROPS.map((c) => [c.id, { msp: c.msp, ratio: c.ratio, perAcre: c.perAcre, name: c.name[t.code] }])) };
  return `<!doctype html>
<html lang="${t.code}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
${index ? `<link rel="canonical" href="${site}${url}">
${langs.length > 1 ? langs.map((l) => `<link rel="alternate" hreflang="${l.code}" href="${site}${at(l)}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${site}${at(langs[0])}">` : ''}` : '<meta name="robots" content="noindex">'}
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:type" content="website">
<meta property="og:url" content="${site}${url}">
<meta property="og:image" content="${site}/img/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#1b3fa0">
<link rel="icon" href="/img/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/img/icon-192.png">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="preload" href="/fonts/anek-${t.code === 'hi' ? 'devanagari' : t.code === 'te' ? 'telugu' : 'latin'}.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/app.css">
<script type="module" src="/js/app.mjs"></script>
</head>
<body class="${slug === '' ? 'is-home' : 'is-inner'}">
<a class="skip" href="#main">${t.skip}</a>
<header class="top">
  <a class="brand" href="${base === '/' ? '/' : base.slice(0, -1)}">${nut}<span>Aritha</span></a>
  <button class="menu" type="button" aria-expanded="false" aria-controls="nav">${t.menu}</button>
  <nav id="nav" aria-label="${t.menu}">${['farm', 'clean', 'passport', 'schemes', 'why'].map(link).join('')}</nav>
  <div class="langs" role="group" aria-label="${t.language}">${(slug === 'why' ? [] : langs).map((l) => `<a href="${at(l)}" lang="${l.code}" hreflang="${l.code}"${l.code === t.code && slug !== '404' ? ' aria-current="true"' : ''}>${l.name}</a>`).join('')}</div>
</header>
<main id="main">
${body}
</main>
<footer class="foot"><div class="hem" aria-hidden="true"></div><div class="wrap foot-in">
  <p class="foot-name">${nut}Aritha</p>
  <div><p>${t.foot.p}</p><p>${t.foot.art}</p></div>
  <p class="foot-links"><a href="/why">${t.foot.sources}</a><a href="${REPO}">${t.foot.code}</a></p>
</div></footer>
<script type="application/json" id="t">${JSON.stringify(js).replace(/</g, '\\u003c')}</script>
</body>
</html>
`;
}

const priceTool = (t) => {
  const p = t.farm.price;
  const start = [[2350, 0, 0, 0], [2441, 2, 1, 1800], [2580, 6, 3, 5200]];
  return `<form class="tool price" id="price-form" data-tool="price">
  <div class="row"><div class="field"><label for="crop">${p.crop}</label><select id="crop">${cropOptions(t, (c) => c.id !== 'sugarcane', 'paddy')}</select></div>${num('qty', p.qty, 20, 'step="any"')}</div>
  <div class="buyers">${start.map((v, i) => `<fieldset class="buyer" data-i="${i}">
    <legend class="sr">${p.buyer} ${i + 1}</legend>
    <div class="field name"><label for="b${i}n">${p.buyer}</label><input id="b${i}n" data-k="name" maxlength="30" value="${p.names[i]}"></div>
    ${num(`b${i}p`, p.price, v[0], 'data-k="price" step="any"')}
    ${num(`b${i}f`, p.fee, v[1], 'data-k="feePct" max="100" step="any"')}
    ${num(`b${i}s`, p.spoil, v[2], 'data-k="spoilPct" max="100" step="any"')}
    ${num(`b${i}t`, p.transport, v[3], 'data-k="transport" step="any"')}
    <p class="net"><span>${p.net}</span><output for="b${i}p"></output><i class="bar"><b></b></i></p>
  </fieldset>`).join('')}</div>
  <div class="answer" id="price-out" aria-live="polite"></div>${listen(t, 'price-out')}
</form>`;
};

const label = (t, d, extra = '') => `<article class="label" ${extra}>
  <div class="hem" aria-hidden="true"></div>
  <div class="label-in"><div class="label-main"><h3 data-p="p">${d.p}</h3><dl></dl></div><div class="qr" role="img" aria-label="${t.passport.scan}"></div></div>
  <div class="label-foot"></div>
</article>`;

export function home(t, base) {
  const h = t.home;
  const links = ['farm#price', 'clean#nut', 'clean#peel', 'farm#soil'];
  const pics = ['sheaf', 'soapnut', 'peel', 'pot'];
  return `<section class="hero">
  <div class="hero-pic"><picture><source media="(max-aspect-ratio: 4/5)" srcset="/img/field-tall.webp" width="960" height="1500"><source srcset="/img/field-1280.webp 1280w, /img/field.webp 1920w" sizes="100vw"><img src="/img/field.webp" width="1920" height="1080" alt="${h.heroAlt}" fetchpriority="high"></picture></div>
  <div class="hero-in wrap"><h1>${h.h1.map((x) => `<span>${x}</span>`).join(' ')}</h1><p>${h.lead}</p><div class="acts"><a class="btn" href="${base}farm#price">${h.cta1}</a><a class="btn ghost" href="${base}clean">${h.cta2}</a></div></div>
  <button class="motion" type="button" hidden aria-label="${h.pause}"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="i-pause" d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/><path class="i-play" d="M8 5l11 7-11 7z"/></svg></button>
</section>
<div class="hem" aria-hidden="true"></div>
<section class="loop"><div class="wrap"><h2>${h.loopH}</h2></div>
  <ol class="shelf">${h.steps.map(([a, b, c, alt], i) => `<li><img src="/img/${pics[i]}.webp" width="550" height="734" alt="${alt}" loading="lazy"><div class="step"><h3>${a}</h3><p>${b}</p><a href="${base}${links[i]}">${c}</a></div></li>`).join('')}</ol>
</section>
<section class="rupee wrap" id="rupee">
  <div><h2>${h.rupeeH}</h2><p>${h.rupeeP}</p>
  <div class="pick" role="group">${Object.keys(SHARE).map((id, i) => `<button type="button" data-veg="${id}" aria-pressed="${i === 0}">${CROPS.find((c) => c.id === id).name[t.code]}</button>`).join('')}</div>
  <p class="rupee-out" aria-live="polite"><strong>${h.rupeeOut.replace('{n}', SHARE.tomato)}</strong><span>${h.rupeeRest.replace('{n}', 100 - SHARE.tomato)}</span></p>
  <p class="cite">${src('rbi', `${t.foot.source}: RBI`)}</p></div>
  <div class="nuts" aria-hidden="true">${Array.from({ length: 100 }, (_, i) => `<i${i < SHARE.tomato ? ' class="on"' : ''}></i>`).join('')}</div>
</section>
<section class="try"><div class="wrap"><h2>${h.priceH}</h2><p class="intro">${h.priceP}</p>${priceTool(t)}</div></section>
<section class="pass wrap"><div><h2>${h.passH}</h2><p>${h.passP}</p><a class="btn" href="${base}passport">${h.passCta}</a></div>
  <div class="pass-sample">${label(t, t.passport.sample, 'data-sample')}<p class="tag">${h.sample}</p></div></section>
<section class="gaps"><div class="wrap"><h2>${h.gapsH}</h2><ul>${h.gaps.map(([a, s, b, l]) => `<li><p>${a} ${src(s, t.foot.source)}</p><a href="${base}${l}">${b}</a></li>`).join('')}</ul></div></section>
<section class="phone wrap"><h2>${h.phoneH}</h2><dl>${h.phone.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section>`;
}

const head = (h1, lead, pic, extra = '') => `<section class="head"><div class="head-text"><h1>${h1}</h1><p>${lead}</p>${extra}</div><div class="head-pic ${pic.length > 1 ? 'two' : ''}">${pic.map((p) => `<img src="/img/${p}.webp" width="550" height="734" alt="">`).join('')}</div></section><div class="hem" aria-hidden="true"></div>`;
const jump = (items) => `<nav class="jump"><div class="wrap">${items.map(([id, name]) => `<a href="#${id}">${name}</a>`).join('')}</div></nav>`;

export function farm(t) {
  const f = t.farm, m = f.msp;
  const table = (season) => `<table><caption>${m[season]}</caption><thead><tr><th scope="col">${m.crop}</th><th scope="col">${m.msp}</th><th scope="col">${m.up}</th></tr></thead><tbody>${CROPS.filter((c) => c.season === season).map((c) => `<tr><th scope="row">${c.name[t.code]}</th><td>₹${c.msp.toLocaleString('en-IN')}</td><td>+₹${c.up}</td></tr>`).join('')}</tbody></table>`;
  return `${head(f.h1, f.lead, ['sheaf', 'pot'])}
${jump([['price', f.price.h], ['spray', f.spray.h], ['residue', f.residue.h], ['soil', f.soil.h], ['msp', m.h]])}
<section class="block wrap" id="price"><h2>${f.price.h}</h2><p class="intro">${t.home.priceP}</p>${priceTool(t)}</section>
<section class="block tint" id="spray"><div class="wrap"><h2>${f.spray.h}</h2><p class="intro">${f.spray.p}</p>
  <form class="tool" data-tool="spray"><div class="row search"><div class="field"><label for="place">${f.spray.place}</label><input id="place" type="search" autocomplete="address-level2" maxlength="60" required></div><button class="btn" type="submit">${f.spray.go}</button></div>
  <div class="answer" id="spray-out" aria-live="polite" hidden></div>${listen(t, 'spray-out')}<div class="hours" id="hours"></div>
  <p class="key" hidden>${['good', 'care', 'no'].map((k) => `<span class="${k}">${f.spray.key[k]}</span>`).join('')}</p></form>
  <p class="cite">${f.spray.note} ${src('spray2', `${t.foot.source}: GRDC`)} <a class="src" href="https://open-meteo.com/">Weather data by Open-Meteo.com</a></p></div></section>
<section class="block wrap" id="residue"><h2>${f.residue.h}</h2>
  <form class="tool split" data-tool="residue"><div class="grid2"><div class="field"><label for="rcrop">${f.residue.crop}</label><select id="rcrop">${cropOptions(t, (c) => c.ratio, 'paddy')}</select></div>${num('racres', f.residue.acres, 2, 'step="any"')}${num('ryield', f.residue.yield, 22, 'step="any"')}${num('rrate', f.residue.rate, 1500, 'step="any"')}</div>
  <div><div class="answer" id="residue-out" aria-live="polite"></div>${listen(t, 'residue-out')}</div></form>
  <p class="intro">${f.residue.tip}</p><p class="cite">${src('ratio', `${t.foot.source}: PMC`)} ${src('straw', `${t.foot.source}: Goa DIP`)}</p></section>
<section class="block tint" id="soil"><div class="wrap"><h2>${f.soil.h}</h2><p class="intro">${f.soil.p}</p>
  <form class="tool split" data-tool="soil"><div>${num('sacres', f.soil.acres, 1, 'step="0.25" max="100"')}<p>${f.soil.how}</p></div><div><dl class="recipe" id="soil-out" aria-live="polite"></dl>${listen(t, 'soil-out')}</div></form>
  <p class="cite">${src('jeev', `${t.foot.source}: ICAR`)} ${src('jeev2', `${t.foot.source}: Organic Mandya`)}</p></div></section>
<section class="block wrap" id="msp"><h2>${m.h}</h2><p class="intro">${m.p}</p><div class="tables">${table('kharif')}${table('rabi')}</div><p class="cite">${src('kharif', `${t.foot.source}: PIB, ${m.kharif}`)} ${src('rabi', `${t.foot.source}: PIB, ${m.rabi}`)}</p></section>`;
}

export function clean(t) {
  const c = t.clean, w = c.where;
  return `${head(c.h1, c.lead, ['soapnut', 'peel'])}
<section class="block wrap" id="nut"><h2>${c.nut.h}</h2><p class="intro">${c.nut.p}</p>
  <form class="tool split" data-tool="nut"><div>${num('litres', c.nut.litres, 1, 'step="0.5" max="50"')}<div class="answer" id="nut-out" aria-live="polite"></div>${listen(t, 'nut-out')}</div><div><ol class="steps">${c.nut.steps.map((s) => `<li>${s}</li>`).join('')}</ol><p class="care">${c.nut.care}</p></div></form><p class="cite">${src('soapnut', `${t.foot.source}: MDPI`)}</p></section>
<section class="never"><div class="wrap"><h2>${c.never.h}</h2><p>${c.never.p} ${src('bleach', `${t.foot.source}: Health Canada`)}</p></div></section>
<section class="block wrap" id="peel"><h2>${c.peel.h}</h2><p class="intro">${c.peel.p}</p>
  <form class="tool split" data-tool="peel"><div><div class="grid2">${num('peelg', c.peel.peel, 300, 'step="50" max="50000"')}<div class="field"><label for="start">${c.peel.start}</label><input id="start" type="date"></div></div>
  <dl class="recipe" id="peel-out" aria-live="polite"></dl><p class="ready"><strong id="ready"></strong><button class="btn small" type="button" id="cal">${c.peel.cal}</button></p>${listen(t, 'peel-out')}</div>
  <div><ol class="steps">${c.peel.steps.map((s) => `<li>${s}</li>`).join('')}</ol><p class="care">${c.peel.care}</p></div></form><p class="cite">${src('peel', `${t.foot.source}: TUJM`)} ${src('peel2', `${t.foot.source}: Foods`)}</p></section>
<section class="block tint" id="where"><div class="wrap"><h2>${w.h}</h2><table class="yn"><thead><tr>${w.head.map((x) => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${w.rows.map(([a, x, y]) => `<tr><th scope="row">${a}</th><td class="${x}">${w[x]}</td><td class="${y}">${w[y]}</td></tr>`).join('')}</tbody></table><p class="intro">${w.note}</p></div></section>`;
}

export function passport(t) {
  const p = t.passport;
  const text = (id, max, req = '') => `<div class="field"><label for="p-${id}">${p.f[id]}</label><input id="p-${id}" name="${id}" maxlength="${max}" ${req}></div>`;
  return `${head(p.h1, p.lead, ['sheaf', 'soapnut'])}
<section class="block wrap pass-page" data-tool="passport">
  <p class="bad" role="alert" hidden>${p.bad}</p>
  <form id="pass-form"><h2>${p.form}</h2><div class="grid2">${text('p', 60, 'required')}${text('b', 30)}${text('g', 60)}${text('v', 60)}${text('s', 40)}<div class="field"><label for="p-d">${p.f.d}</label><input id="p-d" name="d" type="date"></div>
  <div class="field"><label for="p-c">${p.f.c}</label><select id="p-c" name="c">${Object.entries(p.certs).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></div>${text('n', 40)}</div>
  <fieldset class="ticks"><legend>${p.m}</legend>${Object.entries(p.pr).map(([k, v]) => `<label><input type="checkbox" name="m" value="${k}">${v}</label>`).join('')}</fieldset>
  <button class="btn" type="submit">${p.make}</button><p class="need" role="alert" hidden>${p.need}</p></form>
  <div class="result" hidden>${label(t, { p: '' })}<div class="acts"><button class="btn" type="button" id="print">${p.print}</button><button class="btn line" type="button" id="share">${p.share}</button><a class="edit" href="?">${p.edit}</a></div></div>
</section>`;
}

export function schemes(t, _base, checked) {
  const s = t.schemes;
  const date = new Date(checked).toLocaleDateString(`${t.code}-IN-u-nu-latn`, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  return `${head(s.h1, s.lead, ['peel', 'pot'], `<p class="call"><a href="tel:18001801551">${s.call}</a></p>`)}
<section class="block wrap" data-tool="schemes"><p class="intro">${s.checked.replace('{date}', date)}</p>
  <div class="pick" role="group" aria-label="${s.filter}"><span>${s.filter}</span><button type="button" data-need="" aria-pressed="true">${s.all}</button>${Object.entries(s.needs).map(([k, v]) => `<button type="button" data-need="${k}" aria-pressed="false">${v}</button>`).join('')}</div>
  <ul class="schemes">${SCHEMES.map((x) => { const [a, b, c] = s.items[x.id]; return `<li data-need="${x.need}"><h2>${a}</h2><p>${b}</p><p class="who">${c}</p><p class="go"><a href="${x.url}">${s.site}</a><a class="src" href="${x.src}">${s.source}</a>${x.confirm ? `<span class="confirm">${s.confirm}</span>` : ''}</p></li>`; }).join('')}</ul></section>`;
}

export const missing = (langs) => `<section class="block wrap nf">${langs.map((t) => `<div lang="${t.code}"><h1>${t.nf.h}</h1><p>${t.nf.p}</p><a class="btn" href="${t.code === 'en' ? '/' : `/${t.code}`}">${t.nf.a}</a></div>`).join('')}</section>`;

export function why(t, checked) {
  const s = (id, x) => src(id, x);
  return `${head('Why Aritha', 'Farm websites help farmers grow more. Cleaning companies help offices look green. We found nobody in India joining the two, so this site tries it.', ['sheaf', 'soapnut'])}
<div class="wrap prose">
<h2>The idea</h2>
<p>Aritha is an everyday Indian name for soapnut, a tree fruit that cleans. It is a farm crop and a household cleaner at once, which makes it a good name for a site about both. Homes can buy cleaners made from farm produce, and their peels and scraps can return to the soil.</p>
<h2>What we took from two companies we admire</h2>
<table><thead><tr><th scope="col">Company</th><th scope="col">What it does well</th><th scope="col">What we did for India</th></tr></thead><tbody>
<tr><th scope="row">${s('thrive', 'ThriveAgric')}, Africa</th><td>Takes a farmer from sign-up to inputs, field visits, harvest and sale.</td><td>Kept the season-long path, and made each step a tool a farmer can use alone, with no sign-up.</td></tr>
<tr><th scope="row">${s('verde', 'Verde Clean')}, United States</th><td>Backs its green cleaning claims with outside certificates.</td><td>Kept the proof. The batch passport separates what a grower says from what a certifier checked.</td></tr></tbody></table>
<p>Aritha is not connected to either company and uses none of their text, pictures or code.</p>
<h2>The gaps, and the evidence</h2>
<ul>
<li><strong>Price.</strong> An RBI working paper estimates that farmers receive about 33% of what shoppers pay for tomatoes, 36% for onions and 37% for potatoes. ${s('rbi', 'RBI')}</li>
<li><strong>Loss after harvest.</strong> A government-commissioned study put the yearly loss at ₹29,545 crore of fruit and ₹27,459 crore of vegetables. ${s('loss', 'PIB')}</li>
<li><strong>Burning.</strong> Estimates of residue burnt each year range from 87 to about 100 million tonnes, depending on the year and method. ${s('burn', 'Springer')} ${s('burn2', 'Nature Communications')}</li>
<li><strong>Trust.</strong> 14.43 lakh farmers hold a natural farming certificate. ${s('facts', 'PIB')} Certifying councils told Down To Earth that they face large targets without funding. ${s('rush', 'Down To Earth')}</li>
<li><strong>Cleaning.</strong> Researchers have found little in-depth work on peel enzyme as a washing product. ${s('peel2', 'Foods')}</li></ul>
<h2>What this site cannot tell you</h2>
<ul>
<li>It has no live mandi prices. You type in the offers you received.</li>
<li>We found no reliable Indian figures for soapnut yield or income per tree, so we make no promise about earnings from planting it.</li>
<li>The spraying guide uses an Australian standard for wind and dryness, because we did not find an Indian one with exact numbers. The product label comes first.</li>
<li>Jeevamrit recipes differ between sources. We show the common one-acre batch.</li>
<li>The soapnut liquid amounts are a common household method, not a tested formula.</li>
<li>A passport is only as honest as the person who fills it in. Links are not signed, so anyone can make one.</li>
<li>Hindi and Telugu were written with AI help and still need a check by native speakers.</li></ul>
<h2>What could come next</h2>
<ol><li>Live mandi prices from the government’s open data service.</li><li>Field tests of the tools with farmers in Telangana, with corrections to the Hindi and Telugu.</li><li>Signed passports issued by growers’ groups, so a copied label can be spotted.</li><li>A lab-tested soapnut and peel cleaner recipe that a women’s self-help group can make and sell.</li><li>Tamil, Kannada, Marathi and Bengali.</li></ol>
<h2>Privacy</h2>
<p>There are no accounts, cookies or trackers. Your numbers stay in your browser. If you use the weather tool, the place name and its location go to Open-Meteo.</p>
<h2>All sources</h2>
<p>Read on ${new Date(checked).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}.</p>
<ul class="sources">${Object.values(SOURCES).map(([a, u]) => `<li><a href="${u}">${a}</a></li>`).join('')}</ul>
</div>`;
}
