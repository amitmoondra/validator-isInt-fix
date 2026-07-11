// -----------------------------------------------------------------------------
// FIXED copy of validator.js src/lib/isInt.js
//
// The defect: min/max/lt/gt were compared against the RAW STRING `str`.
// When an option is a string (e.g. from req.query / env vars / JSON config),
// `str >= options.min` becomes a *lexicographic* comparison, so out-of-range
// integers are silently accepted (isInt('5', { min: '10' }) === true).
//
// The fix mirrors what the sibling function isFloat already does: convert the
// input to a Number first and compare that numeric value. This makes numeric
// AND string options behave as true integer comparisons.
//
// Diff vs. isInt.original.mjs is a) `const num = Number(str);` and
// b) `str` -> `num` in the four comparisons. See ../fix.patch.
// -----------------------------------------------------------------------------
import assertString from './util/assertString.mjs';
import isNullOrUndefined from './util/nullUndefinedCheck.mjs';

const int = /^(?:[-+]?(?:0|[1-9][0-9]*))$/;
const intLeadingZeroes = /^[-+]?[0-9]+$/;

export default function isInt(str, options) {
  assertString(str);
  options = options || {};

  // Get the regex to use for testing, based on whether
  // leading zeroes are allowed or not.
  const regex = options.allow_leading_zeroes === false ? int : intLeadingZeroes;

  // FIX: compare the numeric value, not the raw string, so range checks are
  // always integer comparisons (matching isFloat's behaviour).
  const num = Number(str);

  // Check min/max/lt/gt
  let minCheckPassed = (!options.hasOwnProperty('min') || isNullOrUndefined(options.min) || num >= options.min);
  let maxCheckPassed = (!options.hasOwnProperty('max') || isNullOrUndefined(options.max) || num <= options.max);
  let ltCheckPassed = (!options.hasOwnProperty('lt') || isNullOrUndefined(options.lt) || num < options.lt);
  let gtCheckPassed = (!options.hasOwnProperty('gt') || isNullOrUndefined(options.gt) || num > options.gt);

  return regex.test(str) && minCheckPassed && maxCheckPassed && ltCheckPassed && gtCheckPassed;
}
