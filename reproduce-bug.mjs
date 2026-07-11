/**
 * reproduce-bug.mjs
 * --------------------------------------------------------------------------
 * Demonstrates the defect in validator.js isInt().
 *
 * min/max/lt/gt are compared against the RAW STRING. When an option value is
 * a string (very common: req.query, process.env, JSON config), the comparison
 * becomes lexicographic, so out-of-range integers are silently accepted.
 *
 * The clincher: isFloat() — the sibling function — gets the same case RIGHT,
 * because it converts to a number before comparing. So this is an internal
 * inconsistency / oversight, not intended behaviour.
 *
 * Run:  npm run repro     (exits 1 while the bug is present)
 * --------------------------------------------------------------------------
 */
import isInt from './src/isInt.original.mjs';

// [input, options, expected(correct integer comparison), label]
const cases = [
  ['5',   { min: '10' }, false, "5 is NOT >= 10"],
  ['9',   { min: '10' }, false, "9 is NOT >= 10  (lexical '9' > '1')"],
  ['100', { max: '99' }, false, "100 is NOT <= 99"],
  ['9',   { gt:  '10' }, false, "9 is NOT > 10"],
  ['100', { lt:  '99' }, false, "100 is NOT < 99"],
  ['5',   { max: '12' }, true,  "5 IS <= 12  (lexical '5' > '12' -> wrongly rejected)"],
];

console.log('validator.js isInt() range-check defect — reproduction\n');
console.log('call'.padEnd(34) + 'got'.padEnd(8) + 'correct'.padEnd(9) + 'status');
console.log('-'.repeat(72));

let failures = 0;
for (const [str, opts, expected, label] of cases) {
  const got = isInt(str, opts);
  const ok = got === expected;
  if (!ok) failures++;
  const call = `isInt(${JSON.stringify(str)}, ${JSON.stringify(opts)})`;
  console.log(call.padEnd(34) + String(got).padEnd(8) + String(expected).padEnd(9) + (ok ? 'ok' : 'WRONG  <- ' + label));
}

console.log('-'.repeat(72));
if (failures > 0) {
  console.log(`\n${failures} call(s) returned the wrong result. The bug is present.`);
  console.log("Impact: a guard like isInt(req.query.qty, { max: limit }) can be bypassed,");
  console.log("or a valid value wrongly rejected, when the bound arrives as a string.");
  process.exit(1);
} else {
  console.log('\nAll correct — bug not present in this source.');
  process.exit(0);
}
