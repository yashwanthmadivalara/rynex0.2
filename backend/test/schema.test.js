import test from 'node:test';
import assert from 'node:assert/strict';
import { aiAnalysisSchema, analysisResponseSchema, parseModelJson } from '../src/schemas/analysis.js';
import { validAnalysis } from './helpers.js';

test('schema accepts empty collections and unicode', () => {
  const result = aiAnalysisSchema.parse({ ...validAnalysis, projectSummary: 'हिंदी परियोजना 🚀', missingInformation: [], clientQuestions: [], tasks: [], milestones: [] });
  assert.equal(result.projectSummary, 'हिंदी परियोजना 🚀');
});

test('schema rejects malformed analysis fields and extra keys', () => {
  for (const value of [
    {}, { ...validAnalysis, projectSummary: '' }, { ...validAnalysis, missingInformation: ['ok', 2] },
    { ...validAnalysis, tasks: [{ title: 'x', description: 'y' }] }, { ...validAnalysis, milestones: [{ title: 'x' }] },
    { ...validAnalysis, unexpected: true }, { ...validAnalysis, projectSummary: null }
  ]) assert.throws(() => aiAnalysisSchema.parse(value));
});

test('response schema validates provider metadata and integer score', () => {
  assert.doesNotThrow(() => analysisResponseSchema.parse({ ...validAnalysis, completenessScore: 75, provider: 'ollama', fallbackUsed: true }));
  for (const score of [-1, 101, 10.5]) assert.throws(() => analysisResponseSchema.parse({ ...validAnalysis, completenessScore: score, provider: 'gemini', fallbackUsed: false }));
  assert.throws(() => analysisResponseSchema.parse({ ...validAnalysis, completenessScore: 50, provider: 'fake', fallbackUsed: false }));
  assert.throws(() => analysisResponseSchema.parse({ ...validAnalysis, completenessScore: 50, provider: 'gemini', fallbackUsed: 'false' }));
});

test('model JSON parser accepts fenced JSON and rejects invalid JSON', () => {
  assert.deepEqual(parseModelJson(`\`\`\`json\n${JSON.stringify(validAnalysis)}\n\`\`\``), validAnalysis);
  assert.throws(() => parseModelJson('{not-json}'));
});
