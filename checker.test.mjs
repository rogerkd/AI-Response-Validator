import test from 'node:test';
import assert from 'node:assert/strict';
import { checkAnswer } from './checker.mjs';

const reference = 'Customers may return unused items within 30 days of delivery. Refunds are issued to the original payment method.';
const examples = [
  ['supported', 'Customers may return unused items within 30 days of delivery.', 'supported'],
  ['unsupported', 'Customers receive free shipping on every order.', 'unsupported'],
  ['in between', 'Customers may return unused items within 30 days, and the return label is free.', 'partially_supported'],
];

for (const [name, answer, expected] of examples) {
  test(`${name} example`, () => assert.equal(checkAnswer(reference, answer)[0].verdict, expected));
}
