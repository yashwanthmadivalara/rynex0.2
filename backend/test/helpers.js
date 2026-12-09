export const validAnalysis = {
  projectSummary: 'A responsive website project for a photography studio.',
  missingInformation: ['Budget'],
  clientQuestions: ['Which hosting provider should be used?'],
  tasks: [{ title: 'Build landing page', description: 'Create the responsive landing page.', deliverable: 'Working landing page' }],
  milestones: [{ title: 'Design approved', outcome: 'Client approves the visual direction.' }]
};

export function jsonResponse(value, status = 200) {
  return new Response(JSON.stringify(value), { status, headers: { 'content-type': 'application/json' } });
}

export function geminiPayload(value) {
  return { candidates: [{ content: { parts: [{ text: typeof value === 'string' ? value : JSON.stringify(value) }] } }] };
}
