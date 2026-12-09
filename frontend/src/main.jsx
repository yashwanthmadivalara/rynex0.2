import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export function App() {
  const [requirements, setRequirements] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function analyze(event) {
    event.preventDefault(); setLoading(true); setError(''); setAnalysis(null);
    try {
      const response = await fetch(`${API_URL}/api/analyze`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ requirements }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to analyze requirements.');
      setAnalysis(data);
    } catch (requestError) { setError(requestError.message); } finally { setLoading(false); }
  }

  return <main className="shell">
    <header><p className="eyebrow">Freelancer toolkit</p><h1>Turn vague briefs into a clear plan.</h1><p className="lede">Paste a client’s requirements and get the questions, tasks, milestones, and gaps you need before saying yes.</p></header>
    <form onSubmit={analyze} className="input-card"><label htmlFor="requirements">Client requirements</label><textarea id="requirements" value={requirements} onChange={(e) => setRequirements(e.target.value)} placeholder="Example: I need a responsive portfolio website for a photography studio..." minLength="20" required /><button disabled={loading}>{loading ? 'Analyzing…' : 'Analyze requirements'}</button>{error && <p className="error">{error}</p>}</form>
    {analysis && <section className="results"><div className="result-heading"><div><p className="eyebrow">Analysis complete</p><h2>{analysis.projectSummary}</h2></div><div className="score"><strong>{analysis.completenessScore}%</strong><span>complete</span></div></div><div className="grid"><article><h3>Missing information</h3><List items={analysis.missingInformation} empty="No major gaps detected." /></article><article><h3>Questions for the client</h3><List items={analysis.clientQuestions} empty="No additional questions." /></article></div><article><h3>Tasks</h3><div className="task-list">{analysis.tasks.map((task) => <div className="task" key={task.title}><h4>{task.title}</h4><p>{task.description}</p><small>Deliverable: {task.deliverable}</small></div>)}</div></article><article><h3>Milestones</h3><div className="milestones">{analysis.milestones.map((milestone) => <div className="milestone" key={milestone.title}><span>✓</span><div><h4>{milestone.title}</h4><p>{milestone.outcome}</p></div></div>)}</div></article></section>}
  </main>;
}

function List({ items, empty }) { return items.length ? <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul> : <p className="muted">{empty}</p>; }

if (document.getElementById('root')) createRoot(document.getElementById('root')).render(<App />);
