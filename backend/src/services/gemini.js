import { fetchWithTimeout, readJsonResponse } from './http.js';
import { analysisPrompt } from './prompt.js';
import { parseModelJson } from '../schemas/analysis.js';

export function createGeminiProvider(config) {
  return {
    name: 'gemini',
    async analyze(requirements) {
      if (!config.apiKey) throw new Error('Gemini API key is not configured');
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(config.model)}:generateContent?key=${encodeURIComponent(config.apiKey)}`;
      const response = await fetchWithTimeout(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: analysisPrompt(requirements) }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.2 }
        })
      }, config.timeoutMs);
      const data = await readJsonResponse(response);
      const text = data.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('');
      if (!text) throw new Error('Gemini returned no analysis');
      return parseModelJson(text);
    }
  };
}
