import test from 'node:test';
import assert from 'node:assert/strict';
import en from '../src/en.mjs';
import hi from '../src/hi.mjs';
import te from '../src/te.mjs';
import { CROPS, SCHEMES, SOURCES } from '../src/data.mjs';

const walk = (o, path = '') => typeof o === 'string' ? [[path, o]] : Object.entries(o).flatMap(([k, v]) => walk(v, `${path}.${k}`));
const holes = (s) => (s.match(/\{\w+\}/g) ?? []).sort().join();

for (const lang of [hi, te]) {
  test(`${lang.code} has every string, with the same blanks to fill`, () => {
    const a = walk(en), b = new Map(walk(lang));
    assert.deepEqual([...b.keys()], a.map(([k]) => k));
    for (const [k, v] of a) assert.equal(holes(b.get(k)), holes(v), k);
  });
}

test('every crop is named in every language and every scheme has text and a source', () => {
  for (const c of CROPS) for (const l of ['en', 'hi', 'te']) assert.ok(c.name[l], `${c.id} ${l}`);
  for (const s of SCHEMES) { assert.ok(en.schemes.items[s.id]); assert.ok(en.schemes.needs[s.need]); assert.match(s.src, /^https:/); }
  for (const g of en.home.gaps) assert.ok(SOURCES[g[1]]);
});

test('support prices match the two government releases', () => {
  const msp = Object.fromEntries(CROPS.filter((c) => c.msp).map((c) => [c.id, c.msp]));
  assert.equal(Object.keys(msp).length, 22);
  assert.equal(msp.paddy, 2441); assert.equal(msp.ragi, 5205); assert.equal(msp.sesame, 10346);
  assert.equal(msp.wheat, 2610); assert.equal(msp.mustard, 6613); assert.equal(msp.safflower, 7215);
});
