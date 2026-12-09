import { aiAnalysisSchema } from '../schemas/analysis.js';

export function createAiManager(providers) {
  return {
    async analyze(requirements) {
      const errors = [];
      for (const provider of providers) {
        for (let attempt = 0; attempt < 2; attempt += 1) {
          try {
            const result = await provider.analyze(requirements);
            return { analysis: aiAnalysisSchema.parse(result), provider: provider.name, fallbackUsed: provider.name !== providers[0].name };
          } catch (error) {
            errors.push(`${provider.name} attempt ${attempt + 1}: ${error.message}`);
          }
        }
      }
      const error = new Error('All AI providers failed');
      error.details = errors;
      throw error;
    }
  };
}
