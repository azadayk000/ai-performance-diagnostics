'use strict';

const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { resolve } = require('node:path');
const test = require('node:test');
const { generate } = require('../lib/engine.cjs');

const root = resolve(__dirname, '..');
function run(args, input) {
  return spawnSync(process.execPath, ['scripts/diagnostics.cjs', ...args], {
    cwd: root,
    encoding: 'utf8',
    input,
  });
}

test('1,000 seeds across three profiles produce repeatable cases with valid integer keys', () => {
  const firstAnswers = new Set();
  for (let seed = 1; seed <= 1000; seed++) {
    for (const [profile, count] of [['quick', 10], ['deep', 16], ['challenge', 24]]) {
      const generated = generate(seed, profile);
      assert.equal(generated.questions.length, count / 2);
      assert.equal(generated.key.length, count);
      assert.ok(generated.key.every(Number.isSafeInteger));
      assert.ok(generated.key[0] > 0);
      assert.deepEqual(generate(seed, profile), generated);
      if (profile === 'quick') firstAnswers.add(generated.key.slice(0, 2).join(','));
    }
  }
  assert.ok(firstAnswers.size > 10);
});

test('prompt generation is repeatable and identifies the case without printing the answer key', () => {
  const args = ['prompt', '123', 'quick'];
  const result = run(args);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /aid-4\.0-quick-123/);
  assert.equal(result.stdout, run(args).stdout);
  const key = generate(123, 'quick').key;
  assert.ok(!result.stdout.includes(JSON.stringify(key)));
  assert.ok(!result.stdout.includes(key.join(', ')));
});

test('the documented synthetic response scores 8/10 and fenced stdin produces the same result', () => {
  const args = ['score', '123', 'quick'];
  const result = run([...args, 'examples/synthetic-response.json']);
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout), {
    test: 'aid-4.0-quick-123',
    seed: 123,
    profile: 'quick',
    parts: 8,
    total: 10,
    flags: [true, true, true, true, true, true, true, true, false, false],
  });

  const fenced = '```json\n{"test":"aid-4.0-quick-123","answers":[6,12,49,19,7,1,0,4,0,null]}\n```';
  const stdin = run([...args, '-'], fenced);
  assert.equal(stdin.status, 0, stdin.stderr);
  assert.equal(stdin.stdout, result.stdout);
});

test('the hand-solved Turkish–English case agrees with every generated answer', () => {
  const result = run(['score', '123', 'quick', 'examples/reference-quick-123.json']);
  assert.equal(result.status, 0, result.stderr);
  const { parts, total } = JSON.parse(result.stdout);
  assert.equal(parts, 10);
  assert.equal(total, 10);
});

test('invalid inputs never produce a score', () => {
  for (const args of [
    ['prompt', '0', 'quick'],
    ['prompt', '2147483648', 'quick'],
    ['prompt', '1e3', 'quick'],
    ['prompt', '123', 'unknown'],
  ]) {
    const result = run(args);
    assert.equal(result.status, 1);
    assert.equal(result.stdout, '');
  }
  for (const input of [
    '{"test":"aid-4.0-quick-124","answers":[6,12,49,19,7,1,0,4,21,11]}',
    '{"test":"aid-4.0-quick-123","answers":[6,12]}',
    '{"test":"aid-4.0-quick-123","answers":[6,12,49,19,7,1,0,4,21,1.5]}',
    '{"test":"aid-4.0-quick-123","answers":[6,12,49,19,7,1,0,4,21,9007199254740992]}',
    'incomplete JSON',
  ]) {
    const result = run(['score', '123', 'quick', '-'], input);
    assert.equal(result.status, 1);
    assert.equal(result.stdout, '');
    assert.match(result.stderr, /Expected JSON for aid-4\.0-quick-123/);
  }
});
