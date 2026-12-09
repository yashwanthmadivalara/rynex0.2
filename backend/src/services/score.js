const signals = [
  ['goal', /\b(goal|objective|purpose|need|build|create|develop)\b/i],
  ['deliverables', /\b(deliverable|output|feature|page|screen|provide)\b/i],
  ['audience', /\b(user|customer|client|audience|visitor|admin)\b/i],
  ['timeline', /\b(deadline|timeline|week|month|date|launch|schedule)\b/i],
  ['budget', /\b(budget|price|cost|rate|\$|₹|usd|inr)\b/i],
  ['technical constraints', /\b(api|integrat|platform|framework|stack|technology|responsive|hosting)\b/i]
];

export function calculateCompleteness(requirements, missingInformation) {
  const missing = new Set(missingInformation.map((item) => item.toLowerCase()));
  const addressed = signals.filter(([, pattern]) => pattern.test(requirements)).length;
  const explicitlyMissing = signals.filter(([label]) => [...missing].some((item) => item.includes(label))).length;
  const score = Math.round(((addressed - explicitlyMissing * 0.5) / signals.length) * 100);
  return Math.max(0, Math.min(100, score));
}
