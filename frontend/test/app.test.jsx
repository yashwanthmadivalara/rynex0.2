import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { App } from '../src/main.jsx';

const success = {
  projectSummary: 'A portfolio website project.', completenessScore: 75, provider: 'gemini', fallbackUsed: false,
  missingInformation: ['Budget'], clientQuestions: ['Which hosting provider?'],
  tasks: [{ title: 'Build site', description: 'Build the site.', deliverable: 'Working site' }],
  milestones: [{ title: 'Launch', outcome: 'Site is live.' }]
};

beforeEach(() => vi.stubGlobal('fetch', vi.fn()));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

function fillAndSubmit() {
  fireEvent.change(screen.getByLabelText('Client requirements'), { target: { value: 'Build a responsive website for a photography business.' } });
  const submit = screen.getAllByRole('button', { name: /analyze brief/i }).find((button) => button.className.includes('primary-button'));
  fireEvent.click(submit);
}

describe('analyzer form', () => {
  it('requires a non-empty minimum-length requirement', () => {
    render(<App />);
    const submit = screen.getAllByRole('button', { name: /analyze brief/i }).find((button) => button.className.includes('primary-button'));
    fireEvent.click(submit);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('shows loading state and renders the complete response', async () => {
    let resolve;
    fetch.mockReturnValue(new Promise((r) => { resolve = r; }));
    render(<App />); fillAndSubmit();
    expect(screen.getByRole('button', { name: 'Thinking…' })).toBeDisabled();
    resolve({ ok: true, json: async () => success });
    expect(await screen.findByText('A portfolio website project.')).toBeInTheDocument();
    expect(screen.getByText('75', { exact: true })).toBeInTheDocument();
    expect(screen.getByText('Budget')).toBeInTheDocument();
    expect(screen.getByText('Build site')).toBeInTheDocument();
    expect(screen.getByText('Launch')).toBeInTheDocument();
  });

  it('renders fallback results without exposing provider implementation details', async () => {
    fetch.mockResolvedValue({ ok: true, json: async () => ({ ...success, provider: 'ollama', fallbackUsed: true }) });
    render(<App />); fillAndSubmit();
    await waitFor(() => expect(screen.getByText('A portfolio website project.')).toBeInTheDocument());
    expect(screen.queryByText(/ollama/i)).not.toBeInTheDocument();
  });

  it('renders backend and network errors', async () => {
    fetch.mockResolvedValue({ ok: false, json: async () => ({ error: 'AI analysis is temporarily unavailable.' }) });
    render(<App />); fillAndSubmit();
    expect(await screen.findByText('AI analysis is temporarily unavailable.')).toBeInTheDocument();
    fetch.mockRejectedValueOnce(new Error('Network down'));
    fillAndSubmit();
    expect(await screen.findByText('Network down')).toBeInTheDocument();
  });
});
