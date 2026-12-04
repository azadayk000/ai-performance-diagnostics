'use strict';

const { readFileSync } = require('node:fs');
const { generate } = require('../lib/engine.cjs');
const { VERSION, parse, grade, prompt } = require('../lib/metrics.cjs');

const usage = [
  'Usage',
  '  node scripts/diagnostics.cjs prompt <seed> <quick|deep|challenge>',
  '  node scripts/diagnostics.cjs score <seed> <quick|deep|challenge> <response-file|->',
  'Use - to read the response from stdin.',
].join('\n');

function main(args) {
  if (args.length === 1 && ['--help', '-h'].includes(args[0])) {
    console.log(usage);
    return;
  }

  const [command, rawSeed, profile, file] = args;
  if (!((command === 'prompt' && args.length === 3) ||
        (command === 'score' && args.length === 4))) {
    throw new Error(usage);
  }

  const seed = Number(rawSeed);
  if (!/^\d+$/.test(rawSeed) || !Number.isInteger(seed) || seed < 1 || seed > 2147483647) {
    throw new Error('Seed must be a decimal integer from 1 to 2147483647.');
  }
  if (!['quick', 'deep', 'challenge'].includes(profile)) {
    throw new Error('Profile must be quick, deep, or challenge.');
  }

  const test = generate(seed, profile);
  const id = `aid-${VERSION}-${profile}-${seed}`;
  if (command === 'prompt') {
    console.log(prompt(test, id));
    return;
  }

  const answers = parse(readFileSync(file === '-' ? 0 : file, 'utf8'), id, test.key.length);
  if (!answers) {
    throw new Error(`Expected JSON for ${id} with ${test.key.length} safe integers or nulls in answers.`);
  }
  console.log(JSON.stringify({
    test: id,
    seed,
    profile,
    ...grade(test.key, answers),
  }, null, 2));
}

try {
  main(process.argv.slice(2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
