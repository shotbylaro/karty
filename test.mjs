// node test.mjs: čárové kódy, QR, týdny a obchody z index.html (čtení QR ověřuje čtečka mimo test)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const zdroj = readFileSync(new URL('index.html', import.meta.url), 'utf8').match(/<script id="kod">(.*?)<\/script>/s)[1];
const { C128, moduly, kontrolni, tyden, zapnuto, sloucit, qr, obchod, jeQr, platneCislo } = new Function(zdroj + 'return { C128, moduly, kontrolni, tyden, zapnuto, sloucit, qr, obchod, jeQr, platneCislo };')();
assert.equal(C128.length, 107);
assert.equal(new Set(C128).size, 107);
C128.forEach((v, i) => assert.equal([...v].reduce((s, c) => s + +c, 0), i === 106 ? 13 : 11, `vzor ${i}`));
assert.equal(kontrolni('400638133393'), 1);
assert.equal(moduly('4006381333931').length, 95);
assert.equal(moduly('4006381333932').length, 11 * 10 + 13); // špatná kontrolní číslice -> Code 128 C, lichá číslice v B
assert.equal(moduly('1'.repeat(18)).length, 11 * 11 + 13);
assert.ok(moduly('1234').startsWith('11010011100' + '10110011100')); // start C, dvojice 12
assert.equal(moduly('AB12').length, 11 * 6 + 13);
const d = (x) => new Date(x + 'T12:00:00');
assert.equal(tyden(1, d('2026-12-23')), '2026-12-21'); // středa -> pondělí
assert.equal(tyden(1, d('2026-12-21')), '2026-12-21');
assert.equal(tyden(3, d('2026-12-22')), '2026-12-16'); // reset ve středu
assert.equal(tyden(0, d('2027-01-02')), '2026-12-27'); // přes Nový rok
const u = { tyden: '2026-12-21' };
assert.ok(zapnuto(u, 1, d('2026-12-27')) && !zapnuto(u, 1, d('2026-12-28')));
const A = { nazev: 'Albert', cislo: '1' }, B = { nazev: 'dm', cislo: '2' };
assert.deepEqual(sloucit([A], [{ ...A }, B]), [A, B]);
assert.deepEqual(sloucit([A], []), [A]); // prázdný telefon zálohu nesmaže
assert.deepEqual(['1'.repeat(14), '1'.repeat(15), '1'.repeat(42)].map(x => qr(x).length), [21, 25, 29]);
assert.ok(qr('1'.repeat(42)).flat().every(x => typeof x === 'boolean'));
assert.throws(() => qr('1'.repeat(43)));
assert.equal(obchod('lidl')?.nazev, 'Lidl Plus');
assert.equal(obchod('dmx'), undefined);
assert.equal(obchod('constructor'), undefined);
for (const o of ['Albert', 'Lidl', 'Kaufland', 'IKEA', 'Orlen Benzina']) assert.equal(obchod(o)?.qr, true, o);
for (const o of ['Tesco', 'Billa', 'Globus', 'Penny', 'Coop', 'Flop', 'Makro', 'dm', 'Teta', 'Rossmann', 'Dr. Max', 'Benu', 'Knihy Dobrovský', 'Luxor', 'Super Zoo', 'BauMax', 'Mountfield', 'Tchibo', 'Douglas', 'MOL', 'Shell'])
  assert.ok(obchod(o) && !obchod(o).qr, o);
assert.deepEqual([{ nazev: 'Albert' }, { nazev: 'Tesco' }, { nazev: 'Albert', qr: false }, { nazev: 'Tesco', qr: true }].map(jeQr), [true, false, false, true]);
assert.deepEqual([undefined, '', 'ř12', '1'.repeat(41), '123'].map(platneCislo), [false, false, false, false, true]);
console.log('ok');
