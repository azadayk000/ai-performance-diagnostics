# AI Performance Diagnostics

Generate a repeatable Turkish reasoning test for Claude or another chat assistant, then score its JSON response locally. A seed specifies the questions and their answer key. The command-line tool runs offline with Node.js and has zero dependencies.

[Türkçe](README.tr.md) · [Contributing](CONTRIBUTING.md) · [MIT license](LICENSE)

## Try it in under a minute

Run these commands from this repository with Node.js 22 or later.

```sh
node scripts/diagnostics.cjs prompt 123 quick
node scripts/diagnostics.cjs score 123 quick examples/synthetic-response.json
```

The first command prints the questions. The second scores a synthetic response and returns **8/10**, along with a correctness flag for each answer.

To evaluate a reply from Claude, paste the prompt into a new chat manually. Save the JSON reply as `response.json` and run the score command with that file. Keep the seed and profile identical when comparing replies on the same questions.

The [first Turkish–English reference case](examples/quick-123.md) gives both prompt paths and a worked answer key for five tasks, including a three-player game tree. Its reference response scores **10/10** locally.

| Profile | Tasks | Scored answers |
| --- | ---: | ---: |
| `quick` | 5 | 10 |
| `deep` | 8 | 16 |
| `challenge` | 12 | 24 |

Tasks cover constraint reasoning, code tracing, graph paths, and multiplayer game-tree search. The grader checks the case ID and accepts a JSON object or one fenced JSON block. An explicit `null` counts as an unanswered item.

## Interpreting results

The score is the number of correct integer answers on the selected generated case. Record the tool version, seed, profile, model label, and date when sharing a result. Treat comparisons across seeds as exploratory. Task difficulty and the relationship to real workloads are uncalibrated.

This repository began as a browser-based diagnostics prototype. The current workflow separates test generation and scoring from the provider interface so contributors can reproduce scoring changes from local examples.

## Development

```sh
node --test
```

The tests cover 1,000 seeds across three profiles, the documented 8/10 example, and invalid JSON and mismatched case IDs. See [contributing](CONTRIBUTING.md) for ways to improve task verification and reproducibility.
