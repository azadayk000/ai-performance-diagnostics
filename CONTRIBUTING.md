# Contributing

Run `node --test` with Node.js 22 or later. The development loop uses synthetic examples and requires no account.

## Where to help

- Check a task independently. Pick a seed and profile, solve one generated question with an independent method, and compare the result with the answer key.
- Improve a Turkish prompt. Include the original and revised wording, and explain how the revision preserves the expected answer.
- Improve result interchange. Use synthetic examples and include the case version, seed, profile, and expected score.

For a bug report, include the command, seed, profile, Node.js version, expected result, and actual result. Use generated or synthetic inputs and remove any private chat data before sharing.

Keep the generated test and key stable for existing cases. If a task or key needs a correction, document it and change the case version in `lib/metrics.cjs` so previous results remain identifiable.
