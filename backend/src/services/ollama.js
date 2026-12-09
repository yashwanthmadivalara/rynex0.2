import { fetchWithTimeout, readJsonResponse } from './http.js';
import { analysisPrompt } from './prompt.js';
import { parseModelJson } from '../schemas/analysis.js';

export function createOllamaProvider(config) {
  return {
    name: 'ollama',
    async analyze(requirements) {
      const response = await fetchWithTimeout(`${config.url}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: config.model, prompt: analysisPrompt(requirements), stream: false, format: 'json', options: { temperature: 0.2 } })
      }, config.timeoutMs);
      const data = await readJsonResponse(response);
      if (!data.response) throw new Error('Ollama returned no analysis');
      return parseModelJson(data.response);
    }
  };
}
