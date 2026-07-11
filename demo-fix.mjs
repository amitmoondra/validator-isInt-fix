/**
 * demo-fix.mjs
 * --------------------------------------------------------------------------
 * Same inputs as reproduce-bug.mjs, but using the FIXED isInt, plus a set of
 * known-good inputs (numeric options and plain checks) to prove no regression.
 * Run:  npm run demo    (exits 0 when everything is correct)
 * --------------------------------------------------------------------------
 */
import isInt from './src/isInt.fixed.mjs';

const cases = [
  // the bug cases, now correct:
  ['5',   { min: '10' }, false],
  ['9',   { min: '10' }, false],
  ['100', { max: '99' }, false],
  ['9',   { gt:  '10' }, false],
  ['100', { lt:  '99' }, false],
  ['5',   { max: '12' }, true],
  // unchanged: numeric options must behave exactly as before:
  ['5',   { min: 1, max: 10 }, true],
  ['12',  { min: 1, max: 10 }, false],
  ['7',   { gt: 6, lt: 8 },    true],
  // unchanged: plain format checks:
  ['10',  {},          true],
  ['-5',  {},          true],
  ['abc', {},          false],
  ['3.14',{},          false],
  ['',    {},          false],
];

console.log('validator.js isInt() with the fix applied\n');
console.log('call'.padEnd(40) + 'got'.padEnd(8) + 'expected'.padEnd(9) + 'status');
console.log('-'.repeat(70));

let failures = 0;
for (const [str, opts, expected] of cases) {
  const got = isInt(str, opts);
  const ok = got === expected;
  if (!ok) failures++;
  const call = `isInt(${JSON.stringify(str)}, ${JSON.stringify(opts)})`;
  console.log(call.padEnd(40) + String(got).padEnd(8) + String(expected).padEnd(9) + (ok ? 'ok' : 'WRONG'));
}

console.log('-'.repeat(70));
console.log(failures === 0 ? '\nAll correct — defect fixed, no regressions.' : `\n${failures} failing`);
process.exit(failures === 0 ? 0 : 1);
