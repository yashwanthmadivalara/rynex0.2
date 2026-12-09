import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../src/app.js';
import { validAnalysis } from './helpers.js';

let server;
let baseUrl;

test.before(async () => {
  server = http.createServer(createApp({ aiManager: { analyze: async () => ({ analysis: validAnalysis, provider: 'gemini', fallbackUsed: false }) } }));
  await new Promise((resolve) => server.listen(0, resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

test.after(() => server.close());

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, options);
  const text = await response.text();
  let body; try { body = text ? JSON.parse(text) : null; } catch { body = text; }
  return { response, body };
}

const post = (body) => request('/api/analyze', { method: 'POST', headers: { 'content-type': 'application/json' }, body: typeof body === 'string' ? body : JSON.stringify(body) });

test('health endpoint is available', async () => {
  const { response, body } = await request('/api/health');
  assert.equal(response.status, 200); assert.deepEqual(body, { ok: true });
});

test('valid requirements return one stable response shape', async () => {
  const { response, body } = await post({ requirements: 'Build a responsive portfolio website for a photography studio.' });
  assert.equal(response.status, 200);
  assert.deepEqual(Object.keys(body).sort(), ['clientQuestions', 'completenessScore', 'fallbackUsed', 'missingInformation', 'milestones', 'projectSummary', 'provider', 'tasks'].sort());
});

test('input validation rejects missing, short, typed, and extra fields', async () => {
  for (const body of [undefined, {}, { requirements: '' }, { requirements: 'short' }, { requirements: 123 }, { requirements: null }, { requirements: ['text'] }, { requirements: 'A valid requirement that is long enough.', provider: 'ollama' }]) {
    const result = await post(body);
    assert.equal(result.response.status, 400, JSON.stringify(body));
  }
});

test('whitespace is trimmed and realistic unicode input is accepted', async () => {
  const { response } = await post({ requirements: '  Build a responsive website 🚀 for हिंदी users, with a launch date.  ' });
  assert.equal(response.status, 200);
});

test('malformed JSON returns 400 and oversized JSON returns 413', async () => {
  const malformed = await post('{"requirements":');
  assert.equal(malformed.response.status, 400);
  const oversized = await post({ requirements: 'x'.repeat(1_100_000) });
  assert.equal(oversized.response.status, 413);
});

test('provider failure returns 503 without leaking secrets', async () => {
  const failingServer = http.createServer(createApp({ aiManager: { analyze: async () => { const error = new Error('failed'); error.details = ['gemini: failed']; throw error; } } }));
  await new Promise((resolve) => failingServer.listen(0, resolve));
  const url = `http://127.0.0.1:${failingServer.address().port}`;
  const response = await fetch(`${url}/api/analyze`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ requirements: 'A valid requirement that is long enough.' }) });
  const body = await response.json();
  await new Promise((resolve) => failingServer.close(resolve));
  assert.equal(response.status, 503); assert.equal(body.error, 'AI analysis is temporarily unavailable.'); assert.doesNotMatch(JSON.stringify(body), /GEMINI_API_KEY|test-secret/i);
});
