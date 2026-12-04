# AI Performance Diagnostics

- Run `node --test` before proposing a change. The CLI and tests run offline with Node.js 22 or later.
- `lib/engine.cjs` generates Turkish questions and integer answer keys from a seed and profile. `lib/metrics.cjs` owns the version, response format, and grading. `scripts/diagnostics.cjs` is the command-line interface.
- Verify suspected answer-key errors with an independent solver or a hand-worked example and record the seed and profile. Change the case version when modifying existing questions or keys.
- Reproduce parser and scoring issues with synthetic JSON. Keep fixture replies distinguishable from measured provider runs.
- Keep the sample commands in both READMEs working. The synthetic quick case with seed 123 should score 8/10 unless the fixture and documentation are deliberately revised together.
