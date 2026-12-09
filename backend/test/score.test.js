import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateCompleteness } from '../src/services/score.js';

test('completeness score is deterministic', () => {
  const requirements = 'Build a responsive portfolio website for photographers with a launch deadline next month.';
  const missing = ['Budget'];
  assert.equal(calculateCompleteness(requirements, missing), calculateCompleteness(requirements, missing));
});

test('score stays within 0 and 100', () => {
  assert.ok(calculateCompleteness('', ['goal', 'budget', 'timeline']) >= 0);
  assert.ok(calculateCompleteness('goal deliverable audience timeline budget api', []) <= 100);
});

test('score recognizes currency, dates, and technical signals', () => {
  const requirements = 'Build an API integration for customers using React, with a $2,000 budget and a launch deadline on 2027-01-15.';
  assert.ok(calculateCompleteness(requirements, []) > 0);
});

test('score is case-insensitive, bounded, and unaffected by unrelated gaps', () => {
  const requirements = 'GOAL for a CUSTOMER with a DELIVERABLE and a TIMELINE';
  assert.equal(calculateCompleteness(requirements, ['Something unrelated']), calculateCompleteness(requirements, []));
  assert.equal(calculateCompleteness(requirements, ['BUDGET']), calculateCompleteness(requirements, ['budget']));
  assert.ok(calculateCompleteness(requirements, ['goal', 'budget', 'timeline', 'audience']) >= 0);
});
