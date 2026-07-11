# validator-isInt-fix

Reproduction, fix, and regression tests for a range-check defect in
[`validator.js`](https://github.com/validatorjs/validator.js) — `isInt()`.

**Bug in one line:** `isInt('5', { min: '10' })` returns `true` — it claims the
integer 5 is "at least 10". `isInt()` compares the input against `min`/`max`/
`lt`/`gt` as **strings** (`'5' >= '10'` is lexicographic), so when a bound
arrives as a string (from `req.query`, `process.env`, or JSON config) the range
check is silently wrong. The sibling function `isFloat()` gets the same case
right because it converts to a number first — proof this is an oversight, not a
design choice.

## Run it (only Node.js 18+ needed — zero dependencies)

```bash
cd validator-isInt-fix

npm run repro   # shows the bug using the verbatim upstream logic; exits 1
npm run demo    # same inputs, fixed; plus no-regression checks; exits 0
npm test        # 9 regression tests (Node's built-in runner); all pass
```

## Files

| File | Purpose |
|------|---------|
| `src/isInt.original.mjs` | Upstream `isInt` logic, unmodified (the buggy copy). |
| `src/isInt.fixed.mjs`    | Same, with the `Number(str)` fix. |
| `src/util/*.mjs`         | `assertString` / `nullUndefinedCheck`, vendored verbatim. |
| `fix.patch`              | Unified diff (`original` → `fixed`). |
| `reproduce-bug.mjs`      | Prints the wrong results; exits `1` when the bug is present. |
| `demo-fix.mjs`           | Same inputs fixed, plus no-regression checks. |
| `test/isInt.test.mjs`    | `node:test` regression suite. |

See `../AIDLC-Exercise-Walkthrough.md` for the full write-up: root cause,
line-by-line rundown, and how to reproduce against the real npm package.
