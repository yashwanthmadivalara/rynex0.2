import test from 'node:test';
import assert from 'node:assert/strict';
import { createGeminiProvider } from '../src/services/gemini.js';
import { createOllamaProvider } from '../src/services/ollama.js';
import { validAnalysis, jsonResponse, geminiPayload } from './helpers.js';

const originalFetch = globalThis.fetch;
test.afterEach(() => { globalThis.fetch = originalFetch; });

test('Gemini parses valid and fenced output', async () => {
  globalThis.fetch = async () => jsonResponse(geminiPayload(`\`\`\`json\n${JSON.stringify(validAnalysis)}\n\`\`\``));
  const result = await createGeminiProvider({ apiKey: 'test-key', model: 'test-model', timeoutMs: 1000 }).analyze('requirements');
  assert.deepEqual(result, validAnalysis);
});

test('Gemini handles empty candidates and HTTP errors', async () => {
  globalThis.fetch = async () => jsonResponse({ candidates: [] });
  await assert.rejects(() => createGeminiProvider({ apiKey: 'x', model: 'm', timeoutMs: 1000 }).analyze('requirements'), /no analysis/);
  globalThis.fetch = async () => jsonResponse({ error: { message: 'quota exceeded' } }, 429);
  await assert.rejects(() => createGeminiProvider({ apiKey: 'x', model: 'm', timeoutMs: 1000 }).analyze('requirements'), /quota exceeded/);
});

test('Gemini rejects missing API key without making a request', async () => {
  let calls = 0; globalThis.fetch = async () => { calls += 1; return jsonResponse({}); };
  await assert.rejects(() => createGeminiProvider({ apiKey: '', model: 'm', timeoutMs: 1000 }).analyze('requirements'), /not configured/);
  assert.equal(calls, 0);
});

test('Ollama parses valid and fenced output', async () => {
  globalThis.fetch = async () => jsonResponse({ response: `\`\`\`json\n${JSON.stringify(validAnalysis)}\n\`\`\`` });
  const result = await createOllamaProvider({ url: 'http://ollama', model: 'qwen3:1.7b', timeoutMs: 1000 }).analyze('requirements');
  assert.deepEqual(result, validAnalysis);
});

test('Ollama handles empty responses, missing service, and HTTP errors', async () => {
  globalThis.fetch = async () => jsonResponse({ response: '' });
  await assert.rejects(() => createOllamaProvider({ url: 'http://ollama', model: 'm', timeoutMs: 1000 }).analyze('requirements'), /no analysis/);
  globalThis.fetch = async () => { throw new Error('connect refused'); };
  await assert.rejects(() => createOllamaProvider({ url: 'http://ollama', model: 'm', timeoutMs: 1000 }).analyze('requirements'), /connect refused/);
  globalThis.fetch = async () => jsonResponse({ error: 'model not found' }, 404);
  await assert.rejects(() => createOllamaProvider({ url: 'http://ollama', model: 'm', timeoutMs: 1000 }).analyze('requirements'), /model not found/);
});

test('provider requests time out', async () => {
  globalThis.fetch = (_url, options) => new Promise((_, reject) => options.signal.addEventListener('abort', () => reject(new Error('aborted'))));
  await assert.rejects(() => createOllamaProvider({ url: 'http://ollama', model: 'm', timeoutMs: 5 }).analyze('requirements'), /aborted/);
});
