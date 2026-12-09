import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';
const STORAGE_KEY = 'freelancer-analyzer-history';
const demoProjects = [
  { source: 'Freelancer', title: 'Build a high-converting SaaS landing page', skills: ['React', 'UI/UX', 'Landing pages'], budget: '$400–$800', accent: 'violet' },
  { source: 'Upwork', title: 'Create a booking dashboard for a wellness brand', skills: ['Node.js', 'Dashboard', 'MongoDB'], budget: '$800–$1,500', accent: 'mint' },
  { source: 'Toptal', title: 'Design a polished ecommerce experience', skills: ['Ecommerce', 'Responsive', 'Stripe'], budget: '$1,500–$3,000', accent: 'sun' }
];

export function App() {
  const [active, setActive] = useState('analyze');
  const [requirements, setRequirements] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [history, setHistory] = useState(() => readHistory());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [authOpen, setAuthOpen] = useState(false);
  const [user, setUser] = useState(() => localStorage.getItem('freelancer-analyzer-user') || 'Alex Freelancer');
  const [theme, setTheme] = useState(() => localStorage.getItem('freelancer-analyzer-theme') || 'light');
  const [progress, setProgress] = useState(0);

  useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(history)), [history]);
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem('freelancer-analyzer-theme', theme); }, [theme]);
  useEffect(() => { if (!loading) { setProgress(0); return undefined; } const timer = setInterval(() => setProgress((value) => Math.min(value + Math.ceil(Math.random() * 7), 94)), 420); return () => clearInterval(timer); }, [loading]);
  const stats = useMemo(() => ({ total: history.length, average: history.length ? Math.round(history.reduce((sum, item) => sum + item.completenessScore, 0) / history.length) : 0 }), [history]);

  async function analyze(event) {
    event.preventDefault(); setLoading(true); setError(''); setAnalysis(null);
    try {
      const response = await fetch(`${API_URL}/api/analyze`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ requirements }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to analyze requirements.');
      const saved = { ...data, id: crypto.randomUUID(), title: data.projectSummary, requirements, createdAt: new Date().toISOString() };
      setAnalysis(saved); setHistory((items) => [saved, ...items.filter((item) => item.requirements !== requirements)].slice(0, 20));
    } catch (requestError) { setError(requestError.message); } finally { setLoading(false); }
  }

  function openHistory(item) { setAnalysis(item); setRequirements(item.requirements || ''); setActive('analyze'); }
  function signIn(name) { const displayName = name.trim() || 'Alex Freelancer'; setUser(displayName); localStorage.setItem('freelancer-analyzer-user', displayName); setAuthOpen(false); }

  return <div className="app-shell">
    <div className="ambient ambient-one" /><div className="ambient ambient-two" /><div className="grid-glow" />
    <aside className="sidebar">
      <button className="brand" onClick={() => setActive('analyze')}><span className="brand-mark">✦</span><span>briefly<span className="brand-dot">.</span></span></button>
      <div className="profile-card"><div className="avatar">{user.slice(0, 1).toUpperCase()}</div><div><strong>{user}</strong><span>Freelancer workspace</span></div><span className="status-dot" /></div>
      <nav className="nav">{[['analyze', '✦', 'Analyze brief'], ['history', '◷', 'Saved analyses'], ['recommendations', '⌁', 'Project radar']].map(([key, icon, label]) => <button key={key} className={active === key ? 'active' : ''} onClick={() => setActive(key)}><span>{icon}</span>{label}{key === 'history' && history.length > 0 && <b>{history.length}</b>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="upgrade-card"><span className="sparkle">✧</span><strong>Build your edge</strong><p>Save every brief and find your next best-fit project.</p><button onClick={() => setAuthOpen(true)}>Create account <span>→</span></button></div><button className="settings" onClick={() => setAuthOpen(true)}>⚙ <span>Account settings</span></button></div>
    </aside>
    <main className="main-content">
      <header className="topbar"><div className="breadcrumb"><span>Workspace</span><i>/</i><strong>{active === 'analyze' ? 'New analysis' : active === 'history' ? 'Saved analyses' : 'Project radar'}</strong></div><div className="top-actions"><button className="theme-toggle" aria-label="Toggle dark mode" onClick={() => setTheme((value) => value === 'light' ? 'dark' : 'light')}>{theme === 'light' ? '☾' : '☀'}<span>{theme === 'light' ? 'Dark mood' : 'Light mood'}</span></button><span className="live-pill"><span /> AI engine online</span><button className="user-menu" onClick={() => setAuthOpen(true)}><span className="mini-avatar">{user.slice(0, 1).toUpperCase()}</span>{user}<span>⌄</span></button></div></header>
      {active === 'analyze' && <AnalyzeView requirements={requirements} setRequirements={setRequirements} analyze={analyze} loading={loading} progress={progress} error={error} analysis={analysis} />}
      {active === 'history' && <HistoryView history={history} openHistory={openHistory} setHistory={setHistory} stats={stats} />}
      {active === 'recommendations' && <RecommendationsView analysis={analysis} />}
    </main>
    {authOpen && <AuthModal user={user} onClose={() => setAuthOpen(false)} onSignIn={signIn} />}
  </div>;
}

function AnalyzeView({ requirements, setRequirements, analyze, loading, progress, error, analysis }) {
  return <div className="page animate-in"><section className="hero-row"><div><p className="eyebrow"><span className="eyebrow-line" /> Freelancer intelligence</p><h1>Make every brief<br /><em>work harder.</em></h1><p className="lede">Turn scattered client thoughts into a confident project plan—before you send your proposal.</p></div><div className="orbit-art" aria-hidden="true"><div className="orbit orbit-a" /><div className="orbit orbit-b" /><div className="orbit-core">✦</div><span className="orbit-tag tag-one">clarity</span><span className="orbit-tag tag-two">scope</span><span className="orbit-tag tag-three">fit</span></div></section>
    <section className="composer card"><div className="card-kicker"><span className="step-number">01</span><div><strong>Drop in the brief</strong><span>What did your client actually ask for?</span></div><span className="shortcut">⌘ ↵</span></div><form onSubmit={analyze}><label htmlFor="requirements">Client requirements</label><textarea id="requirements" value={requirements} onChange={(e) => setRequirements(e.target.value)} placeholder="Paste a client brief, job post, or rough idea here…" minLength="20" required /><div className="composer-footer"><span className="char-count">{requirements.length > 0 ? `${requirements.length.toLocaleString()} characters` : 'Minimum 20 characters'}</span><button className="primary-button" disabled={loading}>{loading ? <><span className="button-loader" /> Thinking…</> : <>Analyze brief <span>↗</span></>}</button></div>{error && <p className="error">{error}</p>}</form></section>
    {loading ? <LoadingStage progress={progress} /> : analysis ? <AnalysisResults analysis={analysis} /> : <div className="empty-hint"><span>✦</span><p>Your project map will appear here<br /><small>Summary · gaps · questions · milestones</small></p></div>}
  </div>;
}

function LoadingStage({ progress }) { return <section className="loading-stage animate-in"><div className="road"><div className="road-line" /><div className="drift-car"><span className="car-smoke smoke-one" /><span className="car-smoke smoke-two" /><span className="car-body">▰</span><span className="car-window">◆</span></div></div><div className="loading-copy"><p className="eyebrow"><span className="eyebrow-line" /> Reading between the lines</p><h2>Mapping your<br /><em>next move.</em></h2><div className="progress-row"><div className="progress-track"><span style={{ width: `${progress}%` }} /></div><strong>{progress}%</strong></div><p>Finding scope, signals, and the questions worth asking…</p></div></section>; }

function AnalysisResults({ analysis }) {
  return <section className="analysis-stack animate-in"><div className="results-banner"><div><p className="eyebrow">Analysis complete <span className="success-check">✓</span></p><h2>{analysis.projectSummary}</h2><div className="meta-row"><span>✦ {analysis.provider === 'ollama' ? 'Local model' : 'Gemini'}</span><span>•</span><span>{analysis.fallbackUsed ? 'Fallback used' : 'Primary route'}</span></div></div><div className="score-ring" style={{ '--score': `${analysis.completenessScore * 3.6}deg` }}><strong>{analysis.completenessScore}<small>%</small></strong><span>brief score</span></div></div><div className="result-grid"><ResultCard icon="◌" title="Missing information" tone="rose"><List items={analysis.missingInformation} empty="No major gaps detected." /></ResultCard><ResultCard icon="?" title="Ask the client" tone="violet"><CopyQuestions questions={analysis.clientQuestions} /></ResultCard></div><ResultCard icon="→" title="Suggested workplan" wide><div className="task-grid">{analysis.tasks.map((task, index) => <div className="task-card" key={`${task.title}-${index}`}><span className="task-index">0{index + 1}</span><div><h4>{task.title}</h4><p>{task.description}</p><small>{task.deliverable}</small></div></div>)}</div></ResultCard><ResultCard icon="✦" title="Milestones" wide><div className="milestone-row">{analysis.milestones.map((milestone, index) => <div className="milestone-item" key={`${milestone.title}-${index}`}><span>{String(index + 1).padStart(2, '0')}</span><div><strong>{milestone.title}</strong><p>{milestone.outcome}</p></div></div>)}</div></ResultCard></section>;
}

function HistoryView({ history, openHistory, setHistory, stats }) { return <div className="page animate-in"><div className="page-title"><div><p className="eyebrow"><span className="eyebrow-line" /> Your workspace</p><h1>Saved <em>thinking.</em></h1><p className="lede">Every analyzed brief, ready when your next proposal starts.</p></div><div className="stat-strip"><div><strong>{stats.total}</strong><span>briefs</span></div><div><strong>{stats.average}%</strong><span>avg. clarity</span></div></div></div>{history.length ? <div className="history-list">{history.map((item) => <button className="history-item" key={item.id} onClick={() => openHistory(item)}><span className="history-icon">✦</span><span className="history-copy"><strong>{item.title}</strong><small>{new Date(item.createdAt).toLocaleDateString()} · {item.tasks.length} tasks · {item.missingInformation.length} gaps</small></span><span className="history-score">{item.completenessScore}%</span><span className="arrow">→</span></button>)}</div> : <div className="blank-state"><span>◷</span><h3>Your saved analyses will live here</h3><p>Analyze your first client brief to start building your project memory.</p></div>}<button className="clear-history" onClick={() => setHistory([])} disabled={!history.length}>Clear local history</button></div> }
function RecommendationsView({ analysis }) { return <div className="page animate-in"><div className="page-title"><div><p className="eyebrow"><span className="eyebrow-line" /> Curated for your skills</p><h1>Find work that <em>fits.</em></h1><p className="lede">A small, focused radar of projects worth your attention—not another endless feed.</p></div><div className="radar-badge">⌁ <span>Radar active</span></div></div><div className="recommendation-note"><span>✦</span><p>{analysis ? 'Based on your latest brief, these projects share the strongest signals.' : 'Analyze a brief to personalize your project matches.'}</p></div><div className="project-grid">{demoProjects.map((project) => <article className={`project-card ${project.accent}`} key={project.title}><div className="project-top"><span className="source-tag">{project.source}</span><button aria-label="Save project">♡</button></div><h3>{project.title}</h3><div className="skill-row">{project.skills.map((skill) => <span key={skill}>{skill}</span>)}</div><div className="project-bottom"><strong>{project.budget}</strong><a href="https://www.freelancer.com/" target="_blank" rel="noreferrer">View project ↗</a></div></article>)}</div></div> }
function ResultCard({ icon, title, tone = '', wide = false, children }) { return <article className={`result-card ${tone} ${wide ? 'wide' : ''}`}><h3><span className="result-icon">{icon}</span>{title}</h3>{children}</article>; }
function List({ items, empty }) { return items.length ? <ul>{items.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}</ul> : <p className="muted">{empty}</p>; }
function CopyQuestions({ questions }) { const [copied, setCopied] = useState(false); const text = questions.join('\n'); async function copy() { try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch { setCopied(false); } } return questions.length ? <div className="copy-questions"><textarea readOnly value={text} aria-label="Questions to copy" /><button className="copy-button" onClick={copy}>{copied ? '✓ Copied' : 'Copy questions'} <span>⧉</span></button></div> : <p className="muted">No additional questions.</p>; }
function AuthModal({ user, onClose, onSignIn }) { const [name, setName] = useState(user); const [email, setEmail] = useState(''); return <div className="modal-backdrop" onClick={onClose}><div className="auth-modal" onClick={(event) => event.stopPropagation()}><button className="modal-close" onClick={onClose}>×</button><span className="modal-mark">✦</span><p className="eyebrow">Your workspace</p><h2>Keep your best<br /><em>thinking close.</em></h2><p>Sign in with your email to save analyses and find better-fit projects.</p><label htmlFor="email">Email address</label><input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required /><label htmlFor="name">Display name</label><input id="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Alex Freelancer" /><button className="primary-button full" onClick={() => email && onSignIn(name)}>Continue with email <span>→</span></button><small>Demo mode stores your workspace locally. Supabase email auth can be connected with environment keys.</small></div></div> }
function readHistory() { try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; } }

if (document.getElementById('root')) createRoot(document.getElementById('root')).render(<App />);
