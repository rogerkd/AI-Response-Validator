import test from 'node:test';
import assert from 'node:assert/strict';
import { checkAnswer } from './checker.mjs';

const reference = 'Customers may return unused items within 30 days of delivery. Refunds are issued to the original payment method.';
const examples = [
  ['supported', 'Customers may return unused items within 30 days of delivery.', 'supported'],
  ['unsupported', 'Customers receive free shipping on every order.', 'unsupported'],
];

for (const [name, answer, expected] of examples) {
  test(`${name} example`, () => assert.equal(checkAnswer(reference, answer)[0].verdict, expected));
}

test('splits a mixed sentence into separate claims with evidence', () => {
  const results = checkAnswer(reference, 'Customers may return unused items within 30 days, and the return label is free.');
  assert.equal(results.length, 2);
  assert.equal(results[0].verdict, 'supported');
  assert.equal(results[0].evidence, 'Customers may return unused items within 30 days of delivery.');
  assert.equal(results[1].verdict, 'unsupported');
  assert.equal(results[1].evidence, null);
});

test('flags a simple negation mismatch as contradicted', () => {
  const result = checkAnswer(reference, 'Customers may not return unused items within 30 days of delivery.');
  assert.equal(result[0].verdict, 'contradicted');
  assert.ok(result[0].evidence);
});
