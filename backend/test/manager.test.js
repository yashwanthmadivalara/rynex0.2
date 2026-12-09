import test from 'node:test';
import assert from 'node:assert/strict';
import { createAiManager } from '../src/services/aiManager.js';
import { validAnalysis } from './helpers.js';

test('manager uses Gemini and does not call fallback after success', async () => {
  let geminiCalls = 0; let ollamaCalls = 0;
  const result = await createAiManager([
    { name: 'gemini', analyze: async () => { geminiCalls += 1; return validAnalysis; } },
    { name: 'ollama', analyze: async () => { ollamaCalls += 1; return validAnalysis; } }
  ]).analyze('requirements');
  assert.equal(result.provider, 'gemini'); assert.equal(result.fallbackUsed, false);
  assert.equal(geminiCalls, 1); assert.equal(ollamaCalls, 0);
});

test('manager retries once, then falls back', async () => {
  let geminiCalls = 0; let ollamaCalls = 0;
  const result = await createAiManager([
    { name: 'gemini', analyze: async () => { geminiCalls += 1; throw new Error('bad JSON'); } },
    { name: 'ollama', analyze: async () => { ollamaCalls += 1; return validAnalysis; } }
  ]).analyze('requirements');
  assert.equal(geminiCalls, 2); assert.equal(ollamaCalls, 1);
  assert.equal(result.provider, 'ollama'); assert.equal(result.fallbackUsed, true);
});

test('manager retries a transient provider failure and succeeds', async () => {
  let calls = 0;
  const result = await createAiManager([{ name: 'gemini', analyze: async () => { calls += 1; if (calls === 1) throw new Error('timeout'); return validAnalysis; } }]).analyze('requirements');
  assert.equal(calls, 2); assert.equal(result.provider, 'gemini');
});

test('manager returns normalized failure after all providers fail, including non-Error throws', async () => {
  const manager = createAiManager([{ name: 'gemini', analyze: async () => { throw 'offline'; } }]);
  await assert.rejects(() => manager.analyze('requirements'), (error) => error.message === 'All AI providers failed' && error.details.length === 2);
  await assert.rejects(() => createAiManager([]).analyze('requirements'), /All AI providers failed/);
});
