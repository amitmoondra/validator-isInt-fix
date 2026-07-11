/**
 * Regression tests for the isInt() range-check fix.
 * Node's built-in test runner — no dependencies.
 * Run:  npm test   (i.e. node --test)
 */
import test from 'node:test';
import assert from 'node:assert/strict';

import fixed from '../src/isInt.fixed.mjs';
import original from '../src/isInt.original.mjs';

// ---------------------------------------------------------------------------
// 1. The bug: string-valued bounds must now behave as integer comparisons.
// ---------------------------------------------------------------------------
test('string min rejects out-of-range value', () => {
  assert.equal(fixed('5', { min: '10' }), false);
  assert.equal(fixed('9', { min: '10' }), false);
});

test('string max rejects out-of-range value', () => {
  assert.equal(fixed('100', { max: '99' }), false);
});

test('string gt / lt behave numerically', () => {
  assert.equal(fixed('9',   { gt: '10' }), false);
  assert.equal(fixed('100', { lt: '99' }), false);
  assert.equal(fixed('11',  { gt: '10' }), true);
});

test('string max no longer wrongly rejects an in-range value', () => {
  assert.equal(fixed('5', { max: '12' }), true);   // '5' > '12' lexically, but 5 <= 12
});

// ---------------------------------------------------------------------------
// 2. No regressions: numeric options behave exactly as before.
// ---------------------------------------------------------------------------
test('numeric options unchanged', () => {
  assert.equal(fixed('5',  { min: 1, max: 10 }), true);
  assert.equal(fixed('12', { min: 1, max: 10 }), false);
  assert.equal(fixed('7',  { gt: 6, lt: 8 }),    true);
  assert.equal(fixed('0',  { min: 0 }),          true);
  assert.equal(fixed('-5', { min: -10 }),        true);
});

// ---------------------------------------------------------------------------
// 3. No regressions: plain format validation is untouched.
// ---------------------------------------------------------------------------
test('plain integer format checks unchanged', () => {
  for (const [s, e] of [['10', true], ['-5', true], ['+7', true],
                        ['abc', false], ['3.14', false], ['', false], ['1e3', false]]) {
    assert.equal(fixed(s), e, `isInt(${JSON.stringify(s)})`);
  }
});

test('allow_leading_zeroes:false still rejects leading zeroes', () => {
  assert.equal(fixed('007', { allow_leading_zeroes: false }), false);
  assert.equal(fixed('007'), true);
});

// ---------------------------------------------------------------------------
// 4. assertString behaviour preserved.
// ---------------------------------------------------------------------------
test('non-string input still throws', () => {
  assert.throws(() => fixed(5), TypeError);
  assert.throws(() => fixed(null), TypeError);
});

// ---------------------------------------------------------------------------
// 5. Guard test: proves the ORIGINAL is actually broken (documents the bug).
// ---------------------------------------------------------------------------
test('original source reproduces the documented defect', () => {
  assert.equal(original('5', { min: '10' }), true);   // wrong on purpose
  assert.equal(original('100', { max: '99' }), true); // wrong on purpose
});
